/**
 * The task types of Quadratische Gleichungen with a solution path (FR-025, FR-029, FR-030): the
 * special cases x² = c and factoring out x, the p-q formula with the discriminant, and an equation
 * from a garden with the answer in words. Each makes its equation from a seed only. The model
 * path is the way of the notes; a student's path is judged line by line by the checker and may take
 * another way. The lines marked as gaps are left empty in the guided practice.
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import type { PathLineInput } from "~/lib/checker/path";
import { createRandom } from "~/lib/tasks/random";
import { beetErrors, factorErrors, pqErrors, pureErrors } from "./errors";
import { bracketed, drawPq, GOAL, lin, modeOf, PQ_VARIABLES, poly, pqOf, setText, valuesOf, type Pq } from "./equations";
import { isRealistic, KICKS, landingEquation, pathTerm, type Kick } from "./kick";

const FREE_PARTS = ["approach", "transformations", "result", "solutionSet"] as const;

const bounded = (name: string, min: number, max: number): TaskProperty => ({
  id: `${name}-whole-between-${min}-and-${max}`,
  description: `${name} is a whole number from ${min} to ${max}`,
  holds: (task) => Number.isInteger(task.values[name]) && (task.values[name] ?? min - 1) >= min && (task.values[name] ?? max + 1) <= max,
});

// ------------------------------------------------------------------ x² = c

const reinOf = (task: Task): { a: number; r: number; radicand: number } => {
  const { a = 1, r = 2 } = task.values;
  return { a, r, radicand: r * r };
};

const rein: TaskType = {
  id: "quadgl-rein",
  goalId: GOAL,
  kind: "procedure",
  aids: "none",
  answerForm: "path",
  parameters: { a: { min: 1, max: 5, step: 1 }, r: { min: 2, max: 9, step: 1 } },
  hints: [
    "Bring die Zahl ohne $x$ auf die andere Seite, sodass $x^2$ allein auf einer Seite steht. Danach hilft die Wurzel.",
    "Forme um, bis $x^2 =$ eine Zahl dasteht. Dann gibt es zwei Zahlen, deren Quadrat diese Zahl ist: eine positive und eine negative.",
    "Die Musterlösung zeigt die Zeilen: erst $x^2$ allein, dann die Wurzel mit beiden Vorzeichen, dann die Lösungsmenge $L$.",
  ],
  typicalErrors: pureErrors,
  properties: [bounded("a", 1, 5), bounded("r", 2, 9)],
  generate: (seed): Task => {
    const random = createRandom(seed);
    const a = random.pick([1, 1, 2, 3, 5]);
    const r = random.int(2, 9);
    return {
      typeId: "quadgl-rein",
      seed,
      values: { a, r },
      statement: `Löse die Gleichung $${poly(a, 0, -a * r * r)} = 0$ und gib die Lösungsmenge an. Schreibe den Lösungsweg Zeile für Zeile auf.`,
    };
  },
  solve: (task): Solution => {
    const { a, r, radicand } = reinOf(task);
    const lead = a === 1 ? "x^2" : `${a}x^2`;
    const start = `${poly(a, 0, -a * radicand)} = 0`;
    const model: PathLineInput[] = [{ text: start, note: `+ ${a * radicand}` }];
    if (a > 1) model.push({ text: `${lead} = ${a * radicand}`, note: `: ${a}` });
    model.push({ text: `x^2 = ${radicand}`, note: "√" }, { text: `x₁ = ${r}` }, { text: `x₂ = -${r}` }, { text: setText(r, -r) });
    return {
      correct: `Die Lösungsmenge ist $${setText(r, -r)}$.`,
      context: { variables: ["x"] },
      path: { start, goal: setText(r, -r), parts: FREE_PARTS, model, gaps: a === 1 ? [1, 3] : [2, 4] },
    };
  },
};

// ------------------------------------------------------------------ factoring out x

const kickOf = (task: Task): Kick => ({ m: task.values.m ?? 40, s: task.values.s ?? 24 });

const ausklammern: TaskType = {
  id: "quadgl-ausklammern",
  goalId: GOAL,
  kind: "procedure",
  aids: "none",
  answerForm: "path",
  parameters: { m: { min: 20, max: 50, step: 5 }, s: { min: 14, max: 30, step: 2 } },
  hints: [
    "In beiden Summanden steckt ein $x$. Klammere es aus, dann steht ein Produkt da, das null sein soll.",
    "Ein Produkt ist null, wenn ein Faktor null ist. Setze jeden Faktor einzeln gleich null und löse.",
    "Die Musterlösung zeigt die Zeilen: $x$ ausklammern, jeden Faktor gleich null setzen, beide Lösungen in $L$ schreiben.",
  ],
  typicalErrors: factorErrors,
  properties: [
    {
      id: "kick-is-realistic",
      description: "the kick lands 14 to 30 m away, flies 2 to 5 m high and leaves the ground at 25 to 45 degrees, and s is even",
      holds: (task) => isRealistic(kickOf(task)) && Number.isInteger(task.values.m) && task.values.s !== undefined && task.values.s % 2 === 0,
    },
  ],
  generate: (seed): Task => {
    const kick = createRandom(seed).pick(KICKS);
    const start = landingEquation(kick);
    return {
      typeId: "quadgl-ausklammern",
      seed,
      values: { m: kick.m, s: kick.s },
      statement: `Merlin schießt den Ball. Seine Bahn ist $y = ${pathTerm(kick)}$ (x: Weg in Metern, y: Höhe in Metern). Wo landet der Ball? Dort ist $y = 0$. Mit ${kick.m} multipliziert gilt $${start}$. Löse diese Gleichung und antworte mit einem Satz.`,
    };
  },
  solve: (task): Solution => {
    const kick = kickOf(task);
    const start = landingEquation(kick);
    const model: PathLineInput[] = [
      { text: start },
      { text: `x(${lin(-1, kick.s)}) = 0` },
      { text: "x₁ = 0" },
      { text: `${lin(-1, kick.s)} = 0`, branch: "x₂" },
      { text: `x₂ = ${kick.s}` },
      { text: setText(0, kick.s) },
    ];
    return {
      correct: `Der Ball landet nach ${kick.s} m wieder auf dem Boden. Die Lösung $x = 0$ ist der Schuss.`,
      context: { variables: ["x"] },
      path: { start, goal: setText(0, kick.s), parts: [...FREE_PARTS, "answerSentence"], model, gaps: [1, 4] },
    };
  },
};

// ------------------------------------------------------------------ the p-q formula

/** The lines of the p-q formula up to the value of D, as in the notes: p and q, the formula, the numbers put in, the value. */
function discriminantLines(pq: Pq): PathLineInput[] {
  return [
    { text: `p = ${pq.p}` },
    { text: `q = ${pq.q}` },
    { text: "D = (p/2)^2 - q" },
    { text: `D = (${pq.p}/2)^2 - ${bracketed(pq.q)}` },
    { text: `D = ${pq.d}` },
  ];
}

