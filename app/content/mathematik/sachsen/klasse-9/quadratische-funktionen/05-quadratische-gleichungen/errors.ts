/**
 * The typical errors of the task types of Quadratische Gleichungen (FR-009). A solution path asks
 * for an error per step: each one makes its wrong lines from the line the next line follows from
 * (contracts/checker.md section 5, rule 5), and says nothing when the line it is given is not of the
 * shape it is about. The wrong lines depend on the equation only, not on how it is written, so an
 * error is found whichever of the equal forms of the line it is made from. The hints are neutral
 * (FR-011): they say what to check, not what was done wrong.
 */
import { compareParsed } from "~/lib/checker/equal";
import type { Line, TypicalError } from "~/lib/checker/errors";
import type { NumbersLine } from "~/lib/checker/parse";
import { intOf, lineOf, quadraticOf, setText, withoutOverlap, lin, poly } from "./equations";

const lines = (...texts: string[]): Line[] => texts.map(lineOf);

// ---------------------------------------------------------------- x² = c and factoring out x

interface Pure {
  readonly a: number;
  readonly c: number;
  /** x² = R */
  readonly radicand: number;
  /** the whole number whose square is R */
  readonly root: number;
}

/** `a x² + c = 0` with R = -c/a the square of a whole number of at least 2. */
function pureOf(line: Line): Pure | undefined {
  const quadratic = quadraticOf(line);
  if (!quadratic || quadratic.b !== 0 || quadratic.a === 0 || quadratic.c === 0 || quadratic.c % quadratic.a !== 0) return undefined;
  const radicand = -quadratic.c / quadratic.a;
  const root = Math.round(Math.sqrt(radicand));
  return radicand > 0 && root >= 2 && root * root === radicand ? { a: quadratic.a, c: quadratic.c, radicand, root } : undefined;
}

export const pureErrors: TypicalError[] = withoutOverlap([
  {
    id: "vorzeichen-umstellen",
    label: "Eine Zahl beim Umstellen mit gleichem Vorzeichen auf die andere Seite gebracht",
    hint: "Prüfe das Vorzeichen der Zahl, die du auf die andere Seite gebracht hast: Dabei rechnest du auf beiden Seiten das Gegenteil, aus $+$ wird $-$ und aus $-$ wird $+$.",
    produce: (correct) => {
      const pure = pureOf(correct);
      return pure ? lines(`${poly(pure.a, 0, 0)} = ${pure.c}`) : [];
    },
  },
  {
    id: "teilen-eine-seite",
    label: "Beim Teilen nur eine Seite der Gleichung geteilt",
    hint: "Prüfe, ob du beide Seiten geteilt hast: Was du auf der einen Seite rechnest, rechnest du auch auf der anderen.",
    produce: (correct) => {
      const pure = pureOf(correct);
      return pure && Math.abs(pure.a) > 1 ? lines(`x^2 = ${-pure.c}`) : [];
    },
  },
  {
    id: "fehlendes-plusminus",
    label: "Beim Wurzelziehen nur eine der beiden Lösungen genommen",
    hint: "Prüfe, ob beim Wurzelziehen beide Vorzeichen vorkommen: Eine positive und eine negative Zahl haben dasselbe Quadrat.",
    produce: (correct) => {
      const pure = pureOf(correct);
      return pure ? lines(`x = ${pure.root}`, `x = -${pure.root}`, setText(pure.root), setText(-pure.root)) : [];
    },
  },
  {
    id: "wurzel-vergessen",
    label: "Die Wurzel nicht gezogen",
    hint: "Prüfe den Schritt von $x^2$ zu $x$: Um das Quadrat loszuwerden, ziehst du die Wurzel. Die Zahl auf der rechten Seite bleibt dabei nicht gleich.",
    produce: (correct) => {
      const pure = pureOf(correct);
      return pure ? lines(`x = ${pure.radicand}`, `x = -${pure.radicand}`, setText(pure.radicand, -pure.radicand)) : [];
    },
  },
]);

