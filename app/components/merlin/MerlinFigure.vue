<!--
  Merlin in 3D (DESIGN.md section 4, `MerlinFigure`; FR-045). The same figure as `MerlinPuppet`, as a
  soft, round, cheerful little wizard: it takes the same `pose`, `view`, `staff` and `title`, so
  a place that drew the flat figure can draw this one by changing the name. Where there is no 3D
  graphics, or while it loads, the flat figure is shown instead: nothing is ever missing.

  The figure is drawn into a canvas by the shared drawing surface (`app/lib/scene3d/renderer.ts`),
  which is loaded on demand so the page does not wait for it. With motion allowed (FR-036) Merlin
  blinks and breathes by himself; without, he stands still in his pose.
-->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { FigureHandle } from "~/lib/scene3d/renderer";
import type { Pose } from "~/lib/scene/puppet";
import { PUPPET_BUST_VIEWBOX, PUPPET_VIEWBOX } from "~/lib/scene/puppet";

const props = withDefaults(defineProps<{
  pose: Pose;
  title?: string;
  view?: "full" | "bust";
  staff?: boolean;
}>(), { title: undefined, view: "full", staff: true });

const { allowed } = useMotion();
const canvas = ref<HTMLCanvasElement | null>(null);
/** `pending` until the 3D drawing has been tried, then `3d` or `flat`. */
const mode = ref<"pending" | "3d" | "flat">("pending");
let handle: FigureHandle | null = null;
let resize: ResizeObserver | null = null;

/** The canvas is as big as it is shown, in device pixels, but never more than it needs. */
function fit(element: HTMLCanvasElement): void {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const [w, h] = [Math.round(element.clientWidth * scale), Math.round(element.clientHeight * scale)];
  if (w > 0 && h > 0 && (element.width !== w || element.height !== h)) {
    element.width = w;
    element.height = h;
  }
  handle?.redraw();
}

onMounted(async () => {
  const element = canvas.value;
  if (!element) return;
  try {
    const { mountFigure } = await import("~/lib/scene3d/renderer");
    fit(element);
    handle = mountFigure(element, { view: props.view, staff: props.staff, pose: props.pose });
  } catch {
    handle = null;
  }
  if (!handle) {
    mode.value = "flat";
    return;
  }
  mode.value = "3d";
  handle.setLively(allowed.value);
  resize = new ResizeObserver(() => fit(element));
  resize.observe(element);
  fit(element);
});

watch(() => props.pose, (pose) => handle?.setPose(pose));
watch(() => props.view, (view) => handle?.setView(view));
watch(() => props.staff, (on) => handle?.setStaff(on));
watch(allowed, (on) => handle?.setLively(on));

onBeforeUnmount(() => {
  resize?.disconnect();
  handle?.dispose();
  handle = null;
});

const aspect = (view: "full" | "bust"): string => {
  const box = view === "bust" ? PUPPET_BUST_VIEWBOX : PUPPET_VIEWBOX;
  return `${box.width} / ${box.height}`;
};
</script>

<template>
  <MerlinPuppet v-if="mode === 'flat'" standalone :pose="pose" :title="title" :view="view" :staff="staff" />
  <canvas v-else ref="canvas" :style="{ aspectRatio: aspect(view) }" :role="title ? 'img' : undefined" :aria-label="title" :aria-hidden="title ? undefined : 'true'" />
</template>
