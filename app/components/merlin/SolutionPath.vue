<!--
  The lines of one page of a solution path, line by line (DESIGN.md section 4, `SolutionPath`, FR-026,
  FR-030, FR-037). It holds no state: the page gives the lines with what may be shown of each, and gets
  back what the student changes.

  - Guided (with gaps): the lines that are given are fixed, the gaps are filled in, and each line shows
    its verdict at once, so a mistake is not practised.
  - Free: every line stays neutral until the path is handed in; only a line that cannot be read is
    reported, at its field. The student changes lines freely.
  - Evaluation (after handing in): the first wrong line is marked with its kind of error, lines that
    follow from it quietly, and the parts (setup, steps, result, solution set, check, answer sentence)
    are named apart. No marks and no points. The lines stay changeable; the student improves and hands in again.

  The lines of the two solutions `x₁` and `x₂` stand side by side as two branches (`pathLayout`).
-->
<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { Plus } from "@lucide/vue";
import type { DraftLine } from "~/lib/lesson/pathDraft";
import { branchLabel, segments, type PageItem } from "~/lib/lesson/pathLayout";
import type { PathEvaluation } from "~/lib/lesson/pathView";

const props = defineProps<{
  items: readonly PageItem[];
  variables: readonly string[];
  mode: "guided" | "free";
  /** The branches a line can be set to (free mode). */
  branches: readonly string[];
  /** Whether a line can be removed: there is more than one line in the path. */
  removable: boolean;
  evaluation?: PathEvaluation;
  /** The answer sentence, if the task asks for one and this page is where it is written. */
  sentence?: string;
  disabled?: boolean;
}>();
const emit = defineEmits<{ "update:line": [index: number, patch: Partial<DraftLine>]; remove: [index: number]; addLine: []; "update:sentence": [value: string] }>();
const { t } = useI18n();

const root = ref<HTMLElement | null>(null);
const placed = computed(() => segments(props.items));
const free = computed(() => props.mode === "free");

const TONES = { ok: "bg-success text-success-foreground", faulty: "bg-tertiary text-tertiary-foreground", missing: "bg-muted text-muted-foreground", unchecked: "bg-muted text-muted-foreground" } as const;

/** Enter in a line goes to the next line of the page; in the last line of a free path it opens a new one. */
async function onEnter(item: PageItem): Promise<void> {
  const at = props.items.indexOf(item);
  if (at >= 0 && at + 1 < props.items.length) {
    root.value?.querySelector<HTMLInputElement>(`[data-line="${props.items[at + 1]!.index + 1}"] input`)?.focus();
  } else if (free.value) {
    emit("addLine");
    await nextTick();
    root.value?.querySelector<HTMLInputElement>(`[data-line="${item.index + 2}"] input`)?.focus();
  }
}
</script>

<template>
  <div ref="root" class="flex flex-col gap-3" data-testid="solution-path" :data-mode="mode">
    <section v-if="evaluation" class="flex flex-col gap-2 rounded-md bg-muted p-3 text-sm" data-testid="evaluation" :aria-label="t('path.evaluation.title')">
      <h3 class="font-medium">{{ t("path.evaluation.title") }}</h3>
      <p v-if="evaluation.outdated" class="text-muted-foreground" data-testid="evaluation-outdated">{{ t("path.evaluation.outdated") }}</p>
      <p v-else-if="evaluation.complete">{{ t("path.evaluation.complete") }}</p>
      <ul class="flex flex-wrap gap-2 text-xs" :aria-label="t('path.evaluation.parts')">
        <li v-for="part in evaluation.parts" :key="part.id" :class="['rounded-md px-2 py-1', TONES[part.status]]" :data-part="part.id" :data-status="part.status">
          {{ t(`path.evaluation.part.${part.id}`) }}: {{ t(`path.evaluation.status.${part.status}`) }}
        </li>
      </ul>
    </section>

    <template v-for="(segment, position) in placed" :key="position">
      <div v-if="segment.kind === 'trunk'" class="flex flex-col gap-2">
        <SolutionLine
          v-for="item in segment.items"
          :key="item.index"
          :number="item.index + 1"
          :line="item.line"
          :variables="variables"
          :view="item.view"
          :locked="item.locked"
          :branches="free ? branches : []"
          :removable="free && removable"
          :disabled="disabled"
          @update:line="emit('update:line', item.index, $event)"
          @remove="emit('remove', item.index)"
          @enter="onEnter(item)"
        />
      </div>
      <div v-else class="grid gap-3 split:grid-cols-2" data-testid="fork">
        <div v-for="branch in segment.branches" :key="branch.branch" class="flex flex-col gap-2 rounded-md border border-border p-2" :data-branch="branch.branch">
          <p class="text-xs font-medium text-muted-foreground">{{ t("path.line.branch.name", { name: branchLabel(branch.branch) }) }}</p>
          <SolutionLine
            v-for="item in branch.items"
            :key="item.index"
            :number="item.index + 1"
            :line="item.line"
            :variables="variables"
            :view="item.view"
            :locked="item.locked"
            :branches="free ? branches : []"
            :removable="free && removable"
            :disabled="disabled"
            @update:line="emit('update:line', item.index, $event)"
            @remove="emit('remove', item.index)"
            @enter="onEnter(item)"
          />
        </div>
      </div>
    </template>

    <div v-if="free" class="flex">
      <ShadcnButton type="button" variant="secondary" size="sm" :disabled="disabled" @click="emit('addLine')">
        <Plus aria-hidden="true" />
        {{ t("path.line.add") }}
      </ShadcnButton>
    </div>

    <div v-if="free" class="flex flex-col gap-1 text-sm text-muted-foreground">
      <p data-testid="several-hint">
        <MathText :text="t('path.line.several', { first: '$x₁ = a$', second: '$x₂ = b$', both: '$L = {a; b}$' })" />
      </p>
      <p data-testid="note-hint">{{ t("path.line.noteHint") }}</p>
    </div>

    <UiInput v-if="sentence !== undefined" :model-value="sentence" :label="t('path.sentence.label')" :disabled="disabled" autocomplete="off" @update:model-value="emit('update:sentence', String($event ?? ''))" />
  </div>
</template>
