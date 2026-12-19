<!--
  Build a plan (DESIGN.md section 4, `PlanEditor`): a name, an optional date, stages with modules in an
  order the student sets, and the total duration, always in view. Modules are added from the library,
  removed and moved one place up or down with buttons, no dragging. For every module whose skill needs
  one that is not taught before it and not known, a `PrerequisiteHint` stands at the module; Merlin
  changes the plan only when the student says "davor einfügen" (FR-018). The plan is the value of the
  model; saving is the page's.
-->
<script setup lang="ts">
import { computed, ref } from "vue";
import type { Plan } from "~/content/curriculum";
import { addModule, addStage, insertBefore, moveModule, removeModule, removeStage, renameStage, MAX_STAGES } from "~/lib/plan/edit";
import { missingPrerequisites } from "~/lib/plan/graph";
import { useProgressStore } from "~/stores/progress";
import { skillProgressOf } from "~/lib/plan/progress";

const props = defineProps<{ modelValue: Plan }>();
const emit = defineEmits<{ "update:modelValue": [plan: Plan] }>();
const { t, locale } = useI18n();
const content = useContent();
const progress = useProgressStore();

const change = (plan: Plan): void => emit("update:modelValue", plan);
const library = computed(() => ({ skills: content.value.topics.flatMap((topic) => topic.skills), units: content.value.units }));
const unitOf = (id: string) => content.value.units.find((unit) => unit.id === id);
const skills = computed(() => skillProgressOf({ awards: progress.awards, attempts: progress.attempts, runs: progress.runs, skillOfUnit: (id) => unitOf(id)?.skillId }));

const minutes = computed(() => props.modelValue.stages.flatMap((stage) => stage.modules).reduce((sum, id) => sum + (unitOf(id)?.estimatedMinutes ?? 0), 0));
const taken = computed(() => props.modelValue.stages.flatMap((stage) => stage.modules));
const empty = computed(() => taken.value.length === 0);

/** Hints the student set aside with "so lassen"; they come back only if the plan changes the reason. */
const kept = ref(new Set<string>());
const hints = computed(() => missingPrerequisites(props.modelValue, library.value, skills.value).filter((hint) => !kept.value.has(`${hint.moduleId}:${hint.missingSkillId}`)));
const hintsOf = (moduleId: string) => hints.value.filter((hint) => hint.moduleId === moduleId);
const keep = (moduleId: string, skill: string): void => {
  kept.value = new Set([...kept.value, `${moduleId}:${skill}`]);
};
</script>

<template>
  <div class="flex flex-col gap-4" data-testid="plan-editor">
    <UiInput :model-value="modelValue.title" :label="t('editor.name')" autocomplete="off" data-testid="plan-name" @update:model-value="change({ ...modelValue, title: String($event ?? '') })" />
    <div class="flex flex-col gap-1">
      <ShadcnLabel>{{ t("editor.date") }}</ShadcnLabel>
      <ShadcnDatePicker :model-value="modelValue.date ?? null" :placeholder="t('editor.noDate')" :locale="locale" @update:model-value="change({ ...modelValue, date: $event ?? undefined })" />
    </div>

    <p v-if="empty" class="text-sm text-muted-foreground" data-testid="editor-empty">{{ t("editor.empty") }}</p>

    <section v-for="(stage, index) in modelValue.stages" :key="index" class="flex flex-col gap-2" :data-testid="`editor-stage-${index}`">
      <div class="flex items-end gap-2">
        <UiInput :model-value="stage.title" :label="t('editor.stage', { n: index + 1 })" autocomplete="off" @update:model-value="change(renameStage(modelValue, index, String($event ?? '')))" />
        <UiButtonDelete v-if="modelValue.stages.length > 1" :label="t('editor.removeStage')" @click="change(removeStage(modelValue, index))" />
      </div>
      <ul class="flex flex-col gap-2">
        <li v-for="(id, position) in stage.modules" :key="id" class="flex flex-col gap-2">
          <ShadcnItem size="sm" :data-testid="`editor-module-${id}`">
            <ShadcnItemContent>
              <ShadcnItemTitle>{{ unitOf(id)?.title ?? id }}</ShadcnItemTitle>
              <ShadcnItemDescription>{{ unitOf(id) ? t("picker.minutes", { n: unitOf(id)?.estimatedMinutes }) : t("editor.unknown") }}</ShadcnItemDescription>
            </ShadcnItemContent>
            <ShadcnItemActions>
              <UiButtonMoveUp :label="t('editor.moveUp')" :disabled="position === 0" @click="change(moveModule(modelValue, index, id, -1))" />
              <UiButtonMoveDown :label="t('editor.moveDown')" :disabled="position === stage.modules.length - 1" @click="change(moveModule(modelValue, index, id, 1))" />
              <UiButtonDelete :label="t('editor.remove')" @click="change(removeModule(modelValue, index, id))" />
            </ShadcnItemActions>
          </ShadcnItem>
          <PrerequisiteHint
            v-for="hint in hintsOf(id)"
            :key="hint.missingSkillId"
            :module-title="unitOf(id)?.title ?? id"
            :teaching-title="hint.teachingModuleId ? unitOf(hint.teachingModuleId)?.title : undefined"
            @insert="hint.teachingModuleId && change(insertBefore(modelValue, id, hint.teachingModuleId))"
            @keep="keep(id, hint.missingSkillId)"
          />
        </li>
      </ul>
      <ModulePicker :units="content.units" :taken="taken" @add="change(addModule(modelValue, index, $event))" />
    </section>

    <div class="flex flex-wrap items-center justify-between gap-2">
      <ShadcnButton type="button" variant="secondary" size="sm" :disabled="modelValue.stages.length >= MAX_STAGES" data-testid="add-stage" @click="change(addStage(modelValue, t('editor.newStage', { n: modelValue.stages.length + 1 })))">{{ t("editor.addStage") }}</ShadcnButton>
      <p class="text-sm text-muted-foreground" data-testid="editor-duration">{{ t("editor.duration", { n: minutes }) }}</p>
    </div>
  </div>
</template>
