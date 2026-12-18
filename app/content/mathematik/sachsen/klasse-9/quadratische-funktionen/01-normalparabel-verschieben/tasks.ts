/**
 * The task types of unit 1: read the vertex from a term, name the direction of a shift, and write
 * the term of a shift, and a reason that needs thinking (FR-047). Each makes its task from a seed only. The typical errors are the ones the
 * notes warn about; the sign confusion of the number in the bracket (`+d` against `−d`) is the
 * main one (FR-009). The texts are the unit's own and neutral (FR-011).
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import { compareParsed } from "~/lib/checker/equal";
import type { ErrorMatch, Line, TypicalError } from "~/lib/checker/errors";
import { parse, type Expr } from "~/lib/checker/parse";
import { vertexOfTerm } from "~/lib/parabola/vertexTerm";
import { createRandom } from "~/lib/tasks/random";
import { drawVertex, horizontal, looseTerm, termText, vertical, vertexText, type Vertex } from "./shift";

const GOAL = "normalparabel-verschieben";
const VARIABLES = ["x", "y"];

const vertexOf = (task: Task): Vertex => ({ h: task.values.h ?? 0, k: task.values.k ?? 0 });

const wholeAndSmall = (name: "h" | "k"): TaskProperty => ({
  id: `${name}-whole-and-small`,
  description: `${name} is a whole number from -6 to 6`,
  holds: (task) => Number.isInteger(task.values[name]) && Math.abs(task.values[name] ?? 99) <= 6,
});
const sizesDiffer: TaskProperty = {
  id: "sizes-differ",
  description: "h and k differ in size, so swapping them is never the same answer",
  holds: (task) => Math.abs(task.values.h ?? 0) !== Math.abs(task.values.k ?? 0),
};
const neitherZero: TaskProperty = {
  id: "neither-zero",
  description: "h and k are not 0, so the shift goes both ways",
  holds: (task) => (task.values.h ?? 0) !== 0 && (task.values.k ?? 0) !== 0,
};

const PARAMETERS = { h: { min: -6, max: 6, step: 1 }, k: { min: -6, max: 6, step: 1 } };

// ------------------------------------------------------------------ the vertex from the term

/** The wrong boxes of an error, without the ones that are the correct answer after all (a zero cannot change its sign). */
function wrongBoxes(correct: Line, make: (box: { h: Expr; k: Expr }) => { h: Expr; k: Expr }): readonly Line[] {
  if (correct.kind !== "numbers" || !correct.fields.xs || !correct.fields.ys) return [];
  const made = make({ h: correct.fields.xs, k: correct.fields.ys });
  const wrong: Line = { kind: "numbers", fields: { xs: made.h, ys: made.k } };
  return compareParsed(wrong, correct) === "different" ? [wrong] : [];
}

const negate = (expr: Expr): Expr => ({ kind: "neg", arg: expr });

const vertexErrors: TypicalError[] = [
  {
    id: "vorzeichen-klammer",
    label: "Vorzeichen der Zahl in der Klammer nicht umgedreht",
    hint: "Prüfe die x-Koordinate: Die Klammer ist null, wenn x die Gegenzahl der Zahl in der Klammer ist.",
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h: negate(h), k })),
  },
  {
    id: "vorzeichen-e",
    label: "Vorzeichen der Zahl am Ende umgedreht",
    hint: "Prüfe die y-Koordinate: Die Zahl am Ende steht mit ihrem Vorzeichen für y.",
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h, k: negate(k) })),
  },
  {
    id: "vertauscht",
    label: "x- und y-Koordinate vertauscht",
    hint: "Prüfe die Reihenfolge: Bei $S(x | y)$ steht zuerst die x-Koordinate, dann die y-Koordinate.",
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h: k, k: h })),
  },
  {
    id: "vorzeichen-beide",
    label: "Beide Vorzeichen umgedreht",
    hint: "Prüfe beide Koordinaten einzeln: Nur die Zahl in der Klammer dreht ihr Vorzeichen, die Zahl am Ende nicht.",
    // With a 0 as one coordinate this would be the same line as one of the single flips, which would then name it: no line then.
    produce: (correct) =>
      wrongBoxes(correct, ({ h, k }) => ({ h: negate(h), k: negate(k) })).filter(
        (wrong) => [vertexErrors[0], vertexErrors[1]].every((single) => single?.produce(correct).every((other) => compareParsed(wrong, other) === "different")),
      ),
  },
];

