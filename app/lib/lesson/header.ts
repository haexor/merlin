/**
 * What a unit puts into the header of the vault window (haex-vault spec 090): the way back to the
 * overview, the title of the unit and the six steps of the module as a row to choose from. Pure: it builds the
 * description and reads the events; `useWindowHeader` hands it to the host. Where the host has no
 * header, the same facts are drawn inside the page (`LessonSteps`).
 */
import type { HeaderDescription, HeaderEvent } from "@haex-space/vault-sdk";
import { MODULE_STEPS } from "./flow";

export const OVERVIEW_ID = "overview";
export const STEPS_ID = "steps";
const OPTION_PREFIX = "step-";

/** The words the header shows, already in the language of the student. */
export interface HeaderTexts {
  /** The button back to the overview. */
  overview: string;
  /** The title of the unit. */
  title: string;
  /** The name of the row of steps, for a screen reader. */
  stepsLabel: string;
  /** One name for each step, in the order of `MODULE_STEPS`. */
  steps: readonly string[];
}

export const optionIdOfStep = (index: number): string => `${OPTION_PREFIX}${index}`;

/** The step an option id names, or `null` for anything else. */
export function stepOfOption(id: unknown): number | null {
  if (typeof id !== "string" || !id.startsWith(OPTION_PREFIX)) return null;
  const index = Number(id.slice(OPTION_PREFIX.length));
  return Number.isInteger(index) && index >= 0 && index < MODULE_STEPS.length ? index : null;
}

/**
 * The header for a module. `current` is the index of the step the student is in, or `null` when the
 * module is finished: then only the way back stays, because there is no step left to choose.
 */
export function lessonHeader(texts: HeaderTexts, current: number | null): HeaderDescription {
  return {
    start: [
      { type: "button", id: OVERVIEW_ID, label: texts.overview, text: `← ${texts.overview}`, collapse: { form: "keep" } },
      { type: "title", id: "title", text: texts.title, collapse: { form: "shrink", order: 0 } },
    ],
    center:
      current === null
        ? []
        : [
            {
              type: "choice",
              id: STEPS_ID,
              label: texts.stepsLabel,
              options: MODULE_STEPS.map((_kind, index) => ({ id: optionIdOfStep(index), label: texts.steps[index] ?? "" })),
              selected: optionIdOfStep(current),
              collapse: { form: "keep" },
            },
          ],
  };
}

/** What the student did in the header: back to the overview, or a step of the module. */
export type HeaderAction = { kind: "overview" } | { kind: "step"; index: number };

export function actionOfEvent(event: HeaderEvent): HeaderAction | null {
  if (event.id === OVERVIEW_ID && event.kind === "click") return { kind: "overview" };
  if (event.id === STEPS_ID && event.kind === "select") {
    const index = stepOfOption(event.value);
    return index === null ? null : { kind: "step", index };
  }
  return null;
}