const PQ_CONTEXT = (pq: Pq) => ({ variables: PQ_VARIABLES, relations: [`p = ${pq.p}`, `q = ${pq.q}`, "D = (p/2)^2 - q"] });

const pqFormel: TaskType = {
  id: "quadgl-pq-formel",
  goalId: GOAL,
  kind: "procedure",
  aids: "none",
  answerForm: "path",
  parameters: { p: { min: -18, max: 18, step: 2 }, q: { min: -81, max: 81, step: 1 } },
  hints: [
    "Lies $p$ und $q$ aus der Gleichung ab, mit ihrem Vorzeichen, und berechne zuerst $D = (p/2)^2 - q$.",
    "Das Vorzeichen von $D$ sagt, wie viele Lösungen es gibt: bei $D < 0$ keine, bei $D = 0$ genau eine, bei $D > 0$ zwei. Die Lösungen sind $x = -p/2 + √D$ und $x = -p/2 - √D$.",
    "Die Musterlösung zeigt die Zeilen: $p$ und $q$, dann $D$, dann die Lösungen und die Lösungsmenge $L$.",
  ],
  typicalErrors: pqErrors,
  properties: [
    { id: "p-even-and-not-zero", description: "p is even and not 0, so D is a whole number", holds: (task) => (task.values.p ?? 1) % 2 === 0 && task.values.p !== 0 },
    { id: "q-not-zero", description: "q is not 0, so no solution is 0 and the wrong lines never coincide with a right one", holds: (task) => task.values.q !== 0 && Number.isInteger(task.values.q) },
    { id: "d-matches", description: "d is (p/2)^2 - q", holds: (task) => task.values.d === ((task.values.p ?? 0) / 2) ** 2 - (task.values.q ?? 0) },
  ],
  generate: (seed): Task => {
    const pq = drawPq(createRandom(seed), modeOf(seed));
    return {
      typeId: "quadgl-pq-formel",
      seed,
      values: valuesOf(pq),
      statement: `Löse die Gleichung $${poly(1, pq.p, pq.q)} = 0$ mit der p-q-Formel und gib die Lösungsmenge an. Du darfst $p$, $q$ und $D$ als Namen benutzen.`,
    };
  },
  solve: (task): Solution => {
    const pq = pqOf(task);
    const start = `${poly(1, pq.p, pq.q)} = 0`;
    const h = -pq.p / 2;
    const s = Math.sqrt(Math.max(pq.d, 0));
    const model: PathLineInput[] = [{ text: start }, ...discriminantLines(pq)];
    const parts: PathLineInput[] = [];
    let set: string;
    let gaps: number[];
    if (pq.mode === "two") {
      parts.push(
        { text: "x₁ = -p/2 + √D" },
        { text: "x₂ = -p/2 - √D" },
        { text: `x₁ = ${h} + √${pq.d}` },
        { text: `x₂ = ${h} - √${pq.d}` },
        { text: `x₁ = ${h + s}` },
        { text: `x₂ = ${h - s}` },
      );
      set = setText(h + s, h - s);
      gaps = [4, 5, 10, 11];
    } else if (pq.mode === "one") {
      parts.push({ text: "x = -p/2" }, { text: `x = ${h}` });
      set = setText(h);
      gaps = [4, 5, 7];
    } else {
      set = "L = {}";
      gaps = [4, 5];
    }
    model.push(...parts, { text: set });
    return {
      correct: pq.mode === "none" ? "Wegen $D < 0$ gibt es keine Lösung: $L = {}$." : `Die Lösungsmenge ist $${set}$.`,
      context: PQ_CONTEXT(pq),
      path: { start, goal: set, parts: pq.mode === "none" ? ["approach", "transformations", "solutionSet"] : FREE_PARTS, model, gaps },
    };
  },
};

