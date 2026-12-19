<!--
  The stages of a plan (DESIGN.md section 4, `StageList`): each with how many of its skills are worked
  out (three stars), "kommt noch" when it has nothing yet, and for a stage with a choice the groups to
  choose from. The groups not chosen stay in sight and are not detours (FR-011). No bars, no backlog.
  In the layout `default` it stands in the region `aside`.
-->
<script setup lang="ts">
import type { RouteStage } from "~/lib/plan/route";

defineProps<{ stages: readonly RouteStage[]; /** The index of the stage the route shows. */ shown: number | null }>();
const emit = defineEmits<{ select: [stage: number]; choose: [stage: number, group: number] }>();
const { t } = useI18n();

const offered = (stage: RouteStage): boolean => stage.groups.some((group) => group.stations.length > 0);
const chosenOf = (stage: RouteStage): string => String(stage.groups.find((group) => group.chosen)?.index ?? "");
</script>

<template>
  <nav :aria-label="t('stage.title')" class="flex flex-col gap-2" data-testid="stage-list">
    <h2 class="text-sm font-medium text-muted-foreground">{{ t("stage.title") }}</h2>
    <ol class="flex flex-col gap-2">
      <li v-for="stage in stages" :key="stage.index">
        <ShadcnItem size="sm" :variant="stage.index === shown ? 'outline' : 'default'" :aria-current="stage.index === shown ? 'true' : undefined" :data-testid="`stage-${stage.index}`">
          <ShadcnItemContent>
            <ShadcnItemTitle>{{ stage.title }}</ShadcnItemTitle>
            <ShadcnItemDescription>
              <template v-if="stage.comingSoon">{{ t("stage.comingSoon") }}</template>
              <template v-else-if="stage.skills > 0">{{ t("stage.worked", { worked: stage.worked, total: stage.skills }) }}</template>
              <template v-else>{{ t("stage.choose") }}</template>
            </ShadcnItemDescription>
            <ShadcnRadioGroup v-if="offered(stage)" :model-value="chosenOf(stage)" :aria-label="t('stage.choose')" class="mt-2" @update:model-value="emit('choose', stage.index, Number($event))">
              <UiRadioGroupTile
                v-for="group in stage.groups"
                :key="group.index"
                :value="String(group.index)"
                :disabled="group.stations.length === 0"
                class="flex items-center gap-2 rounded-lg border border-border bg-card p-2 text-left data-[state=checked]:border-primary data-[state=checked]:bg-primary/10"
              >
                <span>{{ group.title }}</span>
                <span class="text-xs text-muted-foreground">{{ group.stations.length > 0 ? t("stage.modules", { n: group.stations.length }) : t("stage.comingSoon") }}</span>
              </UiRadioGroupTile>
            </ShadcnRadioGroup>
          </ShadcnItemContent>
          <ShadcnItemActions v-if="stage.stations.length > 0 && stage.index !== shown">
            <ShadcnButton type="button" size="sm" variant="ghost" data-testid="stage-show" @click="emit('select', stage.index)">{{ t("stage.show") }}</ShadcnButton>
          </ShadcnItemActions>
        </ShadcnItem>
      </li>
    </ol>
  </nav>
</template>
