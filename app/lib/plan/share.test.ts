import { PeerError, type PeerChannelOpened, type PeerEventMap, type PeerEventType, type PeerInviteStatus } from "@haex-space/vault-sdk";
import { describe, expect, it } from "vitest";
import { memoryPlans } from "~~/tests/helpers/progressStorage";
import { MAX_SHARED_BYTES, PLAN_FORMAT, type Plan } from "~/content/curriculum";
import type { PlanRow } from "./storage";
import { accept, exportFile, importFile, previewOf, receive, sendPlan, type FilesLike, type Library, type PeersLike, type SendReport } from "./share";

const plan = (overrides: Partial<Plan> = {}): Plan => ({ format: PLAN_FORMAT, id: "klasse-9", version: 2, title: "Klasse 9", license: "CC-BY-SA-4.0", stages: [{ title: "A", modules: ["m1", "m2"] }], ...overrides });
const rowOf = (storage: { readonly rows: ReadonlyMap<string, PlanRow> }): PlanRow => [...storage.rows.values()][0]!;
const library: Library = { units: [{ id: "m1", license: "CC-BY-SA-4.0" }, { id: "m3", license: "CC0-1.0" }] };

/** A rebuilt `client.peers`: records the calls and lets a test fire events. */
function fakePeers() {
  const handlers = new Map<PeerEventType, Set<(event: never) => void>>();
  const calls = { invite: [] as { contactId: string; payload: unknown }[], closed: [] as string[], sent: 0 };
  let counter = 0;
  const peers: PeersLike & { calls: typeof calls; fire: <T extends PeerEventType>(type: T, event: PeerEventMap[T]) => void; failWith?: unknown } = {
    calls,
    failWith: undefined,
    async inviteAsync(contactId, payload) {
      if (peers.failWith) throw peers.failWith;
      calls.invite.push({ contactId, payload });
      counter += 1;
      return { inviteId: `invite-${counter}` };
    },
    async closeAsync(channelId) {
      calls.closed.push(channelId);
    },
    on(type, handler) {
      const set = handlers.get(type) ?? new Set();
      set.add(handler as (event: never) => void);
      handlers.set(type, set);
      return () => set.delete(handler as (event: never) => void);
    },
    fire(type, event) {
      for (const handler of handlers.get(type) ?? []) (handler as (event: PeerEventMap[typeof type]) => void)(event);
    },
  };
  return peers;
}

const opened = (payload: unknown, from: PeerChannelOpened["from"] = { name: "Frau Lehmann", contactId: "c-1" }): PeerChannelOpened => ({ channelId: "ch-1", origin: "invitation", inviteId: "i-1", from, payload });