// ------------------------------------------------------------------ the garden bed

const BEET_WIDTH = { min: 2, max: 9 };

const beet: TaskType = {
  id: "quadgl-beet",
  goalId: GOAL,
  kind: "procedure",
  aids: "none",
  answerForm: "path",
  parameters: { w: { ...BEET_WIDTH, step: 1 }, k: { min: 2, max: 6, step: 2 } },
  hints: [
    "Multipliziere die Klammer aus und bring alles auf eine Seite, sodass $x^2 + px + q = 0$ dasteht. Dann lies $p$ und $q$ ab.",
    "Berechne $D = (p/2)^2 - q$ und danach $x = -p/2 + √D$ und $x = -p/2 - √D$. Eine Breite kann nicht negativ sein: Prüfe jede Lösung an der Aufgabe.",
    "Die Musterlösung zeigt die Zeilen bis zur Lösungsmenge, dann die Probe mit der Breite, die zur Aufgabe passt, und den Antwortsatz.",
  ],
  typicalErrors: beetErrors,
  properties: [bounded("w", 2, 9), { id: "k-even", description: "k is 2, 4 or 6, so p is even and D is a whole number", holds: (task) => [2, 4, 6].includes(task.values.k ?? 0) }],
  generate: (seed): Task => {
    const random = createRandom(seed);
    const w = random.int(BEET_WIDTH.min, BEET_WIDTH.max);
    const k = random.pick([2, 4, 6]);
    const area = w * (w + k);
    return {
      typeId: "quadgl-beet",
      seed,
      values: { w, k, area, p: k, q: -area, d: (k / 2) ** 2 + area },
      statement: `Ein rechteckiges Beet ist ${k} m länger als breit und hat eine Fläche von ${area} m². Mit der Breite $x$ in Metern gilt $x(x + ${k}) = ${area}$. Wie breit ist das Beet? Löse die Gleichung und antworte mit einem Satz.`,
    };
  },
  solve: (task): Solution => {
    const { w = 2, k = 2, area = 8, d = 0 } = task.values;
    const other = -w - k;
    const start = `x(x + ${k}) = ${area}`;
    const pq: Pq = { mode: "two", p: k, q: -area, d };
    const model: PathLineInput[] = [
      { text: start },
      { text: `x^2 + ${k}x = ${area}`, note: `- ${area}` },
      { text: `${poly(1, k, -area)} = 0` },
      { text: `p = ${k}` },
      { text: `q = ${-area}` },
      { text: "D = (p/2)^2 - q" },
      { text: `D = (${k}/2)^2 - (${-area})` },
      { text: `D = ${d}` },
      { text: "x₁ = -p/2 + √D" },
      { text: "x₂ = -p/2 - √D" },
      { text: `x₁ = ${w}` },
      { text: `x₂ = ${other}` },
      { text: setText(w, other) },
      { text: `${w} * (${w} + ${k}) = ${area}` },
    ];
    return {
      correct: `Das Beet ist ${w} m breit. Die Lösung $x = ${other}$ ist als Breite nicht möglich.`,
      context: PQ_CONTEXT(pq),
      path: { start, goal: setText(w, other), parts: [...FREE_PARTS, "check", "answerSentence"], model, gaps: [6, 7, 10] },
    };
  },
};

export const pathTypes: readonly TaskType[] = [rein, ausklammern, pqFormel, beet];
