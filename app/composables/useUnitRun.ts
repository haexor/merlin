/**
 * The run of one unit: where the student is, what they typed, and what happens when they hand in an
 * answer, ask for help, give a task up or go on. The rules are in `app/lib/lesson` (flow, submit,
 * draft); this joins them to the learning record and to the saved run (FR-014), and keeps no rule of
 * its own. Time and chance enter here, and only here, as the base seed of the tasks and the time of an
 * attempt.
 */
import { toast } from "vue-sonner";
import { computed, ref, watch } from "vue";
import { content } from "~/content";
import type { Area, Task, TaskType, Unit } from "~/content/schema";
import { emptyDraft, parseDraft, seedOf, serializeDraft, taskKey, withTask, type RunDraft, type TaskDraft } from "~/lib/lesson/draft";
import { FRESH_TASK, attemptPhaseOf, giveUp, next, requestHelp, START, type PhaseKind, type Position } from "~/lib/lesson/flow";
import { attemptRow, errorLabelOf, judge, settle, solutionOf, type Answer, type Judgement } from "~/lib/lesson/submit";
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

export function useUnitRun(unit: Unit, area: Area, recalls: readonly RecallRequirement[]) {
  const { t } = useI18n();
  const record = useLearningRecord();
  const progress = useProgressStore();

  const position = ref<Position>(START);
  const draft = ref<RunDraft>(emptyDraft(0));
  const loaded = ref(false);
  const finished = ref(false);
  const newStars = ref<Star[]>([]);
  const judgement = ref<Judgement | null>(null);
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

  // ---------------------------------------------------------------- where the student is

  const phase = computed(() => unit.phases[position.value.phase]);
  const kind = computed<PhaseKind | "finished">(() => phase.value?.kind ?? "finished");

  /** The task at the current place, when it is a place for a task. */
  const current = computed(() => {
    const here = phase.value;
    if (!here || (here.kind !== "guidedPractice" && here.kind !== "freePractice" && here.kind !== "finalRecall")) return null;
    const type = content.taskTypes.find((candidate) => candidate.id === here.taskTypeIds[position.value.step]);
    if (!type) return null;
    const task = generate(type, seedOf(draft.value.baseSeed, position.value.phase, position.value.step));
    const solution = solutionOf(type, task);
    return { type, task, solution, kind: here.kind, total: here.taskTypeIds.length };
  });

  const key = computed(() => taskKey(position.value.phase, position.value.step));
  const taskDraft = computed<TaskDraft>(() => {
    const saved = draft.value.tasks[key.value];
    if (saved) return saved;
    const here = current.value;
    return { answer: here ? initialAnswer(here.type, here.task) : "", progress: FRESH_TASK, finished: false };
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

  async function writeAttempt(answer: Answer, result: Judgement | undefined, taskProgress: TaskDraft["progress"]): Promise<void> {
    const here = current.value;
    const attemptPhase = attemptPhaseOf(kind.value as PhaseKind);
    if (!here || !attemptPhase) return;
    try {
      await progress.record(
        attemptRow(here.task, answer, result, {
          id: crypto.randomUUID(),
          unitId: unit.id,
          areaId: area.id,
          phase: attemptPhase,
          helpLevel: taskProgress.helpLevel,
          submissionNo: result === undefined ? taskProgress.submissions + 1 : taskProgress.submissions,
          attemptedAt: Date.now(),
        }),
      );
    } catch (error) {
      fail(error);
    }
  }

  async function submit(): Promise<void> {
    const here = current.value;
    if (!here || taskDraft.value.finished) return;
    const result = judge(here.type, here.task, taskDraft.value.answer);
    judgement.value = result;
    const settled = settle(here.kind, taskDraft.value.progress, result);
    store({ progress: settled.progress, finished: settled.finished });
    event.value = result.status === "correct" ? "correct" : result.status === "wrong" ? "wrong" : "input";
    if (result.status === "correct" || result.status === "wrong") await writeAttempt(taskDraft.value.answer, result, settled.progress);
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
    await writeAttempt(taskDraft.value.answer, undefined, taskDraft.value.progress);
    await persist();
  }

  async function complete(): Promise<void> {
    position.value = { phase: FINISHED_PHASE, step: 0 };
    try {
      const database = record.database();
      const result = await reconcileStars(vaultStarAwards(database), { areaId: area.id, criteria: area.starCriteria, recalls, attempts: progress.attempts });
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
    const target = next(unit, position.value);
    if (target) {
      position.value = target;
      event.value = "start";
      await persist();
    } else {
      await complete();
    }
  }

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

  return { loaded, position, phase, kind, current, taskDraft, judgement, errorLabel, finished, newStars, event, mood, setAnswer, submit, askHelp, giveUpTask, advance };
}
