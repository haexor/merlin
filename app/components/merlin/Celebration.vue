<!-- eslint-disable vue/multi-word-component-names -- the name is fixed by DESIGN.md section 4 -->
<!--
  A moment of success: a new star or a finished unit (DESIGN.md section 4, `Celebration`). Short, it
  blocks nothing and can be skipped. Without motion only the result appears (FR-036). It is a card in
  the flow, not a dialog.
-->
<script setup lang="ts">
import { computed } from "vue";
import { poseAt, type Pose } from "~/lib/scene/puppet";
import type { Star } from "~/lib/progress/vocabulary";

const props = defineProps<{ kind: "star" | "unit"; star?: Star }>();
const emit = defineEmits<{ done: [] }>();
const { t } = useI18n();
const { allowed } = useMotion();
const happy: Pose = { ...poseAt("stands", 0), face: "happy" };

const title = computed(() => (props.kind === "star" ? t("celebration.star.title", { star: props.star ?? 1 }) : t("celebration.unit.title")));
const text = computed(() => (props.kind === "star" ? t("celebration.star.text") : t("celebration.unit.text")));
</script>

<template>
  <ShadcnCard :class="['celebration', allowed && 'celebration-in']" role="status">
    <ShadcnCardHeader class="flex-row items-center gap-3">
      <MerlinPuppet standalone view="bust" :staff="false" :pose="happy" :title="t('merlin.alt.happy')" class="size-20 shrink-0" />
      <div class="min-w-0">
        <ShadcnCardTitle>{{ title }}</ShadcnCardTitle>
        <ShadcnCardDescription>{{ text }}</ShadcnCardDescription>
      </div>
    </ShadcnCardHeader>
    <ShadcnCardFooter>
      <ShadcnButton type="button" @click="emit('done')">{{ t("celebration.skip") }}</ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>

<style scoped>
.celebration-in {
  animation: celebration-in var(--motion-duration-medium) var(--motion-ease-standard) 1;
}

@keyframes celebration-in {
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
