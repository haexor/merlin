<!--
  The gallery of the scenes (task T125, DESIGN.md section 10): for development only; outside it the
  page is empty. Every scene (each of its views) and every pose of Merlin, in light and dark, with
  motion on and off, in the width of a tablet or a phone (a container of fixed width), with the
  controls. This is where we judge whether the style fits across scenes and subjects. It needs no
  vault: in development the pages under #/dev/ start without it (lib/sandbox/standalone.ts).
-->
<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { computed, ref } from "vue";
import { POSE_KINDS, poseAt, type Face, type PoseKind } from "~/lib/scene/puppet";
import { RELEASE_AT } from "~/lib/scene/throw";
import { scenes } from "~/lib/scene/registry";

definePageMeta({ layout: false });
const { t } = useI18n();
const dev = import.meta.dev;

type Width = "tablet" | "phone";
const width = ref<Width>("tablet");
const widths: Record<Width, string> = { tablet: "w-192", phone: "w-96" };
const themes = [{ id: "light", dark: false }, { id: "dark", dark: true }] as const;
const companionStates = ["calm", "happy", "thinking", "helping"] as const;
const motions = [{ id: "motionOn", motion: true }, { id: "motionOff", motion: false }] as const;
const setWidth = (value: unknown): void => {
  if (value === "tablet" || value === "phone") width.value = value;
};

/** The times at which a pose is shown: the moving ones at a few moments, the others once. */
const times = (kind: PoseKind): number[] => (kind === "throws" || kind === "kicks" ? [0, 0.4, RELEASE_AT, 1.2] : kind === "cheers" ? [0, 0.2] : [0]);

/** The 3D figure of the gallery: a pose at a time, with the face of the pose or one of your own. */
const faces: readonly Face[] = ["calm", "happy", "focus", "thinking"];
const kind = ref<PoseKind>("stands");
const face = ref<Face | "auto">("auto");
const seconds = ref(0);
const shown = computed(() => {
  const pose = poseAt(kind.value, seconds.value);
  return face.value === "auto" ? pose : { ...pose, face: face.value };
});
const setKind = (value: unknown): void => {
  if (typeof value === "string" && (POSE_KINDS as readonly string[]).includes(value)) kind.value = value as PoseKind;
};
const setFace = (value: unknown): void => {
  if (value === "auto" || (typeof value === "string" && (faces as readonly string[]).includes(value))) face.value = value as Face | "auto";
};
const setSeconds = (value: number[] | undefined): void => {
  seconds.value = value?.[0] ?? 0;
};
const poses = computed(() => POSE_KINDS.map((kind) => ({ kind, frames: times(kind).map((time) => ({ time, pose: poseAt(kind, time) })) })));
</script>

