<!--
  A plan that came from a contact or a file, before it is taken over (DESIGN.md section 4, `PlanPreview`):
  where it comes from, title, version and license, the stages with their modules, the modules this
  Merlin does not have, and the modules whose license differs from the plan's (FR-049). "Übernehmen" or
  "Nicht übernehmen"; an older version than the one stored waits for a "yes" (FR-047). A plan that did
  not pass the check shows only the reason and "Schließen". There is no way back to the sender (FR-044).
-->
<script setup lang="ts">
import { computed } from "vue";
import type { Plan } from "~/content/curriculum";
import type { Received } from "~/lib/plan/share";

const props = defineProps<{
  received: Exclude<Received, { kind: "ignored" }> | null;
  /** The version already stored, when it is higher than the incoming one and the student has to say yes. */
  older: number | null;
}>();
const emit = defineEmits<{ take: []; confirm: []; decline: [] }>();
const { t } = useI18n();
const content = useContent();

const preview = computed(() => (props.received?.kind === "preview" ? props.received.preview : null));
const invalid = computed(() => (props.received?.kind === "invalid" ? props.received : null));
const titleOf = (id: string): string => content.value.units.find((unit) => unit.id === id || unit.replaces === id)?.title ?? t("preview.unknownModule");
const stages = (plan: Plan) => plan.stages.map((stage) => ({ title: stage.title, modules: [...stage.modules, ...(stage.optional ?? []), ...(stage.choices ?? []).flatMap((choice) => choice.modules)] }));
</script>

<template>
  <UiDrawerModal :open="received !== null" :title="invalid ? t('preview.invalidTitle') : (preview?.plan.title ?? '')" :description="invalid ? undefined : t('preview.text')" @update:open="(open: boolean) => !open && emit('decline')">
    <template #content>
      <p v-if="invalid" data-testid="preview-invalid">{{ t(`preview.invalid.${invalid.code}`) }}</p>
      <div v-else-if="preview" class="flex flex-col gap-4" data-testid="preview">
        <p class="flex flex-wrap items-center gap-2 text-sm">
          <OriginBadge :origin="preview.origin" :sender-name="preview.from?.name" />
          <span>{{ t("preview.version", { n: preview.plan.version }) }}</span>
          <span>{{ t("preview.license", { license: preview.plan.license }) }}</span>
        </p>
        <section v-for="(stage, index) in stages(preview.plan)" :key="index" class="flex flex-col gap-1">
          <h3 class="text-sm font-semibold">{{ stage.title }}</h3>
          <ul class="list-disc pl-5 text-sm">
            <li v-for="id in stage.modules" :key="id">{{ titleOf(id) }}</li>
          </ul>
        </section>
        <p v-if="preview.missingModules > 0" class="text-sm text-muted-foreground" data-testid="preview-missing">{{ t("preview.missing", { n: preview.missingModules }, preview.missingModules) }}</p>
        <ul v-if="preview.moduleLicenses.length > 0" class="text-sm text-muted-foreground" data-testid="preview-module-licenses">
          <li v-for="entry in preview.moduleLicenses" :key="entry.moduleId">{{ t("preview.moduleLicense", { module: titleOf(entry.moduleId), license: entry.license }) }}</li>
        </ul>
        <ShadcnAlert v-if="older !== null" data-testid="preview-older">
          <ShadcnAlertDescription>{{ t("preview.older", { have: older, n: preview.plan.version }) }}</ShadcnAlertDescription>
        </ShadcnAlert>
      </div>
    </template>
    <template #footer>
      <ShadcnButton v-if="invalid" type="button" data-testid="preview-close" @click="emit('decline')">{{ t("preview.close") }}</ShadcnButton>
      <template v-else>
        <ShadcnButton v-if="older !== null" type="button" data-testid="preview-confirm" @click="emit('confirm')">{{ t("preview.confirm") }}</ShadcnButton>
        <ShadcnButton v-else type="button" data-testid="preview-take" @click="emit('take')">{{ t("preview.take") }}</ShadcnButton>
        <ShadcnButton type="button" variant="ghost" data-testid="preview-decline" @click="emit('decline')">{{ t("preview.decline") }}</ShadcnButton>
      </template>
    </template>
  </UiDrawerModal>
</template>
