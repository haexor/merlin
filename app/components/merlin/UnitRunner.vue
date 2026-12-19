<!--
  A unit from the first phase to the last, in the layout `lesson` (DESIGN.md sections 4 and 5,
  `UnitRunner`). The way back to the route and the six steps of the module to choose from are in the header of
  the vault window (`useWindowHeader`); where the host has none, a slim bar of the page shows the same.
  There is no permanent header with Merlin: he greets at the start and cheers at the end. The main
  area holds the thought or the task, the footer the one main action. All rules are in app/lib/lesson
  and in the composable `useUnitRun`; this only shows the current place. The guided practice gives feedback to each answer at once (FR-037). A
  task with a solution path shows the task and the solution as two tabs, with the path on pages. The
  closing picture shows the result and, below it, the open application question of the unit (FR-039).
  A scene of a thought stands once in the region `visual` of the layout, next to the text (above it on
  a narrow screen), and stays while the next thoughts name the same scene (DESIGN.md section 12).
-->
<script setup lang="ts">
import { ArrowLeft } from "@lucide/vue";
import { computed, ref } from "vue";
import { figureOfStep, sceneOfStep } from "~/content/sceneRefs";
import type { Skill, Unit } from "~/content/schema";
import { MODULE_STEPS, moduleStepOf } from "~/lib/lesson/flow";
import { lessonHeader } from "~/lib/lesson/header";
import type { RecallRequirement } from "~/lib/stars/rules";
import type { Star } from "~/lib/progress/vocabulary";
import { useProgressStore } from "~/stores/progress";

const props = defineProps<{ unit: Unit; skill: Skill; topic?: string; recalls: readonly RecallRequirement[] }>();
const { t } = useI18n();
const run = useUnitRun(props.unit, props.skill, props.recalls);
const progress = useProgressStore();

const thought = ref(false);
const picked = ref("");
const seen = ref<Set<string>>(new Set());

const phase = computed(() => run.phase.value);
const step = computed(() => run.position.value.step);
const stars = computed(() => progress.display(props.skill.id));
const atIntro = computed(() => run.kind.value === "activation" && step.value === 0);
const { push } = useRouter();

// The way back and the phases belong in the header of the vault window; the page draws them only without one.
const stepIndex = computed(() => (run.kind.value === "finished" ? null : MODULE_STEPS.indexOf(moduleStepOf(run.position.value.phase, step.value, props.unit))));
const header = computed(() =>
  lessonHeader({ overview: t("lesson.toRoute"), title: props.unit.title, stepsLabel: t("lesson.steps.label"), steps: MODULE_STEPS.map((name) => t(`lesson.step.${name}`)) }, stepIndex.value),
);
const { inPage } = useWindowHeader(header, (action) => (action.kind === "overview" ? void push("/") : void run.goToStep(MODULE_STEPS[action.index]!)));

const theoryStep = computed(() => (phase.value?.kind === "theory" ? phase.value.steps[step.value] : undefined));
/** The situation is told once, at the first thought of a context, and not again at every thought after it. */
const scenario = computed(() => {
  const steps = phase.value?.kind === "theory" ? phase.value.steps : [];
  const current = theoryStep.value;
  if (!current?.contextId || steps[step.value - 1]?.contextId === current.contextId) return undefined;
  return props.unit.contexts.find((context) => context.id === current.contextId)?.scenario;
});
const exploration = computed(() => {
  const found = theoryStep.value?.exploration;
  return found?.kind === "parabola" ? found : undefined;
});
const scene = computed(() => (theoryStep.value ? sceneOfStep(props.unit, theoryStep.value) : undefined));
const figure = computed(() => (theoryStep.value ? figureOfStep(props.unit, theoryStep.value) : undefined));
/** Where the student is inside the phase: the thought or the line, as "3 of 9"; the tasks say it themselves. */
const place = computed(() => {
  if (phase.value?.kind === "theory") return t("lesson.progress.thought", { n: step.value + 1, total: phase.value.steps.length });
  if (phase.value?.kind === "workedExample") return t("lesson.progress.line", { n: step.value + 1, total: phase.value.lines.length });
  return "";
});
const lastLine = computed(() => phase.value?.kind === "workedExample" && step.value + 1 >= phase.value.lines.length);
const lastTask = computed(() => run.kind.value === "finalRecall" && run.current.value !== null && step.value + 1 >= run.current.value.total);
const celebrations = computed<("unit" | Star)[]>(() => [...run.newStars.value, "unit" as const].filter((item) => !seen.value.has(String(item))));
const dismiss = (item: "unit" | Star): void => {
  seen.value = new Set([...seen.value, String(item)]);
};

