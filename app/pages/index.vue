<!--
  The route (T044): the plan the student follows, as the stations of the stage they are in, with
  "Du bist hier" and the next step as the one main action. The stages stand in the region `aside` of the
  layout `default`. Without a plan, the page leads to the choice of plans. The goal of the day is chosen
  when a session begins; when it is reached, a calm card says so, and going on stays possible. A plan with a date shows today's share and the days
  (T058); when the date is over, the page offers once to archive the plan. The links for development stay.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Station } from "~/lib/plan/route";
import { distribute } from "~/lib/plan/schedule";
import { goalReached, todayCounts } from "~/lib/schedule/goal";
import { vaultSessions } from "~/lib/progress/vaultStorage";
import type { DailyGoal } from "~/lib/progress/vocabulary";
import { usePlansStore } from "~/stores/plans";
import { useProgressStore } from "~/stores/progress";
import { useSessionStore } from "~/stores/session";

definePageMeta({ layout: false });
const { t } = useI18n();
const { push } = useRouter();
const dev = import.meta.dev;
const record = useLearningRecord();
const plans = usePlansStore();
const progress = useProgressStore();
const session = useSessionStore();
const { route, current, due, today, skills, unitTitle } = usePlanRoute();

// ---------------------------------------------------------------- which stage is shown

const picked = ref<number | null>(null);
const shownIndex = computed(() => {
  const stages = route.value?.stages ?? [];
  if (picked.value !== null && stages[picked.value]) return picked.value;
  const here = route.value?.here;
  const withHere = stages.findIndex((stage) => stage.stations.some((station) => station.id === here?.id));
  return withHere >= 0 ? withHere : Math.max(0, stages.findIndex((stage) => !stage.comingSoon));
});
const shown = computed(() => route.value?.stages[shownIndex.value]);
watch(current, () => (picked.value = null));

// ---------------------------------------------------------------- where a station leads

const stageOf = (station: Station): number => route.value?.stages.findIndex((stage) => [...stage.stations, ...stage.detours].some((entry) => entry.id === station.id)) ?? 0;

async function open(station: Station): Promise<void> {
  if (station.kind === "module" || station.kind === "detour") await push(`/unit/${station.moduleId}`);
  else if (station.kind === "check") await push(`/check/${stageOf(station)}`);
  else if (station.kind === "repetition") await push("/repetition");
  else if (station.kind === "placement") await push(`/placement/${stageOf(station)}`);
}

async function choose(stage: number, group: number): Promise<void> {
  if (current.value) await plans.choose(current.value.plan.id, stage, group);
}

// ---------------------------------------------------------------- a plan with a date

/** The days from today to the day before the date; none for a plan without a date, or one whose date is over. */
const days = computed(() => {
  const date = current.value?.plan.date;
  if (!route.value || !date || date <= today) return null;
  return distribute({ route: route.value, goal: goal.value, due: due.value, progress: skills.value, today, date });
});
const dateOver = computed(() => {
  const date = current.value?.plan.date;
  return current.value !== null && current.value.origin !== "merlin" && date !== undefined && date < today && !later.value;
});
/** The offer to archive is made once in a session; "Noch nicht" puts it off until the next. */
const later = ref(false);

async function archiveCurrent(): Promise<void> {
  if (current.value) await plans.archive(current.value.plan.id, Date.now());
  picked.value = null;
}

// ---------------------------------------------------------------- the day

const choosingGoal = ref(false);
/** Read again after `begin`: the store sets it, which the check on top of the watcher cannot know. */
const startedSession = () => session.current;
const goal = ref<DailyGoal>("one_unit");
const going = ref(false);

watch(
  () => record.ready.value,
  async (ready) => {
    if (!ready) return;
    if (session.current) {
      goal.value = session.current.goal;
      return;
    }
    goal.value = plans.settings.defaultDailyGoal;
    try {
      const id = crypto.randomUUID();
      await session.begin(vaultSessions(record.database()), { id, day: today, goal: goal.value, now: Date.now() });
      goal.value = startedSession()?.goal ?? goal.value;
      // A new session of the day starts with the choice of the goal; the day's earlier session keeps its goal.
      choosingGoal.value = startedSession()?.id === id;
    } catch {
      // The session is a convenience; the route works without it.
    }
  },
  { immediate: true },
);

const counts = computed(() => todayCounts(progress.runs, progress.attempts, today));
const reached = computed(() => !going.value && current.value !== null && goalReached(goal.value, counts.value, due.value.length > 0));

