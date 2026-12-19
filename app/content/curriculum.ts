/**
 * The format of a plan (contracts/plan-format.md), the check that a value keeps it, and the way a
 * plan goes into and out of its row in the vault. One format serves the curricula of Merlin, the
 * plans a student builds, the plans a teacher passes on and the plan files. A plan names modules by
 * their id only; it holds no content and nothing about a student.
 *
 * An unknown module id is no mistake: it is counted and said before the plan is taken over. The graph
 * of skills cannot get a cycle from a plan, because a plan adds no edge to it; the library is checked
 * for cycles when it is loaded (`index.ts`).
 */
import * as v from "valibot";
import type { plans } from "~/database/schemas";

export const PLAN_FORMAT = "merlin-plan/1";
/** What an invitation of haex-vault carries at most (research.md R9). */
export const MAX_SHARED_BYTES = 4096;

export type PlanRow = typeof plans.$inferSelect;
export type PlanOrigin = PlanRow["origin"];

// ---------------------------------------------------------------- the form

const text = (min: number, max: number) => v.pipe(v.string(), v.minLength(min), v.maxLength(max));
const moduleId = v.pipe(v.string(), v.minLength(1), v.maxLength(100));
const wholeFrom1 = v.pipe(v.number(), v.integer(), v.minValue(1));

const day = v.pipe(
  v.string(),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, "must be a day like 2027-03-01"),
  v.check((value) => {
    const [year, month, date] = value.split("-").map(Number) as [number, number, number];
    const parsed = new Date(Date.UTC(year, month - 1, date));
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === date;
  }, "must be a day that exists"),
);

const choiceSchema = v.object({ title: text(1, 80), modules: v.array(moduleId) });

const stageSchema = v.pipe(
  v.object({
    title: text(1, 80),
    hours: v.optional(wholeFrom1),
    modules: v.optional(v.array(moduleId)),
    optional: v.optional(v.pipe(v.array(moduleId), v.maxLength(2, "a stage has at most two detours"))),
    choices: v.optional(v.array(choiceSchema)),
  }),
  v.rawCheck(({ dataset, addIssue }) => {
    if (dataset.typed && dataset.value.modules === undefined && dataset.value.choices === undefined) addIssue({ message: "needs modules, or choices" });
  }),
  // A stage without modules in its own list says so with an empty list; the rest of the code can rely on it.
  v.transform((stage) => ({ ...stage, modules: stage.modules ?? [] })),
);

const contextSchema = v.object({
  subject: v.optional(text(1, 40)),
  region: v.optional(text(1, 40)),
  schoolType: v.optional(text(1, 40)),
  grade: v.optional(wholeFrom1),
  curriculumRef: v.optional(text(1, 300)),
});

const planSchema = v.object({
  format: v.literal(PLAN_FORMAT),
  id: v.pipe(v.string(), v.regex(/^[a-z0-9-]{1,64}$/, "must be 1 to 64 characters: lower case letters, digits and hyphens")),
  version: wholeFrom1,
  title: text(1, 120),
  license: v.pipe(v.string(), v.regex(/^[A-Za-z0-9][A-Za-z0-9.+-]*( (AND|OR|WITH) [A-Za-z0-9][A-Za-z0-9.+-]*)*$/, "must be an SPDX license identifier")),
  context: v.optional(contextSchema),
  date: v.optional(v.nullable(day)),
  stages: v.pipe(v.array(stageSchema), v.minLength(1), v.maxLength(12)),
});

export type Stage = v.InferOutput<typeof stageSchema>;
export type Plan = Omit<v.InferOutput<typeof planSchema>, "date"> & { date?: string };

// ---------------------------------------------------------------- the check

export type PlanErrorCode = "invalid" | "newer_format" | "too_large";

/** A value that is no plan Merlin takes. `issues` lists every problem as `path: message`; `code` lets the page say it in its own words. */
export class PlanError extends Error {
  readonly code: PlanErrorCode;
  readonly issues: readonly string[];

  constructor(code: PlanErrorCode, message: string, issues: readonly string[] = [message]) {
    super(message);
    this.name = "PlanError";
    this.code = code;
    this.issues = issues;
  }
}

const NEWER = "Dieser Plan stammt aus einer neueren Merlin-Version";
const TOO_LARGE = "Der Plan ist zu groß zum Weitergeben (höchstens etwa 60 Module)";

