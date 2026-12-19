import { describe, expect, it } from "vitest";
import { contentHash } from "~/content/hash";
import { pathTaskOf } from "~/content/pathTask";
import { parseTaskType, type Solution, type Task, type TaskType } from "~/content/schema";
import { parse } from "~/lib/checker/parse";
import { checkPath } from "~/lib/checker/path";
import { mathOf } from "~/lib/formula/segments";
import { generate } from "~/lib/tasks/generate";
import { floatLine } from "~~/tests/helpers/floatLine";
import { verifyTaskType } from "~~/scripts/verify";
import { taskTypes } from "./tasks";

const SEEDS = Array.from({ length: 200 }, (_value, index) => index + 1);
const FORBIDDEN = /falsch|Fehler|schlecht|dumm|leicht|einfach|klug|schlau|talentiert|begabt/i;

const typeOf = (id: string): TaskType => {
  const type = taskTypes.find((candidate) => candidate.id === id);
  if (!type) throw new Error(`no task type ${id}`);
  return type;
};
const tasksOf = (type: TaskType): Task[] => SEEDS.map((seed) => generate(type, seed));
const PATH_TYPES = ["quadgl-rein", "quadgl-ausklammern", "quadgl-pq-formel", "quadgl-beet"] as const;

/** The real solutions of an equation in x, worked out with floating point numbers (the oracle of the tests, not the checker). */
function rootsOf(text: string, given: Readonly<Record<string, number>> = {}): readonly number[] {
  const parsed = parse(text, { variables: ["x", "p", "q", "D"] });
  if (parsed.kind === "unreadable") throw new Error(`not a line: ${text}`);
  const line = floatLine(parsed, given);
  if (line.kind !== "roots" || line.roots === "all") throw new Error(`no roots: ${text}`);
  return [...line.roots].sort((left, right) => left - right);
}
/** The numbers inside `L = {…}`, worked out with floating point numbers. */
function elementsOf(set: string): number[] {
  const parsed = parse(set, { variables: [] });
  if (parsed.kind !== "solutionSet") throw new Error(`not a set: ${set}`);
  return parsed.elements.map((element) => {
    const line = floatLine({ kind: "equation", left: { kind: "var", name: "x" }, right: element }, {});
    if (line.kind !== "roots" || line.roots === "all") throw new Error(set);
    return line.roots[0] ?? Number.NaN;
  }).sort((left, right) => left - right);
}

describe("the task types of Quadratische Gleichungen", () => {
  it("are the ones the unit uses, and each keeps the content format and the gate's checks, with 25 variants", () => {
    expect(taskTypes.map((type) => type.id)).toEqual([...PATH_TYPES, "quadgl-pq-werte", "quadgl-anzahl-loesungen", "quadgl-warum-keine-loesung"]);
    for (const type of taskTypes) {
      expect(() => parseTaskType(type)).not.toThrow();
      const report = verifyTaskType(type);
      expect(report.problems, type.id).toEqual([]);
      expect(report.variants).toBe(25);
      expect(report.distinct, type.id).toBeGreaterThanOrEqual(10);
    }
    // The gate checks 25 variants of 6 types with the exact checker: it needs more than the default 5 s when the machine is busy.
  }, 30_000);

  it("give the same hash twice, and different hashes for different types", () => {
    const hashes = taskTypes.map((type) => contentHash(type));
    expect(new Set(hashes).size).toBe(hashes.length);
    expect(taskTypes.map((type) => contentHash(type))).toEqual(hashes);
  });

  it("need no calculator, and the ways of solving are procedure tasks", () => {
    for (const type of taskTypes) expect(type.aids).toBe("none");
    for (const id of PATH_TYPES) expect(typeOf(id).kind).toBe("procedure");
    expect(typeOf("quadgl-pq-werte").kind).toBe("recall");
  });

  it("give three help steps, and name each error, in neutral words (FR-010, FR-011)", () => {
    for (const type of taskTypes) {
      expect(type.hints).toHaveLength(3);
      for (const text of [...type.hints, ...type.typicalErrors.flatMap((error) => [error.hint, error.label])]) expect(text, type.id).not.toMatch(FORBIDDEN);
      for (const task of tasksOf(type).slice(0, 30)) {
        const choiceErrors = Object.values(type.solve(task).choiceErrors ?? {});
        for (const error of choiceErrors) expect(`${error.label} ${error.hint}`, type.id).not.toMatch(FORBIDDEN);
        expect(task.statement, type.id).not.toMatch(FORBIDDEN);
      }
    }
  });

  it("name the typical errors of the notes: the sign when resolving a bracket or moving a term, a missing plus-minus, p with the wrong sign, D below 0 against D at most 0", () => {
    const ids = new Set(taskTypes.flatMap((type) => type.typicalErrors.map((error) => error.id)));
    for (const id of ["vorzeichen-umstellen", "fehlendes-plusminus", "p-vorzeichen", "klammer-vorzeichen", "d-null-keine-loesung", "wurzel-vergessen"]) expect(ids.has(id), id).toBe(true);
    const choice = typeOf("quadgl-anzahl-loesungen");
    const named = tasksOf(choice).flatMap((task) => Object.values(choice.solve(task).choiceErrors ?? {}).map((error) => error.id));
    expect(named).toContain("d-null-keine-loesung");
  });
});

