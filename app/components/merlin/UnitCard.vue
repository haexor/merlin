<!--
  One unit on the overview: its title, how long it takes, the stars of its area and the way in. The
  overview shows one for each unit it offers.
-->
<script setup lang="ts">
import type { Area, Unit } from "~/content/schema";
import { useProgressStore } from "~/stores/progress";

defineProps<{ unit: Unit; area: Area | undefined }>();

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
    <ShadcnCardContent v-if="area"><StarRating :display="progress.display(area.id)" /></ShadcnCardContent>
    <ShadcnCardFooter>
      <ShadcnButton as-child><NuxtLink :to="`/unit/${unit.id}`">{{ t("index.open") }}</NuxtLink></ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
