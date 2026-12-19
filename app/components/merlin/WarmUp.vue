<!--
  The question that opens a unit after the intro: a question, and where the unit gives options, one to
  pick (DESIGN.md section 4, `WarmUp`). After checking, a wrong pick says what is wrong with it, and
  the right option is marked, and the explanation of the unit follows either way. It is not graded and gives no stars. The choice and
  the check are kept by the unit runner, whose footer holds the main button.
-->
<script setup lang="ts">
import { computed } from "vue";
import { Check } from "@lucide/vue";
import type { Unit } from "~/content/schema";

type Activation = Extract<Unit["phases"][0], { kind: "activation" }>;

const props = defineProps<{ phase: Activation; picked: string; checked: boolean }>();
const emit = defineEmits<{ "update:picked": [id: string]; check: [] }>();
const { t } = useI18n();

const choice = computed(() => props.phase.choice);
const right = computed(() => choice.value !== undefined && props.picked === choice.value.correctId);
const why = computed(() => (right.value ? undefined : choice.value?.options.find((option) => option.id === props.picked)?.why));
const wrongId = computed(() => (props.checked && !right.value ? props.picked : undefined));
</script>

<template>
  <section class="mx-auto flex w-full max-w-2xl flex-col gap-4">
    <p class="text-sm text-muted-foreground">{{ t("lesson.intro.warmup") }}</p>
    <p class="text-lg leading-relaxed"><MathText :text="phase.prompt" /></p>
    <ChoiceAnswer
      v-if="choice"
      :options="choice.options"
      :model-value="picked"
      :disabled="checked"
      :wrong-id="wrongId"
      :right-id="checked ? choice.correctId : undefined"
      @update:model-value="emit('update:picked', $event)"
      @submit="picked !== '' && !checked ? emit('check') : undefined"
    />
    <div v-if="checked" :class="['flex flex-col gap-2 rounded-md p-4 text-base leading-relaxed', choice && right ? 'border-2 border-success bg-success/10' : 'bg-muted']" data-testid="warmup-feedback" :data-right="choice && right ? 'true' : undefined">
      <p v-if="choice" class="flex items-center gap-2 font-medium">
        <Check v-if="right" class="size-5 text-success" aria-hidden="true" />
        {{ right ? t("lesson.activation.right") : t("lesson.activation.wrong") }}
      </p>
      <p v-if="why"><MathText :text="why" /></p>
      <p v-if="phase.reveal"><MathText :text="phase.reveal" /></p>
    </div>
  </section>
</template>
