<!--
  The days of a plan with a date (DESIGN.md section 4, `DayPlan`): from today to the day before the
  date, on each day the modules, the repetition and, on the last day, the stage check. No countdown, no
  number of days left, no warning colour, no backlog: the list begins at today. When the time is short,
  a neutral alert proposes to begin with the placement test and take first what does not sit yet (FR-021).
-->
<script setup lang="ts">
import type { DayPlan } from "~/lib/plan/schedule";

defineProps<{ plan: DayPlan }>();
const { t, locale } = useI18n();
const content = useContent();

const dayName = (day: string): string => new Date(`${day}T12:00:00`).toLocaleDateString(locale.value, { weekday: "short", day: "numeric", month: "short" });
const unitTitle = (id: string | undefined): string => content.value.units.find((unit) => unit.id === id)?.title ?? "";
</script>

<template>
  <section class="flex flex-col gap-3" data-testid="day-plan">
    <ShadcnAlert v-if="plan.tight" data-testid="day-plan-tight">
      <ShadcnAlertDescription class="flex flex-col gap-2">
        <span>{{ t("dayplan.tight") }}</span>
        <ol v-if="plan.order.length > 0" class="list-decimal pl-5">
          <li v-for="station in plan.order" :key="station.id">{{ unitTitle(station.moduleId) }}</li>
        </ol>
      </ShadcnAlertDescription>
    </ShadcnAlert>
    <ol class="flex flex-col gap-2">
      <li v-for="day in plan.days" :key="day.day" class="flex flex-col gap-1 rounded-lg border border-border p-3" :data-testid="`day-${day.day}`">
        <span class="font-medium">{{ dayName(day.day) }}</span>
        <span v-for="station in day.stations" :key="station.id" class="text-sm">{{ station.kind === "check" ? t("station.check") : unitTitle(station.moduleId) }}</span>
        <span v-if="day.repetitions.length > 0" class="text-sm text-muted-foreground">{{ t("station.repetition") }}</span>
        <span v-if="day.stations.length === 0 && day.repetitions.length === 0" class="text-sm text-muted-foreground">{{ t("dayplan.free") }}</span>
      </li>
    </ol>
  </section>
</template>
