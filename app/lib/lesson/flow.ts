/**
 * The course of a unit and the help ladder, as pure rules (FR-002, FR-010, FR-012). A unit has six
 * phases in a fixed order; inside a phase the student goes step by step (a thought of the theory, a
 * line of the worked example, a task of a practice phase). The student can go one step back, also
 * into the phase before, and can choose any phase from the row of phases (FR-048); inside a phase the
 * way forward is step by step.
 *
 * The help ladder has three rungs: a hint, a partial step and the model solution. The model solution
 * is not offered before the first own attempt, unless the student gives the task up on purpose. The
 * final recall has no ladder; its solution is shown only after the attempt (FR-012).
 */
import type { Unit } from "~/content/schema";
import type { AttemptPhase, HelpLevel } from "~/lib/progress/vocabulary";

export const PHASE_KINDS = ["activation", "theory", "workedExample", "guidedPractice", "freePractice", "finalRecall"] as const;
export type PhaseKind = (typeof PHASE_KINDS)[number];

/** Where a student is in a unit: the index of the phase and the step within it. */
export interface Position {
  readonly phase: number;
  readonly step: number;
}

export const START: Position = { phase: 0, step: 0 };

/** How many steps a phase has: the activation two (the intro of the unit, then the warm-up question), the theory its thoughts, the example its lines, a practice phase its tasks. */
export function stepCount(unit: Unit, phase: number): number {
  const content = unit.phases[phase];
  if (!content) throw new RangeError(`a unit has no phase ${phase}`);
  switch (content.kind) {
    case "activation":
      return 2;
    case "theory":
      return content.steps.length;
    case "workedExample":
      return content.lines.length;
    default:
      return content.taskTypeIds.length;
  }
}

/** The position after this one, or `null` when the unit is done. */
export function next(unit: Unit, position: Position): Position | null {
  if (position.step + 1 < stepCount(unit, position.phase)) return { phase: position.phase, step: position.step + 1 };
  return position.phase + 1 < unit.phases.length ? { phase: position.phase + 1, step: 0 } : null;
}

/** The position before this one (the last step of the phase before at the start of a phase), or `null` at the very start. */
export function previous(unit: Unit, position: Position): Position | null {
  if (position.step > 0) return { phase: position.phase, step: position.step - 1 };
  if (position.phase === 0) return null;
  return { phase: position.phase - 1, step: stepCount(unit, position.phase - 1) - 1 };
}

/** The phase a task of this phase is written under in an attempt; the other phases have no tasks. */
export function attemptPhaseOf(kind: PhaseKind): AttemptPhase | null {
  switch (kind) {
    case "guidedPractice":
      return "guided";
    case "freePractice":
      return "free";
    case "finalRecall":
      return "final";
    default:
      return null;
  }
}

// ---------------------------------------------------------------- the help ladder

/** What has happened to one task so far. */
export interface TaskProgress {
  /** The highest rung of the ladder used: 0 is none (FR-033). */
  readonly helpLevel: HelpLevel;
  /** How many times the student has handed in an answer. */
  readonly submissions: number;
  readonly gaveUp: boolean;
}

export const FRESH_TASK: TaskProgress = { helpLevel: 0, submissions: 0, gaveUp: false };

/** The final recall allows one correction: the second handing in is the last (FR-012). Only the first counts for the stars (FR-037). */
export const FINAL_RECALL_TRIES = 2;

/** The final recall is without help (FR-012). */
export const helpAllowed = (kind: PhaseKind): boolean => kind !== "finalRecall";

/** The rung a request for help would reach, or `null` if there is none to offer now. */
export function nextHelpLevel(progress: TaskProgress, kind: PhaseKind): HelpLevel | null {
  if (!helpAllowed(kind) || progress.helpLevel >= 3) return null;
  const level = (progress.helpLevel + 1) as HelpLevel;
  // The model solution comes after an own attempt, or when the student gives up.
  if (level === 3 && progress.submissions === 0 && !progress.gaveUp) return null;
  return level;
}

/** The progress after asking for the next rung; unchanged if there is none to offer. */
export function requestHelp(progress: TaskProgress, kind: PhaseKind): TaskProgress {
  const level = nextHelpLevel(progress, kind);
  return level === null ? progress : { ...progress, helpLevel: level };
}

/** The student handed in an answer. */
export const submitted = (progress: TaskProgress): TaskProgress => ({ ...progress, submissions: progress.submissions + 1 });

/** The student gives the task up: the model solution is shown, and the task counts as not solved. */
export function giveUp(progress: TaskProgress, kind: PhaseKind): TaskProgress {
  return { ...progress, gaveUp: true, helpLevel: helpAllowed(kind) ? 3 : progress.helpLevel };
}

/** May the student see the model solution of this task now? */
export function modelSolutionVisible(progress: TaskProgress, kind: PhaseKind): boolean {
  if (progress.gaveUp) return true;
  return helpAllowed(kind) ? progress.helpLevel >= 3 : progress.submissions >= FINAL_RECALL_TRIES;
}

export type PhaseState = "done" | "current" | "upcoming";

/** What the phase bar shows for each of the six phases when the student is in phase `current` (6 or more: the unit is finished). */
export const phaseStates = (current: number): PhaseState[] =>
  PHASE_KINDS.map((_kind, index): PhaseState => (index < current ? "done" : index === current ? "current" : "upcoming"));

// ---------------------------------------------------------------- the six steps of a module

/** The course of a module as the student sees it (research.md R10): a view on the six phases, which stay as they are in the record. */
export const MODULE_STEPS = ["goal", "connect", "explore", "order", "practice", "think"] as const;
export type ModuleStep = (typeof MODULE_STEPS)[number];

/** The index of the theory step that states the rule, which is "Ordnen". */
const ruleStepIndex = (unit: Unit): number => {
  const theory = unit.phases[1];
  return theory.kind === "theory" ? theory.steps.findIndex((step) => step.role === "rule") : -1;
};

/**
 * The step of the course a place belongs to. The intro is "Frage und Ziel", the warm-up "Anknüpfen", the
 * thoughts of the theory "Erkunden" except the rule, which is "Ordnen". The worked example is
 * "Erkunden" for a procedure (it is shown first) and "Üben" for a concept. A phase beyond the last is the
 * closing screen with the open question: "Weiterdenken".
 */
export function moduleStepOf(phase: number, step: number, unit: Unit): ModuleStep {
  const content = unit.phases[phase];
  if (!content) return "think";
  switch (content.kind) {
    case "activation":
      return step === 0 ? "goal" : "connect";
    case "theory":
      return step === ruleStepIndex(unit) ? "order" : "explore";
    case "workedExample":
      return unit.kind === "procedure" ? "explore" : "practice";
    default:
      return "practice";
  }
}

/** The first place of a step: where choosing the step in the row of steps goes. */
export function firstPositionOf(unit: Unit, step: ModuleStep): Position {
  switch (step) {
    case "goal":
      return { phase: 0, step: 0 };
    case "connect":
      return { phase: 0, step: 1 };
    case "explore":
      return { phase: 1, step: 0 };
    case "order":
      return { phase: 1, step: Math.max(0, ruleStepIndex(unit)) };
    case "practice":
      return { phase: unit.kind === "procedure" ? 3 : 2, step: 0 };
    default:
      return { phase: unit.phases.length, step: 0 };
  }
}

/** What the row of steps shows when the student is in step `current` (`null`: the unit is finished). */
export const moduleStepStates = (current: number | null): PhaseState[] =>
  MODULE_STEPS.map((_step, index): PhaseState => (current === null || index < current ? "done" : index === current ? "current" : "upcoming"));
