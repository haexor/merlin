<!--
  The goal of the day, chosen at the start of a session (DESIGN.md section 4, `DailyGoalPicker`): only
  repetition, one module or two. The default is chosen already and can be taken with one action; the
  student can change it at any time. A sheet on a small screen, a dialog otherwise (`UiDrawerModal`).
-->
<script setup lang="ts">
import { DAILY_GOALS, type DailyGoal } from "~/lib/progress/vocabulary";

const open = defineModel<boolean>("open", { required: true });
const goal = defineModel<DailyGoal>("goal", { required: true });
const emit = defineEmits<{ take: [goal: DailyGoal] }>();
const { t } = useI18n();
</script>

<template>
  <UiDrawerModal v-model:open="open" :title="t('goal.title')" :description="t('goal.text')">
    <template #content>
      <ShadcnRadioGroup :model-value="goal" :aria-label="t('goal.title')" @update:model-value="goal = $event as DailyGoal">
        <UiRadioGroupTile
          v-for="option in DAILY_GOALS"
          :key="option"
          :value="option"
          :data-testid="`goal-${option}`"
          class="flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-left data-[state=checked]:border-primary data-[state=checked]:bg-primary/10"
        >
          {{ t(`goal.${option}`) }}
        </UiRadioGroupTile>
      </ShadcnRadioGroup>
    </template>
    <template #footer>
      <ShadcnButton type="button" data-testid="goal-take" @click="emit('take', goal)">{{ t("goal.take") }}</ShadcnButton>
    </template>
  </UiDrawerModal>
</template>