describe("the solution paths", () => {
  for (const id of PATH_TYPES) {
    const type = typeOf(id);

    it(`${id}: the start is the equation of the statement, and the goal are exactly its solutions (200 seeds, worked out with floating point numbers)`, () => {
      for (const task of tasksOf(type)) {
        const solution = type.solve(task);
        const spec = solution.path;
        expect(spec, task.statement).toBeDefined();
        const given = { p: task.values.p ?? 0, q: task.values.q ?? 0, D: task.values.d ?? 0 };
        const roots = rootsOf(spec?.start ?? "", given);
        const goal = elementsOf(spec?.goal ?? "L = {}");
        expect(goal.length, task.statement).toBe(roots.length);
        goal.forEach((value, index) => expect(value, task.statement).toBeCloseTo(roots[index] ?? Number.NaN, 9));
        expect(mathOf(task.statement).some((formula) => formula === spec?.start || formula.replace(/ /g, "") === (spec?.start ?? "").replace(/ /g, "")), `${task.statement} / ${spec?.start}`).toBe(true);
      }
    });

    it(`${id}: the model path is valid line by line and complete, and checkPath accepts it from the content (200 seeds)`, () => {
      for (const task of tasksOf(type)) {
        const solution = type.solve(task);
        const verdict = checkPath(pathTaskOf(type, solution), solution.path?.model ?? [], solution.correct);
        expect(verdict.lines.every((line) => line === "valid"), task.statement).toBe(true);
        expect(verdict.complete, task.statement).toBe(true);
      }
    });

    it(`${id}: leaves lines empty for the guided practice, and keeps some of the lines given`, () => {
      for (const task of tasksOf(type).slice(0, 40)) {
        const spec = type.solve(task).path;
        expect(spec?.gaps?.length ?? 0, task.statement).toBeGreaterThanOrEqual(1);
        expect(spec?.gaps?.length ?? 0, task.statement).toBeLessThan(Math.ceil((spec?.model.length ?? 0) / 2) + 1);
      }
    });
  }

  it("the p-q formula: D below 0 gives no solution, D equal to 0 one, D above 0 two (FR-025)", () => {
    const type = typeOf("quadgl-pq-formel");
    const counts = new Map<string, number>();
    for (const task of tasksOf(type)) {
      const p = task.values.p ?? 0;
      const q = task.values.q ?? 0;
      const d = (p / 2) ** 2 - q;
      const goal = elementsOf(type.solve(task).path?.goal ?? "");
      const expected = d < 0 ? 0 : d === 0 ? 1 : 2;
      expect(goal.length, task.statement).toBe(expected);
      counts.set(String(expected), (counts.get(String(expected)) ?? 0) + 1);
      const relations = type.solve(task).context.relations ?? [];
      expect(relations).toEqual([`p = ${p}`, `q = ${q}`, "D = (p/2)^2 - q"]);
    }
    expect([...counts.keys()].sort()).toEqual(["0", "1", "2"]);
  });

  it("the beet: the answer sentence names the side that fits and says why the other solution does not (FR-030)", () => {
    const type = typeOf("quadgl-beet");
    for (const task of tasksOf(type).slice(0, 30)) {
      const solution: Solution = type.solve(task);
      expect(solution.path?.parts).toEqual(expect.arrayContaining(["check", "answerSentence"]));
      expect(solution.correct).toMatch(/nicht möglich|kein/);
      expect(solution.correct).toContain(String(task.values.w));
    }
  });
});

