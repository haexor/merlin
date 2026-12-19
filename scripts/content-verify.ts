/**
 * `pnpm content:verify`: the release gate (contracts/content-format.md section 4). Loads all
 * content, runs the checks of `verify.ts` on every task type and, only when all pass, writes the
 * hash of each type to `app/content/verified.json`. Runs with plain Node; the sources are loaded
 * through Vite, so the aliases and the file search of the app work as they do in the build.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

interface Loaded {
  index: { content: { allTaskTypes: readonly Type[]; allUnits: readonly UnitLike[] } };
  style: { styleProblemsOfUnit(unit: UnitLike): readonly { where: string; message: string }[] };
  understanding: { understandingProblemsOfUnit(unit: UnitLike, types: readonly Type[]): readonly string[] };
  hash: { contentHash(type: Type): string };
  verify: { verifyTaskType(type: Type): { typeId: string; variants: number; distinct: number; problems: readonly string[] } };
}
type Type = { readonly id: string };
type UnitLike = { readonly id: string };

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const verifiedFile = resolve(root, "app/content/verified.json");

async function load(): Promise<{ loaded: Loaded; close(): Promise<void> }> {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { "~~": root, "~": resolve(root, "app"), "@": resolve(root, "app") } },
  });
  const [index, hash, verify, style, understanding] = await Promise.all([
    server.ssrLoadModule("/app/content/index.ts"),
    server.ssrLoadModule("/app/content/hash.ts"),
    server.ssrLoadModule("/scripts/verify.ts"),
    server.ssrLoadModule("/app/content/style.ts"),
    server.ssrLoadModule("/app/content/understanding.ts"),
  ]);
  return { loaded: { index, hash, verify, style, understanding } as unknown as Loaded, close: () => server.close() };
}

async function main(): Promise<number> {
  const { loaded, close } = await load();
  try {
    const types = loaded.index.content.allTaskTypes;
    const reports = types.map((type) => loaded.verify.verifyTaskType(type));
    const failed = reports.filter((report) => report.problems.length > 0);
    for (const report of reports) {
      const state = report.problems.length === 0 ? "ok" : "FAILED";
      console.log(`${state}  ${report.typeId}: ${report.variants} variants, ${report.distinct} different`);
      for (const problem of report.problems) console.log(`      ${problem}`);
    }
    // The tone and the understanding of the texts (FR-046, FR-047): a unit that breaks them does not pass the gate either.
    const textProblems = loaded.index.content.allUnits.flatMap((unit) => [
      ...loaded.style.styleProblemsOfUnit(unit).map((problem) => `${unit.id} ${problem.where}: ${problem.message}`),
      ...loaded.understanding.understandingProblemsOfUnit(unit, types),
    ]);
    for (const problem of textProblems) console.log(`FAILED  ${problem}`);
    if (textProblems.length > 0) {
      console.error(`\n${textProblems.length} problems in the texts. verified.json was not changed.`);
      return 1;
    }
    if (failed.length > 0) {
      console.error(`\n${failed.length} of ${reports.length} task types failed. verified.json was not changed.`);
      return 1;
    }
    const entries = types.map((type) => [type.id, loaded.hash.contentHash(type)] as const).sort(([left], [right]) => (left < right ? -1 : 1));
    mkdirSync(dirname(verifiedFile), { recursive: true });
    writeFileSync(verifiedFile, `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`);
    console.log(`\n${types.length} task types verified, hashes written to app/content/verified.json.`);
    return 0;
  } finally {
    await close();
  }
}

process.exitCode = await main();
