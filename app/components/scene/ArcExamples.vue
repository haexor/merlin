<!--
  The examples a unit starts from, side by side (DESIGN.md section 4, `ArcExamples`; FR-049): a thrown
  ball, a jet of water, a half pipe. Each has a small picture of its own with the curve drawn through
  it, so the student sees the likeness and the difference: the ball and the jet fly in an arch, the
  half pipe is a hollow. It stands still and needs no motion. Colours are the roles of the tokens; the
  geometry is in `~/lib/scene/arcs`.
-->
<script setup lang="ts">
import { angleAt, curveAt, curveOf, dotsOf, GROUND, PANEL, pathOf, type ArcItem } from "~/lib/scene/arcs";

defineProps<{ items: readonly ArcItem[] }>();
const { t } = useI18n();

const arch = pathOf(curveOf("ball"));
const hollow = pathOf(curveOf("halfpipe"));
const body = `${hollow} L ${curveAt("halfpipe", 1).x} ${PANEL.height} L ${curveAt("halfpipe", 0).x} ${PANEL.height} Z`;
const trail = dotsOf("ball", 6, 0.34).slice(0, 5);
const ball = curveAt("ball", 0.34);
const drops = dotsOf("jet", 10, 1).slice(0, 9);
const rider = { at: curveAt("halfpipe", 0.2), angle: angleAt("halfpipe", 0.2) };
</script>

<template>
  <ul class="grid grid-cols-3 gap-2" data-testid="arc-examples">
    <li v-for="item in items" :key="item" class="flex min-w-0 flex-col gap-1" :data-testid="`arc-${item}`">
      <svg :viewBox="`0 0 ${PANEL.width} ${PANEL.height}`" class="w-full rounded-lg border border-border bg-card" role="img" :aria-label="t(`scene.arcs.alt.${item}`)">
        <template v-if="item === 'ball'">
          <rect x="0" :y="GROUND" :width="PANEL.width" :height="PANEL.height - GROUND" class="fill-muted-foreground/25" />
          <path :d="arch" fill="none" class="stroke-chart-1" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" />
          <circle v-for="(dot, index) in trail" :key="index" :cx="dot.x" :cy="dot.y" :r="2 + index * 0.6" class="fill-chart-2/40" />
          <circle :cx="ball.x" :cy="ball.y" r="10" class="fill-chart-2 stroke-foreground" stroke-width="1.5" />
          <path :d="`M ${ball.x - 10} ${ball.y} h 20 M ${ball.x} ${ball.y - 10} v 20`" class="stroke-foreground" stroke-width="1" fill="none" />
        </template>
        <template v-else-if="item === 'jet'">
          <rect x="0" :y="GROUND" :width="PANEL.width" :height="PANEL.height - GROUND" class="fill-muted-foreground/25" />
          <path :d="arch" fill="none" class="stroke-chart-1" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" />
          <rect x="6" :y="GROUND - 14" width="22" height="14" rx="2" class="fill-foreground/70" />
          <circle v-for="(drop, index) in drops" :key="index" :cx="drop.x" :cy="drop.y" r="4" class="fill-chart-4" />
          <rect x="170" :y="GROUND - 6" width="26" height="6" rx="3" class="fill-chart-4/50" />
        </template>
        <template v-else>
          <path :d="body" class="fill-muted-foreground/25" />
          <path :d="hollow" fill="none" class="stroke-chart-1" stroke-width="4" stroke-linecap="round" />
          <g :transform="`translate(${rider.at.x} ${rider.at.y})`">
            <g :transform="`rotate(${rider.angle})`">
              <rect x="-15" y="-7" width="30" height="4" rx="2" class="fill-foreground" />
              <circle cx="-9" cy="-2" r="3" class="fill-foreground" />
              <circle cx="9" cy="-2" r="3" class="fill-foreground" />
            </g>
            <path d="M 0 -6 V -24" class="stroke-chart-2" stroke-width="6" stroke-linecap="round" fill="none" />
            <circle cx="0" cy="-32" r="6" class="fill-chart-2" />
          </g>
        </template>
      </svg>
      <p class="text-center text-sm text-muted-foreground">{{ t(`scene.arcs.caption.${item}`) }}</p>
    </li>
  </ul>
</template>
