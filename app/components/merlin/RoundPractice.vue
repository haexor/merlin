<!--
  A round of mixed tasks (DESIGN.md section 4, `RoundPractice`): a stage check, a repetition or a
  placement test. One task at a time in `TaskPractice`, the one main action in the footer; when the
  last is done the stars are settled and the slot `result` shows what came of it. Where the tasks come
  from is the page's: it composes them (`app/lib/check/compose.ts`). The layout is `lesson`.
-->
<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { computed, toRef } from "vue";
import type { CheckItem, ItemResult } from "~/lib/check/compose";

const props = defineProps<{ items: readonly CheckItem[]; phase: "check" | "repetition" | "placement" }>();
const emit = defineEmits<{ finished: [results: ReadonlyMap<string, ItemResult>] }>();
const { t } = useI18n();
const round = useTaskRound(toRef(props, "items"), props.phase);

const here = computed(() => round.current.value);
const last = computed(() => round.index.value + 1 >= props.items.length);
const main = computed(() => {
  if (!round.taskDraft.value.finished) return { label: here.value?.type.answerForm === "path" ? t("lesson.task.handIn") : t("lesson.task.check"), act: round.submit };
  return { label: last.value ? t("lesson.finish") : t("common.continue"), act: next };
});

async function next(): Promise<void> {
  const done = last.value;
  round.advance();
  if (done) {
    await round.settleStars(props.items.map((item) => item.skillId));
    emit("finished", round.results.value);
  }
}
</script>

<template>
  <NuxtLayout name="lesson">
    <template #toolbar>
      <ShadcnButton as-child variant="ghost" size="sm">
        <NuxtLink to="/"><ArrowLeft class="size-4" aria-hidden="true" />{{ t("lesson.toRoute") }}</NuxtLink>
      </ShadcnButton>
    </template>

    <TaskPractice
      v-if="here"
      :key="here.item.key"
      :task="here.task"
      :answer-form="here.type.answerForm"
      :variables="here.solution.context.variables"
      :hints="here.type.hints"
      :model-steps="here.modelSteps"
      :path="round.practice.value"
      kind="finalRecall"
      :answer="round.taskDraft.value.answer"
      :progress="round.taskDraft.value.progress"
      :judgement="round.judgement.value"
      :error-label="round.errorLabel.value"
      :finished="round.taskDraft.value.finished"
      :index="round.index.value + 1"
      :total="here.total"
      @update:answer="round.setAnswer"
      @update:path="round.setPath"
      @submit="round.taskDraft.value.finished ? undefined : round.submit()"
      @give-up="round.giveUpTask"
    />
    <div v-else class="mx-auto flex w-full max-w-2xl flex-col gap-4"><slot name="result" /></div>

    <template #footer>
      <ShadcnButton v-if="here" type="button" data-testid="round-main" @click="main.act()">{{ main.label }}</ShadcnButton>
    </template>
  </NuxtLayout>
</template>
