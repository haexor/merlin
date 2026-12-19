<!--
  A hint that a module of a plan needs something the plan does not teach before it, and the student has
  no stars in (DESIGN.md section 4, `PrerequisiteHint`; FR-018). A neutral alert, no warning colour: it
  says why, and offers "davor einfügen" (only when a module teaches the skill) and "so lassen". Merlin
  never changes the plan by itself.
-->
<script setup lang="ts">
defineProps<{ moduleTitle: string; /** The title of a module that teaches the missing skill, if there is one. */ teachingTitle?: string }>();
const emit = defineEmits<{ insert: []; keep: [] }>();
const { t } = useI18n();
</script>

<template>
  <ShadcnAlert data-testid="prerequisite-hint">
    <ShadcnAlertDescription class="flex flex-col gap-2">
      <span v-if="teachingTitle">{{ t("hint.because", { module: moduleTitle, before: teachingTitle }) }}</span>
      <span v-else>{{ t("hint.noModule", { module: moduleTitle }) }}</span>
      <span class="flex flex-wrap gap-2">
        <ShadcnButton v-if="teachingTitle" type="button" size="sm" variant="secondary" data-testid="hint-insert" @click="emit('insert')">{{ t("hint.insert") }}</ShadcnButton>
        <ShadcnButton type="button" size="sm" variant="ghost" data-testid="hint-keep" @click="emit('keep')">{{ t("hint.keep") }}</ShadcnButton>
      </span>
    </ShadcnAlertDescription>
  </ShadcnAlert>
</template>
