<!--
  A hollow in the coordinate system (DESIGN.md section 4, `HollowFigure`; FR-049): the half pipe or
  the valley a story of a unit talks about, as the normal parabola in its place, with the axes and the
  lowest point of each (no figure of a person: it adds nothing to the mathematics, FR-004). It stands still: it is there so the student sees what the text is about, and
  it needs no motion. Colours are the roles of the tokens. The geometry is in `~/lib/scene/hollow`.
-->
<script setup lang="ts">
import { computed } from "vue";
import { ballOf, curveOf, HALF_WIDTH, stageOf, verticesText, type HollowFigure as Hollows } from "~/lib/scene/hollow";
import { linePath } from "~/lib/scene/stage";

const props = defineProps<{ figure: Hollows }>();
const { t } = useI18n();

const stage = computed(() => stageOf(props.figure));
const bodies = computed(() =>
  props.figure.shifts.map((shift) => {
    const curve = curveOf(shift);
    const first = curve[0]!;
    const last = curve[curve.length - 1]!;
    const floor = stage.value.world.yMin;
    const line = linePath(stage.value, curve);
    // The body of the half pipe: the curve, then down to the ground and back along it.
    const ground = linePath(stage.value, [{ x: last.x, y: floor }, { x: first.x, y: floor }]).replace(/^M/u, "L");
    return { key: `${shift.d}|${shift.e}`, shift, line, body: `${line} ${ground} Z` };
  }),
);
const title = computed(() => t(`scene.hollow.title.${props.figure.setting}`));
const description = computed(() => t(`scene.hollow.description.${props.figure.setting}`, { vertices: verticesText(props.figure) }));
</script>

<template>
  <section class="flex flex-col gap-2" data-testid="hollow-figure">
    <SceneStage :stage="stage" :title="title" :description="description">
      <template #back="{ project }">
        <path v-for="hollow in bodies" :key="`body-${hollow.key}`" :d="hollow.body" class="fill-muted-foreground/25" />
        <circle v-if="figure.setting === 'valley'" :cx="project(ballOf(figure.shifts[0]!)).x" :cy="project(ballOf(figure.shifts[0]!)).y - 8" r="8" class="fill-chart-2" data-testid="hollow-ball" />
      </template>
      <template #default="{ project, scale }">
        <path v-for="hollow in bodies" :key="`line-${hollow.key}`" :d="hollow.line" fill="none" class="stroke-chart-1" stroke-width="4" stroke-linecap="round" />
        <template v-if="figure.setting === 'halfpipe'">
          <template v-for="hollow in bodies" :key="`lip-${hollow.key}`">
            <path v-for="side in [-1, 1]" :key="side" :d="`M ${project({ x: hollow.shift.d + side * HALF_WIDTH, y: 0 }).x - 0.22 * scale} ${project({ x: 0, y: hollow.shift.e + HALF_WIDTH ** 2 }).y} h ${0.44 * scale}`" class="stroke-foreground" stroke-width="4" stroke-linecap="round" fill="none" />
          </template>
        </template>
        <circle v-for="hollow in bodies" :key="`vertex-${hollow.key}`" :cx="project({ x: hollow.shift.d, y: hollow.shift.e }).x" :cy="project({ x: hollow.shift.d, y: hollow.shift.e }).y" r="5" class="fill-chart-3" data-testid="hollow-vertex" />
      </template>
    </SceneStage>
  </section>
</template>
