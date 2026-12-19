<!--
  An answer of one or more numbers, one field per box (DESIGN.md section 4, `NumberAnswer`). A field is
  a text field, not a stepper: a student writes -3, 3,5, 1/2 or √2 as they would on paper (FR-008). When
  the student leaves a field whose text cannot be read, it is reported at the field as an input
  problem, never as a wrong answer, and the value stays.
-->
<script setup lang="ts">
import { ref } from "vue";
import type { BoxVerdict } from "~/lib/checker/numbers";
import { problemOf, type InputProblem } from "~/lib/lesson/inputProblem";

const props = defineProps<{
  fields: readonly { readonly id: string; readonly label: string }[];
  modelValue: Readonly<Record<string, string>>;
  disabled?: boolean;
  /** Boxes the checker could not read, from a handed-in answer. */
  problems?: Readonly<Record<string, InputProblem>>;
  /** What the checker found per box after a handed-in answer. */
  verdicts?: Readonly<Record<string, BoxVerdict>>;
}>();
const emit = defineEmits<{ "update:modelValue": [value: Record<string, string>]; submit: [] }>();
const { t } = useI18n();

/** What was found when the student left a field. */
const left = ref<Record<string, InputProblem | null>>({});

const update = (id: string, value: string): void => {
  left.value = { ...left.value, [id]: null };
  emit("update:modelValue", { ...props.modelValue, [id]: value });
};
const onLeave = (id: string): void => {
  left.value = { ...left.value, [id]: problemOf("number", props.modelValue[id] ?? "", []) };
};
const errorOf = (id: string): string | undefined => {
  const reason = props.problems?.[id] ?? left.value[id];
  if (reason === "unexpected-character") return t("input.problem.number-unexpected-character");
  return reason ? t(`input.problem.${reason}`) : undefined;
};
const frameOf = (id: string): string | undefined => {
  const verdict = props.verdicts?.[id];
  return verdict === "wrong" ? "rounded-md ring-2 ring-tertiary" : verdict === "correct" ? "rounded-md ring-2 ring-success" : undefined;
};
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="grid gap-x-4 sm:grid-cols-2">
      <!-- The line of an input problem has its room under the field from the start and lies over it, so that nothing moves when it appears. -->
      <div v-for="field in fields" :key="field.id" class="relative pb-6 [&_[role=alert]]:absolute [&_[role=alert]]:bottom-0 [&_[role=alert]]:left-0">
        <UiInput
          :model-value="modelValue[field.id] ?? ''"
          :label="field.label"
          :error="errorOf(field.id)"
          :disabled="disabled"
          :class="frameOf(field.id)"
          inputmode="text"
          autocomplete="off"
          @update:model-value="update(field.id, String($event ?? ''))"
          @blur="onLeave(field.id)"
          @keydown.enter="emit('submit')"
        />
      </div>
    </div>
    <p class="text-sm text-muted-foreground">{{ t("answer.number.format") }}</p>
  </div>
</template>
