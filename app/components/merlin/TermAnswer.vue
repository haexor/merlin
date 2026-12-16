<!--
  An answer as a free term (DESIGN.md section 4, `TermAnswer`). The student types in the simple
  notation, with the normal keyboard; the keys beside the field help with a power, a root and a
  division. What is typed goes through the parser of the checker, so a problem is found at once
  (FR-008) and what the preview shows is read the way the checker reads it. A term the parser cannot
  read has no preview, only the reason.
-->
<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { applySymbol, MATH_SYMBOLS, type FormulaSymbol } from "~/lib/formula/formulaNotation";
import { problemOf, type InputProblem } from "~/lib/lesson/inputProblem";

const props = defineProps<{
  modelValue: string;
  /** The variables the task allows. */
  variables: readonly string[];
  disabled?: boolean;
  /** The reason a handed-in answer could not be read. */
  problem?: InputProblem;
}>();
const emit = defineEmits<{ "update:modelValue": [value: string]; submit: [] }>();
const { t } = useI18n();

/** Keys beside the field, named for the locale files. */
const KEYS: readonly { symbol: FormulaSymbol; name: string }[] = [
  ...MATH_SYMBOLS.filter((symbol) => symbol.id === "sup").map((symbol) => ({ symbol, name: "power" })),
  ...MATH_SYMBOLS.filter((symbol) => symbol.id === "root").map((symbol) => ({ symbol, name: "root" })),
  ...MATH_SYMBOLS.filter((symbol) => symbol.label === "÷").map((symbol) => ({ symbol, name: "divide" })),
  ...MATH_SYMBOLS.filter((symbol) => symbol.label === "·").map((symbol) => ({ symbol, name: "times" })),
];

const field = ref<HTMLInputElement | null>(null);
const selection = ref({ from: 0, to: 0 });
const left = ref<InputProblem | null>(null);

const remember = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  field.value = input;
  selection.value = { from: input.selectionStart ?? input.value.length, to: input.selectionEnd ?? input.value.length };
};
const update = (value: string): void => {
  left.value = null;
  emit("update:modelValue", value);
};
const onLeave = (event: Event): void => {
  remember(event);
  left.value = problemOf("term", props.modelValue, props.variables);
};

async function press(symbol: FormulaSymbol): Promise<void> {
  const end = props.modelValue.length;
  const { from, to } = field.value ? selection.value : { from: end, to: end };
  const result = applySymbol(props.modelValue, from, to, symbol);
  update(result.text);
  await nextTick();
  field.value?.focus();
  field.value?.setSelectionRange(result.caret, result.caret);
  selection.value = { from: result.caret, to: result.caret };
}

const reason = computed(() => props.problem ?? left.value);
const error = computed(() => (reason.value ? t(`input.problem.${reason.value}`) : undefined));
/** The preview: what was typed, once the parser of the checker has read it. */
const preview = computed(() => (props.modelValue.trim() !== "" && problemOf("term", props.modelValue, props.variables) === null ? `$${props.modelValue.replaceAll("$", "")}$` : ""));
</script>

<template>
  <div class="flex flex-col gap-3">
    <UiInput
      :model-value="modelValue"
      :label="t('answer.term.label')"
      :error="error"
      :disabled="disabled"
      autocomplete="off"
      @update:model-value="update(String($event ?? ''))"
      @click="remember"
      @keyup="remember"
      @blur="onLeave"
      @keydown.enter="emit('submit')"
    />
    <div class="flex flex-wrap gap-2" role="group" :aria-label="t('answer.term.keys')">
      <ShadcnButton v-for="key in KEYS" :key="key.name" type="button" variant="secondary" size="sm" :disabled="disabled" :aria-label="t(`answer.term.key.${key.name}`)" @click="press(key.symbol)">
        {{ key.symbol.label }}
      </ShadcnButton>
    </div>
    <p v-if="preview" class="rounded-md bg-muted p-2 text-sm text-muted-foreground">
      {{ t("answer.term.preview") }}
      <MathText :text="preview" />
    </p>
  </div>
</template>
