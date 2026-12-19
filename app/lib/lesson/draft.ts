/**
 * What is saved of a run in `unit_runs.draft_json` (data-model.md section 2, FR-014): the base seed the
 * tasks of this run were made from, and per task what the student has typed and how far the help
 * ladder and the submissions are. It is work in progress, not learning record. It is read back from
 * the database, so it is checked at the boundary; anything that is not a valid draft is taken as no
 * draft, and the page starts the task again instead of failing.
 */
import * as v from "valibot";
import type { TaskProgress } from "./flow";
import { pathDraftSchema, type PathDraft } from "./pathDraft";

/** The answer as typed: the text of a single answer, or the text of each named box. */
export type DraftAnswer = string | Readonly<Record<string, string>>;

export interface TaskDraft {
  readonly answer: DraftAnswer;
  /** For a task with a solution path: the pages, the lines and the answer sentence. `answer` is then empty. */
  readonly path?: PathDraft;
  readonly progress: TaskProgress;
  /** The task is done: its attempt is written and the student only reads the feedback. */
  readonly finished: boolean;
}

export interface RunDraft {
  /** The tasks of the run are made from this seed plus their number, so that a resumed run has the same tasks. */
  readonly baseSeed: number;
  readonly tasks: Readonly<Record<string, TaskDraft>>;
}

const draftSchema = v.object({
  baseSeed: v.pipe(v.number(), v.integer()),
  tasks: v.record(
    v.string(),
    v.object({
      answer: v.union([v.string(), v.record(v.string(), v.string())]),
      path: v.optional(pathDraftSchema),
      progress: v.object({
        helpLevel: v.picklist([0, 1, 2, 3]),
        submissions: v.pipe(v.number(), v.integer(), v.minValue(0)),
        gaveUp: v.boolean(),
      }),
      finished: v.boolean(),
    }),
  ),
});

/** The key of a task in a run: the phase and its place in the phase. */
export const taskKey = (phase: number, step: number): string => `${phase}:${step}`;

export const emptyDraft = (baseSeed: number): RunDraft => ({ baseSeed, tasks: {} });

/** The draft with one task put in; the draft it was given is not changed. */
export const withTask = (draft: RunDraft, key: string, task: TaskDraft): RunDraft => ({ ...draft, tasks: { ...draft.tasks, [key]: task } });

export const serializeDraft = (draft: RunDraft): string => JSON.stringify(draft);

/** The draft in `json`, or an empty draft with `fallbackSeed` when it is not a valid one. */
export function parseDraft(json: string, fallbackSeed = 0): RunDraft {
  try {
    const result = v.safeParse(draftSchema, JSON.parse(json));
    if (result.success) return result.output as RunDraft;
  } catch {
    // Not JSON: the same as no draft.
  }
  return emptyDraft(fallbackSeed);
}

/** The seed of the task at a place of a run: the run's base seed, moved by the place, so every task of a run differs and a resumed run has the same tasks. */
export const seedOf = (baseSeed: number, phase: number, step: number): number => baseSeed + phase * 10 + step;