/** The label and action of the main button, by place. */
const main = computed<{ label: string; act: () => void; disabled?: boolean }>(() => {
  if (atIntro.value) return { label: t("lesson.intro.start"), act: run.advance };
  if (run.kind.value === "activation") {
    if (thought.value) return { label: t("common.continue"), act: run.advance };
    if (phase.value?.kind === "activation" && phase.value.choice) return { label: t("lesson.task.check"), act: () => (thought.value = picked.value !== ""), disabled: picked.value === "" };
    return { label: t("lesson.activation.thought"), act: () => (thought.value = true) };
  }
  if (run.kind.value === "workedExample") return { label: lastLine.value ? t("common.continue") : t("lesson.example.next"), act: run.advance };
  if (run.current.value) {
    if (!run.taskDraft.value.finished) return { label: run.current.value.type.answerForm === "path" ? t("lesson.task.handIn") : t("lesson.task.check"), act: run.submit };
    return { label: lastTask.value ? t("lesson.finish") : t("common.continue"), act: run.advance };
  }
  return { label: t("common.continue"), act: run.advance };
});
</script>

<template>
  <NuxtLayout name="lesson" :centered="theoryStep !== undefined">
    <template v-if="inPage" #toolbar>
      <ShadcnButton as-child variant="ghost" size="sm">
        <NuxtLink to="/"><ArrowLeft class="size-4" aria-hidden="true" />{{ t("lesson.toRoute") }}</NuxtLink>
      </ShadcnButton>
      <LessonSteps v-if="stepIndex !== null" :current="stepIndex" @select="run.goToStep(MODULE_STEPS[$event]!)" />
    </template>

    <div v-if="!run.loaded.value" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>

    <UnitIntro v-else-if="atIntro" :unit="unit" :topic="topic" />
    <WarmUp v-else-if="phase?.kind === 'activation'" v-model:picked="picked" :phase="phase" :checked="thought" @check="main.act()" />

    <TheoryStep v-else-if="theoryStep" :step="theoryStep" :scenario="scenario" :alone="!scene && !figure && !exploration" />
    <TheoryStep v-else-if="phase?.kind === 'workedExample'" :lines="phase.lines" :revealed="step + 1" />

    <TaskPractice
      v-else-if="run.current.value"
      :key="`${run.position.value.phase}:${step}`"
      :task="run.current.value.task"
      :answer-form="run.current.value.type.answerForm"
      :variables="run.current.value.solution.context.variables"
      :hints="run.current.value.type.hints"
      :model-steps="run.current.value.modelSteps"
      :path="run.practice.value"
      :kind="run.current.value.kind"
      :answer="run.taskDraft.value.answer"
      :progress="run.taskDraft.value.progress"
      :judgement="run.judgement.value"
      :error-label="run.errorLabel.value"
      :finished="run.taskDraft.value.finished"
      :index="step + 1"
      :total="run.current.value.total"
      @update:answer="run.setAnswer"
      @update:path="run.setPath"
      @submit="run.taskDraft.value.finished ? undefined : run.submit()"
      @help="run.askHelp"
      @give-up="run.giveUpTask"
    />

    <div v-else class="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <Celebration v-for="item in celebrations" :key="String(item)" :kind="item === 'unit' ? 'unit' : 'star'" :star="item === 'unit' ? undefined : item" @done="dismiss(item)" />
      <MerlinCompanion :state="run.mood.value" :say="t('merlin.say.done')" />
      <ShadcnCard>
        <ShadcnCardHeader><ShadcnCardTitle>{{ t("lesson.done.title") }}</ShadcnCardTitle></ShadcnCardHeader>
        <ShadcnCardContent><StarRating :display="stars" variant="detail" :new-star="run.newStars.value[0]" /></ShadcnCardContent>
      </ShadcnCard>
      <ApplicationQuestion :application="unit.application" />
    </div>

    <template v-if="(scene || figure || exploration) && theoryStep" #visual>
      <ParabolaExplorer v-if="exploration" :key="theoryStep.id" :target="{ d: exploration.initial.d ?? 0, e: exploration.initial.e ?? 0 }" :prompt="exploration.challenge" :vertical-only="exploration.variant === 'vertical'" />
      <SceneBlock v-else :key="JSON.stringify(scene ?? figure)" :scene="scene" :figure="figure" />
    </template>

    <template #footer>
      <div class="flex gap-2">
        <ShadcnButton v-if="run.loaded.value && run.canGoBack.value" type="button" variant="secondary" data-testid="back" @click="run.back()">{{ t("common.back") }}</ShadcnButton>
      </div>
      <p v-if="place" class="text-sm text-muted-foreground" data-testid="place">{{ place }}</p>
      <ShadcnButton v-if="run.loaded.value && run.kind.value !== 'finished'" type="button" :disabled="main.disabled" @click="main.act()">{{ main.label }}</ShadcnButton>
      <div v-else-if="run.loaded.value" class="flex gap-2">
        <ShadcnButton type="button" variant="secondary" data-testid="again" @click="run.goToPhase(0)">{{ t("lesson.done.again") }}</ShadcnButton>
        <ShadcnButton as-child data-testid="to-overview"><NuxtLink to="/">{{ t("lesson.toRoute") }}</NuxtLink></ShadcnButton>
      </div>
    </template>
  </NuxtLayout>
</template>