/** Model lines for reading the vertex, in the unit's notation. */
function vertexSteps(vertex: Vertex): readonly string[] {
  const { h, k } = vertex;
  const first = h === 0 ? "In der Klammer steht keine Zahl, die Parabel ist nicht zur Seite verschoben: $x = 0$." : `Die Klammer ist null bei $x ${h > 0 ? "-" : "+"} ${Math.abs(h)} = 0$, also bei $x = ${h}$.`;
  const second = k === 0 ? "Hinten steht keine Zahl, also ist $y = 0$." : `Dort bleibt nur die Zahl am Ende übrig: $y = ${k}$.`;
  return [first, second, `Der Scheitelpunkt ist $${vertexText(vertex)}$.`];
}

const scheitelpunktAblesen: TaskType = {
  id: "normalparabel-scheitelpunkt-ablesen",
  goalId: GOAL,
  kind: "recall",
  aids: "none",
  answerForm: "numbers",
  parameters: PARAMETERS,
  hints: [
    "Die Klammer wird null an genau einer Stelle. Dort liegt der tiefste Punkt der Parabel.",
    "Für welches x ist die Klammer null? Das ist die x-Koordinate. Die Zahl am Ende gibt die y-Koordinate an.",
    "Die Musterlösung zeigt die Schritte: erst die Klammer null setzen, dann den Wert dort ablesen.",
  ],
  typicalErrors: vertexErrors,
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), true);
    return {
      typeId: "normalparabel-scheitelpunkt-ablesen",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: `Gegeben ist die Parabel $y = ${termText(vertex)}$. Wo liegt ihr Scheitelpunkt $S(x | y)$?`,
      fields: [
        { id: "xs", label: "x-Koordinate" },
        { id: "ys", label: "y-Koordinate" },
      ],
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    return {
      correct: vertexText(vertex),
      context: { variables: VARIABLES },
      fields: { xs: String(vertex.h), ys: String(vertex.k) },
      modelSteps: vertexSteps(vertex),
    };
  },
};

// ------------------------------------------------------------------ the direction of the shift

const DIRECTIONS = [
  { h: -1, k: 1 },
  { h: -1, k: -1 },
  { h: 1, k: 1 },
  { h: 1, k: -1 },
] as const;

const optionId = (h: number, k: number): string => `${horizontal(h)}-${vertical(k)}`;
const optionText = (h: number, k: number, size: Vertex): string =>
  `${Math.abs(size.h)} nach ${horizontal(h)} und ${Math.abs(size.k)} nach ${vertical(k)}`;

/** The direction options in an order that depends on the seed (a Fisher-Yates shuffle). */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const random = createRandom(seed + 7919);
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = random.int(0, index);
    [result[index], result[other]] = [result[other] as T, result[index] as T];
  }
  return result;
}

const richtungErrors = {
  horizontal: {
    id: "vorzeichen-klammer",
    label: "Vorzeichen der Zahl in der Klammer nicht umgedreht",
    hint: "Prüfe die Richtung nach links oder rechts: Die Klammer ist null, wenn x die Gegenzahl der Zahl in der Klammer ist.",
  },
  vertical: {
    id: "vorzeichen-e",
    label: "Vorzeichen der Zahl am Ende umgedreht",
    hint: "Prüfe die Richtung nach oben oder unten: Die Zahl am Ende gibt die Verschiebung nach oben oder unten mit ihrem Vorzeichen an.",
  },
  both: {
    id: "vorzeichen-beide",
    label: "Beide Richtungen umgedreht",
    hint: "Prüfe beide Richtungen einzeln: Nur die Zahl in der Klammer dreht ihr Vorzeichen, die Zahl am Ende nicht.",
  },
} as const satisfies Record<string, ErrorMatch>;

