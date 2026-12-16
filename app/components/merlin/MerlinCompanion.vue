<!--
  Merlin, the companion (DESIGN.md section 4, `MerlinCompanion`; FR-035). A small figure with a short
  sentence beside it, never over the task or the picture. The figure is a placeholder (app/assets/merlin).
  When motion is allowed the happy state hops once; otherwise only the still picture changes (FR-036).
-->
<script setup lang="ts">
import { computed } from "vue";
import calm from "~/assets/merlin/calm.svg";
import happy from "~/assets/merlin/happy.svg";
import helping from "~/assets/merlin/helping.svg";
import thinking from "~/assets/merlin/thinking.svg";

export type MerlinState = "calm" | "happy" | "thinking" | "helping";

const props = defineProps<{ state: MerlinState; say?: string }>();
const { t } = useI18n();
const { allowed } = useMotion();

const pictures: Record<MerlinState, string> = { calm, happy, thinking, helping };
const hops = computed(() => allowed.value && props.state === "happy");
</script>

<template>
  <div class="flex items-center gap-3">
    <img :src="pictures[state]" :alt="t(`merlin.alt.${state}`)" :class="['size-14 shrink-0', hops && 'merlin-hop']" >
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
