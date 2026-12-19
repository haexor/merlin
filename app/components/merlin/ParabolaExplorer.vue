<!--
  The changeable picture of the normal parabola shifted (DESIGN.md section 4, `ParabolaExplorer`;
  FR-003). The two sliders sit on the axes (with `verticalOnly` only the one for e, and the equation is `y = x² + e`): the one for d on the x-axis, the one for e on the y-axis,
  and each stands where the vertex is on its axis, with a dotted line to the vertex. The parabola and
  the equation follow at once. The equation is big, with the numbers d and e in the colour of their
  slider, so the student sees which number moves what. The task of the step may name a parabola to
  find; the picture says when the sliders show it. Colours are the roles of the tokens. It needs no
  motion. The steps are in `app/lib/parabola/explore.ts`.
-->
<script setup lang="ts">
import { computed, ref } from "vue";
import { speak } from "~/lib/formula/speak";
import { begin, matchesTarget, setShift, SHIFT_RANGE, termOfShift, vertexOfShift, type Shift } from "~/lib/parabola/explore";
import { parabola, plotPoints, type Point } from "~/lib/parabola/model";
import { axisTicks, linePath, toSvg, type View } from "~/lib/parabola/plot";

const props = defineProps<{
  /** The parabola the task asks the student to find, as d and e of `y = (x + d)² + e`. */
  target: Shift;
  /** The task of the step: what to try with the sliders. */
  prompt: string;
  /** Only e can be moved (the vertex stays on the y-axis): the first step, before the shift to the side. */
  verticalOnly?: boolean;
}>();
const { t } = useI18n();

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

/** Mathematical notation, the same in every language. */
const notation = { open: "y = (x", plain: "y = x", d: "d", e: "e" } as const;

/** The parts of the equation as it is written: the sign and the size of d and of e. */
const sign = (value: number): string => (value < 0 ? "−" : "+");
const equation = computed(() => ({ d: `${sign(state.value.d)} ${Math.abs(state.value.d)}`, e: `${sign(state.value.e)} ${Math.abs(state.value.e)}` }));

// The slider for d stands on the x-axis at the x of the vertex (that is -d), the one for e on the y-axis at its y.
// Each is as long as the range of its numbers in the picture; the thumb is 1rem wide, so the element is that much longer.
const percentX = (x: number): number => ((x - view.xMin) / (view.xMax - view.xMin)) * 100;
const percentY = (y: number): number => ((view.yMax - y) / (view.yMax - view.yMin)) * 100;
const horizontal = {
  top: `${percentY(0)}%`,
  left: `calc(${percentX(SHIFT_RANGE.min)}% - 0.5rem)`,
  width: `calc(${percentX(SHIFT_RANGE.max) - percentX(SHIFT_RANGE.min)}% + 1rem)`,
};
const vertical = {
  left: `${percentX(0)}%`,
  top: `calc(${percentY(SHIFT_RANGE.max)}% - 0.5rem)`,
  height: `calc(${percentY(SHIFT_RANGE.min) - percentY(SHIFT_RANGE.max)}% + 1rem)`,
};

