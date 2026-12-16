<!--
  The layout of a unit, a repetition and the topic check (DESIGN.md section 5). Regions: `toolbar`
  (the way out of the unit and where the student is), `header` (phase bar, Merlin), the main area (default slot: the thought or the task), `visual` (the
  picture) and `footer` (help, check, continue).

  From `split` the main area and the visual sit side by side, below it one over the other with the
  visual first; from `wide` the main area gets more room. Below `md` the compact view of haex-ui
  applies, and controls grow for a finger as well (`pointer: coarse`).

  A layout gets only its default slot from a page. A page with the regions turns the layout off in
  its meta (`layout: false`) and writes `<NuxtLayout name="lesson">` with the named slots itself.
-->
<template>
  <div class="flex h-screen w-screen flex-col bg-background text-foreground pointer-coarse:[&_button]:min-h-11" data-testid="lesson-layout">
    <header class="border-b border-border bg-card">
      <div v-if="$slots.toolbar" class="border-b border-border px-3 py-2">
        <div class="mx-auto flex w-full max-w-6xl items-center gap-3">
          <slot name="toolbar" />
        </div>
      </div>
      <div class="p-3">
        <div class="mx-auto flex w-full max-w-6xl items-center gap-3">
          <slot name="header" />
        </div>
      </div>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto grid w-full max-w-6xl gap-3 px-4 py-6 split:grid-cols-2 split:py-12 wide:grid-cols-3">
        <main :class="$slots.visual ? 'wide:col-span-2' : 'split:col-span-full mx-auto w-full max-w-4xl'" class="order-2 flex min-w-0 flex-col gap-6 split:order-1">
          <slot />
        </main>
        <aside v-if="$slots.visual" class="order-1 flex min-w-0 flex-col gap-3 split:order-2">
          <slot name="visual" />
        </aside>
      </div>
    </div>

    <footer class="border-t border-border bg-card p-3">
      <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <slot name="footer" />
      </div>
    </footer>
  </div>
</template>
