<!--
  Build a plan (T057): a new one, or an own plan to change (`?id=`). Saved with the origin "self", not
  marked "Für meine Klasse" (that comes with passing a plan on). Saving a plan that exists raises its
  version. With a date, the day plan shows after saving: the work from today to the day before.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { toast } from "vue-sonner";
import { parsePlan, PlanError, type Plan } from "~/content/curriculum";
import { newPlan } from "~/lib/plan/edit";
import { distribute } from "~/lib/plan/schedule";
import { route as routeOf } from "~/lib/plan/route";
import { usePlansStore } from "~/stores/plans";

const { t } = useI18n();
const page = useRoute();
const { push } = useRouter();
const record = useLearningRecord();
const plans = usePlansStore();
const { library, skills, due, today } = usePlanRoute();

const editing = computed(() => plans.entries.find((entry) => entry.plan.id === page.query.id && entry.origin === "self"));
const draft = ref<Plan | null>(null);
const saved = ref<Plan | null>(null);

watch(
  () => record.ready.value,
  (ready) => {
    if (!ready || draft.value) return;
    draft.value = editing.value
      ? structuredClone(editing.value.plan)
      : newPlan({ id: `eigener-plan-${crypto.randomUUID().slice(0, 8)}`, title: t("build.newPlanTitle"), stageTitle: t("editor.newStage", { n: 1 }) });
  },
  { immediate: true },
);

/** The plan with a date as the days from today. */
const days = computed(() => {
  const plan = saved.value;
  if (!plan?.date) return null;
  const overview = routeOf(plan, library.value, skills.value, due.value, {});
  return distribute({ route: overview, goal: plans.settings.defaultDailyGoal, due: due.value, progress: skills.value, today, date: plan.date });
});

async function save(): Promise<void> {
  if (!draft.value) return;
  try {
    const plan = parsePlan({ ...draft.value, version: editing.value ? editing.value.plan.version + 1 : 1, date: draft.value.date ?? null });
    await plans.save(plan, { origin: "self", now: Date.now(), forClass: false }, { confirmed: true });
    saved.value = plan;
    draft.value = structuredClone(plan);
    toast.success(t("build.saved"));
  } catch (error) {
    toast.error(t("build.error"), { description: error instanceof PlanError ? error.issues.join("\n") : error instanceof Error ? error.message : String(error) });
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold">{{ t("build.title") }}</h1>
    <div v-if="!draft" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <template v-else>
      <PlanEditor v-model="draft" />
      <div class="flex flex-wrap gap-2">
        <ShadcnButton type="button" data-testid="build-save" @click="save()">{{ t("build.save") }}</ShadcnButton>
        <ShadcnButton type="button" variant="secondary" data-testid="build-back" @click="push('/plans')">{{ t("build.back") }}</ShadcnButton>
      </div>
      <DayPlan v-if="days" :plan="days" />
    </template>
  </div>
</template>
