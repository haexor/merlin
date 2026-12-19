<!--
  The question at the end of a unit (DESIGN.md section 4, `ApplicationQuestion`; FR-039): what the
  student can do with it in their surroundings. It is open: nothing is checked, no star is given and
  there is no time. A short example answer opens on request, to compare with one's own thought. A
  scene, when the content names one, shows the situation with other values than the unit used.
-->
<script setup lang="ts">
import { ref } from "vue";
import type { Unit } from "~/content/schema";

defineProps<{ application: Unit["application"] }>();
const { t } = useI18n();
const shown = ref(false);
</script>

<template>
  <ShadcnCard data-testid="application">
    <ShadcnCardHeader>
      <ShadcnCardTitle>{{ t("lesson.application.title") }}</ShadcnCardTitle>
      <ShadcnCardDescription>{{ t("lesson.application.hint") }}</ShadcnCardDescription>
    </ShadcnCardHeader>
    <ShadcnCardContent class="flex flex-col gap-4">
      <p class="text-lg leading-relaxed"><MathText :text="application.question" /></p>
      <SceneBlock v-if="application.scene" :scene="application.scene" />
      <ShadcnButton type="button" variant="secondary" class="self-start" :aria-expanded="shown" aria-controls="application-answer" @click="shown = !shown">
        {{ shown ? t("lesson.application.hide") : t("lesson.application.show") }}
      </ShadcnButton>
      <div v-if="shown" id="application-answer" class="flex flex-col gap-1 rounded-md bg-muted p-4 text-base leading-relaxed" data-testid="application-answer">
        <p class="text-sm text-muted-foreground">{{ t("lesson.application.answerLabel") }}</p>
        <p><MathText :text="application.answer" /></p>
      </div>
    </ShadcnCardContent>
  </ShadcnCard>
</template>
