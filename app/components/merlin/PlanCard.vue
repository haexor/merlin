<!--
  A plan in the choice of plans (DESIGN.md section 4, `PlanCard`): title, where it comes from, how many
  stages it has, how many of its skills are worked out (FR-025), a date if it has one (no countdown)
  and the action "Wählen". The current plan says so instead; an archived plan can be looked at.
-->
<script setup lang="ts">
import { computed } from "vue";
import type { PlanEntry } from "~/stores/plans";

const props = defineProps<{ entry: PlanEntry; current: boolean; worked: number; skills: number }>();
const emit = defineEmits<{ choose: [planId: string]; edit: [planId: string]; archive: [planId: string] }>();
const { t, locale } = useI18n();
const content = useContent();

const archived = computed(() => props.entry.archivedAt !== null);
/** A plan the student built can be changed and archived; plans of Merlin and received ones are only chosen. */
const own = computed(() => props.entry.origin === "self" && !archived.value);
const plan = computed(() => (props.entry.origin === "merlin" ? content.value.plans.find((candidate) => candidate.id === props.entry.plan.id) ?? props.entry.plan : props.entry.plan));
const date = computed(() => (plan.value.date ? new Date(`${plan.value.date}T12:00:00`).toLocaleDateString(locale.value, { dateStyle: "long" }) : null));
</script>

<template>
  <ShadcnCard :data-testid="`plan-${entry.plan.id}`">
    <ShadcnCardHeader>
      <ShadcnCardTitle>{{ plan.title }}</ShadcnCardTitle>
      <ShadcnCardDescription class="flex flex-wrap items-center gap-2">
        <OriginBadge :origin="entry.origin" :sender-name="entry.senderName" />
        <span>{{ t("plans.stages", { n: plan.stages.length }) }}</span>
        <span v-if="skills > 0">{{ t("plans.worked", { worked, total: skills }) }}</span>
        <span v-if="date">{{ t("plans.until", { date }) }}</span>
      </ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardFooter class="flex flex-wrap gap-2">
      <ShadcnButton v-if="!archived" type="button" :disabled="current" :variant="current ? 'secondary' : 'default'" data-testid="plan-choose" @click="emit('choose', entry.plan.id)">
        {{ current ? t("plans.current") : t("plans.choose") }}
      </ShadcnButton>
      <ShadcnBadge v-else variant="outline">{{ t("plans.archivedMark") }}</ShadcnBadge>
      <ShadcnButton v-if="own" type="button" variant="ghost" size="sm" data-testid="plan-edit" @click="emit('edit', entry.plan.id)">{{ t("plans.edit") }}</ShadcnButton>
      <ShadcnButton v-if="own" type="button" variant="ghost" size="sm" data-testid="plan-archive" @click="emit('archive', entry.plan.id)">{{ t("plans.archive") }}</ShadcnButton>
    </ShadcnCardFooter>
  </ShadcnCard>
</template>
