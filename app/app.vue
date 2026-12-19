<script setup lang="ts">
import { ref, watch } from "vue";
import { toast } from "vue-sonner";
import { usePlansStore } from "~/stores/plans";

const { t } = useI18n();
const plans = usePlansStore();
// A plan from a contact can come on any page, so the record is connected here and not only on the pages that read it.
useLearningRecord();

/** The version already stored when the incoming one is older and the student has to say yes. */
const older = ref<number | null>(null);

watch(() => plans.incoming, () => (older.value = null));

async function take(confirmed: boolean): Promise<void> {
  const id = plans.incoming?.kind === "preview" ? plans.incoming.preview.plan.id : null;
  try {
    const result = await plans.acceptIncoming(Date.now(), { confirmed });
    if (result === "needsConfirmation") older.value = plans.entries.find((entry) => entry.plan.id === id)?.plan.version ?? null;
    else {
      older.value = null;
      toast.success(t("preview.accepted"));
    }
  } catch (error) {
    toast.error(t("preview.failed"), { description: error instanceof Error ? error.message : String(error) });
  }
}

function decline(): void {
  older.value = null;
  plans.dismissIncoming();
}
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
    <PlanPreview :received="plans.incoming" :older="older" @take="take(false)" @confirm="take(true)" @decline="decline()" />
    <ShadcnSonnerToaster />
  </NuxtLayout>
</template>
