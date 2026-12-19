<!--
  The scene "a throw becomes a parabola" (DESIGN.md section 4 and 10; task T124; FR-040). Merlin
  throws or kicks a ball, the path grows as a parabola, the target and the wall stand on the stage, and
  the highest point, the angle and the speed are shown. The values are in the language of the
  mathematics units (the height of release, the highest point, the distance and the height of the
  target); the angle and the speed follow from them. The scene is a function of the time: the player
  below it chooses the time, this draws it (app/lib/scene/throw.ts, throwScene.ts). Without motion the
  end state is shown: the finished parabola and the result.

  One scene, two views (the same mathematics in another world): a free throw in basketball and a free
  kick in football. Colours are the roles of the tokens; the figure has its own (MerlinPuppet). The
  picture is cut to its content (`frameOf`), not the fixed window of the view.
-->
<script setup lang="ts">
import { computed, ref } from "vue";
import { linePath, type Point, type Stage } from "~/lib/scene/stage";
import { stateAt } from "~/lib/scene/throw";
import { figureOf, figureX, frameOf, heldBallAt, modelOf, throwContract, valuesOf, type ThrowParams } from "~/lib/scene/throwScene";
import { poseAt } from "~/lib/scene/puppet";

const props = withDefaults(defineProps<{
  /** `freethrow` (basketball) or `freekick` (football). */
  view?: string;
  /** Values that replace those of the view. */
  params?: ThrowParams;
  /** Force motion on or off, for the gallery; by default it follows the settings. */
  motion?: boolean;
  /** Show the sliders for what the student may change in this view. Off in a unit: the task decides. */
  steerable?: boolean;
  /** Show where the numbers come from. For the people who check the scene, never for the student. */
  sources?: boolean;
}>(), { view: "freethrow", params: () => ({}), motion: undefined, steerable: false, sources: false });
const { t, locale } = useI18n();

const contract = throwContract;
const view = computed(() => contract.views.find((candidate) => candidate.id === props.view) ?? contract.views[0]);
const changed = ref<Record<string, number>>({});
const values = computed(() => ({ ...props.params, ...changed.value }));
const model = computed(() => modelOf(values.value, view.value?.id));
/** The picture is cut to its content, so the parabola and the figure fill it (DESIGN.md section 12). */
const stage = computed<Stage>(() => {
  const base = view.value?.stage ?? contract.stage;
  return model.value ? frameOf(model.value, base) : base;
});
const time = ref(0);
const more = ref(false);
const player = ref<{ dispatch(action: { type: "seek"; t: number }): void } | null>(null);

const state = computed(() => (model.value ? stateAt(model.value.setup, time.value) : null));
const figure = computed(() => (model.value ? figureOf(model.value, time.value) : { kind: "thinks" as const, pose: poseAt("thinks", 0) }));
const ball = computed<Point>(() => {
  if (!model.value || !state.value) return { x: 0, y: 0 };
  return state.value.trail.length > 0 ? state.value.ball : heldBallAt(model.value, time.value);
});

const form = computed(() => (model.value ? { a: model.value.solution.a, h: model.value.solution.xs, k: model.value.solution.ys } : null));
/** The whole parabola from the zero on the left to the zero on the right, as it is when the flight is over. */
const parabolaPath = computed(() => {
  if (!form.value || !model.value) return "";
  const { a, h, k } = form.value;
  const reach = Math.sqrt(k / -a);
  const points = Array.from({ length: 81 }, (_, index) => {
    const x = h - reach + (2 * reach * index) / 80;
    return { x, y: a * (x - h) ** 2 + k };
  });
  return linePath(stage.value, points);
});
const trailPath = computed(() => linePath(stage.value, state.value?.trail ?? []));
const zeros = computed(() => (form.value ? [form.value.h - Math.sqrt(form.value.k / -form.value.a), form.value.h + Math.sqrt(form.value.k / -form.value.a)] : []));

