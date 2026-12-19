<!--
  Help in three rungs (DESIGN.md section 4, `HintLadder`): a hint, a partial step and the model
  solution, each its own action in a collapsible. The student asks for the next rung; the model
  solution is not offered before an attempt, unless the student gives the task up (FR-010). The rules
  are in `app/lib/lesson/flow.ts`; the page gives the result of them as `next` and `modelLocked`.
-->
<script setup lang="ts">
import type { HelpLevel } from "~/lib/progress/vocabulary";

defineProps<{
  hints: readonly [string, string, string];
  /** The lines of the model solution of this task. */
  modelSteps: readonly string[];
  /** The highest rung used so far. */
  level: HelpLevel;
  /** The rung a request would reach now, or `null` if there is none to offer. */
  next: HelpLevel | null;
  /** Whether the model solution waits for an attempt. */
  modelLocked: boolean;
  disabled?: boolean;
}>();
const emit = defineEmits<{ ask: [level: HelpLevel] }>();
const { t } = useI18n();

const RUNGS = [1, 2, 3] as const;
</script>

<template>
  <div class="flex flex-col gap-2" role="group" :aria-label="t('help.title')">
    <ShadcnCollapsible v-for="rung in RUNGS" :key="rung" :open="level >= rung">
      <ShadcnCollapsibleTrigger as-child>
        <ShadcnButton type="button" variant="secondary" size="sm" :disabled="disabled || (level < rung && next !== rung)" @click="level < rung && emit('ask', rung)">
          {{ t(`help.rung.${rung}`) }}
        </ShadcnButton>
      </ShadcnCollapsibleTrigger>
      <ShadcnCollapsibleContent class="mt-2 rounded-md bg-muted p-3 text-sm">
        <ol v-if="rung === 3" class="flex flex-col gap-1">
          <li v-for="(line, index) in modelSteps" :key="index"><MathText :text="line" /></li>
        </ol>
        <MathText v-else :text="hints[rung - 1] ?? ''" />
      </ShadcnCollapsibleContent>
    </ShadcnCollapsible>
    <p v-if="modelLocked && level < 3" class="text-xs text-muted-foreground">{{ t("help.modelLocked") }}</p>
  </div>
</template>
