<!--
  An answer by choice (DESIGN.md section 4, `ChoiceAnswer`): one tile per option, in the order the task
  gives them. Arrow keys and focus come from the radio group of haex-ui.
-->
<script setup lang="ts">
// The marks after checking win over the plain chosen look: a right tile is green with a tick, never blue.
import { Check } from "@lucide/vue";

defineProps<{
  options: readonly { readonly id: string; readonly text: string }[];
  modelValue: string;
  disabled?: boolean;
  /** The option the student chose that was not right, marked after handing in. */
  wrongId?: string;
  /** The right option, marked when the unit shows it (the warm-up question after checking); a practice task never shows it. */
  rightId?: string;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string]; submit: [] }>();
const { t } = useI18n();
</script>

<template>
  <ShadcnRadioGroup :model-value="modelValue" :disabled="disabled" :aria-label="t('answer.choice.label')" @update:model-value="emit('update:modelValue', String($event))" @keydown.enter="emit('submit')">
    <UiRadioGroupTile
      v-for="option in options"
      :key="option.id"
      :value="option.id"
      :disabled="disabled"
      :class="[
        'flex items-center gap-3 rounded-lg border bg-card p-3 text-left data-[state=checked]:border-primary data-[state=checked]:bg-primary/10',
        wrongId === option.id ? 'border-tertiary data-[state=checked]:border-tertiary data-[state=checked]:bg-tertiary/10' : rightId === option.id ? 'border-2 border-success bg-success/15 data-[state=checked]:border-success data-[state=checked]:bg-success/15' : 'border-border',
      ]"
      :data-mark="wrongId === option.id ? 'wrong' : rightId === option.id ? 'right' : undefined"
    >
      <MathText :text="option.text" />
      <Check v-if="rightId === option.id" class="ml-auto size-5 shrink-0 text-success" aria-hidden="true" />
      <span v-if="rightId === option.id" class="sr-only">{{ t("answer.choice.right") }}</span>
    </UiRadioGroupTile>
  </ShadcnRadioGroup>
</template>