async function takeGoal(next: DailyGoal): Promise<void> {
  goal.value = next;
  choosingGoal.value = false;
  if (session.current) await session.changeGoal(vaultSessions(record.database()), next);
  await plans.setDailyGoal(next);
}
</script>

<template>
  <NuxtLayout name="default">
    <div v-if="!record.ready.value" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>

    <ShadcnCard v-else-if="!current || !route" data-testid="no-plan">
      <ShadcnCardHeader>
        <ShadcnCardTitle>{{ t("route.noPlanTitle") }}</ShadcnCardTitle>
        <ShadcnCardDescription>{{ t("route.noPlan") }}</ShadcnCardDescription>
      </ShadcnCardHeader>
      <ShadcnCardFooter class="flex flex-wrap gap-2">
        <ShadcnButton as-child><NuxtLink to="/plans">{{ t("route.toPlans") }}</NuxtLink></ShadcnButton>
        <ShadcnButton as-child variant="ghost"><NuxtLink to="/progress">{{ t("route.progress") }}</NuxtLink></ShadcnButton>
      </ShadcnCardFooter>
    </ShadcnCard>

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-col gap-1">
          <h1 class="text-xl font-semibold">{{ current.plan.title }}</h1>
          <OriginBadge :origin="current.origin" :sender-name="current.senderName" class="self-start" />
        </div>
        <span class="flex flex-wrap gap-1">
          <ShadcnButton as-child variant="ghost" size="sm" data-testid="to-progress"><NuxtLink to="/progress">{{ t("route.progress") }}</NuxtLink></ShadcnButton>
          <ShadcnButton as-child variant="ghost" size="sm" data-testid="change-plan"><NuxtLink to="/plans">{{ t("route.changePlan") }}</NuxtLink></ShadcnButton>
        </span>
      </div>

      <ShadcnAlert v-if="dateOver" data-testid="date-over">
        <ShadcnAlertDescription class="flex flex-col gap-2">
          <span>{{ t("route.dateOver", { title: current.plan.title }) }}</span>
          <span class="flex flex-wrap gap-2">
            <ShadcnButton type="button" size="sm" variant="secondary" data-testid="date-archive" @click="archiveCurrent()">{{ t("route.archive") }}</ShadcnButton>
            <ShadcnButton type="button" size="sm" variant="ghost" data-testid="date-later" @click="later = true">{{ t("route.notYet") }}</ShadcnButton>
          </span>
        </ShadcnAlertDescription>
      </ShadcnAlert>
      <SessionEnd v-if="reached" @more="going = true" />
      <TodayCard
        :next="route.next"
        :finished="route.finished"
        :goal="goal"
        :due-repetition="due.length > 0"
        :subject="route.next?.moduleId ? unitTitle(route.next.moduleId) : undefined"
        :planned-modules="days ? days.days[0]?.stations.filter((station) => station.kind === 'module').length ?? 0 : undefined"
        @start="open"
        @goal="choosingGoal = true"
      />
      <ShadcnAlert v-if="route.finished" data-testid="plan-finished"><ShadcnAlertDescription>{{ t("route.finished") }}</ShadcnAlertDescription></ShadcnAlert>
      <RouteMap v-if="shown" :stage="shown" @open="open" @choose="choose" />
      <ShadcnCollapsible v-if="days" data-testid="day-plan-folded">
        <ShadcnCollapsibleTrigger as-child><ShadcnButton type="button" variant="ghost" size="sm">{{ t("route.dayPlan") }}</ShadcnButton></ShadcnCollapsibleTrigger>
        <ShadcnCollapsibleContent class="mt-2"><DayPlan :plan="days" /></ShadcnCollapsibleContent>
      </ShadcnCollapsible>
      <DailyGoalPicker v-model:open="choosingGoal" v-model:goal="goal" @take="takeGoal" />

      <details v-if="dev" data-testid="dev-links" class="mt-6 flex flex-col gap-2 border-t border-border pt-4">
        <summary class="cursor-pointer text-sm font-medium text-muted-foreground">{{ t("index.dev.title") }}</summary>
        <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/scenes">{{ t("index.dev.scenes") }}</NuxtLink></ShadcnButton>
        <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/units">{{ t("index.dev.units") }}</NuxtLink></ShadcnButton>
        <ShadcnButton as-child variant="outline" class="justify-start"><NuxtLink to="/dev/wasm">{{ t("index.dev.wasm") }}</NuxtLink></ShadcnButton>
      </details>
    </template>

    <template v-if="record.ready.value && route" #aside>
      <StageList :stages="route.stages" :shown="shownIndex" @select="picked = $event" @choose="choose" />
    </template>
  </NuxtLayout>
</template>