describe("sendPlan", () => {
  it("invites each contact with the plan as payload of kind merlin-plan", async () => {
    const peers = fakePeers();
    await sendPlan(peers, plan(), ["c-1", "c-2"], () => undefined);
    expect(peers.calls.invite).toEqual([
      { contactId: "c-1", payload: { kind: "merlin-plan", plan: plan() } },
      { contactId: "c-2", payload: { kind: "merlin-plan", plan: plan() } },
    ]);
  });

  it("reports every outcome of an invitation for the contact it was for, and closes the channel of an accepted one at once", async () => {
    const peers = fakePeers();
    const reports: SendReport[] = [];
    await sendPlan(peers, plan(), ["c-1", "c-2", "c-3", "c-4", "c-5"], (report) => reports.push(report));
    const statuses: PeerInviteStatus["status"][] = ["accepted", "declined", "not-installed", "unreachable", "expired"];
    statuses.forEach((status, index) => peers.fire("invite-status", { inviteId: `invite-${index + 1}`, status, ...(status === "accepted" ? { channelId: "ch-9" } : {}) }));
    expect(reports.map((report) => [report.contactId, report.status])).toEqual([["c-1", "accepted"], ["c-2", "declined"], ["c-3", "not-installed"], ["c-4", "unreachable"], ["c-5", "expired"]]);
    expect(peers.calls.closed).toEqual(["ch-9"]);
  });

  it("ignores the status of an invitation that was not its own, and stops listening when asked", async () => {
    const peers = fakePeers();
    const reports: SendReport[] = [];
    const stop = await sendPlan(peers, plan(), ["c-1"], (report) => reports.push(report));
    peers.fire("invite-status", { inviteId: "other", status: "accepted", channelId: "x" });
    expect(reports).toEqual([]);
    expect(peers.calls.closed).toEqual([]);
    stop();
    peers.fire("invite-status", { inviteId: "invite-1", status: "declined" });
    expect(reports).toEqual([]);
  });

  it("reports an error of the vault for the contact with the reason, and goes on with the next contact", async () => {
    const peers = fakePeers();
    const reports: SendReport[] = [];
    peers.failWith = new PeerError(1001, "contact_unknown", "unknown");
    await sendPlan(peers, plan(), ["c-1", "c-2"], (report) => reports.push(report));
    expect(reports.map((report) => [report.contactId, report.status])).toEqual([["c-1", "contact_unknown"], ["c-2", "contact_unknown"]]);
  });

  it("does not invite anyone when the plan is too large to send, and says why", async () => {
    const peers = fakePeers();
    const big = plan({ stages: Array.from({ length: 12 }, (_, stage) => ({ title: `Etappe ${stage}`, modules: Array.from({ length: 12 }, (_unused, index) => `modul-mit-einem-langen-namen-${stage}-${index}`) })) });
    expect(JSON.stringify(big).length).toBeGreaterThan(MAX_SHARED_BYTES);
    await expect(sendPlan(peers, big, ["c-1"], () => undefined)).rejects.toThrow(/zu groß/);
    expect(peers.calls.invite).toEqual([]);
  });

  it("has no way back: nothing is sent over a channel", async () => {
    const peers = fakePeers();
    await sendPlan(peers, plan(), ["c-1"], () => undefined);
    expect(Object.keys(peers)).not.toContain("sendAsync");
    expect(peers.calls.sent).toBe(0);
  });
});

describe("receive", () => {
  it("ignores a payload of another kind and closes the channel", async () => {
    const peers = fakePeers();
    expect(await receive(peers, opened({ kind: "something-else" }), library)).toEqual({ kind: "ignored" });
    expect(await receive(peers, opened("text"), library)).toEqual({ kind: "ignored" });
    expect(await receive(peers, opened(null), library)).toEqual({ kind: "ignored" });
    expect(peers.calls.closed).toEqual(["ch-1", "ch-1", "ch-1"]);
  });

  it("checks the plan, gives a preview with the sender from the vault, and closes the channel", async () => {
    const peers = fakePeers();
    const result = await receive(peers, opened({ kind: "merlin-plan", plan: plan() }), library);
    expect(result).toMatchObject({ kind: "preview", preview: { origin: "contact", from: { name: "Frau Lehmann", contactId: "c-1" }, missingModules: 1 } });
    expect(peers.calls.closed).toEqual(["ch-1"]);
  });

  it("trusts the sender the vault names and not a name inside the payload", async () => {
    const result = await receive(fakePeers(), opened({ kind: "merlin-plan", plan: plan(), from: "Der Rektor", sender: "Der Rektor" }), library);
    expect(result).toMatchObject({ kind: "preview", preview: { from: { name: "Frau Lehmann" } } });
  });

  it("says why a plan is rejected and takes nothing from it", async () => {
    const peers = fakePeers();
    const result = await receive(peers, opened({ kind: "merlin-plan", plan: { ...plan(), format: "merlin-plan/1x" } }), library);
    expect(result.kind).toBe("invalid");
    const newer = await receive(peers, opened({ kind: "merlin-plan", plan: { ...plan(), format: "merlin-plan/2" } }), library);
    expect(newer).toMatchObject({ kind: "invalid", reason: expect.stringContaining("neueren Merlin-Version") });
    expect(peers.calls.closed).toHaveLength(2);
  });

  it("still closes the channel when closing fails", async () => {
    const peers = fakePeers();
    peers.closeAsync = async () => {
      throw new Error("gone");
    };
    expect((await receive(peers, opened({ kind: "merlin-plan", plan: plan() }), library)).kind).toBe("preview");
  });
});

