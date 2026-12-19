<!--
  The choice of plans (DESIGN.md section 4, `PlanCard`): the plans of Merlin first, then the student's
  own and the received ones, the archived ones folded away below. "Wählen" makes a plan the current one
  and leads to the route; a plan of the student's own can be edited or archived. A plan file can be taken
  over (origin "Absender unbekannt"); it is looked at in `PlanPreview` first. Nothing here deletes a plan.
-->
<script setup lang="ts">
import { computed } from "vue";
import { toast } from "vue-sonner";
import { usePlansStore } from "~/stores/plans";

const { t } = useI18n();
const { push } = useRouter();
const record = useLearningRecord();
const plans = usePlansStore();
const { summaryOf } = usePlanRoute();

const own = computed(() => plans.active.filter((entry) => entry.origin !== "merlin"));
const ofMerlin = computed(() => plans.active.filter((entry) => entry.origin === "merlin"));

async function choose(planId: string): Promise<void> {
  await plans.select(planId);
  await push("/");
}
const { openFile } = useSharing();
async function importFile(): Promise<void> {
  try {
    await openFile();
  } catch (error) {
    toast.error(t("preview.failed"), { description: error instanceof Error ? error.message : String(error) });
  }
}
const edit = (planId: string) => push({ path: "/plans/build", query: { id: planId } });
const archive = (planId: string): Promise<void> => plans.archive(planId, Date.now());
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold">{{ t("plans.title") }}</h1>
    <p class="text-sm text-muted-foreground">{{ t("plans.intro") }}</p>
    <div v-if="!record.ready.value" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <template v-else>
      <section class="flex flex-col gap-3" data-testid="plans-merlin">
        <h2 class="text-base font-semibold">{{ t("plans.merlin") }}</h2>
        <PlanCard v-for="entry in ofMerlin" :key="entry.plan.id" :entry="entry" :current="plans.current?.plan.id === entry.plan.id" v-bind="summaryOf(entry.plan)" @choose="choose" />
      </section>
      <section class="flex flex-col gap-3" data-testid="plans-own">
        <h2 class="text-base font-semibold">{{ t("plans.mine") }}</h2>
        <p v-if="own.length === 0" class="text-sm text-muted-foreground">{{ t("plans.none") }}</p>
        <div class="flex flex-wrap gap-2">
          <ShadcnButton as-child variant="secondary" data-testid="plan-build"><NuxtLink to="/plans/build">{{ t("plans.build") }}</NuxtLink></ShadcnButton>
          <ShadcnButton type="button" variant="ghost" data-testid="plan-import" @click="importFile()">{{ t("plans.import") }}</ShadcnButton>
        </div>
        <PlanCard v-for="entry in own" :key="entry.plan.id" :entry="entry" :current="plans.current?.plan.id === entry.plan.id" v-bind="summaryOf(entry.plan)" @choose="choose" @edit="edit" @archive="archive" />
      </section>
      <ShadcnCollapsible v-if="plans.archived.length > 0" data-testid="plans-archived">
        <ShadcnCollapsibleTrigger as-child><ShadcnButton type="button" variant="ghost" size="sm">{{ t("plans.archived") }}</ShadcnButton></ShadcnCollapsibleTrigger>
        <ShadcnCollapsibleContent class="mt-3 flex flex-col gap-3">
          <PlanCard v-for="entry in plans.archived" :key="entry.plan.id" :entry="entry" :current="false" v-bind="summaryOf(entry.plan)" @choose="choose" />
        </ShadcnCollapsibleContent>
      </ShadcnCollapsible>
    </template>
  </div>
</template>