/** `a x² + b x = 0` with b a multiple of a: the solutions are 0 and s = -b/a. */
function factorOf(line: Line): { a: number; b: number; s: number } | undefined {
  const quadratic = quadraticOf(line);
  if (!quadratic || quadratic.a === 0 || quadratic.b === 0 || quadratic.c !== 0 || quadratic.b % quadratic.a !== 0) return undefined;
  return { a: quadratic.a, b: quadratic.b, s: -quadratic.b / quadratic.a };
}

export const factorErrors: TypicalError[] = withoutOverlap([
  {
    id: "klammer-vorzeichen",
    label: "Beim Ausklammern das Vorzeichen in der Klammer verändert",
    hint: "Prüfe die Klammer: Multipliziere sie wieder aus. Kommt wieder der Term heraus, mit dem du angefangen hast?",
    produce: (correct) => {
      const factor = factorOf(correct);
      return factor ? lines(`x(${lin(factor.a, -factor.b)}) = 0`) : [];
    },
  },
  {
    id: "durch-x-geteilt",
    label: "Durch x geteilt, dabei geht die Lösung 0 verloren",
    hint: "Prüfe, ob $x = 0$ eine Lösung ist. Beim Teilen durch $x$ geht sie verloren. Klammere $x$ lieber aus: Ein Produkt ist null, wenn ein Faktor null ist.",
    produce: (correct) => {
      const factor = factorOf(correct);
      return factor ? lines(`${lin(factor.a, factor.b)} = 0`) : [];
    },
  },
  {
    id: "faktor-null-vorzeichen",
    label: "Beim Auflösen der Gleichung aus der Klammer das Vorzeichen vertauscht",
    hint: "Prüfe das Vorzeichen beim Umstellen: Setze deine Zahl in die Gleichung aus der Klammer ein. Wird sie null?",
    produce: (correct) => {
      const quadratic = quadraticOf(correct);
      if (!quadratic || quadratic.a !== 0 || quadratic.b === 0 || quadratic.c % quadratic.b !== 0 || quadratic.c === 0) return [];
      return lines(`x = ${quadratic.c / quadratic.b}`);
    },
  },
  {
    id: "loesungsmenge-eine",
    label: "Nur eine der beiden Lösungen in die Lösungsmenge geschrieben",
    hint: "Prüfe, wie viele Faktoren null werden können: Jeder Faktor liefert eine Lösung. Beide gehören in die Lösungsmenge $L$.",
    produce: (correct) => {
      const factor = factorOf(correct);
      return factor ? lines(setText(factor.s), setText(0)) : [];
    },
  },
]);

// ---------------------------------------------------------------- the p-q formula

interface PqShape {
  readonly p: number;
  readonly q: number;
  /** -p/2 */
  readonly h: number;
  /** D = (p/2)² − q */
  readonly d: number;
  /** √D when D is the square of a whole number, else undefined */
  readonly s: number | undefined;
}

/** `x² + p x + q = 0` with p even, so that D is a whole number. */
function pqOf(line: Line): PqShape | undefined {
  const quadratic = quadraticOf(line);
  if (!quadratic || quadratic.a !== 1 || quadratic.b % 2 !== 0 || quadratic.b === 0 || quadratic.c === 0) return undefined;
  const d = (quadratic.b / 2) ** 2 - quadratic.c;
  const s = d >= 0 && Number.isInteger(Math.sqrt(d)) ? Math.sqrt(d) : undefined;
  return { p: quadratic.b, q: quadratic.c, h: -quadratic.b / 2, d, s };
}

/** The wrong value of D, written as the equation a student's line becomes once D is put in: the right D on the left. */
const wrongD = (shape: PqShape, value: number): Line[] => (value === shape.d ? [] : lines(`${shape.d} = ${value}`));

