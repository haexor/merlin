<!--
  One task in practice (DESIGN.md section 4, `TaskPractice`): the statement, the answer in the form of
  the task, the feedback to the last answer, and the help ladder. It holds no state of its own; the page
  gives it the task, the answer, the progress and the judgement, and gets back what the student does.
  Handing in and going on are the actions in the footer of the layout.

  A task with a solution path (`path`, FR-026) has no card of answer fields: the statement and the
  solution are two tabs (`TaskSolutionTabs`), and the solution is a notebook of pages (`SolutionPages`)
  under the fixed statement. The draft of the path is the page's, so switching tabs loses nothing.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Task, TaskType } from "~/content/schema";
import type { InputProblem } from "~/lib/lesson/inputProblem";
import { helpAllowed, modelSolutionVisible, nextHelpLevel, type PhaseKind, type TaskProgress } from "~/lib/lesson/flow";
import type { PathDraft } from "~/lib/lesson/pathDraft";
import type { PathPractice } from "~/lib/lesson/pathRun";
import { SINGLE_ANSWER, type Answer, type Judgement } from "~/lib/lesson/submit";
import type { HelpLevel } from "~/lib/progress/vocabulary";

const props = defineProps<{
  task: Task;
  answerForm: TaskType["answerForm"];
  /** The variables a term may use. */
  variables: readonly string[];
  hints: readonly [string, string, string];
  modelSteps: readonly string[];
  kind: PhaseKind;
  answer: Answer;
  progress: TaskProgress;
  /** For a task with a solution path: what is written and what may be shown of it. */
  path?: PathPractice;
  /** The judgement of the last answer handed in, if there is one. */
  judgement: Judgement | null;
  /** The name of the typical error the checker found, in words. */
  errorLabel: string | null;
  finished: boolean;
  /** Which task of the phase this is, from 1, and how many there are. */
  index: number;
  total: number;
}>();
const emit = defineEmits<{ "update:answer": [value: Answer]; "update:path": [value: PathDraft]; submit: []; help: [level: HelpLevel]; giveUp: [] }>();
const { t } = useI18n();

const tab = ref<"task" | "solution">("task");
const page = ref(0);
const paper = ref<"grid" | "ruled">("grid");
/** What is judged is shown in the solution, wherever the student handed in from. */
watch(
  () => props.judgement,
  (now) => {
    if (props.path && now) tab.value = "solution";
  },
);
const caption = computed(() => t("lesson.task.number", { n: props.index, total: props.total }));

const fields = computed(() => props.task.fields ?? []);
const boxes = computed<Record<string, string>>(() => (typeof props.answer === "string" ? {} : { ...props.answer }));
const text = computed(() => (typeof props.answer === "string" ? props.answer : ""));

const problems = computed<Record<string, InputProblem>>(() => {
  const found = props.judgement?.status === "unreadable" ? props.judgement.problems : {};
  return Object.fromEntries(Object.entries(found).map(([id, problem]) => [id, problem.reason]));
});
const verdicts = computed(() => (props.judgement?.status === "wrong" ? props.judgement.boxes : undefined));

const feedback = computed(() => {
  const judgement = props.judgement;
  if (!judgement) return null;
  if (judgement.status === "correct") return { kind: "correct" as const, title: t("feedback.correct.title"), lines: [t("feedback.correct.text")] };
  if (judgement.status === "wrong") {
    const lines: string[] = [];
    const evaluation = props.path?.shown.evaluation;
    if (props.path) {
      // The kind of error stands at the line itself; here is where to look, and the hint.
      if (evaluation?.outdated) lines.push(t("path.evaluation.outdated"));
      else {
        lines.push(evaluation?.firstFault !== undefined ? t("path.feedback.firstFault", { n: evaluation.firstFault + 1 }) : t("path.feedback.unfinished"));
        if (judgement.hint) lines.push(judgement.hint);
      }
    } else {
      const wrongBoxes = fields.value.filter((field) => judgement.boxes?.[field.id] === "wrong").map((field) => field.label);
      if (wrongBoxes.length > 0) lines.push(t("feedback.wrong.boxes", { boxes: wrongBoxes.join(", ") }));
      if (props.errorLabel) lines.push(t("feedback.wrong.kind", { label: props.errorLabel }));
      lines.push(judgement.hint ?? t("feedback.wrong.generic"));
    }
    if (props.kind === "finalRecall") lines.push(t(props.finished ? "feedback.final.wrong" : "feedback.final.retry"));
    return { kind: "hint" as const, title: t("feedback.wrong.title"), lines };
  }
  return { kind: "input" as const, title: t("feedback.input.title"), lines: [t(judgement.status === "unreadable" ? "feedback.input.unreadable" : "feedback.input.unverifiable")] };
});

