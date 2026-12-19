<!--
  The placement test (T062): for a stage with at least two open stations, the tasks of the final recalls
  of their skills, one skill after the other, without help. It ends at the first skill that cannot pass.
  A skill passed this way gets the stars 1 and 2 (the rules do that, `reconcileStars` in
  `RoundPractice`), so its station is done and "Du bist hier" moves on. A test that went badly takes
  nothing away. Before it begins, the page says how long it takes.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { compose, estimatedMinutes, evaluate, sourcesOf, type CheckItem, type ItemResult, type SkillVerdict } from "~/lib/check/compose";
import { useProgressStore } from "~/stores/progress";

definePageMeta({ layout: false });
const { t } = useI18n();
const { push } = useRouter();
const page = useRoute();
const record = useLearningRecord();
const content = useContent();
const progress = useProgressStore();
const { route, skillTitle, unitTitle } = usePlanRoute();

const stage = computed(() => route.value?.stages[Number(page.params.stage)]);
const skills = computed(() => stage.value?.stations.find((station) => station.kind === "placement")?.skillIds ?? []);

const items = ref<CheckItem[] | null>(null);
const begun = ref(false);
const verdicts = ref<SkillVerdict[] | null>(null);

watch(
  [() => record.ready.value, skills],
  ([ready, wanted]) => {
    if (!ready || items.value) return;
    items.value =
      wanted.length === 0
        ? []
        : compose({
            mode: "placement",
            skills: wanted,
            sources: sourcesOf(content.value.units),
            typeOf: (id) => content.value.taskTypes.find((type) => type.id === id),
            attempts: progress.attempts,
            baseSeed: (Date.now() % 1_000_000) * 100,
          });
  },
  { immediate: true },
);

const finish = (results: ReadonlyMap<string, ItemResult>): void => {
  verdicts.value = evaluate(items.value ?? [], results);
};
/** Where the route goes on after the test: the module of the first station not done. */
const startTitle = computed(() => (verdicts.value && route.value?.here?.moduleId ? unitTitle(route.value.here.moduleId) : undefined));
</script>

<template>
  <RoundPractice v-if="items && items.length > 0 && begun" :items="items" phase="placement" @finished="finish">
    <template #result>
      <h1 class="text-xl font-semibold">{{ t("placement.title", { stage: stage?.title ?? "" }) }}</h1>
      <CheckResult v-if="verdicts" :verdicts="verdicts" :skill-title="skillTitle" :unit-title="unitTitle" :start-title="startTitle" @module="push(`/unit/${$event}`)" @back="push('/')" />
    </template>
  </RoundPractice>
  <NuxtLayout v-else name="default">
    <div v-if="!record.ready.value || items === null" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <ShadcnCard v-else-if="items.length > 0" data-testid="placement-intro">
      <ShadcnCardHeader>
        <ShadcnCardTitle>{{ t("placement.title", { stage: stage?.title ?? "" }) }}</ShadcnCardTitle>
        <ShadcnCardDescription>{{ t("placement.intro", { n: skills.length, minutes: estimatedMinutes(items) }) }}</ShadcnCardDescription>
      </ShadcnCardHeader>
      <ShadcnCardFooter class="flex flex-wrap gap-2">
        <ShadcnButton type="button" data-testid="placement-begin" @click="begun = true">{{ t("placement.begin") }}</ShadcnButton>
        <ShadcnButton as-child variant="secondary"><NuxtLink to="/">{{ t("lesson.toRoute") }}</NuxtLink></ShadcnButton>
      </ShadcnCardFooter>
    </ShadcnCard>
    <ShadcnCard v-else data-testid="no-tasks">
      <ShadcnCardHeader><ShadcnCardTitle>{{ t("check.noTasksTitle") }}</ShadcnCardTitle><ShadcnCardDescription>{{ t("placement.noTasks") }}</ShadcnCardDescription></ShadcnCardHeader>
      <ShadcnCardFooter><ShadcnButton as-child><NuxtLink to="/">{{ t("lesson.toRoute") }}</NuxtLink></ShadcnButton></ShadcnCardFooter>
    </ShadcnCard>
  </NuxtLayout>
</template>
