/**
 * A round of mixed tasks: a stage check, a repetition or a placement test. The tasks come from
 * `compose` (`app/lib/check/compose.ts`), each of a skill and a module; this holds where the student
 * is, what they typed and what happens at handing in, and writes one attempt per answer in the phase
 * of the round. The rules are the ones of a unit (`app/lib/lesson`); a round has no help ladder, as
 * the final recall of a unit has none: the model solution shows after two tries or on giving up.
 * A placement test ends at the first skill that cannot pass any more. Nothing of a round is saved before it is finished: a task that was answered is an attempt, and the
 * rest can simply be begun again with new variants.
 */
import { toast } from "vue-sonner";
import { computed, ref, type Ref } from "vue";
import type { Task, TaskType } from "~/content/schema";
import { shouldStop, type CheckItem, type ItemResult } from "~/lib/check/compose";
import type { TaskDraft } from "~/lib/lesson/draft";
import { FRESH_TASK, giveUp } from "~/lib/lesson/flow";
import { initialPathDraft, type PathDraft } from "~/lib/lesson/pathDraft";
import { asJudgement, handIn, modelStepsOf, pathAnswerOf, practiceOf } from "~/lib/lesson/pathRun";
import type { PathResult } from "~/lib/lesson/pathView";
import { pathAttemptRow, settlePath } from "~/lib/lesson/submission";
import { attemptRow, errorLabelOf, judge, settle, solutionOf, type Answer, type AttemptContext, type Judgement } from "~/lib/lesson/submit";
import type { AttemptRow } from "~/lib/progress/validators";
import type { AttemptPhase } from "~/lib/progress/vocabulary";
import { reconcileStars } from "~/lib/stars/reconcile";
import { recallsOf } from "~/lib/stars/recalls";
import { vaultStarAwards } from "~/lib/progress/vaultStorage";
import { generate } from "~/lib/tasks/generate";
import { useProgressStore } from "~/stores/progress";

const initialAnswer = (type: TaskType, task: Task): Answer =>
  type.answerForm === "numbers" ? Object.fromEntries((task.fields ?? []).map((field) => [field.id, ""])) : "";

