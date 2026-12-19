<!--
  The result of a stage check and of a placement test (DESIGN.md section 4, `CheckResult`): for
  each skill the stars, how many tasks were solved without help and, where it did not sit yet, a way to
  the matching module. A report, not a mark and not a backlog; a check never takes a star away. Below
  it, the way back to the route, where "Du bist hier" is new.
-->
<script setup lang="ts">
import type { SkillVerdict } from "~/lib/check/compose";
import { useProgressStore } from "~/stores/progress";

defineProps<{
  verdicts: readonly SkillVerdict[];
  skillTitle: (id: string) => string;
  unitTitle: (id: string) => string;
  /** After a placement test: the title of the module where the route goes on ("Hier fangen wir an"). */
  startTitle?: string;
}>();
const emit = defineEmits<{ module: [unitId: string]; back: [] }>();
const { t } = useI18n();
const progress = useProgressStore();
</script>

<template>
  <ShadcnCard data-testid="check-result">
    <ShadcnCardHeader><ShadcnCardTitle>{{ t("check.result") }}</ShadcnCardTitle></ShadcnCardHeader>
    <ShadcnCardContent>
      <ul class="flex flex-col gap-3">
        <li v-for="verdict in verdicts" :key="verdict.skillId" class="flex flex-col gap-1" :data-testid="`verdict-${verdict.skillId}`" :data-passed="verdict.passed">
          <span class="font-medium">{{ skillTitle(verdict.skillId) }}</span>
          <StarRating :display="progress.display(verdict.skillId)" />
          <span class="text-sm text-muted-foreground">{{ t("check.solved", { solved: verdict.solved, total: verdict.total }) }} · {{ verdict.passed ? t("check.good") : t("check.look") }}</span>
          <ShadcnButton v-if="!verdict.passed" type="button" size="sm" variant="secondary" class="self-start" data-testid="verdict-module" @click="emit('module', verdict.unitId)">
            {{ t("check.toModule", { module: unitTitle(verdict.unitId) }) }}
          </ShadcnButton>
        </li>
      </ul>
    </ShadcnCardContent>
    <ShadcnCardFooter class="flex flex-wrap items-center gap-3">
      <p v-if="startTitle" class="w-full text-sm" data-testid="start-here">{{ t("check.startHere", { module: startTitle }) }}</p>
      <ShadcnButton type="button" data-testid="check-back" @click="emit('back')">{{ t("check.back") }}</ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
