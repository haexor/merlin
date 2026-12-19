<!--
  "Für heute fertig" (DESIGN.md section 4, `SessionEnd`): a calm card in the flow, no modal. Going on
  stays possible with a second action. No counters, no streaks, no pressure (FR-018 of 001).
-->
<script setup lang="ts">
const emit = defineEmits<{ more: [] }>();
const { t } = useI18n();
</script>

<template>
  <ShadcnCard data-testid="session-end">
    <ShadcnCardHeader>
      <ShadcnCardTitle>{{ t("session.endTitle") }}</ShadcnCardTitle>
      <ShadcnCardDescription>{{ t("session.endText") }}</ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardFooter>
      <ShadcnButton type="button" variant="secondary" data-testid="session-more" @click="emit('more')">{{ t("session.more") }}</ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
