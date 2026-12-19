<!--
  Choose the contacts a plan goes to (DESIGN.md section 4, `ContactPicker`): a search field and a list
  with the name and the organization of each contact, several can be chosen. The contacts come from the
  vault and are not kept. When the vault does not let Merlin read the contacts, a calm note says so
  instead of the list.
-->
<script setup lang="ts">
import type { ContactSummary } from "@haex-space/vault-sdk";

defineProps<{ contacts: readonly Pick<ContactSummary, "id" | "displayName" | "organization">[]; denied: boolean }>();
const selected = defineModel<string[]>("selected", { required: true });
const { t } = useI18n();
</script>

<template>
  <ShadcnAlert v-if="denied" data-testid="contacts-denied">
    <ShadcnAlertDescription>{{ t("share.contactsDenied") }}</ShadcnAlertDescription>
  </ShadcnAlert>
  <ShadcnCommand v-else v-model="selected" multiple class="rounded-lg border border-border" data-testid="contact-picker">
    <ShadcnCommandInput :placeholder="t('share.search')" />
    <ShadcnCommandList>
      <ShadcnCommandEmpty>{{ t("share.noContact") }}</ShadcnCommandEmpty>
      <ShadcnCommandGroup>
        <ShadcnCommandItem v-for="contact in contacts" :key="contact.id" :value="contact.id" class="data-[state=checked]:bg-primary/10" :data-testid="`contact-${contact.id}`">
          <span class="flex-1">{{ contact.displayName }}</span>
          <span v-if="contact.organization" class="text-xs text-muted-foreground">{{ contact.organization }}</span>
          <span v-if="selected.includes(contact.id)" class="text-xs">{{ t("share.chosen") }}</span>
        </ShadcnCommandItem>
      </ShadcnCommandGroup>
    </ShadcnCommandList>
  </ShadcnCommand>
</template>