const richtung: TaskType = {
  id: "normalparabel-richtung",
  goalId: GOAL,
  kind: "recall",
  aids: "none",
  answerForm: "choice",
  parameters: PARAMETERS,
  hints: [
    "Die Zahl in der Klammer verschiebt zur Seite, die Zahl am Ende nach oben oder unten.",
    "Für welches x ist die Klammer null? Liegt dieses x links oder rechts von 0?",
    "Der Scheitelpunkt zeigt die Verschiebung: Er liegt bei $S(-d | e)$, die Normalparabel hat $S(0 | 0)$. Die Musterlösung zeigt die Schritte.",
  ],
  typicalErrors: [],
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    return {
      typeId: "normalparabel-richtung",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: `Die Parabel $y = ${termText(vertex)}$ entsteht aus der Normalparabel $y = x^2$ durch eine Verschiebung. Welche ist es?`,
      options: shuffled(DIRECTIONS, seed).map((direction) => ({ id: optionId(direction.h, direction.k), text: optionText(direction.h, direction.k, vertex) })),
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    const choiceErrors: Record<string, ErrorMatch> = {};
    for (const direction of DIRECTIONS) {
      const flippedHorizontal = Math.sign(direction.h) !== Math.sign(vertex.h);
      const flippedVertical = Math.sign(direction.k) !== Math.sign(vertex.k);
      if (!flippedHorizontal && !flippedVertical) continue;
      choiceErrors[optionId(direction.h, direction.k)] = flippedHorizontal && flippedVertical ? richtungErrors.both : flippedHorizontal ? richtungErrors.horizontal : richtungErrors.vertical;
    }
    return {
      correct: optionId(vertex.h, vertex.k),
      context: { variables: VARIABLES },
      choiceErrors,
      modelSteps: [
        ...vertexSteps(vertex).slice(0, 2),
        `Der Scheitelpunkt $${vertexText(vertex)}$ liegt ${Math.abs(vertex.h)} ${horizontal(vertex.h)} und ${Math.abs(vertex.k)} ${vertical(vertex.k)} von $S(0 | 0)$.`,
      ],
    };
  },
};

// ------------------------------------------------------------------ the term of a shift

/** The wrong terms of an error, read by the parser; a term that cannot be read makes no line. */
function termLines(correct: Line, make: (vertex: Vertex) => readonly string[]): readonly Line[] {
  if (correct.kind !== "expression") return [];
  const vertex = vertexOfTerm(correct.expr);
  if (!vertex) return [];
  const lines: Line[] = [];
  for (const text of make({ h: vertex.x, k: vertex.y })) {
    const parsed = parse(text, { variables: VARIABLES });
    if (parsed.kind === "expression") lines.push(parsed);
  }
  return lines;
}

const termErrors: TypicalError[] = [
  {
    id: "vorzeichen-klammer",
    label: "Vorzeichen der Zahl in der Klammer nicht umgedreht",
    hint: "Prüfe die Klammer: Bei einer Verschiebung nach links steht ein Plus in der Klammer, nach rechts ein Minus.",
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(-h, k)]),
  },
  {
    id: "vorzeichen-e",
    label: "Vorzeichen der Zahl am Ende umgedreht",
    hint: "Prüfe die Zahl am Ende: Nach oben ist sie positiv, nach unten negativ.",
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(h, -k)]),
  },
  {
    id: "vorzeichen-beide",
    label: "Beide Vorzeichen umgedreht",
    hint: "Prüfe beide Vorzeichen einzeln: Die Zahl in der Klammer dreht ihr Vorzeichen, die Zahl am Ende nicht.",
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(-h, -k)]),
  },
  {
    id: "eine-richtung-vergessen",
    label: "Nur eine der beiden Verschiebungen aufgeschrieben",
    hint: "Prüfe, ob beide Verschiebungen im Term vorkommen: die zur Seite in der Klammer, die nach oben oder unten am Ende.",
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(h, 0), looseTerm(0, k)]),
  },
  {
    id: "beides-in-der-klammer",
    label: "Beide Zahlen in die Klammer geschrieben",
    hint: "Prüfe, wohin die Zahl für oben oder unten gehört: Sie steht hinter der Klammer, nicht in ihr.",
    produce: (correct) => termLines(correct, ({ h, k }) => [`(x - (${h}) + (${k}))^2`, `(x - (${h}) - (${k}))^2`]),
  },
  {
    id: "zahlen-vertauscht",
    label: "Zahl in der Klammer und Zahl am Ende vertauscht",
    hint: "Prüfe, welche Zahl wohin gehört: In die Klammer kommt die Verschiebung zur Seite, hinter die Klammer die nach oben oder unten.",
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(k, h), looseTerm(-k, -h)]),
  },
];

