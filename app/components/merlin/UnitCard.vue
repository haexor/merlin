<!--
  One unit on the overview: its title, how long it takes, the stars of its skill and the way in. The
  overview shows one for each unit it offers.
-->
<script setup lang="ts">
import type { Skill, Unit } from "~/content/schema";
import { useProgressStore } from "~/stores/progress";

defineProps<{ unit: Unit; skill: Skill | undefined }>();

const { t } = useI18n();
const progress = useProgressStore();
</script>

<template>
  <ShadcnCard>
    <ShadcnCardHeader>
      <ShadcnCardTitle>{{ unit.title }}</ShadcnCardTitle>
      <ShadcnCardDescription>{{ t("index.minutes", { minutes: unit.estimatedMinutes }) }}</ShadcnCardDescription>
      <ShadcnCardAction v-if="!unit.released"><ShadcnBadge variant="secondary">{{ t("index.preview") }}</ShadcnBadge></ShadcnCardAction>
    </ShadcnCardHeader>
    <ShadcnCardContent v-if="skill"><StarRating :display="progress.display(skill.id)" /></ShadcnCardContent>
    <ShadcnCardFooter>
      <ShadcnButton as-child><NuxtLink :to="`/unit/${unit.id}`">{{ t("index.open") }}</NuxtLink></ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
