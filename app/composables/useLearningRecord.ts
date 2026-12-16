/**
 * The learning record over the vault: when the vault is ready, the progress store is connected to the
 * attempts and the star awards in its database. Pages ask `ready` before they read or write; a failure
 * to connect is kept as text, so a page can say why nothing is saved.
 */
import { computed, ref, watch } from "vue";
import { vaultAttempts, vaultStarAwards, type VaultDatabase } from "~/lib/progress/vaultStorage";
import { useHaexVaultStore } from "~/stores/haexvault";
import { useProgressStore } from "~/stores/progress";

export function useLearningRecord() {
  const vault = useHaexVaultStore();
  const progress = useProgressStore();
  const failure = ref<string | null>(null);

  watch(
    () => vault.isReady,
    async (isReady) => {
      if (!isReady || progress.isLoaded || !vault.orm) return;
      const orm = vault.orm;
      try {
        await progress.connect({ attempts: vaultAttempts(orm), starAwards: vaultStarAwards(orm) });
      } catch (error) {
        failure.value = error instanceof Error ? error.message : String(error);
      }
    },
    { immediate: true },
  );

  const ready = computed(() => vault.isReady && progress.isLoaded);
  /** The database, for the storages that are not in the progress store (the run of a unit, the star awards). */
  const database = (): VaultDatabase => {
    if (!vault.orm) throw new Error("the vault is not connected");
    return vault.orm;
  };

  return { ready, failure, database };
}
