<!--
  Merlin, the companion (DESIGN.md section 4, `MerlinCompanion`; FR-035). A small figure with a short
  sentence beside it, never over the task or the picture. It is the same figure as in the scenes
  (`MerlinPuppet`, head and chest), held still in a pose per state. When motion is allowed the happy
  state hops once; otherwise only the still picture changes (FR-036).
-->
<script setup lang="ts">
import { computed } from "vue";
import { poseAt, type Pose } from "~/lib/scene/puppet";

export type MerlinState = "calm" | "happy" | "thinking" | "helping";

const props = defineProps<{ state: MerlinState; say?: string }>();
const { t } = useI18n();
const { allowed } = useMotion();

const poses: Record<MerlinState, Pose> = {
  calm: poseAt("stands", 0),
  happy: { ...poseAt("stands", 0), face: "happy" },
  thinking: poseAt("thinks", 0),
  helping: poseAt("points", 0),
};
const hops = computed(() => allowed.value && props.state === "happy");
</script>

<template>
  <div class="flex items-center gap-3">
    <MerlinPuppet standalone view="bust" :staff="false" :pose="poses[state]" :title="t(`merlin.alt.${state}`)" :class="['size-20 shrink-0', hops && 'merlin-hop']" />
    <p v-if="say" class="min-w-0 text-sm text-muted-foreground" aria-live="polite">{{ say }}</p>
  </div>
</template>

<style scoped>
.merlin-hop {
  animation: merlin-hop var(--motion-duration-medium) var(--motion-ease-emphasized) 1;
}

@keyframes merlin-hop {
  from {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-0.5rem);
  }
  to {
    transform: translateY(0);
  }
}
</style>