const moveD = (value: number[] | undefined): void => {
  if (value?.[0] === undefined || props.verticalOnly) return;
  state.value = setShift(state.value, { d: -value[0], e: state.value.e });
};
const moveE = (value: number[] | undefined): void => {
  if (value?.[0] === undefined) return;
  state.value = setShift(state.value, { d: state.value.d, e: value[0] });
};
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="text-base font-medium"><MathText :text="prompt" /></p>

    <div class="flex flex-col items-center gap-1" data-testid="explore-equation" :aria-label="t('explore.equation', { term: termOfShift(state) })">
      <p class="mb-5 flex items-baseline gap-2 text-4xl font-semibold tabular-nums" aria-hidden="true">
        <template v-if="verticalOnly"><span>{{ notation.plain }}<sup class="text-2xl">2</sup></span></template>
        <template v-else>
          <span>{{ notation.open }}</span>
          <span class="relative"><span class="rounded-md bg-chart-3/20 px-2 text-chart-3" data-testid="equation-d">{{ equation.d }}</span><span class="absolute left-1/2 top-full -translate-x-1/2 text-xs font-normal text-chart-3">{{ notation.d }}</span></span>
          <span>)<sup class="text-2xl">2</sup></span>
        </template>
        <span class="relative"><span class="rounded-md bg-chart-2/20 px-2 text-chart-2" data-testid="equation-e">{{ equation.e }}</span><span class="absolute left-1/2 top-full -translate-x-1/2 text-xs font-normal text-chart-2">{{ notation.e }}</span></span>
      </p>
      <p class="text-sm text-muted-foreground"><MathText :text="vertexText(vertex)" /></p>
    </div>

    <div class="relative mx-auto w-full max-w-md">
      <svg :viewBox="`0 0 ${view.width} ${view.height}`" class="block w-full rounded-lg border border-border bg-card" role="img" :aria-label="description">
        <line :x1="at({ x: view.xMin, y: 0 }).x" :y1="at({ x: 0, y: 0 }).y" :x2="at({ x: view.xMax, y: 0 }).x" :y2="at({ x: 0, y: 0 }).y" class="stroke-border" stroke-width="1" />
        <line :x1="at({ x: 0, y: 0 }).x" :y1="at({ x: 0, y: view.yMin }).y" :x2="at({ x: 0, y: 0 }).x" :y2="at({ x: 0, y: view.yMax }).y" class="stroke-border" stroke-width="1" />
        <text v-for="tick in xTicks" :key="`x${tick}`" :x="at({ x: tick, y: 0 }).x" :y="at({ x: tick, y: 0 }).y + 16" text-anchor="middle" class="fill-muted-foreground text-xs">{{ tick }}</text>
        <text v-for="tick in yTicks" :key="`y${tick}`" :x="at({ x: 0, y: tick }).x + 12" :y="Math.max(at({ x: 0, y: tick }).y + 3, 12)" text-anchor="start" class="fill-muted-foreground text-xs">{{ tick }}</text>
        <path :d="normalPath" fill="none" class="stroke-chart-5" stroke-width="1.5" stroke-dasharray="4 3" />
        <line v-if="!verticalOnly" :x1="at(vertex).x" :y1="at(vertex).y" :x2="at(vertex).x" :y2="at({ x: vertex.x, y: 0 }).y" class="stroke-chart-3" stroke-width="1.5" stroke-dasharray="3 3" />
        <line :x1="at(vertex).x" :y1="at(vertex).y" :x2="at({ x: 0, y: vertex.y }).x" :y2="at(vertex).y" class="stroke-chart-2" stroke-width="1.5" stroke-dasharray="3 3" />
        <path :d="currentPath" fill="none" class="stroke-chart-1" stroke-width="2.5" />
        <circle :cx="at(vertex).x" :cy="at(vertex).y" r="4" class="fill-chart-1" />
      </svg>
      <ShadcnSlider
        v-if="!verticalOnly"
        class="absolute -translate-y-1/2 [&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-chart-3 [&_[data-slot=slider-track]]:bg-chart-3/25"
        :style="horizontal"
        :model-value="[-state.d]"
        :min="SHIFT_RANGE.min"
        :max="SHIFT_RANGE.max"
        :step="1"
        :aria-label="t('explore.shift.d')"
        data-testid="slider-d"
        @update:model-value="moveD"
      />
      <ShadcnSlider
        class="absolute -translate-x-1/2 [&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-chart-2 [&_[data-slot=slider-track]]:bg-chart-2/25"
        :style="vertical"
        orientation="vertical"
        :model-value="[state.e]"
        :min="SHIFT_RANGE.min"
        :max="SHIFT_RANGE.max"
        :step="1"
        :aria-label="t('explore.shift.e')"
        data-testid="slider-e"
        @update:model-value="moveE"
      />
    </div>

    <p class="text-sm text-muted-foreground">
      <template v-if="!verticalOnly"><span class="font-semibold text-chart-3">{{ notation.d }}</span>: {{ t("explore.hint.d") }} · </template>
      <span class="font-semibold text-chart-2">{{ notation.e }}</span>: {{ t("explore.hint.e") }}
    </p>
    <!-- The line that says it worked keeps its room before it does, hidden, so that nothing moves when it appears. -->
    <p :class="['rounded-md p-3 text-sm', found ? 'bg-muted' : 'invisible']" data-testid="explore-found" aria-live="polite" :aria-hidden="!found">
      <MathText :text="t('explore.found', { term: termOfShift(state), vertex: vertexText(vertex) })" />
    </p>
  </div>
</template>
