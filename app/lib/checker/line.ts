/**
 * Reading the lines of a solution path and the notes beside them (contracts/checker.md section 5).
 * A line is read by the same parser as every answer. Then the relations the task gives are put in
 * for the names they define, so a line that says `D = 4` and one that says `D = (p/2)² − q` are the
 * numbers they stand for. A line `x₁ = value` is written as `x = value` and belongs to the branch
 * `x1`. Reading never judges: a line that cannot be read says where and why.
 *
 * The note of a line says what is done to it to get the next one (`| − 3`, `| : 2`, `| √`). It is
 * read here and compared with the next line by `noteMatches`; a note that cannot be read is no
 * mistake of the line.
 */
import type { CheckContext } from "./context";
import { compareTerms } from "./equal";
import { normalizeVariable, parse, type Expr, type Parsed, type Span, type UnreadableReason } from "./parse";

// ---------------------------------------------------------------- the context of a path

/** The task's context, made ready for reading lines. */
export interface PathContext {
  /** What the parser accepts: the task's variables and the unknown with an index, `x1` to `x9`. */
  readonly variables: readonly string[];
  /** Each variable a relation defines, with its term fully resolved: no relation variable is left in it. */
  readonly given: ReadonlyMap<string, Expr>;
  /** The variables the task lists that no relation defines. An unknown with an index is one of them with a number behind it. */
  readonly unknowns: ReadonlySet<string>;
}

type Replace = (name: string) => Expr | undefined;

/** The term with each variable for which `replace` has a term replaced by it. */
export function substitute(expr: Expr, replace: Replace): Expr {
  switch (expr.kind) {
    case "num":
      return expr;
    case "var":
      return replace(expr.name) ?? expr;
    case "neg":
    case "sqrt":
      return { ...expr, arg: substitute(expr.arg, replace) };
    case "pow":
      return { ...expr, base: substitute(expr.base, replace) };
    default:
      return { ...expr, left: substitute(expr.left, replace), right: substitute(expr.right, replace) };
  }
}

/** Does the term write a variable? (Syntactically: `x − x` does.) */
export function mentionsVariable(expr: Expr): boolean {
  switch (expr.kind) {
    case "num":
      return false;
    case "var":
      return true;
    case "neg":
    case "sqrt":
      return mentionsVariable(expr.arg);
    case "pow":
      return mentionsVariable(expr.base);
    default:
      return mentionsVariable(expr.left) || mentionsVariable(expr.right);
  }
}

/** The given relations as terms, resolved. Throws `Error`: a relation that is wrong is a mistake of the content, not of the student. */
function resolveGiven(relations: readonly string[], variables: readonly string[]): Map<string, Expr> {
  const raw = new Map<string, Expr>();
  for (const text of relations) {
    const parsed = parse(text, { variables });
    if (parsed.kind !== "equation" || parsed.left.kind !== "var") throw new Error(`a relation is an equation "variable = term": "${text}"`);
    if (raw.has(parsed.left.name)) throw new Error(`the variable ${parsed.left.name} has two relations`);
    raw.set(parsed.left.name, parsed.right);
  }
  const resolved = new Map<string, Expr>();
  const resolve = (name: string, route: readonly string[]): Expr => {
    const known = resolved.get(name);
    if (known) return known;
    if (route.includes(name)) throw new Error(`the relations of ${[...route, name].join(" > ")} go in a circle`);
    const term = substitute(raw.get(name)!, (inner) => (raw.has(inner) ? resolve(inner, [...route, name]) : undefined));
    resolved.set(name, term);
    return term;
  };
  for (const name of raw.keys()) resolve(name, []);
  return resolved;
}

export function prepareContext(context: CheckContext): PathContext {
  const declared = context.variables.map(normalizeVariable);
  const indexed = declared.filter((name) => /^[A-Za-z]$/.test(name)).flatMap((name) => Array.from({ length: 9 }, (_value, index) => `${name}${index + 1}`));
  const variables = [...new Set([...declared, ...indexed])];
  const given = resolveGiven(context.relations ?? [], variables);
  return { variables, given, unknowns: new Set(declared.filter((name) => !given.has(name))) };
}

// ---------------------------------------------------------------- a line

/** One line as the student wrote it: the term or equation, the note beside it, and the branch it belongs to. */
export interface PathLineInput {
  readonly text: string;
  /** What the student says is done to this line to get the next one, such as `| − 3`. */
  readonly note?: string;
  /** The branch the line belongs to (`x₁`, `x₂`); no branch means the main path. */
  readonly branch?: string;
}

/**
 * What a line is in the path. `chain` is about the unknown and follows from the line before. An
 * `auxiliary` line has only numbers once the givens are put in (`D = 4`): it is true or not, and the
 * lines after it do not follow from it. A `probe` is such a line with no variable written at all.
 */
export type LineRole = "chain" | "auxiliary" | "probe";

export type ReadLine =
  | { readonly ok: false; readonly reason: UnreadableReason; readonly where: Span }
  | { readonly ok: true; readonly line: Parsed; readonly role: LineRole; readonly branch?: string };

const isEquation = (parsed: Parsed): parsed is Extract<Parsed, { kind: "equation" }> => parsed.kind === "equation";