<template>
  <div v-if="dev" class="h-screen w-screen overflow-auto bg-background text-foreground" data-testid="scene-gallery">
    <main class="flex flex-col gap-8 p-6">
      <header class="flex max-w-3xl flex-col gap-2">
        <ShadcnButton as-child variant="ghost" size="sm" class="self-start"><NuxtLink to="/"><ArrowLeft class="size-4" aria-hidden="true" />{{ t("dev.back") }}</NuxtLink></ShadcnButton>
        <h1 class="text-2xl font-semibold">{{ t("dev.scenes.title") }}</h1>
        <p class="text-sm text-muted-foreground">{{ t("dev.scenes.hint") }}</p>
        <ShadcnToggleGroup type="single" size="sm" variant="outline" class="self-start" :model-value="width" @update:model-value="setWidth">
          <ShadcnToggleGroupItem value="tablet">{{ t("dev.scenes.tablet") }}</ShadcnToggleGroupItem>
          <ShadcnToggleGroupItem value="phone">{{ t("dev.scenes.phone") }}</ShadcnToggleGroupItem>
        </ShadcnToggleGroup>
      </header>

      <section v-for="entry in scenes" :key="entry.contract.id" class="flex flex-col gap-6">
        <div class="flex max-w-3xl flex-col gap-1">
          <h2 class="text-xl font-semibold">{{ t(entry.contract.a11y.titleKey) }}</h2>
          <p class="text-sm text-muted-foreground">{{ t("dev.scenes.purpose") }}: {{ entry.contract.purpose }}</p>
        </div>

        <div v-for="view in entry.contract.views" :key="view.id" class="flex flex-col gap-3">
          <h3 class="text-base font-medium">{{ t("dev.scenes.view") }}: {{ t(view.labelKey) }}</h3>
          <div class="flex flex-wrap items-start gap-4">
            <template v-for="theme in themes" :key="theme.id">
              <div v-for="motion in motions" :key="motion.id" :class="['flex flex-col gap-2 rounded-xl border border-border bg-background p-3 text-foreground', theme.dark && 'dark', !motion.motion && 'motion-off', widths[width]]" :data-testid="`cell-${view.id}-${theme.id}-${motion.id}`">
                <p class="text-xs text-muted-foreground">{{ t(`dev.scenes.${theme.id}`) }} · {{ t(`dev.scenes.${motion.id}`) }}</p>
                <ThrowScene :view="view.id" :motion="motion.motion" steerable sources />
              </div>
            </template>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-xl font-semibold">{{ t("dev.scenes.figure3d") }}</h2>
        <p class="max-w-3xl text-sm text-muted-foreground">{{ t("dev.scenes.figure3dHint") }}</p>
        <div class="flex max-w-3xl flex-col gap-2">
          <p class="text-xs text-muted-foreground">{{ t("dev.scenes.pose") }}</p>
          <ShadcnToggleGroup type="single" size="sm" variant="outline" class="flex-wrap self-start" :model-value="kind" @update:model-value="setKind">
            <ShadcnToggleGroupItem v-for="k in POSE_KINDS" :key="k" :value="k">{{ t(`scene.puppet.alt.${k}`) }}</ShadcnToggleGroupItem>
          </ShadcnToggleGroup>
          <p class="text-xs text-muted-foreground">{{ t("dev.scenes.face") }}</p>
          <ShadcnToggleGroup type="single" size="sm" variant="outline" class="flex-wrap self-start" :model-value="face" @update:model-value="setFace">
            <ShadcnToggleGroupItem value="auto">{{ t("dev.scenes.faceAuto") }}</ShadcnToggleGroupItem>
            <ShadcnToggleGroupItem v-for="f in faces" :key="f" :value="f">{{ t(`dev.scenes.faces.${f}`) }}</ShadcnToggleGroupItem>
          </ShadcnToggleGroup>
          <p class="text-xs text-muted-foreground">{{ t("dev.scenes.time", { seconds: seconds.toFixed(2) }) }}</p>
          <ShadcnSlider :model-value="[seconds]" :min="0" :max="2" :step="0.02" class="max-w-sm" @update:model-value="setSeconds" />
        </div>
        <div class="flex flex-wrap gap-4">
          <div v-for="theme in themes" :key="theme.id" :class="['flex flex-col gap-3 rounded-xl border border-border bg-background p-3 text-foreground', theme.dark && 'dark']">
            <p class="text-xs text-muted-foreground">{{ t(`dev.scenes.${theme.id}`) }}</p>
            <div class="flex items-end gap-4">
              <MerlinFigure :pose="shown" :staff="kind !== 'throws' && kind !== 'kicks'" :title="t(`scene.puppet.alt.${kind}`)" class="h-96 rounded-lg border border-border bg-card" />
              <MerlinFigure view="bust" :staff="false" :pose="shown" :title="t(`scene.puppet.alt.${kind}`)" class="size-48 rounded-lg border border-border bg-card" />
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-xl font-semibold">{{ t("dev.scenes.companion") }}</h2>
        <div class="flex flex-wrap gap-4">
          <div v-for="theme in themes" :key="theme.id" :class="['flex flex-col gap-3 rounded-xl border border-border bg-background p-3 text-foreground', theme.dark && 'dark']">
            <p class="text-xs text-muted-foreground">{{ t(`dev.scenes.${theme.id}`) }}</p>
            <MerlinCompanion v-for="state in companionStates" :key="state" :state="state" :say="t(`merlin.alt.${state}`)" />
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-xl font-semibold">{{ t("dev.scenes.poses") }} ({{ t("dev.scenes.flat") }})</h2>
        <div class="flex flex-wrap gap-4">
          <div v-for="theme in themes" :key="theme.id" :class="['flex flex-col gap-3 rounded-xl border border-border bg-background p-3 text-foreground', theme.dark && 'dark']">
            <p class="text-xs text-muted-foreground">{{ t(`dev.scenes.${theme.id}`) }}</p>
            <div v-for="pose in poses" :key="pose.kind" class="flex flex-col gap-1">
              <p class="text-sm">{{ t(`scene.puppet.alt.${pose.kind}`) }}</p>
              <div class="flex gap-2">
                <MerlinPuppet v-for="frame in pose.frames" :key="frame.time" standalone :staff="pose.kind !== 'throws' && pose.kind !== 'kicks'" :pose="frame.pose" :title="`${t(`scene.puppet.alt.${pose.kind}`)} (${frame.time} s)`" class="h-44 rounded-lg border border-border bg-card" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
