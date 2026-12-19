import { watch } from "vue";
import { setContentLanguage } from "~/content/text";

/**
 * Keeps the language of the content, the words that a task builds when it is drawn, with the
 * language of the app, which the vault sets (stores/haexvault.ts).
 */
export default defineNuxtPlugin((nuxtApp) => {
  watch(() => nuxtApp.$i18n.locale.value, (code) => setContentLanguage(code), { immediate: true });
});
