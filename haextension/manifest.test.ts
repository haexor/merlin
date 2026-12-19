import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8")) as { permissions: Record<string, unknown> };

// contracts/share.md section 4: the plans travel over the channels of the vault, the recipients come from the contacts.
describe("the permissions of the manifest", () => {
  it("ask for channels to other vaults and for reading contacts, as the contract says", () => {
    expect(manifest.permissions.peers).toEqual([{ target: "*", action: "connect" }]);
    expect(manifest.permissions.contacts).toEqual([{ target: "*", action: "read" }]);
  });

  it("ask for nothing else: the other permissions stay empty", () => {
    const others = Object.entries(manifest.permissions).filter(([name]) => name !== "peers" && name !== "contacts");
    expect(others.length).toBeGreaterThan(0);
    for (const [name, rules] of others) expect(rules, name).toEqual([]);
  });
});
