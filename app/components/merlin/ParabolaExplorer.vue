<!--
  The changeable picture of the normal parabola shifted (DESIGN.md section 4, `ParabolaExplorer`;
  FR-003). First the student says where the vertex of a parabola will be, then the sliders for d and e
  open, then the gap between the prediction and the result is shown. Lines and points use the roles
  chart-1 to chart-5. It needs no motion. The steps are in `app/lib/parabola/explore.ts`.
-->
<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { speak } from "~/lib/formula/speak";
import { begin, commitPrediction, matchesTarget, outcomeOf, reveal, setShift, SHIFT_RANGE, termOfShift, vertexOfShift, type Shift } from "~/lib/parabola/explore";
import { parabola, plotPoints, type Point } from "~/lib/parabola/model";
import { axisTicks, linePath, toSvg, type View } from "~/lib/parabola/plot";

const props = defineProps<{
  /** The parabola the prediction is about, as d and e of `y = (x + d)² + e`. */
  target: Shift;
  /** What the student is asked to predict. */
  prompt: string;
}>();
const { t } = useI18n();
const ids = { x: useId(), y: useId(), d: useId(), e: useId() };

const view: View = { xMin: -8, xMax: 8, yMin: -6, yMax: 10, width: 320, height: 320 };
const state = ref(begin());
const guess = ref<{ x: number; y: number }>({ x: 0, y: 0 });

const vertexText = (point: Point): string => `$S(${point.x} | ${point.y})$`;
const vertex = computed(() => vertexOfShift(state.value));
const outcome = computed(() => outcomeOf(state.value, props.target));
const found = computed(() => matchesTarget(state.value, props.target));

const curve = (shift: Shift): string => linePath(plotPoints(parabola(shift), view, 0.25), view);
const normalPath = curve({ d: 0, e: 0 });
const currentPath = computed(() => curve(state.value));
const at = (point: Point): Point => toSvg(point, view);
const xTicks = axisTicks(view.xMin, view.xMax, 8);
const yTicks = axisTicks(view.yMin, view.yMax, 8);
const description = computed(() => t("explore.chart", { vertex: speak(`S(${vertex.value.x} | ${vertex.value.y})`) }));

const commit = (): void => {
  const whole = (value: number | undefined): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);
  state.value = commitPrediction(state.value, { x: whole(guess.value.x), y: whole(guess.value.y) });
};
const move = (which: "d" | "e", value: number | undefined): void => {
  state.value = setShift(state.value, { d: state.value.d, e: state.value.e, [which]: value ?? 0 });
};
const outcomeText = computed(() => {
  const result = outcome.value;
  if (!result) return "";
  const values = { prediction: vertexText(result.prediction), vertex: vertexText(result.vertex) };
  return t(`explore.outcome.${result.kind}`, values);
});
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
      <path v-if="state.stage === 'explore'" :d="currentPath" fill="none" class="stroke-chart-1" stroke-width="2.5" />
      <circle v-if="state.prediction" :cx="at(state.prediction).x" :cy="at(state.prediction).y" r="5" class="fill-chart-3" />
      <circle v-if="state.stage === 'explore'" :cx="at(vertex).x" :cy="at(vertex).y" r="4" class="fill-chart-2" />
    </svg>

    <form v-if="state.stage === 'predict'" class="flex flex-col gap-3" @submit.prevent="commit">
      <div class="grid gap-3 sm:grid-cols-2">
        <div v-for="axis in (['x', 'y'] as const)" :key="axis" class="grid gap-1.5">
          <ShadcnLabel :for="ids[axis]">{{ t(`explore.predict.${axis}`) }}</ShadcnLabel>
          <ShadcnNumberField :id="ids[axis]" v-model="guess[axis]" :min="-12" :max="12" :step="1">
            <ShadcnNumberFieldContent>
              <ShadcnNumberFieldDecrement />
              <ShadcnNumberFieldInput />
              <ShadcnNumberFieldIncrement />
            </ShadcnNumberFieldContent>
          </ShadcnNumberField>
        </div>
      </div>
      <ShadcnButton type="submit" class="self-start">{{ t("explore.predict.commit") }}</ShadcnButton>
    </form>

    <div v-else class="flex flex-col gap-3">
      <div class="grid gap-3 sm:grid-cols-2">
        <div v-for="which in (['d', 'e'] as const)" :key="which" class="grid gap-2">
          <ShadcnLabel :for="ids[which]">{{ t(`explore.shift.${which}`) }}</ShadcnLabel>
          <ShadcnSlider :model-value="[state[which]]" :min="SHIFT_RANGE.min" :max="SHIFT_RANGE.max" :step="1" @update:model-value="move(which, $event?.[0])" />
          <ShadcnNumberField :id="ids[which]" :model-value="state[which]" :min="SHIFT_RANGE.min" :max="SHIFT_RANGE.max" :step="1" @update:model-value="move(which, $event)">
            <ShadcnNumberFieldContent>
              <ShadcnNumberFieldDecrement />
              <ShadcnNumberFieldInput />
              <ShadcnNumberFieldIncrement />
            </ShadcnNumberFieldContent>
          </ShadcnNumberField>
        </div>
      </div>
      <p class="text-sm">
        <MathText :text="`$y = ${termOfShift(state)}$`" />
        <span class="text-muted-foreground"> · </span>
        <MathText :text="vertexText(vertex)" />
      </p>
      <p v-if="outcome" class="rounded-md bg-muted p-3 text-sm" data-testid="explore-outcome"><MathText :text="outcomeText" /></p>
      <ShadcnButton v-else-if="!found" type="button" variant="secondary" class="self-start" @click="state = reveal(state)">{{ t("explore.reveal") }}</ShadcnButton>
    </div>
  </div>
</template>
