<!--
  One thought of the theory, or the worked example (DESIGN.md section 4, `TheoryStep`). A thought is a
  short text, with the formula it is about on a line of its own above it; its picture, and the changeable picture of an exploration, stand beside it in the layout. The worked example shows its lines
  one at a time, each with its reason in a quiet colour. No decorative pictures (FR-004).
-->
<script setup lang="ts">
import type { SceneRef, TheoryStep } from "~/content/schema";

defineProps<{
  /** A thought of the theory. */
  step?: Pick<TheoryStep, "text" | "formula">;
  /** The situation a thought is set in, when it names one. */
  scenario?: string;
  /** A scene that shows the situation, when the content names one. */
  scene?: SceneRef;
  /** The lines of the worked example, and how many of them are uncovered. */
  lines?: readonly { readonly text: string; readonly reason: string }[];
  revealed?: number;
  /** A thought with no picture beside it: its text is set larger, so it still fills the screen. */
  alone?: boolean;
}>();
const { t } = useI18n();
</script>

<template>
  <div :class="['mx-auto flex w-full flex-col gap-6', step ? 'max-w-3xl' : 'max-w-2xl']">
    <template v-if="step">
      <p v-if="scenario" class="rounded-md bg-muted p-4 text-base text-muted-foreground"><MathText :text="scenario" /></p>
      <SceneBlock v-if="scene" :scene="scene" />
      <div v-if="step.formula" class="text-3xl font-medium split:text-4xl" data-testid="theory-formula"><MathText block :text="step.formula" /></div>
      <p :class="alone ? 'text-2xl leading-relaxed split:text-3xl' : 'text-xl leading-relaxed split:text-2xl'"><MathText :text="step.text" /></p>
    </template>
    <ol v-if="lines" class="flex flex-col gap-3" :aria-label="t('lesson.example.label')">
      <li v-for="(line, index) in lines.slice(0, revealed ?? lines.length)" :key="index" class="flex flex-col gap-1 rounded-lg border border-border bg-card p-3">
        <MathText :text="line.text" class="text-base" />
        <span class="text-sm text-muted-foreground">{{ t("lesson.example.because") }} <MathText :text="line.reason" /></span>
      </li>
    </ol>
  </div>
</template>
