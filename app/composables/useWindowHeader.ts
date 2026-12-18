/**
 * Puts a description into the header of the vault window and passes on what the student does there
 * (haex-vault spec 090; DESIGN.md section 5). `applied` is `null` until the host has answered, `true`
 * when the host draws the header, and `false` when there is no host header (an older vault, or the
 * browser during development): then the page draws the same controls itself. The header goes with
 * the page: it is emptied when the page is left.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import type { HeaderDescription } from "@haex-space/vault-sdk";
import { actionOfEvent, type HeaderAction } from "~/lib/lesson/header";

export function useWindowHeader(description: Ref<HeaderDescription>, onAction: (action: HeaderAction) => void) {
  const nuxtApp = useNuxtApp();
  const applied = ref<boolean | null>(null);
  let stopListening: (() => void) | undefined;
  let stopWatching: (() => void) | undefined;

  const push = async (header: NonNullable<typeof nuxtApp.$haexVault>["client"]["header"]): Promise<void> => {
    try {
      applied.value = await header.set(description.value);
    } catch {
      applied.value = false;
    }
  };

  onMounted(() => {
    const header = nuxtApp.$haexVault?.client.header;
    if (!header) {
      applied.value = false;
      return;
    }
    stopListening = header.onEvent((event) => {
      const action = actionOfEvent(event);
      if (action) onAction(action);
    });
    stopWatching = watch(description, () => void push(header), { immediate: true, deep: true });
  });

  onBeforeUnmount(() => {
    stopWatching?.();
    stopListening?.();
    void nuxtApp.$haexVault?.client.header.set({}).catch(() => undefined);
  });

  /** Whether the page has to draw the way back and the phases itself. */
  const inPage = computed(() => applied.value === false);
  return { applied, inPage };
}