export const pqErrors: TypicalError[] = withoutOverlap([
  {
    id: "p-vorzeichen",
    label: "Bei -p/2 das Vorzeichen von p nicht umgedreht",
    hint: "Prüfe die Formel: In $x = -p/2 + √D$ steht vor $p/2$ ein Minus. Ist $p$ negativ, wird aus $-p/2$ eine positive Zahl.",
    produce: (correct) => {
      const shape = pqOf(correct);
      if (!shape || shape.s === undefined) return [];
      const values = [...new Set([-shape.h + shape.s, -shape.h - shape.s])];
      const roots = [shape.h + shape.s, shape.h - shape.s];
      return lines(...values.filter((value) => !roots.includes(value)).map((value) => `x = ${value}`));
    },
  },
  {
    id: "wurzel-vergessen",
    label: "Die Wurzel aus D nicht gezogen",
    hint: "Prüfe, ob du in der Formel $√D$ benutzt hast: Erst $D$ ausrechnen, dann daraus die Wurzel ziehen.",
    produce: (correct) => {
      const shape = pqOf(correct);
      if (!shape || shape.s === undefined || shape.d === shape.s || shape.d < 0) return [];
      return lines(`x = ${shape.h + shape.d}`, `x = ${shape.h - shape.d}`);
    },
  },
  {
    id: "fehlendes-plusminus",
    label: "Nur eine der beiden Lösungen aus der Formel genommen",
    hint: "Prüfe die Formel: Vor der Wurzel steht $+$ und $-$. Jedes Vorzeichen gibt eine Lösung.",
    produce: (correct) => {
      const shape = pqOf(correct);
      if (!shape || shape.s === undefined || shape.d <= 0) return [];
      return lines(`x = ${shape.h + shape.s}`, `x = ${shape.h - shape.s}`, setText(shape.h + shape.s), setText(shape.h - shape.s));
    },
  },
  {
    id: "d-vorzeichen-q",
    label: "Bei D das Vorzeichen von q nicht beachtet",
    hint: "Prüfe die Formel $D = (p/2)^2 - q$: Vor $q$ steht ein Minus. Ist $q$ selbst negativ, wird daraus ein Plus.",
    produce: (correct) => {
      const shape = pqOf(correct);
      return shape ? wrongD(shape, shape.h * shape.h + shape.q) : [];
    },
  },
  {
    id: "d-ohne-halbieren",
    label: "p für D nicht halbiert",
    hint: "Prüfe den ersten Teil von $D$: In der Formel steht $(p/2)^2$, also erst $p$ halbieren, dann quadrieren.",
    produce: (correct) => {
      const shape = pqOf(correct);
      return shape ? wrongD(shape, shape.p * shape.p - shape.q) : [];
    },
  },
  {
    id: "d-ohne-quadrat",
    label: "Die Hälfte von p für D nicht quadriert",
    hint: "Prüfe, ob du $p/2$ quadriert hast: In $D$ steht $(p/2)^2$, nicht $p/2$.",
    produce: (correct) => {
      const shape = pqOf(correct);
      return shape && Math.abs(shape.p / 2) > 1 ? wrongD(shape, shape.p / 2 - shape.q) : [];
    },
  },
  {
    id: "d-null-keine-loesung",
    label: "D = 0 als „keine Lösung“ gedeutet (D ≤ 0 statt D < 0)",
    hint: "Prüfe, wann es keine Lösung gibt: nur bei $D < 0$. Bei $D = 0$ ist $√D = 0$, und es bleibt genau eine Lösung, $x = -p/2$.",
    produce: (correct) => {
      const shape = pqOf(correct);
      return shape && shape.d === 0 ? lines("L = {}") : [];
    },
  },
  {
    id: "d-negativ-wurzel",
    label: "Aus der negativen Zahl D trotzdem die Wurzel gezogen",
    hint: "Prüfe $D$: Ist $D$ negativ, gibt es keine Zahl, deren Quadrat $D$ ist. Die Gleichung hat dann keine Lösung, $L = {}$.",
    produce: (correct) => {
      const shape = pqOf(correct);
      if (!shape || shape.d >= 0) return [];
      return lines(`x = ${shape.h} + √${-shape.d}`, `x = ${shape.h} - √${-shape.d}`, `L = {${shape.h} + √${-shape.d}; ${shape.h} - √${-shape.d}}`);
    },
  },
]);

