<!--
  Feedback to one answer (DESIGN.md section 4, `FeedbackNote`), on ShadcnAlert. It names the place and
  the kind of error, is neutral, praises the way of working and never the person, and shows more than
  just "wrong" (FR-009, FR-011). It stays beside the task until the student goes on.
-->
<script setup lang="ts">
import { Check } from "@lucide/vue";

defineProps<{
  kind: "correct" | "hint" | "input";
  title: string;
  /** The lines of the note; a line may hold formulas between dollar signs. */
  lines: readonly string[];
}>();
</script>

<template>
  <ShadcnAlert :title="title" :class="kind === 'correct' ? 'border-2 border-success bg-success/10' : 'border-tertiary'" data-testid="feedback">
    <Check v-if="kind === 'correct'" class="text-success" aria-hidden="true" />
    <p v-for="(line, index) in lines" :key="index"><MathText :text="line" /></p>
  </ShadcnAlert>
</template>
