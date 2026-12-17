import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import manifestJson from "~/assets/scenes/manifest.json";
import { ALLOWED_LICENCES, OWN_LICENCE_PENDING, manifestProblems, type Manifest, type ManifestSymbol } from "./manifest";
import { scenes } from "./registry";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const manifest = manifestJson as Manifest;
const contracts = scenes.map((entry) => entry.contract);

const own = (over: Partial<ManifestSymbol> = {}): ManifestSymbol => ({
  symbol: "ball", origin: "own", source: "Own drawing", author: "Merlin-Projekt", licence: OWN_LICENCE_PENDING,
  alt: { de: "Ball", en: "Ball" }, usedBy: ["throw"], ...over,
});
const only = (...symbols: ManifestSymbol[]): Manifest => ({ symbols });
const fixtureScene = [{ id: "throw", provenance: { sources: [], symbols: ["ball"] } }];

describe("the manifest of the pictures", () => {
  it("is complete and allowed for the scenes the app has, and its files exist", () => {
    expect(manifestProblems(manifest, contracts, (path) => existsSync(join(root, path)))).toEqual([]);
  });

  it("lists every symbol that the scenes name, and no other", () => {
    const named = new Set(contracts.flatMap((scene) => scene.provenance.symbols));
    expect(new Set(manifest.symbols.map((entry) => entry.symbol))).toEqual(named);
  });

  it("keeps the placeholder licence only on the project's own shapes", () => {
    for (const entry of manifest.symbols) if (entry.licence === OWN_LICENCE_PENDING) expect(entry.origin).toBe("own");
  });

  it("holds nothing but text: no picture file is hiding in it", () => {
    expect(readFileSync(join(root, "app/assets/scenes/manifest.json"), "utf8")).not.toMatch(/base64|data:image/);
  });
});

describe("what the manifest check refuses", () => {
  it("accepts a clean entry", () => {
    expect(manifestProblems(only(own()), fixtureScene)).toEqual([]);
  });

  it("allows CC0, public domain, MIT, ISC, BSD and CC BY, and nothing else", () => {
    const allowed = ["CC0", "CC0 1.0", "public domain", "MIT", "ISC", "BSD", "BSD-3-Clause", "CC BY 4.0", "CC BY"];
    for (const licence of allowed) expect(manifestProblems(only(own({ origin: "third-party", licence })), fixtureScene), licence).toEqual([]);
    const refused = ["CC BY-SA 4.0", "CC BY-NC 4.0", "CC BY-ND 4.0", "GPL-3.0", "all rights reserved", "unbekannt"];
    for (const licence of refused) expect(manifestProblems(only(own({ origin: "third-party", licence })), fixtureScene).join(), licence).toMatch(/not an allowed one/);
    expect(ALLOWED_LICENCES.length).toBe(6);
  });

  it("lets the placeholder through for an own shape and not for a picture from elsewhere", () => {
    expect(manifestProblems(only(own({ origin: "third-party" })), fixtureScene).join()).toMatch(/not an allowed one/);
  });

  it("asks for source, author, licence and both text alternatives", () => {
    for (const field of ["source", "author", "licence"] as const) {
      expect(manifestProblems(only(own({ [field]: " " })), fixtureScene).join(), field).toContain(`${field} is missing`);
    }
    expect(manifestProblems(only(own({ alt: { de: "Ball", en: "" } })), fixtureScene).join()).toMatch(/text alternative/);
    expect(manifestProblems(only(own({ alt: { de: "", en: "Ball" } })), fixtureScene).join()).toMatch(/text alternative/);
  });

  it("refuses an entry no scene uses, a scene that does not exist and a symbol a scene does not name", () => {
    expect(manifestProblems(only(own({ usedBy: [] })), fixtureScene).join()).toMatch(/no scene uses it/);
    expect(manifestProblems(only(own({ usedBy: ["gone"] })), fixtureScene).join()).toMatch(/scene gone, which does not exist/);
    expect(manifestProblems(only(own({ symbol: "wall" })), fixtureScene).join()).toMatch(/does not name it/);
  });

  it("refuses a symbol a scene draws that the manifest lacks, a double entry and a missing file", () => {
    expect(manifestProblems(only(), fixtureScene).join()).toMatch(/draws ball, which the manifest does not list/);
    expect(manifestProblems(only(own(), own()), fixtureScene).join()).toMatch(/listed twice/);
    expect(manifestProblems(only(own({ file: "nowhere.svg" })), fixtureScene, () => false).join()).toMatch(/nowhere.svg does not exist/);
  });
});
