<!--
  One thought of the theory, or the worked example (DESIGN.md section 4, `TheoryStep`). A thought is a
  short text; with an exploration it holds the changeable picture. The worked example shows its lines
  one at a time, each with its reason in a quiet colour. No decorative pictures (FR-004).
-->
<script setup lang="ts">
import type { SceneRef, TheoryStep } from "~/content/schema";

defineProps<{
  /** A thought of the theory. */
  step?: Pick<TheoryStep, "text" | "exploration">;
  /** The situation a thought is set in, when it names one. */
  scenario?: string;
  /** A scene that shows the situation, when the content names one. */
  scene?: SceneRef;
  /** The lines of the worked example, and how many of them are uncovered. */
  lines?: readonly { readonly text: string; readonly reason: string }[];
  revealed?: number;
}>();
const { t } = useI18n();
</script>

<template>
  <div :class="['mx-auto flex w-full flex-col gap-6', step ? 'max-w-3xl' : 'max-w-2xl']">
    <template v-if="step">
      <p v-if="scenario" class="rounded-md bg-muted p-4 text-base text-muted-foreground"><MathText :text="scenario" /></p>
      <SceneBlock v-if="scene" :scene="scene" />
      <p class="text-xl leading-relaxed split:text-2xl"><MathText :text="step.text" /></p>
      <ParabolaExplorer
        v-if="step.exploration && step.exploration.kind === 'parabola'"
        :target="{ d: step.exploration.initial.d ?? 0, e: step.exploration.initial.e ?? 0 }"
        :prompt="step.exploration.challenge"
      />
    </template>
    <ol v-if="lines" class="flex flex-col gap-3" :aria-label="t('lesson.example.label')">
      <li v-for="(line, index) in lines.slice(0, revealed ?? lines.length)" :key="index" class="flex flex-col gap-1 rounded-lg border border-border bg-card p-3">
        <MathText :text="line.text" class="text-base" />
        <span class="text-sm text-muted-foreground">{{ t("lesson.example.because") }} <MathText :text="line.reason" /></span>
      </li>
    </ol>
  </div>
</template>