const format = (value: number, digits = 2): string => new Intl.NumberFormat(locale.value, { maximumFractionDigits: digits }).format(value);
const outcome = computed(() => state.value?.verdict?.outcome);
const status = computed(() => (outcome.value ? t(`scene.throw.outcome.${outcome.value}`) : state.value?.flying ? t("scene.throw.outcome.flying") : ""));
const description = computed(() => {
  const parts = [t("scene.throw.summary"), t(`scene.throw.view.${view.value?.id}`)];
  if (model.value) {
    const v = model.value;
    parts.push(
      `${t("scene.throw.param.peak")}: ${t("scene.throw.metres", { n: format(v.values.peak) })}`,
      `${t("scene.throw.param.distance")}: ${t("scene.throw.metres", { n: format(v.values.distance) })}`,
      `${t("scene.throw.param.targetHeight")}: ${t("scene.throw.metres", { n: format(v.values.targetHeight) })}`,
      `${t("scene.throw.angle")}: ${format(v.solution.launch.angleDeg, 0)}°`,
      `${t("scene.throw.speed")}: ${t("scene.throw.metresPerSecond", { n: format(v.solution.launch.v) })}`,
    );
  }
  if (status.value) parts.push(status.value);
  return parts.join(". ");
});
const steps = computed(() => (contract.steps ?? []).map((step) => ({ at: step.at, text: t(step.textKey) })));
const steerable = computed(() => (props.steerable ? (view.value?.steer ?? []) : []));
const range = (name: string): { min: number; max: number; step: number } => {
  const param = contract.params.find((candidate) => candidate.name === name);
  const narrowed = view.value?.ranges?.[name];
  return { min: narrowed?.min ?? param?.min ?? 0, max: narrowed?.max ?? param?.max ?? 1, step: param?.step ?? 1 };
};
const move = (name: string, value: number[] | undefined): void => {
  if (value?.[0] === undefined) return;
  changed.value = { ...changed.value, [name]: value[0] };
  player.value?.dispatch({ type: "seek", t: contract.endState });
};
const current = (name: string): number => valuesOf(values.value, view.value?.id)[name as "peak"];
const scale = computed(() => stage.value.width / (stage.value.world.xMax - stage.value.world.xMin));
const radius = computed(() => (model.value?.world.drawRadius ?? 0.12) * scale.value);
</script>