function mapParsed(parsed: Parsed, change: (expr: Expr) => Expr): Parsed {
  switch (parsed.kind) {
    case "expression":
      return { kind: "expression", expr: change(parsed.expr) };
    case "equation":
      return { kind: "equation", left: change(parsed.left), right: change(parsed.right) };
    case "point":
      return { ...parsed, x: change(parsed.x), y: change(parsed.y) };
    case "solutionSet":
      return { kind: "solutionSet", elements: parsed.elements.map(change) };
  }
}

/** The line with the givens put in. */
export const withGivens = (parsed: Parsed, context: PathContext): Parsed => mapParsed(parsed, (expr) => substitute(expr, (name) => context.given.get(name)));

const BRANCH_NAME = /^([a-z])\d+$/i;

/** `x₁ = value` stands for `x = value` on its own branch; only if x₁ is no variable of the task and the value has no variable. */
function asBranch(line: Parsed, context: PathContext): { line: Parsed; branch?: string } {
  if (!isEquation(line) || line.left.kind !== "var" || context.unknowns.has(line.left.name) || mentionsVariable(line.right)) return { line };
  const base = BRANCH_NAME.exec(line.left.name)?.[1];
  if (!base || !context.unknowns.has(base)) return { line };
  return { line: { kind: "equation", left: { kind: "var", name: base }, right: line.right }, branch: line.left.name };
}

const normalizeBranch = (branch: string | undefined): string | undefined => {
  const name = normalizeVariable((branch ?? "").trim());
  return name === "" ? undefined : name;
};

export function readLine(input: PathLineInput, context: PathContext): ReadLine {
  if (input.text.trim() === "") return { ok: false, reason: "empty", where: { start: 0, end: input.text.length } };
  const parsed = parse(input.text, { variables: context.variables });
  if (parsed.kind === "unreadable") return { ok: false, reason: parsed.reason, where: parsed.where };

  const written = isEquation(parsed) && !mentionsVariable(parsed.left) && !mentionsVariable(parsed.right);
  const { line, branch: inferred } = asBranch(withGivens(parsed, context), context);
  const numbersOnly = isEquation(line) && !mentionsVariable(line.left) && !mentionsVariable(line.right);
  const role: LineRole = numbersOnly ? (written ? "probe" : "auxiliary") : "chain";
  const branch = normalizeBranch(input.branch) ?? inferred;
  return { ok: true, line, role, ...(branch === undefined ? {} : { branch }) };
}

// ---------------------------------------------------------------- the note of a line

export type NoteOperation =
  | { readonly type: "add" | "subtract" | "multiply" | "divide"; readonly operand: Expr }
  | { readonly type: "root" };

export type NoteRead =
  | { readonly kind: "none" }
  | { readonly kind: "unreadable" }
  | { readonly kind: "operation"; readonly operation: NoteOperation };

const OPERATORS: Record<string, "add" | "subtract" | "multiply" | "divide"> = {
  "+": "add", "-": "subtract", "−": "subtract", "–": "subtract",
  "·": "multiply", "*": "multiply", "×": "multiply", "⋅": "multiply", "∙": "multiply",
  ":": "divide", "/": "divide", "÷": "divide",
}; // fmt: skip

/** Read the note beside a line: an operation with its number, or `√`. */
export function readNote(text: string, context: PathContext): NoteRead {
  const note = text.replace(/^[\s|]+/, "").trim();
  if (note === "") return { kind: "none" };
  if (note === "√" || note.toLowerCase() === "sqrt") return { kind: "operation", operation: { type: "root" } };
  const type = OPERATORS[note[0]!];
  if (!type) return { kind: "unreadable" };
  const operand = parse(note.slice(1), { variables: context.variables });
  if (operand.kind !== "expression") return { kind: "unreadable" };
  return { kind: "operation", operation: { type, operand: substitute(operand.expr, (name) => context.given.get(name)) } };
}

/** The sides of a line a note can work on: the two sides of an equation, or the term. */
function sidesOf(line: Parsed): readonly Expr[] | undefined {
  if (line.kind === "equation") return [line.left, line.right];
  return line.kind === "expression" ? [line.expr] : undefined;
}

const KINDS = { add: "add", subtract: "sub", multiply: "mul", divide: "div" } as const;

export type NoteMatch = "matches" | "mismatch" | "unchecked";

/**
 * Is `next` what the operation of the note gives from `previous`? Each side is compared with its own
 * result, in normal form, so `x + 3 = 5 | − 3` gives `x = 2` and does not give `x = 8`. `√` asks for
 * a side whose square is the side before, for either sign. What cannot be compared (a line of
 * another kind, a number outside the exact domain) is `unchecked`, and never a mismatch.
 */
export function noteMatches(previous: Parsed, operation: NoteOperation, next: Parsed): NoteMatch {
  const [before, after] = [sidesOf(previous), sidesOf(next)];
  if (!before || !after || before.length !== after.length || previous.kind !== next.kind) return "unchecked";
  if (operation.type === "root" && before.length !== 2) return "unchecked";
  const results = before.map((side, index) => {
    const target = after[index]!;
    return operation.type === "root"
      ? compareTerms({ kind: "pow", base: target, exp: 2 }, side)
      : compareTerms({ kind: KINDS[operation.type], left: side, right: operation.operand }, target);
  });
  if (results.includes("different")) return "mismatch";
  return results.includes("unverifiable") ? "unchecked" : "matches";
}
