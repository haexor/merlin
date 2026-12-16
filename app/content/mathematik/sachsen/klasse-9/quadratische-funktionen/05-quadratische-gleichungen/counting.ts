/**
 * The task types of Quadratische Gleichungen without a solution path: the numbers p, q and D of an
 * equation (the gaps of the p-q formula, with immediate feedback), and the number of solutions from
 * the sign of D. The number of solutions is where "D < 0" and "D ≤ 0" are told apart (FR-025).
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import type { ErrorMatch } from "~/lib/checker/errors";
import { createRandom } from "~/lib/tasks/random";
import { boxErrors } from "./errors";
import { drawPq, GOAL, modeOf, poly, pqOf, valuesOf, type Mode } from "./equations";

const properties: TaskProperty[] = [
  { id: "p-even-and-not-zero", description: "p is even and not 0, so D is a whole number", holds: (task) => (task.values.p ?? 1) % 2 === 0 && task.values.p !== 0 },
  { id: "q-not-zero", description: "q is not 0, so the numbers of wrong answers never coincide with the right one", holds: (task) => task.values.q !== 0 && Number.isInteger(task.values.q) },
  { id: "d-matches", description: "d is (p/2)^2 - q", holds: (task) => task.values.d === ((task.values.p ?? 0) / 2) ** 2 - (task.values.q ?? 0) },
];

const PARAMETERS = { p: { min: -18, max: 18, step: 2 }, q: { min: -81, max: 81, step: 1 } };

// ------------------------------------------------------------------ p, q and D

const pqWerte: TaskType = {
  id: "quadgl-pq-werte",
  goalId: GOAL,
  kind: "recall",
  aids: "none",
  answerForm: "numbers",
  parameters: PARAMETERS,
  hints: [
    "Die Gleichung hat die Form $x^2 + px + q = 0$. $p$ ist die Zahl vor dem $x$, $q$ die Zahl am Ende, jeweils mit Vorzeichen.",
    "$D$ berechnest du mit $D = (p/2)^2 - q$. Setze $p$ und $q$ mit ihrem Vorzeichen ein, auch wenn $q$ negativ ist.",
    "Die Musterlösung zeigt die Schritte: erst $p$ und $q$ ablesen, dann $p$ halbieren, quadrieren und $q$ abziehen.",
  ],
  typicalErrors: boxErrors,
  properties,
  generate: (seed): Task => {
    const pq = drawPq(createRandom(seed), modeOf(seed));
    return {
      typeId: "quadgl-pq-werte",
      seed,
      values: valuesOf(pq),
      statement: `Gegeben ist $${poly(1, pq.p, pq.q)} = 0$. Bestimme $p$, $q$ und die Diskriminante $D = (p/2)^2 - q$.`,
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
      correct: `$p = ${pq.p}$, $q = ${pq.q}$ und $D = ${pq.d}$.`,
      context: { variables: [] },
      fields: { p: String(pq.p), q: String(pq.q), d: String(pq.d) },
      modelSteps: [
        `Aus $${poly(1, pq.p, pq.q)} = 0$ liest man $p = ${pq.p}$ und $q = ${pq.q}$ ab.`,
        `$p/2 = ${pq.p / 2}$ und $(p/2)^2 = ${(pq.p / 2) ** 2}$.`,
        `$D = (p/2)^2 - q = ${(pq.p / 2) ** 2} - ${pq.q < 0 ? `(${pq.q})` : pq.q} = ${pq.d}$.`,
      ],
    };
  },
};

// ------------------------------------------------------------------ the number of solutions

const OPTIONS = [
  { id: "keine", text: "Keine Lösung" },
  { id: "eine", text: "Genau eine Lösung" },
  { id: "zwei", text: "Zwei Lösungen" },
] as const;
type OptionId = (typeof OPTIONS)[number]["id"];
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
const WRONG: Record<Mode, Partial<Record<OptionId, ErrorMatch>>> = {
  none: {
    eine: { id: "d-negativ-eine", label: "Bei D < 0 genau eine Lösung angenommen", hint: "Prüfe, was $D < 0$ heißt: Es gibt keine Zahl, deren Quadrat negativ ist, also auch keine Wurzel aus $D$. Dann gibt es keine Lösung." },
    zwei: { id: "d-negativ-wurzel", label: "Das Vorzeichen von D nicht beachtet", hint: "Prüfe das Vorzeichen von $D$: Ist $D$ negativ, gibt es keine Wurzel aus $D$ und damit keine Lösung." },
  },
  one: {
    keine: { id: "d-null-keine-loesung", label: "D = 0 als „keine Lösung“ gedeutet (D ≤ 0 statt D < 0)", hint: "Prüfe, wann es keine Lösung gibt: nur bei $D < 0$. Bei $D = 0$ ist $√D = 0$, und es bleibt genau eine Lösung, $x = -p/2$." },
    zwei: { id: "d-null-zwei", label: "Bei D = 0 wegen des Plus und Minus zwei Lösungen angenommen", hint: "Prüfe die beiden Lösungen $-p/2 + √D$ und $-p/2 - √D$: Für $D = 0$ ist $√D = 0$, beide Ausdrücke ergeben dieselbe Zahl." },
  },
  two: {
    keine: { id: "d-positiv-keine", label: "Bei D > 0 keine Lösung angenommen", hint: "Prüfe $D$ noch einmal: Vor $q$ steht in $D = (p/2)^2 - q$ ein Minus. Ist $D$ positiv, hat die Gleichung zwei Lösungen." },
    eine: { id: "fehlendes-plusminus", label: "Nur eine der beiden Lösungen gezählt", hint: "Prüfe die Formel: Vor der Wurzel stehen $+$ und $-$. Ist $D > 0$, geben beide Vorzeichen verschiedene Lösungen." },
  },
};

const anzahl: TaskType = {
  id: "quadgl-anzahl-loesungen",
  goalId: GOAL,
  kind: "recall",
  aids: "none",
  answerForm: "choice",
  parameters: PARAMETERS,
  hints: [
    "Die Anzahl der Lösungen hängt vom Vorzeichen von $D = (p/2)^2 - q$ ab. Berechne zuerst $D$.",
    "Bei $D < 0$ gibt es keine Lösung, bei $D = 0$ genau eine und bei $D > 0$ zwei. Welcher Fall liegt vor?",
    "Die Musterlösung rechnet $D$ aus und ordnet es einem der drei Fälle zu.",
  ],
  typicalErrors: [],
  properties,
  generate: (seed): Task => {
    const pq = drawPq(createRandom(seed), modeOf(seed));
    return {
      typeId: "quadgl-anzahl-loesungen",
      seed,
      values: valuesOf(pq),
      statement: `Wie viele Lösungen hat die Gleichung $${poly(1, pq.p, pq.q)} = 0$?`,
      options: shuffled(OPTIONS, seed).map((option) => ({ id: option.id, text: option.text })),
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
        `Aus $${poly(1, pq.p, pq.q)} = 0$ liest man $p = ${pq.p}$ und $q = ${pq.q}$ ab.`,
        `$D = (p/2)^2 - q = ${pq.d}$.`,
        pq.mode === "none" ? "Es ist $D < 0$, also gibt es keine Lösung." : pq.mode === "one" ? "Es ist $D = 0$, also gibt es genau eine Lösung, $x = -p/2$." : "Es ist $D > 0$, also gibt es zwei Lösungen.",
      ],
    };
  },
};

export const countingTypes: readonly TaskType[] = [pqWerte, anzahl];
