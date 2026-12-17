/**
 * The manifest of the pictures of the scenes (`app/assets/scenes/manifest.json`; DESIGN.md section
 * 10): every symbol a scene draws, with its source, author, licence and a text alternative. Only
 * symbols that a scene uses are listed. A picture from somewhere else may be used only under a
 * licence from `ALLOWED_LICENCES`; the project's own shapes carry a placeholder until the project
 * has chosen its licence (there is no licence file in the repository yet).
 */
import type { SceneContract } from "./contract";

/** CC0, public domain, MIT, ISC, BSD and CC BY; share-alike and non-commercial only after a decision. */
export const ALLOWED_LICENCES: readonly RegExp[] = [
  /^CC0(?: 1\.0)?$/,
  /^(?:public domain|gemeinfrei)$/i,
  /^MIT$/,
  /^ISC$/,
  /^BSD(?:-[23]-Clause)?$/,
  /^CC BY(?: \d\.\d)?$/,
];

/** What an own shape carries until the project has a licence. */
export const OWN_LICENCE_PENDING = "projekteigen, Lizenz folgt";

export interface ManifestSymbol {
  readonly symbol: string;
  /** `own`: drawn for this project; `third-party`: taken from elsewhere, then the licence must be an allowed one. */
  readonly origin: "own" | "third-party";
  /** Where it is drawn or kept in the repository. */
  readonly file?: string;
  readonly source: string;
  readonly author: string;
  readonly licence: string;
  readonly alt: { readonly de: string; readonly en: string };
  /** The ids of the scenes that use it. */
  readonly usedBy: readonly string[];
}

export interface Manifest {
  readonly symbols: readonly ManifestSymbol[];
}

const blank = (value: unknown): boolean => typeof value !== "string" || value.trim() === "";

/** What is wrong with a manifest, one sentence each, held against the scenes that exist. */
export function manifestProblems(manifest: Manifest, scenes: readonly Pick<SceneContract, "id" | "provenance">[], fileExists: (path: string) => boolean = () => true): string[] {
  const problems: string[] = [];
  const names = manifest.symbols.map((entry) => entry.symbol);
  for (const name of new Set(names.filter((candidate, index) => names.indexOf(candidate) !== index))) problems.push(`the symbol ${name} is listed twice`);

  for (const entry of manifest.symbols) {
    const where = `symbol ${entry.symbol}`;
    for (const field of ["symbol", "source", "author", "licence"] as const) if (blank(entry[field])) problems.push(`${where}: ${field} is missing`);
    if (blank(entry.alt?.de) || blank(entry.alt?.en)) problems.push(`${where}: the text alternative is missing in German or in English`);
    if (entry.origin !== "own" && entry.origin !== "third-party") problems.push(`${where}: origin must be own or third-party`);
    if (!blank(entry.licence)) {
      const allowed = ALLOWED_LICENCES.some((pattern) => pattern.test(entry.licence));
      if (!allowed && !(entry.origin === "own" && entry.licence === OWN_LICENCE_PENDING)) problems.push(`${where}: the licence ${entry.licence} is not an allowed one`);
    }
    if (entry.file !== undefined && !fileExists(entry.file)) problems.push(`${where}: the file ${entry.file} does not exist`);
    if (entry.usedBy.length === 0) problems.push(`${where}: no scene uses it, so it does not belong in the manifest`);
    for (const id of entry.usedBy) {
      const scene = scenes.find((candidate) => candidate.id === id);
      if (!scene) problems.push(`${where}: used by the scene ${id}, which does not exist`);
      else if (!scene.provenance.symbols.includes(entry.symbol)) problems.push(`${where}: the scene ${id} does not name it in its provenance`);
    }
  }
  for (const scene of scenes) {
    for (const name of scene.provenance.symbols) {
      if (!manifest.symbols.some((entry) => entry.symbol === name && entry.usedBy.includes(scene.id))) problems.push(`the scene ${scene.id} draws ${name}, which the manifest does not list for it`);
    }
  }
  return problems;
}