<template>
  <section class="@container flex flex-col gap-3" data-testid="throw-scene">
    <SceneStage :stage="stage" :title="t('scene.throw.title')" :description="description">
      <template #back="{ project }">
        <rect :x="0" :y="project({ x: stage.world.xMin, y: 0 }).y" :width="stage.width" :height="stage.height - project({ x: 0, y: 0 }).y" class="fill-muted" />
        <line :x1="0" :y1="project({ x: 0, y: 0 }).y" :x2="stage.width" :y2="project({ x: 0, y: 0 }).y" class="stroke-border" stroke-width="2" />
      </template>
      <template #default="{ project, scale: pixels }">
        <template v-if="model">
          <rect v-for="wall in model.setup.obstacles" :key="wall.x" :x="project({ x: wall.x - 0.25, y: wall.height }).x" :y="project({ x: wall.x, y: wall.height }).y" :width="0.5 * pixels" :height="wall.height * pixels" rx="3" class="fill-muted-foreground/40 stroke-muted-foreground" stroke-width="1.5" data-testid="throw-wall" />

          <g v-if="model.setup.gate.entry === 'top'" class="stroke-chart-2" fill="none" stroke-width="4" stroke-linecap="round" data-testid="throw-ring">
            <line :x1="project({ x: model.setup.gate.x - model.setup.gate.width / 2, y: model.setup.gate.yHigh }).x" :y1="project({ x: 0, y: model.setup.gate.yHigh }).y" :x2="project({ x: model.setup.gate.x + model.setup.gate.width / 2, y: model.setup.gate.yHigh }).x" :y2="project({ x: 0, y: model.setup.gate.yHigh }).y" />
            <path :d="`M ${project({ x: model.setup.gate.x - model.setup.gate.width / 2, y: model.setup.gate.yHigh }).x} ${project({ x: 0, y: model.setup.gate.yHigh }).y} L ${project({ x: model.setup.gate.x - 0.15, y: model.setup.gate.yHigh - 0.4 }).x} ${project({ x: 0, y: model.setup.gate.yHigh - 0.4 }).y} L ${project({ x: model.setup.gate.x + 0.15, y: model.setup.gate.yHigh - 0.4 }).x} ${project({ x: 0, y: model.setup.gate.yHigh - 0.4 }).y} L ${project({ x: model.setup.gate.x + model.setup.gate.width / 2, y: model.setup.gate.yHigh }).x} ${project({ x: 0, y: model.setup.gate.yHigh }).y}`" stroke-width="1.5" />
          </g>
          <g v-else class="stroke-chart-2" fill="none" stroke-width="4" stroke-linecap="round" data-testid="throw-goal">
            <path :d="`M ${project({ x: model.setup.gate.x, y: 0 }).x} ${project({ x: 0, y: 0 }).y} L ${project({ x: model.setup.gate.x, y: model.setup.gate.yHigh }).x} ${project({ x: 0, y: model.setup.gate.yHigh }).y} L ${project({ x: model.setup.gate.x + 1.2, y: model.setup.gate.yHigh }).x} ${project({ x: 0, y: model.setup.gate.yHigh }).y}`" />
          </g>

          <path v-if="state?.finished" :d="parabolaPath" fill="none" class="stroke-chart-1/40" stroke-width="2" stroke-dasharray="6 5" data-testid="throw-parabola" />
          <path :d="trailPath" fill="none" class="stroke-chart-1" stroke-width="3" stroke-linecap="round" data-testid="throw-trail" />
          <template v-if="state?.finished && form">
            <circle :cx="project({ x: form.h, y: form.k }).x" :cy="project({ x: form.h, y: form.k }).y" r="5" class="fill-chart-3" data-testid="throw-vertex" />
            <circle v-for="zero in zeros" :key="zero" :cx="project({ x: zero, y: 0 }).x" :cy="project({ x: zero, y: 0 }).y" r="4" class="fill-background stroke-chart-3" stroke-width="2" />
          </template>
          <circle :cx="project(ball).x" :cy="project(ball).y" :r="radius" class="fill-chart-1 stroke-foreground" stroke-width="1.5" data-testid="throw-ball" />
        </template>

        <g :transform="`translate(${project({ x: model ? figureX(model) : 0, y: 0 }).x} ${project({ x: 0, y: 0 }).y}) scale(${pixels / 100})`" data-testid="throw-figure">
          <MerlinPuppet :pose="figure.pose" :staff="false" :title="t(`scene.puppet.alt.${figure.kind}`)" />
        </g>
      </template>
    </SceneStage>

    <ScenePlayer ref="player" v-model:t="time" :time="contract.time" :end-state="contract.endState" :steps="steps" :status="status" :motion="motion" :show-steps="false" />

    <p v-if="!model" class="rounded-md bg-muted p-3 text-sm" data-testid="throw-invalid">{{ t("scene.throw.invalid") }}</p>
    <p v-else-if="status" class="text-base font-medium" data-testid="throw-result">{{ status }}</p>

    <div v-if="model && steerable.length > 0" class="grid gap-3 @lg:grid-cols-2">
      <div v-for="name in steerable" :key="name" class="flex flex-col gap-2">
        <div class="flex items-baseline justify-between gap-2">
          <ShadcnLabel>{{ t(`scene.throw.param.${name}`) }}</ShadcnLabel>
          <span class="text-sm tabular-nums">{{ t("scene.throw.metres", { n: format(current(name)) }) }}</span>
        </div>
        <ShadcnSlider :model-value="[current(name)]" :min="range(name).min" :max="range(name).max" :step="range(name).step" :data-testid="`throw-slider-${name}`" @update:model-value="move(name, $event)" />
      </div>
    </div>

    <ShadcnCollapsible v-if="model && state?.finished" v-model:open="more">
      <ShadcnCollapsibleTrigger as-child>
        <ShadcnButton type="button" variant="ghost" size="sm" class="self-start">{{ t("scene.throw.more") }}</ShadcnButton>
      </ShadcnCollapsibleTrigger>
      <ShadcnCollapsibleContent class="mt-2 flex flex-col gap-2">
        <dl class="grid gap-x-6 gap-y-1 text-sm @lg:grid-cols-2" data-testid="throw-readout">
          <div class="flex flex-wrap justify-between gap-x-2"><dt class="text-muted-foreground">{{ t("scene.throw.angle") }}</dt><dd class="tabular-nums">{{ format(model.solution.launch.angleDeg, 1) }}°</dd></div>
          <div class="flex flex-wrap justify-between gap-x-2"><dt class="text-muted-foreground">{{ t("scene.throw.speed") }}</dt><dd class="tabular-nums">{{ t("scene.throw.metresPerSecond", { n: format(model.solution.launch.v) }) }}</dd></div>
          <div class="flex flex-wrap justify-between gap-x-2"><dt class="text-muted-foreground">{{ t("scene.throw.param.peak") }}</dt><dd class="tabular-nums">{{ t("scene.throw.vertex", { x: format(model.solution.xs), y: format(model.solution.ys) }) }}</dd></div>
        </dl>
        <p class="text-sm text-muted-foreground tabular-nums" data-testid="throw-zeros">
          {{ t("scene.throw.parabola", { a: format(model.solution.a, 3), h: format(model.solution.xs, 3), k: format(model.solution.ys) }) }}
          · {{ t("scene.throw.zeros", { x1: format(zeros[0] ?? 0), x2: format(zeros[1] ?? 0) }) }}
        </p>
      </ShadcnCollapsibleContent>
    </ShadcnCollapsible>

    <p v-if="sources" class="text-xs text-muted-foreground" data-testid="throw-sources">{{ t(`scene.throw.facts.${view?.id}`) }} {{ t("scene.throw.model") }}</p>
  </section>
</template>
