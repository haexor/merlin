<!--
  The main line of one stage as a vertical line of stations (DESIGN.md section 4, `RouteMap`): "Du bist
  hier" marks the station the student is at, detours stand to the side, a due repetition before the next
  new module, the stage check at the end, and, where a group must be chosen, the groups to choose from. A stage with nothing in it says "kommt noch" and stops there.
  The marker slides to its place only when motion is allowed, with the tokens of motion.css.
-->
<script setup lang="ts">
import type { RouteStage, Station } from "~/lib/plan/route";

defineProps<{ stage: RouteStage }>();
const emit = defineEmits<{ open: [station: Station]; choose: [stage: number, group: number] }>();
const { t } = useI18n();
</script>

<template>
  <section class="flex flex-col gap-2" :aria-label="stage.title" data-testid="route-map">
    <h2 class="text-lg font-semibold">{{ stage.title }}</h2>
    <p v-if="stage.comingSoon" class="text-sm text-muted-foreground" data-testid="coming-soon">{{ t("stage.comingSoon") }}</p>
    <ol v-else class="route-line flex flex-col gap-2 border-l-2 border-border pl-3">
      <li v-for="station in stage.stations" :key="station.id" :class="station.state === 'current' && 'route-here'">
        <RouteStation :station="station" @open="emit('open', $event)" />
        <ShadcnRadioGroup v-if="station.kind === 'choice'" model-value="" :aria-label="t('stage.choose')" class="mt-2 ml-8" @update:model-value="emit('choose', stage.index, Number($event))">
          <UiRadioGroupTile
            v-for="group in stage.groups.filter((entry) => entry.stations.length > 0)"
            :key="group.index"
            :value="String(group.index)"
            :data-testid="`choice-${group.index}`"
            class="flex items-center gap-2 rounded-lg border border-border bg-card p-2 text-left data-[state=checked]:border-primary data-[state=checked]:bg-primary/10"
          >
            {{ group.title }}
          </UiRadioGroupTile>
        </ShadcnRadioGroup>
      </li>
    </ol>
    <template v-if="stage.detours.length > 0">
      <h3 class="mt-2 text-sm font-medium text-muted-foreground">{{ t("stage.detours") }}</h3>
      <ul class="flex flex-col gap-2"><li v-for="station in stage.detours" :key="station.id"><RouteStation :station="station" @open="emit('open', $event)" /></li></ul>
    </template>
    <template v-for="group in stage.groups.filter((entry) => !entry.chosen && entry.stations.length > 0)" :key="group.index">
      <h3 class="mt-2 text-sm font-medium text-muted-foreground">{{ t("stage.otherPart", { title: group.title }) }}</h3>
      <ul class="flex flex-col gap-2"><li v-for="station in group.stations" :key="station.id"><RouteStation :station="station" @open="emit('open', $event)" /></li></ul>
    </template>
  </section>
</template>

<style scoped>
.route-here {
  animation: route-here var(--motion-duration-medium) var(--motion-ease-standard) 1;
}

@keyframes route-here {
  from {
    transform: translateY(0.5rem);
    opacity: 0.4;
  }
}
</style>
