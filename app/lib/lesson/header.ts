/**
 * What a unit puts into the header of the vault window (haex-vault spec 090): the way back to the
 * overview, the title of the unit and the six phases as a row to choose from. Pure: it builds the
 * description and reads the events; `useWindowHeader` hands it to the host. Where the host has no
 * header, the same facts are drawn inside the page (`LessonSteps`).
 */
import type { HeaderDescription, HeaderEvent } from "@haex-space/vault-sdk";
import { PHASE_KINDS } from "./flow";

export const OVERVIEW_ID = "overview";
export const PHASES_ID = "phases";
const OPTION_PREFIX = "phase-";

/** The words the header shows, already in the language of the student. */
export interface HeaderTexts {
  /** The button back to the overview. */
  overview: string;
  /** The title of the unit. */
  title: string;
  /** The name of the row of phases, for a screen reader. */
  phasesLabel: string;
  /** One name for each phase, in the order of `PHASE_KINDS`. */
  phases: readonly string[];
}

export const optionIdOfPhase = (index: number): string => `${OPTION_PREFIX}${index}`;

/** The phase an option id names, or `null` for anything else. */
export function phaseOfOption(id: unknown): number | null {
  if (typeof id !== "string" || !id.startsWith(OPTION_PREFIX)) return null;
  const index = Number(id.slice(OPTION_PREFIX.length));
  return Number.isInteger(index) && index >= 0 && index < PHASE_KINDS.length ? index : null;
}

/**
 * The header for a unit. `current` is the index of the phase the student is in, or `null` when the
 * unit is finished: then only the way back stays, because there is no phase left to choose.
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
              id: PHASES_ID,
              label: texts.phasesLabel,
              options: PHASE_KINDS.map((_kind, index) => ({ id: optionIdOfPhase(index), label: texts.phases[index] ?? "" })),
              selected: optionIdOfPhase(current),
              collapse: { form: "keep" },
            },
          ],
  };
}

/** What the student did in the header: back to the overview, or a phase of the unit. */
export type HeaderAction = { kind: "overview" } | { kind: "phase"; index: number };

export function actionOfEvent(event: HeaderEvent): HeaderAction | null {
  if (event.id === OVERVIEW_ID && event.kind === "click") return { kind: "overview" };
  if (event.id === PHASES_ID && event.kind === "select") {
    const index = phaseOfOption(event.value);
    return index === null ? null : { kind: "phase", index };
  }
  return null;
}
