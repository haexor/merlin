<!--
  The changeable picture of the normal parabola shifted (DESIGN.md section 4, `ParabolaExplorer`;
  FR-003). Two sliders, d and e, and the parabola, its equation and its vertex follow at once, so the
  student can play and see what each number does. The task of the step may name a parabola to find; the
  picture says when the sliders show it. Lines and points use the roles chart-1 to chart-5. It needs no
  motion. The steps are in `app/lib/parabola/explore.ts`.
-->
<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { speak } from "~/lib/formula/speak";
import { begin, matchesTarget, setShift, SHIFT_RANGE, termOfShift, vertexOfShift, type Shift } from "~/lib/parabola/explore";
import { parabola, plotPoints, type Point } from "~/lib/parabola/model";
import { axisTicks, linePath, toSvg, type View } from "~/lib/parabola/plot";

const props = defineProps<{
  /** The parabola the task asks the student to find, as d and e of `y = (x + d)² + e`. */
  target: Shift;
  /** The task of the step: what to try with the sliders. */
  prompt: string;
}>();
const { t } = useI18n();
const ids = { d: useId(), e: useId() };

const view: View = { xMin: -8, xMax: 8, yMin: -6, yMax: 10, width: 320, height: 320 };
const state = ref(begin());

const vertexText = (point: Point): string => `$S(${point.x} | ${point.y})$`;
const vertex = computed(() => vertexOfShift(state.value));
const found = computed(() => matchesTarget(state.value, props.target));

const curve = (shift: Shift): string => linePath(plotPoints(parabola(shift), view, 0.25), view);
const normalPath = curve({ d: 0, e: 0 });
const currentPath = computed(() => curve(state.value));
const at = (point: Point): Point => toSvg(point, view);
const xTicks = axisTicks(view.xMin, view.xMax, 8);
const yTicks = axisTicks(view.yMin, view.yMax, 8);
const description = computed(() => t("explore.chart", { vertex: speak(`S(${vertex.value.x} | ${vertex.value.y})`) }));

const move = (which: "d" | "e", value: number[] | undefined): void => {
  if (value?.[0] === undefined) return;
  state.value = setShift(state.value, { d: state.value.d, e: state.value.e, [which]: value[0] });
};
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="text-sm"><MathText :text="prompt" /></p>

    <svg :viewBox="`0 0 ${view.width} ${view.height}`" class="w-full max-w-md self-center rounded-lg border border-border bg-card" role="img" :aria-label="description">
      <line :x1="at({ x: view.xMin, y: 0 }).x" :y1="at({ x: 0, y: 0 }).y" :x2="at({ x: view.xMax, y: 0 }).x" :y2="at({ x: 0, y: 0 }).y" class="stroke-border" stroke-width="1" />
      <line :x1="at({ x: 0, y: 0 }).x" :y1="at({ x: 0, y: view.yMin }).y" :x2="at({ x: 0, y: 0 }).x" :y2="at({ x: 0, y: view.yMax }).y" class="stroke-border" stroke-width="1" />
      <text v-for="tick in xTicks" :key="`x${tick}`" :x="at({ x: tick, y: 0 }).x" :y="at({ x: tick, y: 0 }).y + 12" text-anchor="middle" class="fill-muted-foreground text-xs">{{ tick }}</text>
      <text v-for="tick in yTicks" :key="`y${tick}`" :x="at({ x: 0, y: tick }).x - 4" :y="at({ x: 0, y: tick }).y + 3" text-anchor="end" class="fill-muted-foreground text-xs">{{ tick }}</text>
      <path :d="normalPath" fill="none" class="stroke-chart-5" stroke-width="1.5" stroke-dasharray="4 3" />
      <path :d="currentPath" fill="none" class="stroke-chart-1" stroke-width="2.5" />
      <circle :cx="at(vertex).x" :cy="at(vertex).y" r="4" class="fill-chart-2" />
    </svg>

    <div class="grid gap-4 sm:grid-cols-2">
      <div v-for="which in (['d', 'e'] as const)" :key="which" class="grid gap-2">
        <ShadcnLabel :for="ids[which]">{{ t(`explore.shift.${which}`) }}: <span class="font-semibold" :data-testid="`value-${which}`">{{ state[which] }}</span></ShadcnLabel>
        <ShadcnSlider :id="ids[which]" :model-value="[state[which]]" :min="SHIFT_RANGE.min" :max="SHIFT_RANGE.max" :step="1" @update:model-value="move(which, $event)" />
      </div>
    </div>

    <p class="text-sm">
      <MathText :text="`$y = ${termOfShift(state)}$`" />
      <span class="text-muted-foreground"> · </span>
      <MathText :text="vertexText(vertex)" />
    </p>
    <p v-if="found" class="rounded-md bg-muted p-3 text-sm" data-testid="explore-found" aria-live="polite">
      <MathText :text="t('explore.found', { term: termOfShift(state), vertex: vertexText(vertex) })" />
    </p>
  </div>
</template>
