/**
 * Passing a plan on (contracts/share.md): a teacher sends a plan to contacts over the channels of the
 * vault, a student receives it, sees it and then takes it or not. A plan can also go as a file. The
 * vault does the asking, the sending and the keys; this module only builds the payload, checks what
 * comes in and writes the row. What comes in is foreign input: it is checked with `parsePlan` and
 * nothing is taken from it that did not pass. There is no way back to the sender (FR-044), so nothing
 * here sends over a channel, and the channel is closed as soon as the plan is read.
 * The vault parts (`peers`, `filesystem`) are parameters, so the logic is tested without a vault.
 */
import type { PeerChannelOpened, PeerErrorReason, PeerEventMap, PeerEventType, PeerInviteStatus } from "@haex-space/vault-sdk";
import { MAX_SHARED_BYTES, moduleIdsOf, parsePlan, PlanError, serializePlan, toRow, type Plan, type PlanErrorCode } from "~/content/curriculum";
import { savePlan, type PlanStorage } from "./storage";

export const SHARE_KIND = "merlin-plan";

/** What of `client.peers` this module uses. */
export interface PeersLike {
  inviteAsync(contactId: string, payload: unknown): Promise<{ inviteId: string }>;
  closeAsync(channelId: string): Promise<void>;
  on<T extends PeerEventType>(type: T, handler: (event: PeerEventMap[T]) => void): () => void;
}

/** What of `client.filesystem` this module uses. */
export interface FilesLike {
  saveFileAsync(data: Uint8Array, options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }): Promise<{ path: string; success: boolean } | null>;
  selectFile(options?: { filters?: [string, string[]][] }): Promise<string[] | null>;
  readFile(path: string): Promise<Uint8Array>;
}

/** The modules of the app, as far as a preview needs them. */
export interface Library {
  readonly units: readonly { readonly id: string; readonly license: string; readonly replaces?: string }[];
}

// ---------------------------------------------------------------- sending

export type SendStatus = PeerInviteStatus["status"] | PeerErrorReason | "failed";

/** The outcome for one contact: the status of the invitation, or why it could not be sent. */
export interface SendReport {
  readonly contactId: string;
  readonly status: SendStatus;
}

/**
 * Invite each contact with the plan. The outcome of every invitation comes to `report`; a channel that
 * was accepted is closed at once, because the plan is in the invitation. Gives the function that stops listening.
 * A plan too large to send throws a `PlanError` before anyone is invited.
 */
export async function sendPlan(peers: PeersLike, plan: Plan, contactIds: readonly string[], report: (report: SendReport) => void): Promise<() => void> {
  serializePlan(plan);
  const contactOf = new Map<string, string>();
  const early: PeerInviteStatus[] = [];
  const handle = (event: PeerInviteStatus): void => {
    const contactId = contactOf.get(event.inviteId);
    if (contactId === undefined) {
      early.push(event);
      return;
    }
    if (event.status === "accepted" && event.channelId) void peers.closeAsync(event.channelId).catch(() => undefined);
    report({ contactId, status: event.status });
  };
  const stop = peers.on("invite-status", handle);
  for (const contactId of contactIds) {
    try {
      const { inviteId } = await peers.inviteAsync(contactId, { kind: SHARE_KIND, plan });
      contactOf.set(inviteId, contactId);
      for (const event of early.splice(0).filter((event) => event.inviteId === inviteId)) handle(event);
    } catch (error) {
      report({ contactId, status: (error as { reason?: PeerErrorReason } | null)?.reason ?? "failed" });
    }
  }
  return stop;
}

// ---------------------------------------------------------------- receiving

/** A plan that arrived and is waiting for the student's decision. */
export interface Preview {
  readonly plan: Plan;
  readonly origin: "contact" | "file";
  /** The sender as the vault names them; a file has none. */
  readonly from?: { readonly name: string; readonly contactId?: string };
  /** How many modules of the plan this app does not have. */
  readonly missingModules: number;
  /** The modules whose license differs from the plan's (FR-049). */
  readonly moduleLicenses: readonly { readonly moduleId: string; readonly license: string }[];
}

export type Received = { readonly kind: "ignored" } | { readonly kind: "preview"; readonly preview: Preview } | { readonly kind: "invalid"; readonly code: PlanErrorCode; readonly reason: string };

export function previewOf(plan: Plan, library: Library, source: { origin: Preview["origin"]; from?: Preview["from"] }): Preview {
  const byId = new Map(library.units.map((unit) => [unit.id, unit]));
  const replaced = new Set(library.units.flatMap((unit) => (unit.replaces ? [unit.replaces] : [])));
  const ids = moduleIdsOf(plan);
  const known = ids.flatMap((id) => (byId.get(id) ? [byId.get(id)!] : []));
  return {
    plan,
    origin: source.origin,
    ...(source.from ? { from: source.from } : {}),
    missingModules: ids.filter((id) => !byId.has(id) && !replaced.has(id)).length,
    moduleLicenses: known.filter((unit) => unit.license !== plan.license).map((unit) => ({ moduleId: unit.id, license: unit.license })),
  };
}

const invalid = (error: unknown): Received => {
  if (error instanceof PlanError) return { kind: "invalid", code: error.code, reason: error.message };
  return { kind: "invalid", code: "invalid", reason: error instanceof Error ? error.message : String(error) };
};

/** An opened channel: ignore what is not a plan, check what is, and close the channel in every case. */
export async function receive(peers: PeersLike, event: PeerChannelOpened, library: Library): Promise<Received> {
  await peers.closeAsync(event.channelId).catch(() => undefined);
  const payload = event.payload;
  if (typeof payload !== "object" || payload === null || (payload as { kind?: unknown }).kind !== SHARE_KIND) return { kind: "ignored" };
  try {
    const plan = parsePlan((payload as { plan?: unknown }).plan);
    const from = { name: event.from.name, ...(event.from.contactId ? { contactId: event.from.contactId } : {}) };
    return { kind: "preview", preview: previewOf(plan, library, { origin: "contact", from }) };
  } catch (error) {
    return invalid(error);
  }
}

/** Take the plan over; an older version than the one stored waits for a "yes" (FR-047). */
export function accept(storage: PlanStorage, preview: Preview, now: number, options: { confirmed?: boolean } = {}): Promise<"saved" | "needsConfirmation"> {
  const row = toRow(preview.plan, { origin: preview.origin, now, senderName: preview.from?.name, senderContactId: preview.from?.contactId });
  return savePlan(storage, row, options);
}

// ---------------------------------------------------------------- files

/** Save the plan as `<id>-v<version>.merlin-plan.json`. `false` when the dialog was closed. */
export async function exportFile(files: FilesLike, plan: Plan): Promise<boolean> {
  const data = new TextEncoder().encode(serializePlan(plan));
  const result = await files.saveFileAsync(data, { defaultPath: `${plan.id}-v${plan.version}.merlin-plan.json`, filters: [{ name: "JSON", extensions: ["json"] }] });
  return result !== null && result.success;
}

/** Read a plan file into a preview without a sender. */
export async function importFile(files: FilesLike, library: Library): Promise<Received> {
  const path = (await files.selectFile({ filters: [["JSON", ["json"]]] }))?.[0];
  if (path === undefined) return { kind: "ignored" };
  try {
    const bytes = await files.readFile(path);
    if (bytes.length > MAX_SHARED_BYTES) throw new PlanError("too_large", "Der Plan ist zu groß");
    return { kind: "preview", preview: previewOf(parsePlan(JSON.parse(new TextDecoder().decode(bytes))), library, { origin: "file" }) };
  } catch (error) {
    return invalid(error);
  }
}
