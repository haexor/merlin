/**
 * The task types of unit 1: read the vertex from a term, name the direction of a shift, and write
 * the term of a shift, and a reason that needs thinking (FR-047). Each makes its task from a seed only. The typical errors are the ones the
 * notes warn about; the sign confusion of the number in the bracket (`+d` against `−d`) is the
 * main one (FR-009). The texts are the unit's own and neutral (FR-011).
 */
import type { Solution, Task, TaskProperty, TaskType } from "~/content/schema";
import { localized } from "~/content/text";
import { compareParsed } from "~/lib/checker/equal";
import type { ErrorMatch, Line, TypicalError } from "~/lib/checker/errors";
import { parse, type Expr } from "~/lib/checker/parse";
import { vertexOfTerm } from "~/lib/parabola/vertexTerm";
import { createRandom } from "~/lib/tasks/random";
import { directionWord, drawVertex, horizontal, looseTerm, termText, vertical, vertexText, type Vertex } from "./shift";
import { t } from "./texts";

const SKILL = "normalparabel-verschieben";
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

const vertexErrors: TypicalError[] = localized(() => [
  {
    id: "vorzeichen-klammer",
    label: t("error.vertex.vorzeichen-klammer.label"),
    hint: t("error.vertex.vorzeichen-klammer.hint"),
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h: negate(h), k })),
  },
  {
    id: "vorzeichen-e",
    label: t("error.vertex.vorzeichen-e.label"),
    hint: t("error.vertex.vorzeichen-e.hint"),
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h, k: negate(k) })),
  },
  {
    id: "vertauscht",
    label: t("error.vertex.vertauscht.label"),
    hint: t("error.vertex.vertauscht.hint"),
    produce: (correct) => wrongBoxes(correct, ({ h, k }) => ({ h: k, k: h })),
  },
  {
    id: "vorzeichen-beide",
    label: t("error.vertex.vorzeichen-beide.label"),
    hint: t("error.vertex.vorzeichen-beide.hint"),
    // With a 0 as one coordinate this would be the same line as one of the single flips, which would then name it: no line then.
    produce: (correct) =>
      wrongBoxes(correct, ({ h, k }) => ({ h: negate(h), k: negate(k) })).filter(
        (wrong) => [vertexErrors[0], vertexErrors[1]].every((single) => single?.produce(correct).every((other) => compareParsed(wrong, other) === "different")),
      ),
  },
]);

/** Model lines for reading the vertex, in the unit's notation. */
function vertexSteps(vertex: Vertex): readonly string[] {
  const { h, k } = vertex;
  const first = h === 0 ? t("task.step.noBracket") : t("task.step.bracketZero", { sign: h > 0 ? "-" : "+", size: Math.abs(h), h });
  const second = k === 0 ? t("task.step.noEnd") : t("task.step.endLeft", { k });
  return [first, second, t("task.step.vertex", { vertex: vertexText(vertex) })];
}

const scheitelpunktAblesen: TaskType = localized(() => ({
  id: "normalparabel-scheitelpunkt-ablesen",
  skillId: SKILL,
  kind: "recall",
  aids: "none",
  answerForm: "numbers",
  parameters: PARAMETERS,
  hints: [t("task.ablesen.hint1"), t("task.ablesen.hint2"), t("task.ablesen.hint3")],
  typicalErrors: vertexErrors,
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), true);
    return {
      typeId: "normalparabel-scheitelpunkt-ablesen",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: t("task.ablesen.statement", { term: termText(vertex) }),
      fields: [
        { id: "xs", label: t("task.ablesen.fieldX") },
        { id: "ys", label: t("task.ablesen.fieldY") },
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
}));

// ------------------------------------------------------------------ the direction of the shift

const DIRECTIONS = [
  { h: -1, k: 1 },
  { h: -1, k: -1 },
  { h: 1, k: 1 },
  { h: 1, k: -1 },
] as const;

const optionId = (h: number, k: number): string => `${horizontal(h)}-${vertical(k)}`;
const optionText = (h: number, k: number, size: Vertex): string =>
  t("task.richtung.option", { h: Math.abs(size.h), horizontal: directionWord(horizontal(h)), k: Math.abs(size.k), vertical: directionWord(vertical(k)) });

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

const richtungErrors = localized(() => ({
  horizontal: {
    id: "vorzeichen-klammer",
    label: t("error.direction.horizontal.label"),
    hint: t("error.direction.horizontal.hint"),
  },
  vertical: {
    id: "vorzeichen-e",
    label: t("error.direction.vertical.label"),
    hint: t("error.direction.vertical.hint"),
  },
  both: {
    id: "vorzeichen-beide",
    label: t("error.direction.both.label"),
    hint: t("error.direction.both.hint"),
  },
} as const satisfies Record<string, ErrorMatch>));

const richtung: TaskType = localized(() => ({
  id: "normalparabel-richtung",
  skillId: SKILL,
  kind: "recall",
  aids: "none",
  answerForm: "choice",
  parameters: PARAMETERS,
  hints: [t("task.richtung.hint1"), t("task.richtung.hint2"), t("task.richtung.hint3")],
  typicalErrors: [],
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    return {
      typeId: "normalparabel-richtung",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: t("task.richtung.statement", { term: termText(vertex) }),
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
        t("task.richtung.model", {
          vertex: vertexText(vertex),
          h: Math.abs(vertex.h),
          horizontal: directionWord(horizontal(vertex.h)),
          k: Math.abs(vertex.k),
          vertical: directionWord(vertical(vertex.k)),
        }),
      ],
    };
  },
}));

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

