<!--
  Build a plan (T057): a new one, or an own plan to change (`?id=`). Saved with the origin "self". Saving
  a plan that exists raises its version. With a date, the day plan shows after saving: the work from today
  to the day before. A plan marked "Für meine Klasse" can be passed on to contacts or saved as a file (T073);
  what was passed on is the version that was saved, never the draft.
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { toast } from "vue-sonner";
import { parsePlan, PlanError, type Plan } from "~/content/curriculum";
import { newPlan } from "~/lib/plan/edit";
import { distribute } from "~/lib/plan/schedule";
import { route as routeOf } from "~/lib/plan/route";
import type { SendReport } from "~/lib/plan/share";
import { usePlansStore } from "~/stores/plans";

const { t } = useI18n();
const page = useRoute();
const { push } = useRouter();
const record = useLearningRecord();
const plans = usePlansStore();
const { library, skills, due, today } = usePlanRoute();
const sharing = useSharing();

const editing = computed(() => plans.entries.find((entry) => entry.plan.id === page.query.id && entry.origin === "self"));
const draft = ref<Plan | null>(null);
const saved = ref<Plan | null>(null);
const forClass = ref(editing.value?.forClass ?? false);

/** The saved plan that can be passed on: only a plan "Für meine Klasse", and only as it was saved. */
const sharable = computed(() => (forClass.value ? (saved.value ?? (editing.value?.forClass ? editing.value.plan : null)) : null));
const shareOpen = ref(false);
const contacts = ref<Awaited<ReturnType<typeof sharing.contacts>>>({ list: [], denied: false });
const chosen = ref<string[]>([]);
const reports = ref<Record<string, SendReport["status"]>>({});
const nameOf = (id: string): string => contacts.value.list.find((contact) => contact.id === id)?.displayName ?? id;
const statusText = (status: SendReport["status"]): string => t(`share.status.${status === "not-installed" ? "notInstalled" : status}`);
let stopListening: (() => void) | null = null;

async function openShare(): Promise<void> {
  shareOpen.value = true;
  contacts.value = await sharing.contacts();
}

async function send(): Promise<void> {
  const plan = sharable.value;
  if (!plan) return;
  stopListening?.();
  reports.value = {};
  try {
    stopListening = await sharing.send(plan, chosen.value, (report) => (reports.value = { ...reports.value, [report.contactId]: report.status }));
  } catch (error) {
    toast.error(t("share.sendFailed"), { description: error instanceof Error ? error.message : String(error) });
  }
}

async function saveFile(): Promise<void> {
  const plan = sharable.value;
  if (!plan) return;
  try {
    if (await sharing.saveFile(plan)) toast.success(t("share.fileSaved"));
  } catch (error) {
    toast.error(t("share.fileFailed"), { description: error instanceof Error ? error.message : String(error) });
  }
}

onBeforeUnmount(() => stopListening?.());

watch(
  () => record.ready.value,
  (ready) => {
    if (!ready || draft.value) return;
    forClass.value = editing.value?.forClass ?? false;
    draft.value = editing.value
      ? structuredClone(editing.value.plan)
      : newPlan({ id: `eigener-plan-${crypto.randomUUID().slice(0, 8)}`, title: t("build.newPlanTitle"), stageTitle: t("editor.newStage", { n: 1 }) });
  },
  { immediate: true },
);

/** The plan with a date as the days from today. */
const days = computed(() => {
  const plan = saved.value;
  if (!plan?.date) return null;
  const overview = routeOf(plan, library.value, skills.value, due.value, {});
  return distribute({ route: overview, goal: plans.settings.defaultDailyGoal, due: due.value, progress: skills.value, today, date: plan.date });
});

async function save(): Promise<void> {
  if (!draft.value) return;
  try {
    const plan = parsePlan({ ...draft.value, version: editing.value ? editing.value.plan.version + 1 : 1, date: draft.value.date ?? null });
    await plans.save(plan, { origin: "self", now: Date.now(), forClass: forClass.value }, { confirmed: true });
    saved.value = plan;
    draft.value = structuredClone(plan);
    toast.success(t("build.saved"));
  } catch (error) {
    toast.error(t("build.error"), { description: error instanceof PlanError ? error.issues.join("\n") : error instanceof Error ? error.message : String(error) });
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold">{{ t("build.title") }}</h1>
    <div v-if="!draft" class="flex flex-col gap-3" data-testid="connecting">
      <p class="text-sm text-muted-foreground">{{ t("lesson.connecting") }}</p>
      <ShadcnSkeleton class="h-24 w-full" />
    </div>
    <template v-else>
      <PlanEditor v-model="draft" />
      <div class="flex flex-col gap-1" data-testid="build-for-class">
        <div class="flex items-center gap-2">
          <ShadcnSwitch id="for-class" v-model="forClass" />
          <ShadcnLabel for="for-class">{{ t("build.forClass") }}</ShadcnLabel>
        </div>
        <p class="text-sm text-muted-foreground">{{ t("build.forClassHint") }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <ShadcnButton type="button" data-testid="build-save" @click="save()">{{ t("build.save") }}</ShadcnButton>
        <ShadcnButton type="button" variant="secondary" data-testid="build-back" @click="push('/plans')">{{ t("build.back") }}</ShadcnButton>
      </div>
      <DayPlan v-if="days" :plan="days" />
      <section v-if="forClass" class="flex flex-wrap items-center gap-2" data-testid="build-share">
        <template v-if="sharable">
          <ShadcnButton type="button" variant="secondary" data-testid="share-open" @click="openShare()">{{ t("share.send") }}</ShadcnButton>
          <ShadcnButton type="button" variant="ghost" data-testid="share-file" @click="saveFile()">{{ t("share.file") }}</ShadcnButton>
        </template>
        <p v-else class="text-sm text-muted-foreground">{{ t("build.saveFirst") }}</p>
      </section>
      <UiDrawerModal v-model:open="shareOpen" :title="t('share.title')" :description="t('share.text')">
        <template #content>
          <div class="flex flex-col gap-3">
            <ContactPicker v-model:selected="chosen" :contacts="contacts.list" :denied="contacts.denied" />
            <ul v-if="Object.keys(reports).length > 0" class="flex flex-col gap-1 text-sm" data-testid="share-status">
              <li v-for="(status, id) in reports" :key="id">{{ nameOf(String(id)) }}: {{ statusText(status) }}</li>
            </ul>
          </div>
        </template>
        <template #footer>
          <ShadcnButton type="button" :disabled="chosen.length === 0 || contacts.denied" data-testid="share-send" @click="send()">{{ t("share.sendTo", { n: chosen.length }, chosen.length) }}</ShadcnButton>
        </template>
      </UiDrawerModal>
    </template>
  </div>
</template>
