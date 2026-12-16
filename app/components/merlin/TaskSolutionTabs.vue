<!--
  The task and the solution, each in a tab of its own (DESIGN.md section 4, `TaskSolutionTabs`, FR-038),
  on `ShadcnTabs`. The student reads the task in the first tab and works in the second. Both panels stay
  mounted when the other one is shown, only hidden, and what the student wrote lives in the page and not
  here, so switching loses no input.
-->
<script setup lang="ts">
const tab = defineModel<"task" | "solution">({ default: "task" });
const { t } = useI18n();
</script>

<template>
  <ShadcnTabs v-model="tab" class="w-full" data-testid="task-solution-tabs">
    <ShadcnTabsList :aria-label="t('path.tab.label')">
      <ShadcnTabsTrigger value="task">{{ t("path.tab.task") }}</ShadcnTabsTrigger>
      <ShadcnTabsTrigger value="solution">{{ t("path.tab.solution") }}</ShadcnTabsTrigger>
    </ShadcnTabsList>
    <ShadcnTabsContent value="task" force-mount class="data-[state=inactive]:hidden">
      <slot name="task" />
    </ShadcnTabsContent>
    <ShadcnTabsContent value="solution" force-mount class="data-[state=inactive]:hidden">
      <slot name="solution" />
    </ShadcnTabsContent>
  </ShadcnTabs>
</template>