const ladder = computed(() => ({
  show: helpAllowed(props.kind),
  next: nextHelpLevel(props.progress, props.kind),
  locked: !modelSolutionVisible(props.progress, props.kind),
}));
/** The final recall has no ladder: its solution comes after the attempt, if it was not right. */
const finalSolution = computed(() => props.kind === "finalRecall" && props.finished && props.judgement?.status === "wrong");
const wrongChoice = computed(() => (props.judgement?.status === "wrong" ? text.value : undefined));
/** A right choice is marked as right; a wrong one never shows which is right. */
const rightChoice = computed(() => (props.judgement?.status === "correct" ? text.value : undefined));
</script>

<template>
  <div class="flex flex-col gap-4">
    <TaskSolutionTabs v-if="path" v-model="tab">
      <template #task>
        <div class="flex flex-col gap-3">
          <TaskHeader :statement="task.statement" :caption="caption" />
          <p class="text-sm text-muted-foreground">{{ t("path.tab.toSolution") }}</p>
        </div>
      </template>
      <template #solution>
        <SolutionPages
          v-model:page="page"
          v-model:paper="paper"
          :draft="path.draft"
          :statement="task.statement"
          :caption="caption"
          :variables="path.variables"
          :branches="path.branches"
          :guided="path.guided"
          :locked="path.locked"
          :shown="path.shown"
          :ask-sentence="path.askSentence"
          :disabled="finished"
          @update:draft="emit('update:path', $event)"
        />
      </template>
    </TaskSolutionTabs>

    <ShadcnCard v-else>
      <ShadcnCardHeader>
        <ShadcnCardDescription>{{ t("lesson.task.number", { n: index, total }) }}</ShadcnCardDescription>
        <ShadcnCardTitle class="text-base font-normal"><MathText :text="task.statement" /></ShadcnCardTitle>
      </ShadcnCardHeader>
      <ShadcnCardContent>
        <NumberAnswer v-if="answerForm === 'numbers'" :model-value="boxes" :fields="fields" :disabled="finished" :problems="problems" :verdicts="verdicts" @update:model-value="emit('update:answer', $event)" @submit="emit('submit')" />
        <ChoiceAnswer v-else-if="answerForm === 'choice'" :model-value="text" :options="task.options ?? []" :disabled="finished" :wrong-id="wrongChoice" :right-id="rightChoice" @update:model-value="emit('update:answer', $event)" @submit="emit('submit')" />
        <TermAnswer v-else :model-value="text" :variables="variables" :disabled="finished" :problem="problems[SINGLE_ANSWER]" @update:model-value="emit('update:answer', $event)" @submit="emit('submit')" />
      </ShadcnCardContent>
    </ShadcnCard>

    <FeedbackNote v-if="feedback" :kind="feedback.kind" :title="feedback.title" :lines="feedback.lines" />

    <ShadcnCard v-if="finalSolution">
      <ShadcnCardHeader><ShadcnCardTitle class="text-base">{{ t("help.rung.3") }}</ShadcnCardTitle></ShadcnCardHeader>
      <ShadcnCardContent>
        <ol class="flex flex-col gap-1 text-sm">
          <li v-for="(line, position) in modelSteps" :key="position"><MathText :text="line" /></li>
        </ol>
      </ShadcnCardContent>
    </ShadcnCard>

    <template v-if="ladder.show">
      <HintLadder :hints="hints" :model-steps="modelSteps" :level="progress.helpLevel" :next="ladder.next" :model-locked="ladder.locked" :disabled="finished && progress.helpLevel < 3" @ask="emit('help', $event)" />
      <ShadcnButton v-if="!finished" type="button" variant="secondary" size="sm" class="self-start" @click="emit('giveUp')">{{ t("help.giveUp") }}</ShadcnButton>
    </template>
    <p v-else class="text-sm text-muted-foreground" data-testid="no-help">{{ t("help.none") }}</p>
  </div>
</template>