describe("previewOf", () => {
  it("counts the modules the library does not have, and names a module whose license differs from the plan's (FR-049)", () => {
    const preview = previewOf(plan({ stages: [{ title: "A", modules: ["m1", "m3", "zzz"] }] }), library, { origin: "file" });
    expect(preview.missingModules).toBe(1);
    expect(preview.moduleLicenses).toEqual([{ moduleId: "m3", license: "CC0-1.0" }]);
    expect(preview.from).toBeUndefined();
  });
});

describe("accept", () => {
  it("saves the plan with the origin contact and the sender from the vault", async () => {
    const storage = memoryPlans();
    const result = await receive(fakePeers(), opened({ kind: "merlin-plan", plan: plan() }), library);
    if (result.kind !== "preview") throw new Error("preview expected");
    expect(await accept(storage, result.preview, 5000)).toBe("saved");
    expect(rowOf(storage)).toMatchObject({ id: "klasse-9", origin: "contact", senderName: "Frau Lehmann", senderContactId: "c-1", forClass: false, updatedAt: 5000 });
  });

  it("asks before an older version replaces a newer one, and replaces it when confirmed", async () => {
    const storage = memoryPlans();
    await accept(storage, previewOf(plan({ version: 3 }), library, { origin: "contact", from: { name: "Frau Lehmann" } }), 1);
    const older = previewOf(plan({ version: 2 }), library, { origin: "contact", from: { name: "Frau Lehmann" } });
    expect(await accept(storage, older, 2)).toBe("needsConfirmation");
    expect(rowOf(storage).version).toBe(3);
    expect(await accept(storage, older, 2, { confirmed: true })).toBe("saved");
    expect(rowOf(storage).version).toBe(2);
  });

  it("replaces a version that is the same or older without asking", async () => {
    const storage = memoryPlans();
    await accept(storage, previewOf(plan({ version: 2 }), library, { origin: "contact", from: { name: "Frau Lehmann" } }), 1);
    expect(await accept(storage, previewOf(plan({ version: 4 }), library, { origin: "contact", from: { name: "Frau Lehmann" } }), 2)).toBe("saved");
    expect(rowOf(storage).version).toBe(4);
  });

  it("keeps a plan from a file as 'Absender unbekannt': origin file, no sender", async () => {
    const storage = memoryPlans();
    await accept(storage, previewOf(plan(), library, { origin: "file" }), 1);
    expect(rowOf(storage)).toMatchObject({ origin: "file", senderName: null, senderContactId: null });
  });
});

describe("files", () => {
  const bytes = (value: unknown): Uint8Array => new TextEncoder().encode(typeof value === "string" ? value : JSON.stringify(value));
  const files = (content?: Uint8Array): FilesLike & { saved: { data: Uint8Array; options: { defaultPath?: string } }[] } => ({
    saved: [],
    async saveFileAsync(data, options) {
      this.saved.push({ data, options: options ?? {} });
      return { path: "/x/y", success: true };
    },
    async selectFile() {
      return content ? ["/x/y.json"] : null;
    },
    async readFile() {
      return content ?? new Uint8Array();
    },
  });

  it("exports a plan as <id>-v<version>.merlin-plan.json", async () => {
    const target = files();
    expect(await exportFile(target, plan())).toBe(true);
    expect(target.saved[0]!.options.defaultPath).toBe("klasse-9-v2.merlin-plan.json");
    expect(JSON.parse(new TextDecoder().decode(target.saved[0]!.data))).toEqual(plan());
  });

  it("imports a plan file as a preview without a sender", async () => {
    const result = await importFile(files(bytes(plan())), library);
    expect(result).toMatchObject({ kind: "preview", preview: { origin: "file", missingModules: 1 } });
  });

  it("does not export when the dialog is closed", async () => {
    const target = files();
    target.saveFileAsync = async () => null;
    expect(await exportFile(target, plan())).toBe(false);
  });

  it("rejects a damaged or changed file with the reason, and does nothing when the dialog is closed", async () => {
    expect((await importFile(files(bytes("{not json")), library)).kind).toBe("invalid");
    expect((await importFile(files(bytes({ ...plan(), format: "kaputt" })), library)).kind).toBe("invalid");
    expect(await importFile(files(), library)).toEqual({ kind: "ignored" });
  });
});
