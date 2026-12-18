import { describe, expect, it } from "vitest";
import { generate } from "~/lib/tasks/generate";
import { parse, type Expr } from "~/lib/checker/parse";
import { readAnswer } from "~/lib/checker/answer";
import { vertexOfTerm } from "~/lib/parabola/vertexTerm";
import { mathOf } from "~/lib/formula/segments";
import { contentHash } from "~/content/hash";
import { parseTaskType, type Task, type TaskType } from "~/content/schema";
import { verifyTaskType } from "~~/scripts/verify";
import { taskTypes } from "./tasks";

const SEEDS = Array.from({ length: 200 }, (_value, index) => index + 1);

const typeOf = (id: string): TaskType => {
  const type = taskTypes.find((candidate) => candidate.id === id);
  if (!type) throw new Error(`no task type ${id}`);
  return type;
};

/** The term of the first formula in a statement, read by the checker's parser. */
function termIn(statement: string): Expr {
  const formula = mathOf(statement).find((candidate) => candidate.startsWith("y = "));
  const parsed = parse((formula ?? "").replace(/^y = /, ""), { variables: ["x"] });
  if (parsed.kind !== "expression") throw new Error(`no term in: ${statement}`);
  return parsed.expr;
}

/** The vertex read from the statement alone, not from the values the task carries. */
function vertexInStatement(statement: string): { x: number; y: number } {
  const vertex = vertexOfTerm(termIn(statement));
  if (!vertex) throw new Error(`no vertex in: ${statement}`);
  return vertex;
}

const tasksOf = (type: TaskType): Task[] => SEEDS.map((seed) => generate(type, seed));

describe("the task types of Normalparabel verschieben", () => {
  it("keep the content format and the gate's checks, with 25 variants each", () => {
    expect(taskTypes.map((type) => type.id)).toEqual(["normalparabel-scheitelpunkt-ablesen", "normalparabel-richtung", "normalparabel-funktionsterm", "normalparabel-begruendung"]);
    for (const type of taskTypes) {
      expect(() => parseTaskType(type)).not.toThrow();
      const report = verifyTaskType(type);
      expect(report.problems, type.id).toEqual([]);
      expect(report.variants).toBe(25);
      expect(report.distinct, type.id).toBeGreaterThanOrEqual(10);
    }
  });

  it("give the same hash twice, and different hashes for different types", () => {
    const hashes = taskTypes.map((type) => contentHash(type));
    expect(new Set(hashes).size).toBe(hashes.length);
    expect(taskTypes.map((type) => contentHash(type))).toEqual(hashes);
  });

  it("need no calculator and are recall tasks, but the reason, which asks for thinking (the check of a topic is done without aids, FR-013, FR-047)", () => {
    for (const type of taskTypes) {
      expect(type.aids).toBe("none");
      expect(type.kind).toBe(type.id === "normalparabel-begruendung" ? "deepening" : "recall");
    }
  });

  it("give three help steps in neutral words (FR-010, FR-011)", () => {
    for (const type of taskTypes) {
      expect(type.hints).toHaveLength(3);
      for (const hint of [...type.hints, ...type.typicalErrors.map((error) => error.hint)]) {
        expect(hint, type.id).not.toMatch(/falsch|Fehler|schlecht|dumm|leicht|einfach|klug|schlau|talentiert|begabt/i);
      }
    }
  });

  it("name the sign confusion of -d against +d as a typical error (FR-009)", () => {
    for (const type of taskTypes.filter((candidate) => candidate.answerForm !== "choice")) {
      expect(type.typicalErrors.map((error) => error.id), type.id).toContain("vorzeichen-klammer");
    }
    const choice = typeOf("normalparabel-richtung");
    const wrong = choice.solve(generate(choice, 1)).choiceErrors ?? {};
    expect(Object.values(wrong).map((error) => error.id)).toContain("vorzeichen-klammer");
  });
});

describe("Scheitelpunkt ablesen", () => {
  const type = typeOf("normalparabel-scheitelpunkt-ablesen");

  it("asks for the vertex of the term in its statement, and the solution is that vertex (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const vertex = vertexInStatement(task.statement);
      const solution = type.solve(task);
      expect(solution.fields, task.statement).toEqual({ xs: String(vertex.x), ys: String(vertex.y) });
      expect(task.fields?.map((field) => field.id)).toEqual(["xs", "ys"]);
    }
  });

  it("writes the term the way the notes do: a minus in the bracket for a shift to the right, no zero terms", () => {
    for (const task of tasksOf(type)) {
      const term = mathOf(task.statement).find((formula) => formula.startsWith("y = ")) ?? "";
      expect(term, task.statement).not.toMatch(/\+ -|- -|\+ 0|- 0|\(x \+ 0\)|\(x - 0\)/);
    }
  });

  it("keeps the vertex of a size a student can think about, and the two coordinates apart", () => {
    for (const task of tasksOf(type)) {
      const { x, y } = vertexInStatement(task.statement);
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
      expect(Math.abs(x)).toBeLessThanOrEqual(6);
      expect(Math.abs(y)).toBeLessThanOrEqual(6);
      expect(Math.abs(x)).not.toBe(Math.abs(y));
    }
  });

  it("gives step-by-step model lines that end in the vertex", () => {
    for (const task of tasksOf(type).slice(0, 40)) {
      const lines = type.solve(task).modelSteps ?? [];
      expect(lines.length).toBeGreaterThanOrEqual(3);
      const { x, y } = vertexInStatement(task.statement);
      expect(lines.at(-1)).toContain(`$S(${x} | ${y})$`);
    }
  });
});

