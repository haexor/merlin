<!--
  The head of the route (DESIGN.md section 4, `TodayCard`): the next step as the one main action, the
  goal of the day and a due repetition as a quiet badge. No counters, no streaks, no pressure (FR-018 of
  001). When the next step is locked, the card says why and offers "trotzdem ansehen" as a second action.
-->
<script setup lang="ts">
import { computed } from "vue";
import type { Station } from "~/lib/plan/route";
import type { DailyGoal } from "~/lib/progress/vocabulary";

const props = defineProps<{
  next: Station | null;
  finished: boolean;
  goal: DailyGoal;
  dueRepetition: boolean;
  /** The title of the module or stage the next step is about. */
  subject?: string;
  /** For a plan with a date: how many new modules the day plan has for today. */
  plannedModules?: number;
}>();
const emit = defineEmits<{ start: [station: Station]; goal: [] }>();
const { t } = useI18n();

const locked = computed(() => props.next?.state === "locked");
const label = computed(() => {
  switch (props.next?.kind) {
    case "repetition":
      return t("today.repeat");
    case "check":
      return t("today.check");
    case "choice":
      return t("today.choose");
    case "placement":
      return t("today.placement");
    default:
      return props.next?.state === "current" && props.next.kind === "module" ? t("today.go") : t("today.start");
  }
});
</script>

<template>
  <ShadcnCard data-testid="today-card">
    <ShadcnCardHeader>
      <ShadcnCardTitle>{{ finished ? t("today.finished") : t("today.next") }}</ShadcnCardTitle>
      <ShadcnCardDescription class="flex flex-wrap items-center gap-2">
        <span v-if="subject && !finished">{{ subject }}</span>
        <ShadcnBadge v-if="dueRepetition" variant="secondary" data-testid="due-badge">{{ t("today.due") }}</ShadcnBadge>
      </ShadcnCardDescription>
      <p v-if="plannedModules !== undefined && !finished" class="text-sm text-muted-foreground" data-testid="today-planned">{{ t("dayplan.today", { n: plannedModules }, plannedModules) }}</p>
    </ShadcnCardHeader>
    <ShadcnCardContent v-if="locked" class="text-sm text-muted-foreground" data-testid="today-locked">{{ t("today.locked") }}</ShadcnCardContent>
    <ShadcnCardFooter class="flex flex-wrap items-center justify-between gap-2">
      <ShadcnButton v-if="next && !finished" type="button" :variant="locked ? 'secondary' : 'default'" data-testid="today-start" @click="emit('start', next)">
        {{ locked ? t("station.openAnyway") : label }}
      </ShadcnButton>
      <ShadcnButton type="button" variant="ghost" size="sm" data-testid="today-goal" @click="emit('goal')">{{ t("today.goal", { goal: t(`goal.${goal}`) }) }}</ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
