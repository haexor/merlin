/**
 * The task types of Quadratische Gleichungen without a solution path: the numbers p, q and D of an
 * equation (the gaps of the p-q formula, with immediate feedback), and the number of solutions from
 * the sign of D. The number of solutions is where "D < 0" and "D ≤ 0" are told apart (FR-025).
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import type { ErrorMatch } from "~/lib/checker/errors";
import { localized } from "~/content/text";
import { createRandom } from "~/lib/tasks/random";
import { boxErrors } from "./errors";
import { bracketed, drawPq, SKILL, modeOf, poly, pqOf, valuesOf, type Mode } from "./equations";
import { errorTexts, hintsOf, t } from "./texts";

const properties: TaskProperty[] = [
  { id: "p-even-and-not-zero", description: "p is even and not 0, so D is a whole number", holds: (task) => (task.values.p ?? 1) % 2 === 0 && task.values.p !== 0 },
  { id: "q-not-zero", description: "q is not 0, so the numbers of wrong answers never coincide with the right one", holds: (task) => task.values.q !== 0 && Number.isInteger(task.values.q) },
  { id: "d-matches", description: "d is (p/2)^2 - q", holds: (task) => task.values.d === ((task.values.p ?? 0) / 2) ** 2 - (task.values.q ?? 0) },
];

const PARAMETERS = { p: { min: -18, max: 18, step: 2 }, q: { min: -81, max: 81, step: 1 } };

// ------------------------------------------------------------------ p, q and D

const pqWerte: TaskType = localized((): TaskType => ({
    id: "quadgl-pq-werte",
    skillId: SKILL,
    kind: "recall",
    aids: "none",
    answerForm: "numbers",
    parameters: PARAMETERS,
    hints: hintsOf("pq-werte"),
    typicalErrors: boxErrors,
    properties,
    generate: (seed): Task => {
      const pq = drawPq(createRandom(seed), modeOf(seed));
      return {
        typeId: "quadgl-pq-werte",
        seed,
        values: valuesOf(pq),
        statement: t("task.pq-werte.statement", { equation: poly(1, pq.p, pq.q) }),
        fields: [
          { id: "p", label: "p" },
          { id: "q", label: "q" },
          { id: "d", label: "D" },
        ],
      };
    },
    solve: (task): Solution => {
      const pq = pqOf(task);
      return {
        correct: t("task.pq-werte.correct", { p: pq.p, q: pq.q, d: pq.d }),
        context: { variables: [] },
        fields: { p: String(pq.p), q: String(pq.q), d: String(pq.d) },
        modelSteps: [
          t("task.read-pq", { equation: poly(1, pq.p, pq.q), p: pq.p, q: pq.q }),
          t("task.pq-werte.step.2", { half: pq.p / 2, square: (pq.p / 2) ** 2 }),
          t("task.pq-werte.step.3", { square: (pq.p / 2) ** 2, q: bracketed(pq.q), d: pq.d }),
        ],
      };
    },
}));

// --------------------------------------------------------------- the number of solutions

const OPTIONS = ["keine", "eine", "zwei"] as const;
type OptionId = (typeof OPTIONS)[number];
const answerOf = (mode: Mode): OptionId => (mode === "none" ? "keine" : mode === "one" ? "eine" : "zwei");

/** The options in an order that depends on the seed (a Fisher-Yates shuffle). */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = createRandom(seed + 4_241);
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = random.int(0, index);
    [result[index], result[other]] = [result[other] as T, result[index] as T];
  }
  return result;
}

/** What the student most likely did who chose this option, by the case that applies. */
const WRONG: Record<Mode, Partial<Record<OptionId, ErrorMatch>>> = localized(() => ({
  none: {
    eine: errorTexts("count", "d-negativ-eine"),
    zwei: errorTexts("count", "d-negativ-wurzel"),
  },
  one: {
    keine: errorTexts("pq", "d-null-keine-loesung"),
    zwei: errorTexts("count", "d-null-zwei"),
  },
  two: {
    keine: errorTexts("count", "d-positiv-keine"),
    eine: errorTexts("count", "fehlendes-plusminus"),
  },
}));

const anzahl: TaskType = localized((): TaskType => ({
    id: "quadgl-anzahl-loesungen",
    skillId: SKILL,
    kind: "recall",
    aids: "none",
    answerForm: "choice",
    parameters: PARAMETERS,
    hints: hintsOf("anzahl"),
    typicalErrors: [],
    properties,
    generate: (seed): Task => {
      const pq = drawPq(createRandom(seed), modeOf(seed));
      return {
        typeId: "quadgl-anzahl-loesungen",
        seed,
        values: valuesOf(pq),
        statement: t("task.anzahl.statement", { equation: poly(1, pq.p, pq.q) }),
        options: shuffled(OPTIONS, seed).map((id) => ({ id, text: t(`task.anzahl.option.${id}`) })),
      };
    },
    solve: (task): Solution => {
      const pq = pqOf(task);
      const choiceErrors: Record<string, ErrorMatch> = {};
      for (const [option, error] of Object.entries(WRONG[pq.mode])) if (error) choiceErrors[option] = error;
      return {
        correct: answerOf(pq.mode),
        context: { variables: [] },
        choiceErrors,
        modelSteps: [
          t("task.read-pq", { equation: poly(1, pq.p, pq.q), p: pq.p, q: pq.q }),
          t("task.anzahl.step.2", { d: pq.d }),
          t(`task.anzahl.step.3.${pq.mode}`),
        ],
      };
    },
}));

export const countingTypes: readonly TaskType[] = [pqWerte, anzahl];
