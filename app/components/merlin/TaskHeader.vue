<!--
  The statement of the task as a fixed head (DESIGN.md section 4, `TaskHeader`, FR-038). It stands on
  every page of the solution, so the student never has to switch away from the work to read the task
  again (split attention). The `compact` variant is the line over a page; the full one is the task tab.
-->
<script setup lang="ts">
defineProps<{
  /** The task as the content writes it; formulas stand between dollar signs. */
  statement: string;
  /** A line over the statement, such as the number of the task. */
  caption?: string;
  compact?: boolean;
}>();
const { t } = useI18n();
</script>

<template>
  <ShadcnCard :class="compact ? 'gap-1 py-3' : undefined" role="group" :aria-label="t('path.header.label')" data-testid="task-header">
    <ShadcnCardHeader :class="compact ? 'gap-0 px-4' : undefined">
      <ShadcnCardDescription v-if="caption">{{ caption }}</ShadcnCardDescription>
      <ShadcnCardTitle :class="compact ? 'text-sm font-normal' : 'text-base font-normal'"><MathText :text="statement" /></ShadcnCardTitle>
    </ShadcnCardHeader>
  </ShadcnCard>
</template>
