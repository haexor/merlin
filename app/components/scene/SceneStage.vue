<!--
  The stage of a scene (DESIGN.md section 4, `SceneStage`): inline SVG with a fixed `viewBox`, the
  world of the scene projected onto it with one scale for both axes, and optional axes. Colours are
  roles of the tokens, never values. The picture carries the text alternative: a title and a
  description. What happens on the stage is drawn by the scene in the slot, in the coordinates of the
  picture; `project` turns a point of the world into one. The slot `back` is drawn before the axes
  (the ground), the default slot after them.
-->
<script setup lang="ts">
import { computed, useId } from "vue";
import { axisTicks, project, scaleOf, type Point, type Stage } from "~/lib/scene/stage";

const props = defineProps<{
  stage: Stage;
  /** The short name of the picture. */
  title: string;
  /** What the picture shows, as text: the text alternative. */
  description: string;
}>();

const ids = { title: useId(), description: useId() };
const viewBox = computed(() => `0 0 ${props.stage.width} ${props.stage.height}`);
const scale = computed(() => scaleOf(props.stage));
const toPicture = (point: Point): Point => project(props.stage, point);
const labelSize = computed(() => Math.round(props.stage.width / 32));
/** Labels that would be cut off at the edge of the picture are left out. */
const xTicks = computed(() => axisTicks(props.stage.world.xMin, props.stage.world.xMax, 12).filter((tick) => {
  const x = toPicture({ x: tick, y: 0 }).x;
  return x >= labelSize.value * 1.2 && x <= props.stage.width - labelSize.value * 1.2;
}));
const yTicks = computed(() => axisTicks(props.stage.world.yMin, props.stage.world.yMax, 8));
const origin = computed(() => toPicture({ x: 0, y: 0 }));
const left = computed(() => toPicture({ x: props.stage.world.xMin, y: 0 }));
const right = computed(() => toPicture({ x: props.stage.world.xMax, y: 0 }));
const top = computed(() => toPicture({ x: 0, y: props.stage.world.yMax }));
const bottom = computed(() => toPicture({ x: 0, y: props.stage.world.yMin }));
</script>

<template>
  <svg :viewBox="viewBox" class="w-full rounded-lg border border-border bg-card" role="img" :aria-labelledby="`${ids.title} ${ids.description}`" data-testid="scene-stage">
    <title :id="ids.title">{{ title }}</title>
    <desc :id="ids.description">{{ description }}</desc>
    <slot name="back" :project="toPicture" :scale="scale" />
    <g v-if="stage.axes" aria-hidden="true" :font-size="labelSize">
      <line :x1="left.x" :y1="left.y" :x2="right.x" :y2="right.y" class="stroke-border" stroke-width="1.5" />
      <line :x1="top.x" :y1="top.y" :x2="bottom.x" :y2="bottom.y" class="stroke-border" stroke-width="1.5" />
      <text v-for="tick in xTicks" :key="`x${tick}`" :x="toPicture({ x: tick, y: 0 }).x" :y="origin.y + labelSize * 1.4" text-anchor="middle" class="fill-muted-foreground">{{ tick }}</text>
      <text v-for="tick in yTicks" :key="`y${tick}`" :x="origin.x - labelSize * 0.5" :y="toPicture({ x: 0, y: tick }).y + labelSize * 0.35" text-anchor="end" class="fill-muted-foreground">{{ tick }}</text>
    </g>
    <slot :project="toPicture" :scale="scale" />
  </svg>
</template>