/** The errors of the beet: those of the p-q formula for two solutions, and the one of multiplying out the first line. */
export const beetErrors: TypicalError[] = withoutOverlap([
  {
    id: "klammer-ausmultiplizieren",
    label: "Die Klammer nicht vollständig ausmultipliziert",
    hint: "Prüfe die Klammer: $x$ wird mit jedem Summanden in der Klammer multipliziert, nicht nur mit dem ersten.",
    produce: (correct) => {
      if (correct.kind !== "equation" || correct.left.kind !== "mul" || correct.left.left.kind !== "var" || correct.left.right.kind !== "add") return [];
      const [k, area] = [intOf(correct.left.right.right), intOf(correct.right)];
      return k === undefined || area === undefined ? [] : lines(`x^2 + ${k} = ${area}`);
    },
  },
  ...pqErrors.filter((error) => error.id !== "d-null-keine-loesung" && error.id !== "d-negativ-wurzel"),
]);

// ---------------------------------------------------------------- the boxes p, q and D

const num = (value: number) => ({ kind: "num" as const, value: { n: BigInt(value), d: 1n } });

/** p, q and D of the boxes of a `numbers` line, if they are whole numbers. */
function boxesOf(line: Line): { p: number; q: number; d: number } | undefined {
  if (line.kind !== "numbers") return undefined;
  const [p, q, d] = [line.fields.p, line.fields.q, line.fields.d].map((expr) => (expr ? intOf(expr) : undefined));
  return p === undefined || q === undefined || d === undefined ? undefined : { p, q, d };
}

/** The boxes with other numbers, unless that is the correct answer after all. */
function wrongBoxes(correct: Line, make: (boxes: { p: number; q: number; d: number }) => { p: number; q: number; d: number }): Line[] {
  const boxes = boxesOf(correct);
  if (!boxes) return [];
  const made = make(boxes);
  const wrong: NumbersLine = { kind: "numbers", fields: { p: num(made.p), q: num(made.q), d: num(made.d) } };
  return compareParsed(wrong, correct) === "different" ? [wrong] : [];
}

export const boxErrors: TypicalError[] = withoutOverlap(
  [
    {
      id: "p-vorzeichen",
      label: "Das Vorzeichen von p nicht beachtet",
      hint: "Prüfe $p$: Es ist die Zahl vor dem $x$ mit ihrem Vorzeichen, in $x^2 - 6x + 5 = 0$ also $-6$.",
      produce: (correct) => wrongBoxes(correct, ({ p, q, d }) => ({ p: -p, q, d })),
    },
    {
      id: "q-vorzeichen",
      label: "Das Vorzeichen von q nicht beachtet",
      hint: "Prüfe $q$: Es ist die Zahl ohne $x$ am Ende mit ihrem Vorzeichen.",
      produce: (correct) => wrongBoxes(correct, ({ p, q, d }) => ({ p, q: -q, d })),
    },
    {
      id: "d-vorzeichen-q",
      label: "Bei D das Vorzeichen von q nicht beachtet",
      hint: "Prüfe die Formel $D = (p/2)^2 - q$: Vor $q$ steht ein Minus. Ist $q$ selbst negativ, wird daraus ein Plus.",
      produce: (correct) => wrongBoxes(correct, ({ p, q }) => ({ p, q, d: (p / 2) ** 2 + q })),
    },
    {
      id: "d-ohne-halbieren",
      label: "p für D nicht halbiert",
      hint: "Prüfe den ersten Teil von $D$: In der Formel steht $(p/2)^2$, also erst $p$ halbieren, dann quadrieren.",
      produce: (correct) => wrongBoxes(correct, ({ p, q }) => ({ p, q, d: p * p - q })),
    },
    {
      id: "d-ohne-quadrat",
      label: "Die Hälfte von p für D nicht quadriert",
      hint: "Prüfe, ob du $p/2$ quadriert hast: In $D$ steht $(p/2)^2$, nicht $p/2$.",
      produce: (correct) => wrongBoxes(correct, ({ p, q }) => ({ p, q, d: p / 2 - q })),
    },
  ],
  compareParsed,
);

