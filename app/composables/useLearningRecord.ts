/**
 * The learning record over the vault: when the vault is ready, the progress store is connected to the
 * attempts, the star awards and the unit runs in its database, and the plans store to the plans and the settings. Pages ask `ready` before they read or write; a failure
 * to connect is kept as text, so a page can say why nothing is saved.
 */
import { computed, ref, watch } from "vue";
import { content } from "~/content";
import { vaultSettings } from "~/lib/progress/settings";
import { vaultPlans } from "~/lib/plan/storage";
import { vaultAttempts, vaultStarAwards, vaultUnitRuns, type VaultDatabase } from "~/lib/progress/vaultStorage";
import { useHaexVaultStore } from "~/stores/haexvault";
import { usePlansStore } from "~/stores/plans";
import { useProgressStore } from "~/stores/progress";

/** The vault is connected once, however many places ask for the record. */
let connecting = false;

export function useLearningRecord() {
  const vault = useHaexVaultStore();
  const progress = useProgressStore();
  const plans = usePlansStore();
  const failure = ref<string | null>(null);

  watch(
    () => vault.isReady,
    async (isReady) => {
      if (!isReady || progress.isLoaded || connecting || !vault.orm) return;
      const orm = vault.orm;
      connecting = true;
      try {
        await progress.connect({ attempts: vaultAttempts(orm), starAwards: vaultStarAwards(orm), unitRuns: vaultUnitRuns(orm) });
        await plans.connect({ plans: vaultPlans(orm), settings: vaultSettings(orm) }, content.plans);
      } catch (error) {
        failure.value = error instanceof Error ? error.message : String(error);
      } finally {
        connecting = false;
      }
    },
    { immediate: true },
  );

  const ready = computed(() => vault.isReady && progress.isLoaded && plans.isLoaded);
  /** The database, for the storages that are not in the progress store (the run of a unit, the star awards). */
  const database = (): VaultDatabase => {
    if (!vault.orm) throw new Error("the vault is not connected");
    return vault.orm;
  };

  return { ready, failure, database };
}