const termErrors: TypicalError[] = localized(() => [
  {
    id: "vorzeichen-klammer",
    label: t("error.term.vorzeichen-klammer.label"),
    hint: t("error.term.vorzeichen-klammer.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(-h, k)]),
  },
  {
    id: "vorzeichen-e",
    label: t("error.term.vorzeichen-e.label"),
    hint: t("error.term.vorzeichen-e.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(h, -k)]),
  },
  {
    id: "vorzeichen-beide",
    label: t("error.term.vorzeichen-beide.label"),
    hint: t("error.term.vorzeichen-beide.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(-h, -k)]),
  },
  {
    id: "eine-richtung-vergessen",
    label: t("error.term.oneShift.label"),
    hint: t("error.term.oneShift.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(h, 0), looseTerm(0, k)]),
  },
  {
    id: "beides-in-der-klammer",
    label: t("error.term.bothInBracket.label"),
    hint: t("error.term.bothInBracket.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [`(x - (${h}) + (${k}))^2`, `(x - (${h}) - (${k}))^2`]),
  },
  {
    id: "zahlen-vertauscht",
    label: t("error.term.zahlen-vertauscht.label"),
    hint: t("error.term.zahlen-vertauscht.hint"),
    produce: (correct) => termLines(correct, ({ h, k }) => [looseTerm(k, h), looseTerm(-k, -h)]),
  },
]);

const funktionsterm: TaskType = localized(() => ({
  id: "normalparabel-funktionsterm",
  skillId: SKILL,
  kind: "recall",
  aids: "none",
  answerForm: "term",
  parameters: PARAMETERS,
  hints: [t("task.funktionsterm.hint1"), t("task.funktionsterm.hint2"), t("task.funktionsterm.hint3")],
  typicalErrors: termErrors,
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    return {
      typeId: "normalparabel-funktionsterm",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: t("task.funktionsterm.statement", {
        h: Math.abs(vertex.h),
        horizontal: directionWord(horizontal(vertex.h)),
        k: Math.abs(vertex.k),
        vertical: directionWord(vertical(vertex.k)),
      }),
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    return {
      correct: termText(vertex),
      context: { variables: VARIABLES },
      modelSteps: [
        t("task.funktionsterm.model1", { vertex: vertexText(vertex) }),
        t("task.funktionsterm.model2", { h: vertex.h, sign: vertex.h > 0 ? "-" : "+", size: Math.abs(vertex.h) }),
        t("task.funktionsterm.model3", { k: vertex.k, term: termText(vertex) }),
      ],
    };
  },
}));

// ------------------------------------------------------------------ the reason (FR-047)

/** The answers of the reason task: the right one and three that each miss one step of the thinking. */
const REASON_OPTIONS = ["richtig", "vorzeichen", "zahl-am-ende", "quadrat-groesst"] as const;

const begruendungErrors = localized(() => ({
  vorzeichen: {
    id: "vorzeichen-klammer",
    label: t("error.reason.vorzeichen.label"),
    hint: t("error.reason.vorzeichen.hint"),
  },
  "zahl-am-ende": {
    id: "zahl-am-ende-seitlich",
    label: t("error.reason.zahl-am-ende.label"),
    hint: t("error.reason.zahl-am-ende.hint"),
  },
  "quadrat-groesst": {
    id: "quadrat-groesst",
    label: t("error.reason.quadrat-groesst.label"),
    hint: t("error.reason.quadrat-groesst.hint"),
  },
} as const satisfies Record<string, ErrorMatch>));

/** The reason options of a vertex, by option id. */
function reasonTexts(vertex: Vertex): Record<(typeof REASON_OPTIONS)[number], string> {
  const { h, k } = vertex;
  return {
    richtig: t("task.begruendung.richtig", { h }),
    vorzeichen: t("task.begruendung.vorzeichen", { minusH: -h }),
    "zahl-am-ende": t("task.begruendung.zahl-am-ende", { h, k }),
    "quadrat-groesst": t("task.begruendung.quadrat-groesst", { h }),
  };
}

const begruendung: TaskType = localized(() => ({
  id: "normalparabel-begruendung",
  skillId: SKILL,
  kind: "deepening",
  aids: "none",
  answerForm: "choice",
  parameters: PARAMETERS,
  hints: [t("task.begruendung.hint1"), t("task.begruendung.hint2"), t("task.begruendung.hint3")],
  typicalErrors: [],
  properties: [wholeAndSmall("h"), wholeAndSmall("k"), sizesDiffer, neitherZero],
  generate: (seed): Task => {
    const vertex = drawVertex(createRandom(seed), false);
    const texts = reasonTexts(vertex);
    return {
      typeId: "normalparabel-begruendung",
      seed,
      values: { h: vertex.h, k: vertex.k },
      statement: t("task.begruendung.statement", { term: termText(vertex) }),
      options: shuffled(REASON_OPTIONS, seed).map((id) => ({ id, text: texts[id] })),
    };
  },
  solve: (task): Solution => {
    const vertex = vertexOf(task);
    return {
      correct: "richtig",
      context: { variables: VARIABLES },
      choiceErrors: { vorzeichen: begruendungErrors.vorzeichen, "zahl-am-ende": begruendungErrors["zahl-am-ende"], "quadrat-groesst": begruendungErrors["quadrat-groesst"] },
      modelSteps: [vertexSteps(vertex)[0] ?? "", t("task.begruendung.model2")],
    };
  },
}));

export const taskTypes: readonly TaskType[] = localized(() => [scheitelpunktAblesen, richtung, funktionsterm, begruendung]);