describe("Richtung der Verschiebung", () => {
  const type = typeOf("normalparabel-richtung");
  const READ = /^(\d+) nach (links|rechts) und (\d+) nach (oben|unten)$/;

  it("has four different options, and the right one is what the term in the statement says (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const { x, y } = vertexInStatement(task.statement);
      expect(task.options).toHaveLength(4);
      const solution = type.solve(task);
      const right = task.options?.find((option) => option.id === solution.correct);
      const match = READ.exec(right?.text ?? "");
      expect(match, `${task.statement} -> ${right?.text}`).not.toBeNull();
      expect(match?.[2]).toBe(x < 0 ? "links" : "rechts");
      expect(Number(match?.[1])).toBe(Math.abs(x));
      expect(match?.[4]).toBe(y < 0 ? "unten" : "oben");
      expect(Number(match?.[3])).toBe(Math.abs(y));
    }
  });

  it("names the confusion behind each wrong option, from what the option says", () => {
    for (const task of tasksOf(type)) {
      const { x, y } = vertexInStatement(task.statement);
      const solution = type.solve(task);
      for (const option of task.options ?? []) {
        if (option.id === solution.correct) continue;
        const match = READ.exec(option.text);
        const flippedHorizontal = (match?.[2] === "links") !== x < 0;
        const flippedVertical = (match?.[4] === "unten") !== y < 0;
        const expected = flippedHorizontal && flippedVertical ? "vorzeichen-beide" : flippedHorizontal ? "vorzeichen-klammer" : "vorzeichen-e";
        expect(solution.choiceErrors?.[option.id]?.id, `${task.statement} ${option.text}`).toBe(expected);
      }
    }
  });

  it("shuffles the options with the seed, so the right one is not always in the same place", () => {
    const places = new Set(tasksOf(type).map((task) => task.options?.findIndex((option) => option.id === type.solve(task).correct)));
    expect(places.size).toBe(4);
  });
});

describe("Begründung für die x-Koordinate (FR-047)", () => {
  const type = typeOf("normalparabel-begruendung");
  const CLAIM = /^Bei \$x = (-?\d+)\$:/;

  it("has four different options, and the right one says the x-coordinate the term in the statement has, with the reason (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const { x } = vertexInStatement(task.statement);
      expect(task.options).toHaveLength(4);
      expect(new Set(task.options?.map((option) => option.text)).size).toBe(4);
      const right = task.options?.find((option) => option.id === type.solve(task).correct);
      expect(Number(CLAIM.exec(right?.text ?? "")?.[1]), task.statement).toBe(x);
      expect(right?.text).toContain("Die Klammer ist dort null");
      expect(right?.text).toContain("nie kleiner als null");
    }
  });

  it("names, for each wrong option, what its reason misses; the one with the flipped sign is the known sign confusion", () => {
    for (const task of tasksOf(type)) {
      const { x } = vertexInStatement(task.statement);
      const solution = type.solve(task);
      for (const option of task.options ?? []) {
        if (option.id === solution.correct) continue;
        const claimed = Number(CLAIM.exec(option.text)?.[1]);
        const error = solution.choiceErrors?.[option.id];
        expect(error, `${task.statement} ${option.text}`).toBeDefined();
        if (claimed !== x) expect(error?.id).toBe("vorzeichen-klammer");
        else expect(["zahl-am-ende-seitlich", "quadrat-groesst"]).toContain(error?.id);
      }
    }
  });

  it("shuffles the options with the seed, so the right one is not always in the same place", () => {
    const places = new Set(tasksOf(type).map((task) => task.options?.findIndex((option) => option.id === type.solve(task).correct)));
    expect(places.size).toBe(4);
  });
});

describe("Funktionsterm aus der Verschiebung", () => {
  const type = typeOf("normalparabel-funktionsterm");
  const SHIFT = /(\d+) Einheiten nach (links|rechts) und (\d+) Einheiten nach (oben|unten) verschoben/;

  it("gives the term of the shift in the statement, in the notation of the notes (200 seeds)", () => {
    for (const task of tasksOf(type)) {
      const match = SHIFT.exec(task.statement);
      expect(match, task.statement).not.toBeNull();
      const wantX = (match?.[2] === "links" ? -1 : 1) * Number(match?.[1]);
      const wantY = (match?.[4] === "unten" ? -1 : 1) * Number(match?.[3]);
      const solution = type.solve(task);
      const read = readAnswer("term", solution.correct, solution.context);
      expect(read.ok).toBe(true);
      const vertex = read.ok && read.line.kind === "expression" ? vertexOfTerm(read.line.expr) : undefined;
      expect(vertex, solution.correct).toEqual({ x: wantX, y: wantY });
      expect(solution.correct, task.statement).toMatch(/^\(x [+-] \d+\)\^2 [+-] \d+$/);
    }
  });

  it("lets the student write the equation with y, as the notes do", () => {
    const solution = type.solve(generate(type, 1));
    expect(solution.context.variables).toEqual(expect.arrayContaining(["x", "y"]));
  });
});
