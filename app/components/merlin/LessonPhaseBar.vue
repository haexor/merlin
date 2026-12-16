<!--
  The phases of a unit, named, shown in the style of UiProgress (DESIGN.md section 4,
  `LessonPhaseBar`). Display only: it never jumps to a phase. `current` is the index of the phase the
  student is in; 6 or more means the unit is finished.
-->
<script setup lang="ts">
import { computed } from "vue";
import { PHASE_KINDS, phaseStates } from "~/lib/lesson/flow";

const props = defineProps<{ current: number }>();
const { t } = useI18n();

const states = computed(() => phaseStates(props.current));
const percent = computed(() => Math.round((Math.min(props.current, PHASE_KINDS.length) / PHASE_KINDS.length) * 100));
const name = (kind: string): string => t(`lesson.phase.${kind}`);
const currentName = computed(() => (props.current < PHASE_KINDS.length ? name(PHASE_KINDS[props.current] ?? "") : t("lesson.phase.finished")));
</script>

<template>
  <div class="flex min-w-0 flex-1 flex-col gap-1">
    <UiProgress :value="percent" :label="t('lesson.phaseBar.label', { phase: currentName })" />
    <ol class="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
      <li
        v-for="(kind, index) in PHASE_KINDS"
        :key="kind"
        :aria-current="states[index] === 'current' ? 'step' : undefined"
        :class="states[index] === 'current' ? 'font-semibold text-foreground' : states[index] === 'done' ? 'text-foreground' : 'text-muted-foreground'"
      >
        {{ name(kind) }}
      </li>
    </ol>
  </div>
</template>
