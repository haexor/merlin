<!--
  One line of a solution path (DESIGN.md section 4, `SolutionLine`, FR-026): a term or an equation, typed
  through `TermAnswer` in the form `line`, and beside it the note of the step (`| − 3`, `| √`). Under the
  line stands what the page may show of it (FR-037): nothing while it is neutral, otherwise a chip with a
  symbol and neutral words, so it is never colour alone. The first wrong line is marked with `tertiary`,
  a line that follows from it quietly, a right line with `success` (DESIGN.md section 6). A line of a
  guided path that is given cannot be changed and is shown as it is. The branch of a line (`x₁`, `x₂`)
  is set with one button that goes through the main path and the branches.
-->
<script setup lang="ts">
import { computed } from "vue";
import { Check, CircleQuestionMark, CornerDownRight, Signpost, X, GitBranch } from "@lucide/vue";
import type { DraftLine } from "~/lib/lesson/pathDraft";
import { branchLabel } from "~/lib/lesson/pathLayout";
import type { LineState, LineView } from "~/lib/lesson/pathView";

const props = defineProps<{
  /** The number of the line in the whole path, from 1. */
  number: number;
  line: DraftLine;
  /** The variables the task allows, with the indexed unknowns. */
  variables: readonly string[];
  view: LineView;
  /** A line of a guided path that is given. */
  locked?: boolean;
  /** The branches the student may set for the line; none means the line cannot be moved to a branch. */
  branches?: readonly string[];
  removable?: boolean;
  disabled?: boolean;
}>();
const emit = defineEmits<{ "update:line": [patch: Partial<DraftLine>]; remove: []; enter: [] }>();
const { t } = useI18n();

const MARKS: Partial<Record<LineState, { icon: typeof Check; chip: string; border: string; text: string }>> = {
  valid: { icon: Check, chip: "bg-success text-success-foreground", border: "border-success", text: "path.state.valid" },
  firstFault: { icon: Signpost, chip: "bg-tertiary text-tertiary-foreground", border: "border-tertiary", text: "path.state.firstFault" },
  fault: { icon: Signpost, chip: "bg-tertiary text-tertiary-foreground", border: "border-tertiary", text: "path.state.fault" },
  followUp: { icon: CornerDownRight, chip: "bg-muted text-muted-foreground", border: "border-muted-foreground", text: "path.state.followUp" },
  unverifiable: { icon: CircleQuestionMark, chip: "bg-muted text-muted-foreground", border: "border-muted-foreground", text: "path.state.unverifiable" },
};
const mark = computed(() => MARKS[props.view.state]);

const label = computed(() => t("path.line.label", { n: props.number }));
const text = computed(() => `$${props.line.text.replaceAll("$", "")}$`);
const note = computed(() => (props.line.note.trim() === "" ? "" : `$| ${props.line.note.replace(/^[\s|]+/, "").replaceAll("$", "")}$`));
const problem = computed(() => (props.view.state === "unreadable" ? props.view.problem : undefined));

const choices = computed(() => ["", ...(props.branches ?? [])]);
const branchNow = computed(() => (props.line.branch === "" ? t("path.line.branch.main") : branchLabel(props.line.branch)));
const nextBranch = (): void => {
  const at = choices.value.indexOf(props.line.branch);
  emit("update:line", { branch: choices.value[(at + 1) % choices.value.length] ?? "" });
};
</script>

<template>
  <div :class="['flex flex-col gap-1 rounded-md border-l-4 py-1 pl-3', mark?.border ?? 'border-transparent']" data-testid="solution-line" :data-line="number" :data-state="view.state">
    <div class="grid items-start gap-2 md:grid-cols-[minmax(0,1fr)_auto]">
      <div v-if="locked" class="flex min-w-0 flex-col gap-1 rounded-md bg-muted p-2 text-sm">
        <span class="text-xs text-muted-foreground">{{ label }}, {{ t("path.line.given") }}</span>
        <MathText :text="text" />
      </div>
      <TermAnswer v-else :model-value="line.text" :variables="variables" form="line" compact :label="label" :disabled="disabled" :problem="problem" @update:model-value="emit('update:line', { text: $event })" @submit="emit('enter')" />

      <p v-if="locked" class="self-center text-sm text-muted-foreground md:w-64"><MathText v-if="note" :text="note" /></p>
      <UiInput v-else :model-value="line.note" :label="t('path.line.note')" :disabled="disabled" autocomplete="off" class="md:w-64" @update:model-value="emit('update:line', { note: String($event ?? '') })" />
    </div>

    <div class="flex flex-wrap items-center gap-2 text-xs" :class="{ 'min-h-8': !locked }">
      <span v-if="mark" :class="['inline-flex items-center gap-1 rounded-md px-2 py-1', mark.chip]" data-testid="line-mark">
        <component :is="mark.icon" class="size-3.5" aria-hidden="true" />
        {{ t(mark.text) }}
      </span>
      <span v-if="view.label" class="text-muted-foreground">{{ t("path.state.kind", { label: view.label }) }}</span>
      <span v-if="view.note === 'mismatch'" class="text-muted-foreground" data-testid="note-mismatch">{{ t("path.state.noteMismatch") }}</span>
      <span class="grow" />
      <ShadcnButton v-if="!locked && branches && branches.length > 0" type="button" variant="ghost" size="sm" :disabled="disabled" :aria-label="t('path.line.branch.change', { branch: branchNow })" @click="nextBranch">
        <GitBranch aria-hidden="true" />
        {{ branchNow }}
      </ShadcnButton>
      <ShadcnButton v-if="!locked && removable" type="button" variant="ghost" size="icon-sm" :disabled="disabled" :aria-label="t('path.line.remove')" @click="emit('remove')">
        <X aria-hidden="true" />
      </ShadcnButton>
    </div>
  </div>
</template>
