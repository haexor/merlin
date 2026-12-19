/**
 * The run of one unit: where the student is, what they typed, and what happens when they hand in an
 * answer, ask for help, give a task up or go on. The rules are in `app/lib/lesson` (flow, submit,
 * draft); this joins them to the learning record and to the saved run (FR-014), and keeps no rule of
 * its own. Time and chance enter here, and only here, as the base seed of the tasks and the time of an
 * attempt.
 */
import { useDebounceFn } from "@vueuse/core";
import { toast } from "vue-sonner";
import { computed, ref, watch } from "vue";
import type { Skill, Task, TaskType, Unit } from "~/content/schema";
import type { AttemptRow } from "~/lib/progress/validators";
import { emptyDraft, parseDraft, seedOf, serializeDraft, taskKey, withTask, type RunDraft, type TaskDraft } from "~/lib/lesson/draft";
import { FRESH_TASK, attemptPhaseOf, firstPositionOf, giveUp, next, previous, requestHelp, START, type ModuleStep, type PhaseKind, type Position } from "~/lib/lesson/flow";
import { initialPathDraft, type PathDraft } from "~/lib/lesson/pathDraft";
import { asJudgement, handIn, modelStepsOf, pathAnswerOf, practiceOf } from "~/lib/lesson/pathRun";
import type { PathResult } from "~/lib/lesson/pathView";
import { pathAttemptRow, settlePath } from "~/lib/lesson/submission";
import { attemptRow, errorLabelOf, judge, settle, solutionOf, type Answer, type AttemptContext, type Judgement } from "~/lib/lesson/submit";
import { FINISHED_PHASE, finishRun, resumeRun, saveRun } from "~/lib/progress/unitRuns";
import { vaultStarAwards, vaultUnitRuns } from "~/lib/progress/vaultStorage";
import { generate } from "~/lib/tasks/generate";
import type { RecallRequirement } from "~/lib/stars/rules";
import { reconcileStars } from "~/lib/stars/reconcile";
import type { HelpLevel, Star } from "~/lib/progress/vocabulary";
import { useProgressStore } from "~/stores/progress";

export type Mood = "calm" | "happy" | "thinking" | "helping";
export type RunEvent = "start" | "correct" | "wrong" | "help" | "input" | "gaveUp" | "done";

const initialAnswer = (type: TaskType, task: Task): Answer =>
  type.answerForm === "numbers" ? Object.fromEntries((task.fields ?? []).map((field) => [field.id, ""])) : "";

/** A base seed for a new run. Tasks are made from it and from their place in the run. */
const freshSeed = (): number => (Date.now() % 1_000_000) * 100;

