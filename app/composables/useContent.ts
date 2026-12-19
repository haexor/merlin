import { computed } from "vue";
import { contentIn } from "~/content";

/** The content with its texts in the language of the app; it follows the language when that changes. */
export function useContent() {
  const { locale } = useI18n();
  return computed(() => contentIn(locale.value));
}
