<!--
  The stage check (T046): mixed tasks over the skills of a stage, new variants, no help, and then the
  result for each skill. The page composes the tasks once, when the record is there, and hands them to
  `RoundPractice`; a check only ever adds attempts and stars, it takes nothing away. A stage without
  skills, or without tasks, says so and leads back to the route.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { compose, evaluate, sourcesOf, type CheckItem, type SkillVerdict } from "~/lib/check/compose";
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
const skills = computed(() => stage.value?.stations.find((station) => station.kind === "check")?.skillIds ?? []);

const items = ref<CheckItem[] | null>(null);
const verdicts = ref<SkillVerdict[] | null>(null);

watch(
  [() => record.ready.value, skills],
  ([ready, wanted]) => {
    if (!ready || items.value) return;
    items.value =
      wanted.length === 0
        ? []
        : compose({
            mode: "check",
            skills: wanted,
            sources: sourcesOf(content.value.units),
            typeOf: (id) => content.value.taskTypes.find((type) => type.id === id),
            attempts: progress.attempts,
            baseSeed: (Date.now() % 1_000_000) * 100,
          });
  },
  { immediate: true },
);

const finish = (results: Parameters<typeof evaluate>[1]): void => {
  verdicts.value = evaluate(items.value ?? [], results);
};
</script>

<template>
  <RoundPractice v-if="items && items.length > 0" :items="items" phase="check" @finished="finish">
    <template #result>
      <h1 class="text-xl font-semibold">{{ t("check.title", { stage: stage?.title ?? "" }) }}</h1>
      <CheckResult v-if="verdicts" :verdicts="verdicts" :skill-title="skillTitle" :unit-title="unitTitle" @module="push(`/unit/${$event}`)" @back="push('/')" />
    </template>
  </RoundPractice>
  <NuxtLayout v-else name="default">
    <div v-if="!record.ready.value || items === null" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <ShadcnCard v-else data-testid="no-tasks">
      <ShadcnCardHeader><ShadcnCardTitle>{{ t("check.noTasksTitle") }}</ShadcnCardTitle><ShadcnCardDescription>{{ t("check.noTasks") }}</ShadcnCardDescription></ShadcnCardHeader>
      <ShadcnCardFooter><ShadcnButton as-child><NuxtLink to="/">{{ t("lesson.toRoute") }}</NuxtLink></ShadcnButton></ShadcnCardFooter>
    </ShadcnCard>
  </NuxtLayout>
</template>
