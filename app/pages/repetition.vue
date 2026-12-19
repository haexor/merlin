<!--
  The repetition station (T047): three to five tasks of skills that are due, new variants, and then back
  to the route. The tasks come from `compose` in the mode `repetition`; the stars (star 3 comes from a
  repetition) are settled by `RoundPractice` when the last task is done. Nothing is due: the page says
  so in one sentence.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { compose, sourcesOf, type CheckItem } from "~/lib/check/compose";
import { useProgressStore } from "~/stores/progress";

definePageMeta({ layout: false });
const { t } = useI18n();
const { push } = useRouter();
const record = useLearningRecord();
const content = useContent();
const progress = useProgressStore();
const { route } = usePlanRoute();

/** The skills the route wants repeated: those of its repetition station. */
const skills = computed(() => route.value?.stages.flatMap((stage) => stage.stations).find((station) => station.kind === "repetition")?.skillIds ?? []);

const items = ref<CheckItem[] | null>(null);
const done = ref(false);

watch(
  [() => record.ready.value, skills],
  ([ready, wanted]) => {
    if (!ready || items.value) return;
    items.value = compose({
      mode: "repetition",
      skills: wanted,
      sources: sourcesOf(content.value.units),
      typeOf: (id) => content.value.taskTypes.find((type) => type.id === id),
      attempts: progress.attempts,
      baseSeed: (Date.now() % 1_000_000) * 100,
    });
  },
  { immediate: true },
);
</script>

<template>
  <RoundPractice v-if="items && items.length > 0" :items="items" phase="repetition" @finished="done = true">
    <template #result>
      <ShadcnCard data-testid="repetition-done">
        <ShadcnCardHeader><ShadcnCardTitle>{{ t("repetition.doneTitle") }}</ShadcnCardTitle><ShadcnCardDescription>{{ t("repetition.done") }}</ShadcnCardDescription></ShadcnCardHeader>
        <ShadcnCardFooter><ShadcnButton type="button" @click="push('/')">{{ t("lesson.toRoute") }}</ShadcnButton></ShadcnCardFooter>
      </ShadcnCard>
    </template>
  </RoundPractice>
  <NuxtLayout v-else name="default">
    <div v-if="!record.ready.value || items === null" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <ShadcnCard v-else data-testid="nothing-due">
      <ShadcnCardHeader><ShadcnCardTitle>{{ t("repetition.noneTitle") }}</ShadcnCardTitle><ShadcnCardDescription>{{ t("repetition.none") }}</ShadcnCardDescription></ShadcnCardHeader>
      <ShadcnCardFooter><ShadcnButton as-child><NuxtLink to="/">{{ t("lesson.toRoute") }}</NuxtLink></ShadcnButton></ShadcnCardFooter>
    </ShadcnCard>
  </NuxtLayout>
</template>
