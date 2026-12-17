<!--
  How a unit starts (DESIGN.md section 4, `UnitIntro`): the title, why the topic is worth the time,
  what the student can do afterwards, what to know before, and how the unit goes. It comes before the
  first question, so the student is met and told where this is going. No picture of its own (FR-004);
  Merlin greets in the header.
-->
<script setup lang="ts">
import type { Unit } from "~/content/schema";

defineProps<{ unit: Pick<Unit, "title" | "estimatedMinutes" | "intro"> }>();
const { t } = useI18n();
</script>

<template>
  <article class="mx-auto flex w-full max-w-2xl flex-col gap-8" data-testid="unit-intro">
    <header class="flex flex-col gap-2">
      <p class="text-sm text-muted-foreground">{{ t("lesson.minutes", { n: unit.estimatedMinutes }) }}</p>
      <h1 class="text-3xl font-semibold tracking-tight">{{ unit.title }}</h1>
    </header>

    <p class="text-lg leading-relaxed"><MathText :text="unit.intro.hook" /></p>

    <SceneBlock v-if="unit.intro.scene" :scene="unit.intro.scene" />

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

    <section class="flex flex-col gap-2">
      <h2 class="text-base font-semibold">{{ t("lesson.intro.course") }}</h2>
      <p class="text-base leading-relaxed text-muted-foreground">{{ t("lesson.intro.courseText") }}</p>
    </section>
  </article>
</template>
