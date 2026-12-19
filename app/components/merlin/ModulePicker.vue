<!--
  Choose a module of the library for a plan (DESIGN.md section 4, `ModulePicker`): a search field and a
  list, each row with the title, the duration and where the module comes from. A module already in the
  plan cannot be chosen again. Choosing adds, nothing more.
-->
<script setup lang="ts">
import type { Unit } from "~/content/schema";

defineProps<{ units: readonly Unit[]; /** The modules the plan has already. */ taken: readonly string[] }>();
const emit = defineEmits<{ add: [unitId: string] }>();
const { t } = useI18n();
</script>

<template>
  <ShadcnCommand class="rounded-lg border border-border" data-testid="module-picker">
    <ShadcnCommandInput :placeholder="t('picker.search')" />
    <ShadcnCommandList>
      <ShadcnCommandEmpty>{{ t("picker.none") }}</ShadcnCommandEmpty>
      <ShadcnCommandGroup>
        <ShadcnCommandItem v-for="unit in units" :key="unit.id" :value="unit.title" :disabled="taken.includes(unit.id)" :data-testid="`pick-${unit.id}`" @select="emit('add', unit.id)">
          <span class="flex-1">{{ unit.title }}</span>
          <span class="text-xs text-muted-foreground">{{ t("picker.minutes", { n: unit.estimatedMinutes }) }}</span>
          <OriginBadge origin="merlin" />
          <span v-if="taken.includes(unit.id)" class="text-xs text-muted-foreground">{{ t("picker.taken") }}</span>
        </ShadcnCommandItem>
      </ShadcnCommandGroup>
    </ShadcnCommandList>
  </ShadcnCommand>
</template>
