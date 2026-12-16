<!--
  Text with formulas (DESIGN.md section 4, `MathText`). The content writes a formula between dollar
  signs in the simple notation of the students (`$y = (x + 3)^2 - 2$`); this sets it as a formula and
  gives a spoken text for a screen reader. Until MathJax is loaded, or when a formula cannot be set,
  the formula is shown as plain text, so nothing is ever missing.
-->
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { toLatex } from "~/lib/formula/formulaNotation";
import { renderLatexAsync } from "~/lib/formula/math";
import { splitMath } from "~/lib/formula/segments";
import { speak } from "~/lib/formula/speak";

const props = withDefaults(defineProps<{ text: string; block?: boolean }>(), { block: false });

const parts = computed(() => splitMath(props.text).map((part) => ({ ...part, spoken: part.kind === "math" ? speak(part.value) : "" })));
/** The set formula (an SVG) of each formula in the text, by its source. */
const set = ref<Record<string, string>>({});

watch(
  parts,
  async (list) => {
    for (const part of list) {
      if (part.kind !== "math" || set.value[part.value] !== undefined) continue;
      const result = await renderLatexAsync(toLatex(part.value));
      if ("svg" in result) set.value = { ...set.value, [part.value]: result.svg };
    }
  },
  { immediate: true },
);
</script>

<template>
  <component :is="block ? 'div' : 'span'" :class="block ? 'my-2 text-center text-lg' : undefined">
    <template v-for="(part, index) in parts" :key="index">
      <template v-if="part.kind === 'text'">{{ part.value }}</template>
      <span v-else class="inline-block align-middle tabular-nums">
        <!-- eslint-disable-next-line vue/no-v-html -- the SVG is made by MathJax from our own content, never from user input -->
        <span v-if="set[part.value]" aria-hidden="true" v-html="set[part.value]" />
        <span v-else aria-hidden="true" class="font-mono">{{ part.value }}</span>
        <span class="sr-only">{{ part.spoken }}</span>
      </span>
    </template>
  </component>
</template>
