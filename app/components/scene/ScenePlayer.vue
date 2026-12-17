<!--
  The controls of a scene (DESIGN.md section 4, `ScenePlayer`; FR-040): play, pause, again, the
  slider for the time, a step forward and back, and the speed. They are the same in every subject. The
  time is a state of the clock (app/lib/scene/clock.ts), the player only sends it to the scene, which
  draws the picture for that time. Without motion (the switch in the settings or the system setting)
  the clock stands at the end state and the slider stays usable (FR-036).

  Keys, on the player: space plays or pauses, left and right go one step, Home and End jump to the
  start and the end (the slider takes the arrows and Home and End itself). A live region says the
  step that has begun and, once there is one, the state of the scene.
-->
<script setup lang="ts">
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "@lucide/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { activeStep, applyClock, clockDelta, initialClock, type ClockAction, type ClockConfig } from "~/lib/scene/clock";

const props = defineProps<{
  /** The time domain of the scene, as in the contract. */
  time: { start: number; end: number; unit: "s" | "year" | "step"; defaultDuration: number; speeds: readonly number[] };
  /** The time shown as a still picture without motion. */
  endState: number;
  /** The steps, with the text of each already in the language of the student. */
  steps?: readonly { at: number; text: string }[];
  /** What the scene says about its state, for the live region; empty while there is nothing to say. */
  status?: string;
  /** Force motion on or off, for the gallery; by default it follows the settings. */
  motion?: boolean;
}>();
const emit = defineEmits<{ "update:t": [t: number] }>();
const { t, locale } = useI18n();
const { allowed } = useMotion();

const motion = computed(() => props.motion ?? allowed.value);
const config = computed<ClockConfig>(() => ({ ...props.time, endState: props.endState, steps: props.steps?.map((step) => step.at) }));
const state = ref(initialClock(config.value, motion.value));
const dispatch = (action: ClockAction): void => {
  state.value = applyClock(config.value, state.value, action);
};

watch(motion, (allowedNow) => dispatch({ type: "setMotion", allowed: allowedNow }));
watch(() => state.value.t, (now) => emit("update:t", now), { immediate: true });

// The only timer of the scenes: it reads the time and hands it to the clock, which decides.
let frame = 0;
let last = 0;
const run = (now: number): void => {
  dispatch({ type: "tick", dt: clockDelta(last, now) });
  last = now;
  frame = state.value.playing ? requestAnimationFrame(run) : 0;
};
watch(() => state.value.playing, (playing) => {
  if (playing && frame === 0) {
    last = performance.now();
    frame = requestAnimationFrame(run);
  }
});
onBeforeUnmount(() => cancelAnimationFrame(frame));

const stepIndex = computed(() => activeStep(props.steps?.map((step) => step.at) ?? [], state.value.t));
const stepText = computed(() => (stepIndex.value >= 0 ? (props.steps?.[stepIndex.value]?.text ?? "") : ""));
const announcement = computed(() => {
  const total = props.steps?.length ?? 0;
  const head = stepIndex.value >= 0 ? t("scene.player.announce", { n: stepIndex.value + 1, total, text: stepText.value }) : "";
  return [head, props.status].filter((part) => part).join(" ");
});
const where = computed(() => (state.value.playing ? "playing" : state.value.t <= props.time.start ? "start" : state.value.t >= props.time.end ? "end" : "paused"));
const format = (value: number): string => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2 }).format(value);

const toggle = (): void => dispatch({ type: state.value.playing ? "pause" : "play" });
const seek = (value: number[] | undefined): void => dispatch({ type: "seek", t: value?.[0] ?? state.value.t });
const setSpeed = (value: unknown): void => {
  if (typeof value === "string" && value !== "") dispatch({ type: "setSpeed", speed: Number(value) });
};

function onKey(event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  const onSlider = target.closest('[role="slider"]') !== null;
  const onButton = target.closest("button") !== null;
  if (event.key === " " && !onButton) dispatch({ type: state.value.playing ? "pause" : "play" });
  else if (event.key === "ArrowRight" && !onSlider) dispatch({ type: "stepNext" });
  else if (event.key === "ArrowLeft" && !onSlider) dispatch({ type: "stepPrev" });
  else if (event.key === "Home" && !onSlider) dispatch({ type: "seek", t: props.time.start });
  else if (event.key === "End" && !onSlider) dispatch({ type: "seek", t: props.time.end });
  else return;
  event.preventDefault();
}

defineExpose({ dispatch });
</script>

<template>
  <div class="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" role="group" tabindex="0" :aria-label="t('scene.player.label')" :aria-description="t('scene.player.keys')" data-testid="scene-player" @keydown="onKey">
    <div class="flex flex-wrap items-center gap-2">
      <ShadcnButton type="button" size="sm" :disabled="!motion" data-testid="player-toggle" @click="toggle">
        <Pause v-if="state.playing" aria-hidden="true" />
        <Play v-else aria-hidden="true" />
        {{ state.playing ? t("scene.player.pause") : t("scene.player.play") }}
      </ShadcnButton>
      <ShadcnButton type="button" size="icon-sm" variant="secondary" :disabled="!motion" :aria-label="t('scene.player.replay')" data-testid="player-replay" @click="dispatch({ type: 'replay' })"><RotateCcw aria-hidden="true" /></ShadcnButton>
      <ShadcnButton type="button" size="icon-sm" variant="secondary" :aria-label="t('scene.player.stepPrev')" data-testid="player-prev" @click="dispatch({ type: 'stepPrev' })"><SkipBack aria-hidden="true" /></ShadcnButton>
      <ShadcnButton type="button" size="icon-sm" variant="secondary" :aria-label="t('scene.player.stepNext')" data-testid="player-next" @click="dispatch({ type: 'stepNext' })"><SkipForward aria-hidden="true" /></ShadcnButton>
      <div class="ml-auto flex items-center gap-2">
        <span class="text-xs text-muted-foreground">{{ t("scene.player.speed") }}</span>
        <ShadcnToggleGroup type="single" size="sm" variant="outline" :model-value="String(state.speed)" :aria-label="t('scene.player.speed')" @update:model-value="setSpeed">
          <ShadcnToggleGroupItem v-for="speed in time.speeds" :key="speed" :value="String(speed)">{{ t("scene.player.speedValue", { n: format(speed) }) }}</ShadcnToggleGroupItem>
        </ShadcnToggleGroup>
      </div>
    </div>

    <div class="flex items-center gap-3" role="group" :aria-label="t('scene.player.time')">
      <ShadcnSlider :model-value="[state.t]" :min="time.start" :max="time.end" :step="(time.end - time.start) / 200" data-testid="player-slider" @update:model-value="seek" />
      <span class="w-16 shrink-0 text-right text-sm tabular-nums text-muted-foreground">{{ t(`scene.player.unit.${time.unit}`, { t: format(state.t) }) }}</span>
    </div>

    <p v-if="stepText" class="text-sm" aria-hidden="true" data-testid="player-step">{{ stepText }}</p>
    <p v-if="!motion" class="text-xs text-muted-foreground" data-testid="player-still">{{ t("scene.player.still") }}</p>
    <p class="sr-only" role="status" aria-live="polite" data-testid="player-live">{{ announcement }} {{ t(`scene.player.state.${where}`) }}</p>
  </div>
</template>