/** The modules named more than once, over stages, detours and choices. Looks at the raw value, so it also finds them next to other mistakes. */
function repeatedModules(value: unknown): string[] {
  const stages = typeof value === "object" && value !== null ? (value as { stages?: unknown }).stages : undefined;
  if (!Array.isArray(stages)) return [];
  const list = (item: unknown): string[] => (Array.isArray(item) ? item.filter((entry): entry is string => typeof entry === "string") : []);
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const stage of stages as { modules?: unknown; optional?: unknown; choices?: unknown }[]) {
    const choices = Array.isArray(stage?.choices) ? (stage.choices as { modules?: unknown }[]).flatMap((choice) => list(choice?.modules)) : [];
    for (const id of [...list(stage?.modules), ...list(stage?.optional), ...choices]) {
      if (seen.has(id)) repeated.add(id);
      seen.add(id);
    }
  }
  return [...repeated].map((id) => `stages: module ${id} is in the plan twice`);
}

/** Check a value and give the plan, or throw a `PlanError` with all the reasons. Nothing is taken over from a value that fails (FR-042). */
export function parsePlan(value: unknown): Plan {
  const format = typeof value === "object" && value !== null ? (value as { format?: unknown }).format : undefined;
  if (typeof format === "string" && format !== PLAN_FORMAT && /^merlin-plan\/\d+$/.test(format)) {
    throw new PlanError("newer_format", NEWER, [`format: ${NEWER}`]);
  }
  const result = v.safeParse(planSchema, value);
  const issues = [...(result.issues ?? []).map((issue) => `${v.getDotPath(issue) ?? "(root)"}: ${issue.message}`), ...repeatedModules(value)];
  if (!result.success || issues.length > 0) throw new PlanError("invalid", `The plan does not keep the format:\n${issues.join("\n")}`, issues);
  const { date, ...rest } = result.output!;
  return date === null || date === undefined ? rest : { ...rest, date };
}

/** Every module id of a plan, in the order of the plan: the main line, the detours, then the groups of choices. */
export const moduleIdsOf = (plan: Plan): string[] =>
  plan.stages.flatMap((stage) => [...stage.modules, ...(stage.optional ?? []), ...(stage.choices ?? []).flatMap((choice) => choice.modules)]);

/** The plan as compact JSON for an invitation or a file. A plan above 4096 bytes is refused with the reason. */
export function serializePlan(plan: Plan): string {
  const json = JSON.stringify(plan);
  if (new TextEncoder().encode(json).length > MAX_SHARED_BYTES) throw new PlanError("too_large", TOO_LARGE);
  return json;
}

// ---------------------------------------------------------------- rows

export interface RowInfo {
  readonly origin: PlanOrigin;
  /** The time of this write; the logic has no clock of its own. */
  readonly now: number;
  /** "Für meine Klasse": only a plan of its author (`self`) can be one. */
  readonly forClass?: boolean;
  readonly senderName?: string;
  readonly senderContactId?: string;
  readonly createdAt?: number;
  readonly archivedAt?: number | null;
}

/** The row of a plan: head in its own columns, `context` and `stages` in `entries_json` (plan-format.md section 5). */
export function toRow(plan: Plan, info: RowInfo): PlanRow {
  const fromContact = info.origin === "contact";
  return {
    id: plan.id,
    version: plan.version,
    title: plan.title,
    origin: info.origin,
    senderName: fromContact ? (info.senderName ?? null) : null,
    senderContactId: fromContact ? (info.senderContactId ?? null) : null,
    license: plan.license,
    date: plan.date ?? null,
    entriesJson: JSON.stringify({ ...(plan.context ? { context: plan.context } : {}), stages: plan.stages }),
    createdAt: info.createdAt ?? info.now,
    updatedAt: info.now,
    forClass: info.origin === "self" && info.forClass === true,
    archivedAt: info.archivedAt ?? null,
  };
}

/** The plan of a row. The body is checked again: a row can come from another device. */
export function toPlan(row: PlanRow): Plan {
  const entries = JSON.parse(row.entriesJson) as Record<string, unknown>;
  return parsePlan({ format: PLAN_FORMAT, id: row.id, version: row.version, title: row.title, license: row.license, date: row.date, ...entries });
}
