/**
 * Passing plans on over the vault (contracts/share.md): the contacts, the channels to other vaults and the
 * files come from `client` of the vault; what is done with them is in `lib/plan/share.ts`. An answer that
 * is not a plan goes to the plans store as the incoming plan, where `PlanPreview` shows it.
 */
import { computed } from "vue";
import type { ContactSummary } from "@haex-space/vault-sdk";
import type { Plan } from "~/content/curriculum";
import { exportFile, importFile, sendPlan, type Library, type SendReport } from "~/lib/plan/share";
import { usePlansStore } from "~/stores/plans";

const CONTACT_LIMIT = 200;

export function useSharing() {
  const nuxtApp = useNuxtApp();
  const content = useContent();
  const plans = usePlansStore();

  const library = computed<Library>(() => ({ units: content.value.units }));
  const client = () => {
    const vault = nuxtApp.$haexVault;
    if (!vault) throw new Error("the vault is not available");
    return vault.client;
  };

  /** The contacts the vault lets Merlin read; `denied` when it does not. Nothing is kept. */
  async function contacts(): Promise<{ list: ContactSummary[]; denied: boolean }> {
    try {
      return { list: await client().contacts.searchAsync("", CONTACT_LIMIT), denied: false };
    } catch {
      return { list: [], denied: true };
    }
  }

  const send = (plan: Plan, contactIds: readonly string[], report: (report: SendReport) => void): Promise<() => void> => sendPlan(client().peers, plan, contactIds, report);
  const saveFile = (plan: Plan): Promise<boolean> => exportFile(client().filesystem, plan);

  /** A plan file the student chooses; what is in it goes to the plans store to be looked at. */
  async function openFile(): Promise<void> {
    plans.offer(await importFile(client().filesystem, library.value));
  }

  return { library, contacts, send, saveFile, openFile };
}