describe("the kicks of the task type quadgl-ausklammern (FR-004)", () => {
  const type = typeOf("quadgl-ausklammern");

  it("are kicks a ball can really make: it lands 14 to 30 m away, flies 2 to 5 m high and leaves the foot at 25 to 45 degrees (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const { m = 0, s = 0 } = task.values;
      expect(s, task.statement).toBeGreaterThanOrEqual(14);
      expect(s, task.statement).toBeLessThanOrEqual(30);
      const peak = (s * s) / (4 * m);
      expect(peak, task.statement).toBeGreaterThanOrEqual(2);
      expect(peak, task.statement).toBeLessThanOrEqual(5);
      const angle = (Math.atan(s / m) * 180) / Math.PI;
      expect(angle, task.statement).toBeGreaterThanOrEqual(25);
      expect(angle, task.statement).toBeLessThanOrEqual(45);
    }
  });

  it("write the path with decimal numbers and the equation without them, and both have the solutions 0 and s: the ball is on the ground there (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const { m = 0, s = 0 } = task.values;
      const formulas = mathOf(task.statement);
      const path = formulas.find((formula) => formula.startsWith("y = "));
      expect(path, task.statement).toBeDefined();
      expect(path).toContain(",");
      const [first = Number.NaN, second = Number.NaN] = rootsOf(`${(path ?? "").slice(4)} = 0`);
      expect(first, task.statement).toBeCloseTo(0, 9);
      expect(second, task.statement).toBeCloseTo(s, 9);
      expect(task.statement, task.statement).toContain(`Mit ${m} multipliziert`);
      const [low = Number.NaN, high = Number.NaN] = rootsOf(type.solve(task).path?.start ?? "");
      expect(low, task.statement).toBeCloseTo(0, 9);
      expect(high, task.statement).toBeCloseTo(s, 9);
      expect(type.solve(task).correct, task.statement).toContain(`${s} m`);
    }
  });

  it("have at least 12 different kicks, so a student meets few repeats", () => {
    expect(new Set(tasksOf(type).map((task) => `${task.values.m}/${task.values.s}`)).size).toBeGreaterThanOrEqual(12);
  });
});

describe("the number boxes and the count of solutions", () => {
  it("pq-werte: p, q and D are the values of the equation in the statement, D = (p/2)² − q (200 seeds)", () => {
    const type = typeOf("quadgl-pq-werte");
    for (const task of tasksOf(type)) {
      const { p, q, d } = task.values;
      const solution = type.solve(task);
      expect(solution.fields).toEqual({ p: String(p), q: String(q), d: String(((p ?? 0) / 2) ** 2 - (q ?? 0)) });
      expect(task.fields?.map((field) => field.id)).toEqual(["p", "q", "d"]);
      expect(d).toBe(((p ?? 0) / 2) ** 2 - (q ?? 0));
    }
  });

  it("anzahl-loesungen: the right option is the number of real solutions of the equation in the statement, with D below 0, equal to 0 and above 0 all present (200 seeds)", () => {
    const type = typeOf("quadgl-anzahl-loesungen");
    const seen = new Set<string>();
    for (const task of tasksOf(type)) {
      const solution = type.solve(task);
      const p = task.values.p ?? 0;
      const q = task.values.q ?? 0;
      const roots = rootsOf(`x^2 + ${p}x + ${q} = 0`.replaceAll("+ -", "- "));
      expect(solution.correct, task.statement).toBe(["keine", "eine", "zwei"][roots.length]);
      seen.add(solution.correct);
      expect(task.options?.map((option) => option.id).sort()).toEqual(["eine", "keine", "zwei"]);
    }
    expect([...seen].sort()).toEqual(["eine", "keine", "zwei"]);
  });
});

describe("the reason for no solution (FR-047)", () => {
  const type = typeOf("quadgl-warum-keine-loesung");

  it("is a task of the kind deepening, and every variant is an equation without a solution (200 seeds)", () => {
    expect(type.kind).toBe("deepening");
    for (const task of tasksOf(type)) {
      const equation = mathOf(task.statement)[0] ?? "";
      expect(rootsOf(equation), task.statement).toEqual([]);
      expect(task.values.d).toBeLessThan(0);
    }
  });

  it("has four different options, and the right one names D, its sign and why that leaves no solution", () => {
    for (const task of tasksOf(type)) {
      expect(task.options).toHaveLength(4);
      expect(new Set(task.options?.map((option) => option.text)).size).toBe(4);
      const right = task.options?.find((option) => option.id === type.solve(task).correct);
      expect(right?.text).toContain(`$D = ${task.values.d}$`);
      expect(right?.text).toContain("kleiner als null");
      expect(right?.text).toContain("keine Wurzel");
    }
  });

  it("names what each wrong reason misses, and shuffles the options with the seed", () => {
    const errors = Object.values(type.solve(generate(type, 1)).choiceErrors ?? {}).map((error) => error.id);
    expect(errors).toEqual(["d-negativ-loesung-negativ", "faktor-vor-x-quadrat", "q-positiv-nie"]);
    const places = new Set(tasksOf(type).map((task) => task.options?.findIndex((option) => option.id === type.solve(task).correct)));
    expect(places.size).toBe(4);
  });
});
