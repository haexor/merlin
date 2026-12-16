import { toast } from "vue-sonner";

/**
 * Connects to the vault as soon as the window is up: migrations, database, and the theme and
 * language the vault sends. A failure is shown with its reason, so the person can try again.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:mounted", () => {
    useHaexVaultStore()
      .initializeAsync()
      .catch((error: unknown) => {
        toast.error(nuxtApp.$i18n.t("errors.vaultStart"), {
          description: error instanceof Error ? error.message : String(error),
        });
      });
  });
});