const funktionsterm: TaskType = {
  id: "normalparabel-funktionsterm",
  goalId: GOAL,
  kind: "recall",
  aids: "none",
  answerForm: "term",
  parameters: PARAMETERS,
  hints: [
    "Die Verschiebung zur Seite gehört in die Klammer, die nach oben oder unten hinter die Klammer.",
    "Der Scheitelpunkt ist nach der Verschiebung $S(-d | e)$. Welche Zahl muss also in die Klammer, damit die Klammer dort null wird?",
    "Die Musterlösung zeigt die Schritte: erst den neuen Scheitelpunkt, dann den Term in der Form $y = (x + d)^2 + e$.",
  ],
  typicalErrors: termErrors,
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    return {
      typeId: "normalparabel-funktionsterm",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: `Die Normalparabel $y = x^2$ wird ${Math.abs(vertex.h)} Einheiten nach ${horizontal(vertex.h)} und ${Math.abs(vertex.k)} Einheiten nach ${vertical(vertex.k)} verschoben. Wie lautet die Gleichung der verschobenen Parabel?`,
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    return {
      correct: termText(vertex),
      context: { variables: VARIABLES },
      modelSteps: [
        `Der Scheitelpunkt wandert nach $${vertexText(vertex)}$.`,
        `Die Klammer muss bei $x = ${vertex.h}$ null werden: $x ${vertex.h > 0 ? "-" : "+"} ${Math.abs(vertex.h)}$.`,
        `Die Zahl am Ende ist ${vertex.k}. Die Gleichung ist $y = ${termText(vertex)}$.`,
      ],
    };
  },
};

// ------------------------------------------------------------------ the reason (FR-047)

/** The answers of the reason task: the right one and three that each miss one step of the thinking. */
const REASON_OPTIONS = ["richtig", "vorzeichen", "zahl-am-ende", "quadrat-groesst"] as const;

const begruendungErrors = {
  vorzeichen: {
    id: "vorzeichen-klammer",
    label: "Zahl in der Klammer als x-Koordinate übernommen",
    hint: "Prüfe, wann die Klammer null ist: Nicht bei der Zahl, die in der Klammer steht, sondern bei ihrer Gegenzahl.",
  },
  "zahl-am-ende": {
    id: "zahl-am-ende-seitlich",
    label: "Zahl am Ende für die Verschiebung zur Seite gehalten",
    hint: "Prüfe, wofür die Zahl am Ende steht: Sie schiebt nach oben oder unten, nicht zur Seite.",
  },
  "quadrat-groesst": {
    id: "quadrat-groesst",
    label: "Quadrat dort für am größten gehalten",
    hint: "Prüfe, wie ein Quadrat sich verhält: Es ist nie kleiner als null, und null ist sein kleinster Wert.",
  },
} as const satisfies Record<string, ErrorMatch>;

/** The reason options of a vertex, by option id. */
function reasonTexts(vertex: Vertex): Record<(typeof REASON_OPTIONS)[number], string> {
  const { h, k } = vertex;
  return {
    richtig: `Bei $x = ${h}$: Die Klammer ist dort null, und ein Quadrat ist nie kleiner als null.`,
    vorzeichen: `Bei $x = ${-h}$: Die Zahl in der Klammer gibt die x-Koordinate direkt an.`,
    "zahl-am-ende": `Bei $x = ${h}$: Die Zahl am Ende, $${k}$, schiebt die Parabel zur Seite.`,
    "quadrat-groesst": `Bei $x = ${h}$: Die Klammer ist dort null, und dort ist das Quadrat am größten.`,
  };
}

const begruendung: TaskType = {
  id: "normalparabel-begruendung",
  goalId: GOAL,
  kind: "deepening",
  aids: "none",
  answerForm: "choice",
  parameters: PARAMETERS,
  hints: [
    "Frag dich, wann die Klammer null wird. Dort ist das Quadrat am kleinsten.",
    "Die Klammer ist null, wenn x die Gegenzahl der Zahl in der Klammer ist. Ein Quadrat ist nie kleiner als null.",
    "Die Musterlösung zeigt die Überlegung: erst die Stelle, an der die Klammer null ist, dann der Grund, warum dort der tiefste Punkt liegt.",
  ],
  typicalErrors: [],
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    const texts = reasonTexts(vertex);
    return {
      typeId: "normalparabel-begruendung",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: `Wo liegt der Scheitelpunkt der Parabel $y = ${termText(vertex)}$ in x-Richtung, und warum? Wähle die Begründung, die stimmt.`,
      options: shuffled(REASON_OPTIONS, seed).map((id) => ({ id, text: texts[id] })),
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    return {
      correct: "richtig",
      context: { variables: VARIABLES },
      choiceErrors: { vorzeichen: begruendungErrors.vorzeichen, "zahl-am-ende": begruendungErrors["zahl-am-ende"], "quadrat-groesst": begruendungErrors["quadrat-groesst"] },
      modelSteps: [vertexSteps(vertex)[0] ?? "", "Ein Quadrat ist nie kleiner als null. Dort, wo die Klammer null ist, liegt also der tiefste Punkt."],
    };
  },
};

export const taskTypes: readonly TaskType[] = [scheitelpunktAblesen, richtung, funktionsterm, begruendung];
