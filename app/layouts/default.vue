<!--
  The standard layout (DESIGN.md section 5): one column that scrolls in the window, with the maximum
  width of the content. For the route, the choice of plans, the progress and the settings. A page can fill
  the region `aside` (the stages of the route): from the width `wide` it stands next to the content, below
  that it folds in above it. Without an `aside` the layout is as it was.
-->
<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <div class="h-screen w-screen overflow-y-auto bg-background text-foreground pointer-coarse:[&_button]:min-h-11" data-testid="default-layout">
    <div :class="['mx-auto flex w-full flex-col gap-3 p-3', $slots.aside ? 'max-w-3xl wide:grid wide:max-w-6xl wide:grid-cols-3 wide:items-start' : 'max-w-3xl']">
      <ShadcnCollapsible v-if="$slots.aside" class="wide:hidden" data-testid="aside-folded">
        <ShadcnCollapsibleTrigger as-child>
          <ShadcnButton type="button" variant="secondary" size="sm">{{ t("layout.aside") }}</ShadcnButton>
        </ShadcnCollapsibleTrigger>
        <ShadcnCollapsibleContent class="mt-2"><slot name="aside" /></ShadcnCollapsibleContent>
      </ShadcnCollapsible>
      <div :class="['flex min-w-0 flex-col gap-3', $slots.aside && 'wide:col-span-2']"><slot /></div>
      <aside v-if="$slots.aside" class="hidden wide:block" data-testid="aside"><slot name="aside" /></aside>
    </div>
  </div>
</template>
