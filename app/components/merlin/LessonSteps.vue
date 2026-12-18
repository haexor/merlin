<!--
  The six phases of a unit as a row to choose from (DESIGN.md section 4, `LessonSteps`). In the vault
  window the host draws this row in its own header (app/lib/lesson/header.ts); this is the same row
  inside the page, for a host without such a header and for the browser during development. The phase
  the student is in is marked; every phase can be chosen. Display and choice only: where the student
  goes is decided by the unit run.
-->
<script setup lang="ts">
import { computed } from "vue";
import { PHASE_KINDS, phaseStates } from "~/lib/lesson/flow";

const props = defineProps<{ current: number }>();
const emit = defineEmits<{ select: [index: number] }>();
const { t } = useI18n();

const states = computed(() => phaseStates(props.current));
</script>

<template>
  <nav :aria-label="t('lesson.steps.label')" class="min-w-0">
    <ol class="flex flex-wrap items-center gap-1 text-sm">
      <li v-for="(kind, index) in PHASE_KINDS" :key="kind" class="flex items-center gap-1">
        <ShadcnButton
          type="button"
          size="sm"
          :variant="states[index] === 'current' ? 'secondary' : 'ghost'"
          :aria-current="states[index] === 'current' ? 'step' : undefined"
          :class="states[index] === 'current' ? 'font-semibold' : states[index] === 'done' ? '' : 'text-muted-foreground'"
          :data-testid="`step-${index}`"
          @click="emit('select', index)"
        >
          {{ t(`lesson.phase.${kind}`) }}
        </ShadcnButton>
        <span v-if="index < PHASE_KINDS.length - 1" class="text-muted-foreground" aria-hidden="true">›</span>
      </li>
    </ol>
  </nav>
</template>
