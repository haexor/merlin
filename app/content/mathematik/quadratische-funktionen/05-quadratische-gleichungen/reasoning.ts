/**
 * The task type of unit 5 that asks for a reason (FR-047): an equation has no solution, and the
 * student chooses the reason that holds. The three other reasons each break one step of the
 * thinking: they take the sign of D for a sign of the solution, they blame a missing number in front
 * of x², or they blame a positive q. The numbers are those of an equation with D < 0.
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import type { ErrorMatch } from "~/lib/checker/errors";
import { localized } from "~/content/text";
import { createRandom } from "~/lib/tasks/random";
import { drawPq, SKILL, poly, pqOf, valuesOf } from "./equations";
import { errorTexts, hintsOf, t } from "./texts";

const OPTIONS = ["richtig", "loesung-negativ", "kein-faktor", "q-positiv"] as const;
type OptionId = (typeof OPTIONS)[number];

const properties: TaskProperty[] = [
  { id: "d-negative", description: "D is below 0, so the equation really has no solution", holds: (task) => (task.values.d ?? 0) < 0 },
  { id: "p-even-and-not-zero", description: "p is even and not 0, so D is a whole number", holds: (task) => (task.values.p ?? 1) % 2 === 0 && task.values.p !== 0 },
];

const WRONG: Record<Exclude<OptionId, "richtig">, ErrorMatch> = localized(() => ({
  "loesung-negativ": errorTexts("reason", "d-negativ-loesung-negativ"),
  "kein-faktor": errorTexts("reason", "faktor-vor-x-quadrat"),
  "q-positiv": errorTexts("reason", "q-positiv-nie"),
}));

/** The options in an order that depends on the seed (a Fisher-Yates shuffle). */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = createRandom(seed + 6_101);
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = random.int(0, index);
    [result[index], result[other]] = [result[other] as T, result[index] as T];
  }
  return result;
}

const textOf = (id: OptionId, d: number, q: number): string => t(`task.warum.option.${id}`, { d, q });

export const warum: TaskType = localized((): TaskType => ({
    id: "quadgl-warum-keine-loesung",
    skillId: SKILL,
    kind: "deepening",
    aids: "none",
    answerForm: "choice",
    parameters: { p: { min: -18, max: 18, step: 2 }, q: { min: -81, max: 81, step: 1 } },
    hints: hintsOf("warum"),
    typicalErrors: [],
    properties,
    generate: (seed): Task => {
      const pq = drawPq(createRandom(seed), "none");
      const d = pq.d;
      return {
        typeId: "quadgl-warum-keine-loesung",
        seed,
        values: valuesOf(pq),
        statement: t("task.warum.statement", { equation: poly(1, pq.p, pq.q) }),
        options: shuffled(OPTIONS, seed).map((id) => ({ id, text: textOf(id, d, pq.q) })),
      };
    },
    solve: (task): Solution => {
      const pq = pqOf(task);
      return {
        correct: "richtig",
        context: { variables: [] },
        choiceErrors: { ...WRONG },
        modelSteps: [
          t("task.read-pq", { equation: poly(1, pq.p, pq.q), p: pq.p, q: pq.q }),
          t("task.warum.step.2", { d: pq.d }),
          t("task.warum.step.3"),
        ],
      };
    },
}));