export function useTaskRound(items: Ref<readonly CheckItem[]>, phase: Extract<AttemptPhase, "check" | "repetition" | "placement">) {
  const { t } = useI18n();
  const content = useContent();
  const record = useLearningRecord();
  const progress = useProgressStore();

  const index = ref(0);
  const drafts = ref<Record<string, TaskDraft>>({});
  const judgement = ref<Judgement | null>(null);
  const pathResult = ref<PathResult | null>(null);
  const results = ref(new Map<string, ItemResult>());
  const finished = computed(() => items.value.length > 0 && index.value >= items.value.length);

  const fail = (error: unknown): void => {
    toast.error(t("errors.save"), { description: error instanceof Error ? error.message : String(error) });
  };

  const item = computed(() => items.value[index.value]);
  const current = computed(() => {
    const here = item.value;
    const type = here ? content.value.taskTypes.find((candidate) => candidate.id === here.taskTypeId) : undefined;
    if (!here || !type) return null;
    const task = generate(type, here.seed);
    const solution = solutionOf(type, task);
    return { item: here, type, task, solution, modelSteps: modelStepsOf(solution), total: items.value.length };
  });

  const taskDraft = computed<TaskDraft>(() => {
    const here = current.value;
    const saved = item.value ? drafts.value[item.value.key] : undefined;
    const spec = here?.solution.path;
    const path = saved?.path ?? (here && spec ? initialPathDraft(spec, false) : undefined);
    if (saved) return path && !saved.path ? { ...saved, path } : saved;
    return { answer: here ? initialAnswer(here.type, here.task) : "", ...(path ? { path } : {}), progress: FRESH_TASK, finished: false };
  });

  const store = (change: Partial<TaskDraft>): void => {
    if (item.value) drafts.value = { ...drafts.value, [item.value.key]: { ...taskDraft.value, ...change } };
  };

  const errorWords = (errorKind: string | undefined): string | null => {
    const here = current.value;
    return here ? errorLabelOf(here.type, here.task, errorKind) : null;
  };
  const practice = computed(() => {
    const here = current.value;
    const path = taskDraft.value.path;
    return here && path ? practiceOf(here.type, here.solution, "finalRecall", path, pathResult.value, errorWords) : undefined;
  });
  const errorLabel = computed(() => {
    const here = current.value;
    const result = judgement.value;
    return here && result?.status === "wrong" ? errorLabelOf(here.type, here.task, result.errorKind) : null;
  });

  function setAnswer(answer: Answer): void {
    if (judgement.value && judgement.value.status !== "wrong") judgement.value = null;
    store({ answer });
  }
  function setPath(path: PathDraft): void {
    if (judgement.value && judgement.value.status !== "wrong") judgement.value = null;
    store({ path });
  }

  async function write(make: (context: AttemptContext) => AttemptRow, taskProgress: TaskDraft["progress"], gaveUp: boolean): Promise<void> {
    const here = current.value;
    if (!here) return;
    try {
      await progress.record(
        make({
          id: crypto.randomUUID(),
          unitId: here.item.unitId,
          areaId: here.item.skillId,
          phase,
          helpLevel: taskProgress.helpLevel,
          submissionNo: gaveUp ? taskProgress.submissions + 1 : taskProgress.submissions,
          attemptedAt: Date.now(),
        }),
      );
    } catch (error) {
      fail(error);
    }
  }

  /** The first answer decides: a task solved at once counts as solved, whatever comes after. */
  function note(solved: boolean): void {
    const here = item.value;
    if (here && !results.value.has(here.key)) results.value = new Map(results.value).set(here.key, { solved, helped: false });
  }

  async function submit(): Promise<void> {
    const here = current.value;
    if (!here || taskDraft.value.finished) return;
    const path = taskDraft.value.path;
    if (here.type.answerForm === "path" && path) {
      const result = handIn(here.type, here.solution, path);
      const handedIn = result.judgement;
      if (handedIn.status !== "empty") pathResult.value = result;
      judgement.value = asJudgement(handedIn);
      const settled = settlePath("finalRecall", taskDraft.value.progress, handedIn);
      store({ progress: settled.progress, finished: settled.finished });
      if (handedIn.status === "correct" || handedIn.status === "wrong") {
        note(handedIn.status === "correct" && taskDraft.value.progress.submissions === 1);
        await write((context) => pathAttemptRow(here.task, result.answer, handedIn, context), settled.progress, false);
      }
      return;
    }
    const answer = taskDraft.value.answer;
    const verdict = judge(here.type, here.task, answer);
    judgement.value = verdict;
    const settled = settle("finalRecall", taskDraft.value.progress, verdict);
    store({ progress: settled.progress, finished: settled.finished });
    if (verdict.status === "correct" || verdict.status === "wrong") {
      note(verdict.status === "correct" && settled.progress.submissions === 1);
      await write((context) => attemptRow(here.task, answer, verdict, context), settled.progress, false);
    }
  }

  async function giveUpTask(): Promise<void> {
    const here = current.value;
    if (!here || taskDraft.value.finished) return;
    const next = giveUp(taskDraft.value.progress, "finalRecall");
    store({ progress: next, finished: true });
    note(false);
    const answer = taskDraft.value.path ? pathAnswerOf(taskDraft.value.path) : taskDraft.value.answer;
    await write((context) => attemptRow(here.task, answer, undefined, context), taskDraft.value.progress, true);
  }

  /** Whether the round ends after this task: it was the last, or a placement test cannot go on. */
  const endsHere = computed(() => index.value + 1 >= items.value.length || (phase === "placement" && shouldStop(items.value, results.value)));

  function advance(): void {
    judgement.value = null;
    pathResult.value = null;
    index.value = endsHere.value ? items.value.length : index.value + 1;
  }

  /** After the round: award the stars the attempts now prove, for the skills that were asked. Only ever awards. */
  async function settleStars(skillIds: readonly string[]): Promise<void> {
    try {
      const storage = vaultStarAwards(record.database());
      for (const id of new Set(skillIds)) {
        const skill = content.value.topics.flatMap((topic) => topic.skills).find((candidate) => candidate.id === id);
        if (skill) await reconcileStars(storage, { areaId: skill.id, criteria: skill.starCriteria, recalls: recallsOf(content.value.allUnits, skill), attempts: progress.attempts });
      }
      await progress.reload();
    } catch (error) {
      fail(error);
    }
  }

  return { settleStars, endsHere, index, current, taskDraft, practice, judgement, errorLabel, results, finished, setAnswer, setPath, submit, giveUpTask, advance };
}
