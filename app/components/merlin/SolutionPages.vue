<!--
  The solution path as pages of a notebook (DESIGN.md section 4, `SolutionPages`, FR-038). Under the
  fixed task (`TaskHeader`, on every page) the current page shows its lines (`SolutionPath`). From `md`
  a list of the pages stands beside it; below `md` there is paging with the number of the page. A new
  page can be added, and a line added to a full page opens the next one. What is written lives in the
  draft the page owns, so turning a page, or switching to the task tab, loses nothing: the checker reads
  all pages in order. The paper is squared or ruled, drawn in CSS only (`merlin.css`). The page list of
  haex-notes was the model; nothing of its code is used.
-->
<script setup lang="ts">
import { computed } from "vue";
import { ChevronLeft, ChevronRight, FilePlus } from "@lucide/vue";
import { addLine, addPage, lineCount, removeLine, setLine, setSentence, type DraftLine, type PathDraft } from "~/lib/lesson/pathDraft";
import { pageItems } from "~/lib/lesson/pathLayout";
import type { PathShown } from "~/lib/lesson/pathView";

const props = defineProps<{
  draft: PathDraft;
  /** The task, shown over every page. */
  statement: string;
  caption?: string;
  variables: readonly string[];
  /** The branches a line can be set to. */
  branches: readonly string[];
  /** A guided path: a fixed set of lines, so no pages are added. */
  guided: boolean;
  /** The numbers of the lines that are given. */
  locked: ReadonlySet<number>;
  shown: PathShown;
  /** The task asks for an answer sentence. */
  askSentence: boolean;
  disabled?: boolean;
}>();
const emit = defineEmits<{ "update:draft": [draft: PathDraft] }>();
const requested = defineModel<number>("page", { default: 0 });
const paper = defineModel<"grid" | "ruled">("paper", { default: "grid" });
const { t } = useI18n();

const total = computed(() => props.draft.pages.length);
/** The page that is shown: a page that was removed or is not there yet is the nearest one that is. */
const current = computed(() => Math.min(Math.max(requested.value, 0), total.value - 1));
const items = computed(() => pageItems(props.draft, current.value, props.shown.views, props.locked));
const onLastPage = computed(() => current.value === total.value - 1);

const go = (page: number): void => {
  requested.value = Math.min(Math.max(page, 0), total.value - 1);
};
const newPage = (): void => {
  emit("update:draft", addPage(props.draft));
  requested.value = total.value;
};
const add = (): void => {
  const result = addLine(props.draft, current.value);
  emit("update:draft", result.draft);
  requested.value = result.page;
};
const change = (index: number, patch: Partial<DraftLine>): void => emit("update:draft", setLine(props.draft, index, patch));
const remove = (index: number): void => {
  emit("update:draft", removeLine(props.draft, index));
};
const setPaper = (value: unknown): void => {
  if (value === "grid" || value === "ruled") paper.value = value;
};
</script>

<template>
  <div class="flex flex-col gap-3 md:flex-row" data-testid="solution-pages">
    <nav v-if="!guided" class="hidden shrink-0 flex-col gap-1 md:flex md:w-40" :aria-label="t('path.pages.label')" data-testid="page-list">
      <p class="px-1 text-xs font-medium text-muted-foreground">{{ t("path.pages.list") }}</p>
      <ShadcnButton
        v-for="(page, number) in draft.pages"
        :key="number"
        type="button"
        size="sm"
        :variant="number === current ? 'default' : 'secondary'"
        class="justify-between"
        :aria-current="number === current ? 'page' : undefined"
        :data-page="number + 1"
        @click="go(number)"
      >
        {{ t("path.pages.page", { n: number + 1 }) }}
        <span class="text-xs opacity-80">{{ page.length }}</span>
      </ShadcnButton>
      <ShadcnButton type="button" variant="ghost" size="sm" :disabled="disabled" @click="newPage">
        <FilePlus aria-hidden="true" />
        {{ t("path.pages.new") }}
      </ShadcnButton>
    </nav>

    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <TaskHeader :statement="statement" :caption="caption" compact />

      <div class="flex items-center justify-end gap-2">
        <span class="text-xs text-muted-foreground">{{ t("path.pages.paper") }}</span>
        <ShadcnToggleGroup type="single" size="sm" variant="outline" :model-value="paper" :aria-label="t('path.pages.paper')" @update:model-value="setPaper">
          <ShadcnToggleGroupItem value="grid">{{ t("path.pages.grid") }}</ShadcnToggleGroupItem>
          <ShadcnToggleGroupItem value="ruled">{{ t("path.pages.ruled") }}</ShadcnToggleGroupItem>
        </ShadcnToggleGroup>
      </div>

      <div :class="['rounded-md border border-border bg-background p-3', paper === 'grid' ? 'paper-grid' : 'paper-ruled']" :data-page="current + 1" data-testid="page">
        <SolutionPath
          :items="items"
          :variables="variables"
          :mode="guided ? 'guided' : 'free'"
          :branches="branches"
          :removable="lineCount(draft) > 1"
          :evaluation="shown.evaluation"
          :sentence="askSentence && onLastPage ? draft.sentence : undefined"
          :disabled="disabled"
          @update:line="change"
          @remove="remove"
          @add-line="add"
          @update:sentence="emit('update:draft', setSentence(draft, $event))"
        />
      </div>

      <div v-if="!guided" class="flex items-center justify-between gap-2 md:hidden" data-testid="pager">
        <ShadcnButton type="button" variant="secondary" size="icon" :disabled="current === 0" :aria-label="t('path.pages.previous')" @click="go(current - 1)">
          <ChevronLeft aria-hidden="true" />
        </ShadcnButton>
        <span class="text-sm text-muted-foreground" aria-live="polite">{{ t("path.pages.of", { n: current + 1, total }) }}</span>
        <div class="flex gap-2">
          <ShadcnButton type="button" variant="ghost" size="icon" :disabled="disabled" :aria-label="t('path.pages.new')" @click="newPage">
            <FilePlus aria-hidden="true" />
          </ShadcnButton>
          <ShadcnButton type="button" variant="secondary" size="icon" :disabled="onLastPage" :aria-label="t('path.pages.next')" @click="go(current + 1)">
            <ChevronRight aria-hidden="true" />
          </ShadcnButton>
        </div>
      </div>
    </div>
  </div>
</template>
