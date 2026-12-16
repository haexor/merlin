<!--
  The standard layout (DESIGN.md section 5): one column that scrolls in the window, with the maximum
  width of the content. For the overview of the topic and the settings.
-->
<template>
  <div class="h-screen w-screen overflow-y-auto bg-background text-foreground pointer-coarse:[&_button]:min-h-11" data-testid="default-layout">
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-3 p-3">
      <slot />
    </div>
  </div>
</template>