export function useUnitRun(unit: Unit, skill: Skill, recalls: readonly RecallRequirement[]) {
  const { t } = useI18n();
  const content = useContent();
  const record = useLearningRecord();
  const progress = useProgressStore();

  const position = ref<Position>(START);
  const draft = ref<RunDraft>(emptyDraft(0));
  const loaded = ref(false);
  const finished = ref(false);
  const newStars = ref<Star[]>([]);
  const judgement = ref<Judgement | null>(null);
  /** What was handed in for a task with a path, and what the checker said; kept until the next handing in. */
  const pathResult = ref<PathResult | null>(null);
  const event = ref<RunEvent>("start");

  const fail = (error: unknown): void => {
    toast.error(t("errors.save"), { description: error instanceof Error ? error.message : String(error) });
  };

  // ---------------------------------------------------------------- start or resume

  watch(
    record.ready,
    async (ready) => {
      if (!ready || loaded.value) return;
      try {
        const row = await resumeRun(vaultUnitRuns(record.database()), unit.id);
        if (row) {
          position.value = { phase: row.phaseIndex, step: row.stepIndex };
          draft.value = parseDraft(row.draftJson, freshSeed());
        } else {
          draft.value = emptyDraft(freshSeed());
        }
      } catch (error) {
        fail(error);
        draft.value = emptyDraft(freshSeed());
      }
      loaded.value = true;
    },
    { immediate: true },
  );

  async function persist(): Promise<void> {
    if (!record.ready.value) return;
    try {
      await saveRun(vaultUnitRuns(record.database()), {
        unitId: unit.id,
        phaseIndex: position.value.phase,
        stepIndex: position.value.step,
        draftJson: serializeDraft(draft.value),
        updatedAt: Date.now(),
      });
    } catch (error) {
      fail(error);
    }
  }

  /** A path is written for minutes: what is typed is saved a moment after the last change, not at every key. */
  const persistSoon = useDebounceFn(persist, 800);

  // ---------------------------------------------------------------- where the student is

  const phase = computed(() => unit.phases[position.value.phase]);
  const kind = computed<PhaseKind | "finished">(() => phase.value?.kind ?? "finished");

  /** The task at the current place, when it is a place for a task. */
  const current = computed(() => {
    const here = phase.value;
    if (!here || (here.kind !== "guidedPractice" && here.kind !== "freePractice" && here.kind !== "finalRecall")) return null;
    const type = content.value.taskTypes.find((candidate) => candidate.id === here.taskTypeIds[position.value.step]);
    if (!type) return null;
    const task = generate(type, seedOf(draft.value.baseSeed, position.value.phase, position.value.step));
    const solution = solutionOf(type, task);
    return { type, task, solution, kind: here.kind, total: here.taskTypeIds.length, modelSteps: modelStepsOf(solution) };
  });

  const key = computed(() => taskKey(position.value.phase, position.value.step));
  const taskDraft = computed<TaskDraft>(() => {
    const saved = draft.value.tasks[key.value];
    const here = current.value;
    const spec = here?.solution.path;
    const path = saved?.path ?? (here && spec ? initialPathDraft(spec, here.kind === "guidedPractice") : undefined);
    if (saved) return path && !saved.path ? { ...saved, path } : saved;
    return { answer: here ? initialAnswer(here.type, here.task) : "", ...(path ? { path } : {}), progress: FRESH_TASK, finished: false };
  });
  const errorWords = (errorKind: string | undefined): string | null => {
    const here = current.value;
    return here ? errorLabelOf(here.type, here.task, errorKind) : null;
  };
  /** For a task with a path: the pages, and what may be shown of them. */
  const practice = computed(() => {
    const here = current.value;
    const path = taskDraft.value.path;
    return here && path ? practiceOf(here.type, here.solution, here.kind, path, pathResult.value, errorWords) : undefined;
  });
  const errorLabel = computed(() => {
    const here = current.value;
    const result = judgement.value;
    return here && result?.status === "wrong" ? errorLabelOf(here.type, here.task, result.errorKind) : null;
  });

  const store = (change: Partial<TaskDraft>): void => {
    draft.value = withTask(draft.value, key.value, { ...taskDraft.value, ...change });
  };

  // ---------------------------------------------------------------- what the student does

  function setAnswer(answer: Answer): void {
    if (judgement.value && judgement.value.status !== "wrong") judgement.value = null;
    store({ answer });
  }

  /** The student changes the path: a line, a page, the answer sentence. A verdict stays until the next handing in, and says so when it is out of date. */
  function setPath(path: PathDraft): void {
    if (judgement.value && judgement.value.status !== "wrong") judgement.value = null;
    store({ path });
    void persistSoon();
  }

  /** Write the row of an attempt; `make` builds it from the facts only this place knows. A given-up task is written as submission after the last one. */
  async function writeAttempt(taskProgress: TaskDraft["progress"], gaveUp: boolean, make: (context: AttemptContext) => AttemptRow): Promise<void> {
    const attemptPhase = attemptPhaseOf(kind.value as PhaseKind);
    if (!current.value || !attemptPhase) return;
    try {
      await progress.record(
        make({
          id: crypto.randomUUID(),
          unitId: unit.id,
          areaId: skill.id,
          phase: attemptPhase,
          helpLevel: taskProgress.helpLevel,
          submissionNo: gaveUp ? taskProgress.submissions + 1 : taskProgress.submissions,
          attemptedAt: Date.now(),
        }),
      );
    } catch (error) {
      fail(error);
    }
  }

  /** Hand in the path: all lines are judged at once, a path that cannot be read or decided is not an attempt (FR-037). */
  async function submitPathTask(here: NonNullable<typeof current.value>, path: PathDraft): Promise<void> {
    const result = handIn(here.type, here.solution, path);
    const handedIn = result.judgement;
    if (handedIn.status !== "empty") pathResult.value = result;
    judgement.value = asJudgement(handedIn);
    const settled = settlePath(here.kind, taskDraft.value.progress, handedIn);
    store({ progress: settled.progress, finished: settled.finished });
    event.value = handedIn.status === "correct" ? "correct" : handedIn.status === "wrong" ? "wrong" : "input";
    if (handedIn.status === "correct" || handedIn.status === "wrong") {
      await writeAttempt(settled.progress, false, (context) => pathAttemptRow(here.task, result.answer, handedIn, context));
    }
    await persist();
  }

  async function submit(): Promise<void> {
    const here = current.value;
    if (!here || taskDraft.value.finished) return;
    const path = taskDraft.value.path;
    if (here.type.answerForm === "path" && path) return submitPathTask(here, path);
    const result = judge(here.type, here.task, taskDraft.value.answer);
    judgement.value = result;
    const settled = settle(here.kind, taskDraft.value.progress, result);
    store({ progress: settled.progress, finished: settled.finished });
    event.value = result.status === "correct" ? "correct" : result.status === "wrong" ? "wrong" : "input";
    const answer = taskDraft.value.answer;
    if (result.status === "correct" || result.status === "wrong") await writeAttempt(settled.progress, false, (context) => attemptRow(here.task, answer, result, context));
    await persist();
  }

  async function askHelp(_level: HelpLevel): Promise<void> {
    const here = current.value;
    if (!here) return;
    store({ progress: requestHelp(taskDraft.value.progress, here.kind) });
    event.value = "help";
    await persist();
  }

  async function giveUpTask(): Promise<void> {
    const here = current.value;
    if (!here || taskDraft.value.finished) return;
    const progressNow = giveUp(taskDraft.value.progress, here.kind);
    store({ progress: progressNow, finished: true });
    event.value = "gaveUp";
    const answer = taskDraft.value.path ? pathAnswerOf(taskDraft.value.path) : taskDraft.value.answer;
    await writeAttempt(taskDraft.value.progress, true, (context) => attemptRow(here.task, answer, undefined, context));
    await persist();
  }

  async function complete(): Promise<void> {
    position.value = { phase: FINISHED_PHASE, step: 0 };
    try {
      const database = record.database();
      const result = await reconcileStars(vaultStarAwards(database), { areaId: skill.id, criteria: skill.starCriteria, recalls, attempts: progress.attempts });
      await progress.reload();
      newStars.value = result.awarded;
      await finishRun(vaultUnitRuns(database), unit.id, Date.now());
    } catch (error) {
      fail(error);
    }
    event.value = "done";
    finished.value = true;
  }

  async function advance(): Promise<void> {
    judgement.value = null;
    pathResult.value = null;
    const target = next(unit, position.value);
    if (target) {
      position.value = target;
      event.value = "start";
      await persist();
    } else {
      await complete();
    }
  }

  /** One step back, also into the phase before. What was written stays; a task handed in stays handed in (the first answer counts). */
  async function back(): Promise<void> {
    const target = previous(unit, position.value);
    if (!target) return;
    judgement.value = null;
    pathResult.value = null;
    position.value = target;
    event.value = "start";
    await persist();
  }

  /**
   * Go to the start of a phase, ahead or back (the row of phases in the window header, and "once more"
   * on the closing screen). The student chooses where to work: a task not yet handed in is simply made
   * when they get there. From the closing screen it begins a new run with new tasks; the stars earned
   * stay, nothing is taken away.
   */
  async function goToPhase(index: number): Promise<void> {
    if (index < 0 || index >= unit.phases.length) return;
    if (finished.value) {
      draft.value = emptyDraft(freshSeed());
      finished.value = false;
      newStars.value = [];
    }
    judgement.value = null;
    pathResult.value = null;
    position.value = { phase: index, step: 0 };
    event.value = "start";
    await persist();
  }

  /**
   * Go to the first place of a step of the module (the row of six steps). The steps are a view on the
   * phases (R10), so this is `goToPhase` for the place the step begins at; "Weiterdenken" is the closing
   * screen, which finishes the run, so what was done counts, and stays where it is once it is finished.
   */
  async function goToStep(step: ModuleStep): Promise<void> {
    const target = firstPositionOf(unit, step);
    if (target.phase >= unit.phases.length) {
      if (!finished.value) await complete();
      return;
    }
    if (finished.value) {
      draft.value = emptyDraft(freshSeed());
      finished.value = false;
      newStars.value = [];
    }
    judgement.value = null;
    pathResult.value = null;
    position.value = target;
    event.value = "start";
    await persist();
  }

  /** Is there a step before this one? Not on the first step, and not on the closing screen. */
  const canGoBack = computed(() => !finished.value && previous(unit, position.value) !== null);

  const mood = computed<Mood>(() => {
    switch (event.value) {
      case "correct":
      case "done":
        return "happy";
      case "wrong":
      case "help":
      case "gaveUp":
      case "input":
        return "helping";
      default:
        return kind.value === "guidedPractice" || kind.value === "freePractice" || kind.value === "finalRecall" ? "thinking" : "calm";
    }
  });

  return { loaded, position, phase, kind, current, taskDraft, practice, judgement, errorLabel, finished, newStars, event, mood, setAnswer, setPath, submit, askHelp, giveUpTask, advance, back, goToPhase, goToStep, canGoBack };
}
