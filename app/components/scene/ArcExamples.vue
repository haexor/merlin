<!--
  The examples a unit starts from, side by side (DESIGN.md section 4, `ArcExamples`; FR-049): a thrown
  ball, a jet of water, a half pipe. Each is a real photograph with the curve drawn through it, so the
  student sees that the form is really there: the ball and the jet fly in an arch, the half pipe is a
  hollow. The photographs, their curves and their credits are in `~/lib/scene/photos`. It stands still
  and needs no motion. Colours are the roles of the tokens.
-->
<script setup lang="ts">
import ballPhoto from "~/assets/photos/ball-strobe.jpg";
import halfpipePhoto from "~/assets/photos/halfpipe.jpg";
import jetPhoto from "~/assets/photos/jet-arches.jpg";
import { PHOTOS, photoPath, type ArcItem } from "~/lib/scene/photos";

defineProps<{ items: readonly ArcItem[] }>();
const { t } = useI18n();

const files: Readonly<Record<ArcItem, string>> = { ball: ballPhoto, jet: jetPhoto, halfpipe: halfpipePhoto };
const paths: Readonly<Record<ArcItem, string>> = { ball: photoPath(PHOTOS.ball), jet: photoPath(PHOTOS.jet), halfpipe: photoPath(PHOTOS.halfpipe) };
</script>

<template>
  <ul class="grid grid-cols-3 items-start gap-2" data-testid="arc-examples">
    <li v-for="item in items" :key="item" class="flex min-w-0 flex-col gap-1" :data-testid="`arc-${item}`">
      <svg
        :viewBox="`${PHOTOS[item].view.x} ${PHOTOS[item].view.y} ${PHOTOS[item].view.width} ${PHOTOS[item].view.height}`"
        class="w-full rounded-lg border border-border bg-card"
        role="img"
        :aria-label="t(`scene.arcs.alt.${item}`)"
      >
        <image :href="files[item]" x="0" y="0" :width="PHOTOS[item].width" :height="PHOTOS[item].height" />
        <path :d="paths[item]" fill="none" class="stroke-chart-1" stroke-width="5" stroke-linecap="round" />
      </svg>
      <p class="text-center text-sm text-muted-foreground">{{ t(`scene.arcs.caption.${item}`) }}</p>
    </li>
  </ul>
</template>
