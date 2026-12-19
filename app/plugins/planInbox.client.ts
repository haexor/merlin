import { watch } from "vue";
import { receive } from "~/lib/plan/share";
import { contentIn } from "~/content";
import { useHaexVaultStore } from "~/stores/haexvault";
import { usePlansStore } from "~/stores/plans";

/**
 * Listens for plans that contacts send (contracts/share.md section 2). The vault asks the student
 * itself and tells Merlin only when it was accepted; what arrives goes to the plans store, where the
 * preview shows it. Merlin keeps no queue: an invitation that comes while it is closed is the vault's.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:mounted", () => {
    const vaultApp = nuxtApp.$haexVault;
    if (!vaultApp) return;
    const vault = useHaexVaultStore();
    let listening = false;
    watch(
      () => vault.isReady,
      (ready) => {
        if (!ready || listening) return;
        listening = true;
        const plans = usePlansStore();
        const peers = vaultApp.client.peers;
        peers.on("channel-opened", (event) => {
          const library = { units: contentIn(nuxtApp.$i18n.locale.value).units };
          void receive(peers, event, library).then((received) => plans.offer(received));
        });
      },
      { immediate: true },
    );
  });
});
