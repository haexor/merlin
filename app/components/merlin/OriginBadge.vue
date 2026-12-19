<!--
  Where a plan comes from (DESIGN.md section 4, `OriginBadge`): Von Merlin, Von [Kontakt], Selbst
  gebaut, Absender unbekannt. A `ShadcnBadge` with a fixed look for each origin, so it is the same
  everywhere; the words carry the meaning, never the colour alone.
-->
<script setup lang="ts">
import { computed } from "vue";
import type { PlanEntryOrigin } from "~/stores/plans";

const props = defineProps<{ origin: PlanEntryOrigin; senderName?: string | null }>();
const { t } = useI18n();

const text = computed(() => (props.origin === "contact" && props.senderName ? t("origin.contact", { name: props.senderName }) : t(`origin.${props.origin === "contact" ? "file" : props.origin}`)));
</script>

<template>
  <ShadcnBadge :variant="origin === 'file' || (origin === 'contact' && !senderName) ? 'outline' : 'secondary'" :data-origin="origin">{{ text }}</ShadcnBadge>
</template>
