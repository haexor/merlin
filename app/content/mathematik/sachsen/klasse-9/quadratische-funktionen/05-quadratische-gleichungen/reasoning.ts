/**
 * The task type of unit 5 that asks for a reason (FR-047): an equation has no solution, and the
 * student chooses the reason that holds. The three other reasons each break one step of the
 * thinking: they take the sign of D for a sign of the solution, they blame a missing number in front
 * of x², or they blame a positive q. The numbers are those of an equation with D < 0.
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import type { ErrorMatch } from "~/lib/checker/errors";
import { createRandom } from "~/lib/tasks/random";
import { drawPq, GOAL, poly, pqOf, valuesOf } from "./equations";

const OPTIONS = ["richtig", "loesung-negativ", "kein-faktor", "q-positiv"] as const;
type OptionId = (typeof OPTIONS)[number];

const properties: TaskProperty[] = [
  { id: "d-negative", description: "D is below 0, so the equation really has no solution", holds: (task) => (task.values.d ?? 0) < 0 },
  { id: "p-even-and-not-zero", description: "p is even and not 0, so D is a whole number", holds: (task) => (task.values.p ?? 1) % 2 === 0 && task.values.p !== 0 },
];

const WRONG: Record<Exclude<OptionId, "richtig">, ErrorMatch> = {
  "loesung-negativ": {
    id: "d-negativ-loesung-negativ",
    label: "D < 0 als negative Lösung gedeutet",
    hint: "Prüfe, wofür $D$ steht: $D$ steht unter der Wurzel. Aus einer negativen Zahl lässt sich keine Wurzel ziehen, also gibt es keine Lösung, auch keine negative.",
  },
  "kein-faktor": {
    id: "faktor-vor-x-quadrat",
    label: "Fehlenden Faktor vor $x^2$ als Grund genommen",
    hint: "Prüfe, was vor $x^2$ steht: Die Zahl 1 braucht man nicht zu schreiben. Die p-q-Formel gilt gerade dann, und der Grund steckt in $D$.",
  },
  "q-positiv": {
    id: "q-positiv-nie",
    label: "Positives q als Grund genommen",
    hint: "Prüfe, ob ein positives $q$ immer keine Lösung bedeutet: Bei $x^2 - 6x + 5 = 0$ ist $q = 5$ und es gibt zwei Lösungen. Entscheidend ist das Vorzeichen von $D$.",
  },
};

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

const textOf = (id: OptionId, d: number, q: number): string => {
  switch (id) {
    case "richtig":
      return `$D = ${d}$ ist kleiner als null, und aus einer negativen Zahl lässt sich keine Wurzel ziehen.`;
    case "loesung-negativ":
      return `$D = ${d}$ ist kleiner als null, also ist die Lösung eine negative Zahl.`;
    case "kein-faktor":
      return "Vor dem $x^2$ steht keine Zahl, deshalb gibt es keine Lösung.";
    case "q-positiv":
      return `$q = ${q}$ ist positiv, und dann gibt es nie eine Lösung.`;
  }
};

export const warum: TaskType = {
  id: "quadgl-warum-keine-loesung",
  goalId: GOAL,
  kind: "deepening",
  aids: "none",
  answerForm: "choice",
  parameters: { p: { min: -18, max: 18, step: 2 }, q: { min: -81, max: 81, step: 1 } },
  hints: [
    "Berechne zuerst $D = (p/2)^2 - q$. Was ist das Besondere an dem Ergebnis?",
    "$D$ steht in der Formel unter der Wurzel. Welche Zahlen haben eine Wurzel, und welche nicht?",
    "Die Musterlösung rechnet $D$ aus und sagt, was ein negatives $D$ für die Wurzel und damit für die Lösungen heißt.",
  ],
  typicalErrors: [],
  properties,
  generate: (seed): Task => {
    const pq = drawPq(createRandom(seed), "none");
    const d = pq.d;
    return {
      typeId: "quadgl-warum-keine-loesung",
      seed,
      values: valuesOf(pq),
      statement: `Die Gleichung $${poly(1, pq.p, pq.q)} = 0$ hat keine Lösung. Welche Begründung stimmt?`,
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
        `Aus $${poly(1, pq.p, pq.q)} = 0$ liest man $p = ${pq.p}$ und $q = ${pq.q}$ ab.`,
        `$D = (p/2)^2 - q = ${pq.d}$ ist kleiner als null.`,
        "In der Formel steht $D$ unter der Wurzel. Aus einer negativen Zahl lässt sich keine Wurzel ziehen, also gibt es keine Lösung.",
      ],
    };
  },
};
