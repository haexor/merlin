<!--
  How a unit starts (DESIGN.md section 4, `UnitIntro`; FR-049). The student is let into the topic before
  being asked anything: the title and the topic it belongs to, what it is about in plain words with the
  picture of the thing, then the question of the unit, what they can do afterwards, what to know before,
  and the six steps of the unit in a few words each. Merlin greets at the top, once.
-->
<script setup lang="ts">
import { computed } from "vue";
import { MODULE_STEPS } from "~/lib/lesson/flow";
import { creditLine, photosOfFigure } from "~/lib/scene/photos";
import type { Unit } from "~/content/schema";

const props = defineProps<{
  unit: Pick<Unit, "title" | "estimatedMinutes" | "intro">;
  /** The topic the unit belongs to, shown above the title. */
  topic?: string;
}>();
const { t } = useI18n();
const credits = computed(() => [...photosOfFigure(props.unit.intro.figure), ...photosOfFigure(props.unit.intro.questionFigure)].map(creditLine));
</script>

<template>
  <article class="mx-auto flex w-full max-w-2xl flex-col gap-8" data-testid="unit-intro">
    <header class="flex items-end justify-between gap-4">
      <div class="flex min-w-0 flex-col gap-2">
        <p class="text-sm text-muted-foreground">{{ topic ? `${topic} · ` : "" }}{{ t("lesson.minutes", { n: unit.estimatedMinutes }) }}</p>
        <h1 class="text-3xl font-semibold tracking-tight">{{ unit.title }}</h1>
      </div>
      <MerlinCompanion state="calm" :say="t('merlin.say.intro')" class="hidden max-w-60 shrink-0 split:flex" />
    </header>

    <section class="flex flex-col gap-4" data-testid="unit-lead">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.about") }}</h2>
      <p class="text-lg leading-relaxed"><MathText :text="unit.intro.lead" /></p>
      <SceneBlock :scene="unit.intro.scene" :figure="unit.intro.figure" />
    </section>

    <section class="flex flex-col gap-2 rounded-lg border-l-4 border-primary bg-muted p-4" data-testid="unit-question">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.question") }}</h2>
      <p class="text-lg leading-relaxed"><MathText :text="unit.intro.hook" /></p>
      <SceneBlock :figure="unit.intro.questionFigure" />
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.goals") }}</h2>
      <ul class="flex list-disc flex-col gap-1 pl-5 text-base leading-relaxed">
        <li v-for="goal in unit.intro.goals" :key="goal"><MathText :text="goal" /></li>
      </ul>
    </section>

    <section v-if="unit.intro.prior" class="flex flex-col gap-2">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.prior") }}</h2>
      <p class="text-base leading-relaxed text-muted-foreground"><MathText :text="unit.intro.prior" /></p>
    </section>

    <section class="flex flex-col gap-2" data-testid="unit-course">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.course") }}</h2>
      <ol class="flex flex-col gap-1 text-base leading-relaxed">
        <li v-for="(step, index) in MODULE_STEPS" :key="step" class="flex gap-3">
          <span class="w-5 shrink-0 text-right text-muted-foreground">{{ index + 1 }}</span>
          <span><span class="font-medium">{{ t(`lesson.step.${step}`) }}</span><span class="text-muted-foreground"> – {{ t(`lesson.intro.stepText.${step}`) }}</span></span>
        </li>
      </ol>
    </section>

    <p v-if="credits.length > 0" class="text-xs text-muted-foreground" data-testid="photo-credits">{{ t("lesson.intro.credits") }}: {{ credits.join("; ") }}</p>
  </article>
</template>
