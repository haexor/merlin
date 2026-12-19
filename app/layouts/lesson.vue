<!--
  The layout of a unit, a repetition and the topic check (DESIGN.md section 5). Regions: `toolbar` (a
  slim bar with the way out of the unit and the phases, only where the vault window has no header of its
  own for them), the main area (default slot: the thought or the task), `visual` (the picture) and
  `footer` (help, check, continue). There is no permanent header: the page is the content.

  From `split` the main area and the visual sit side by side, below it one over the other with the
  visual first, both half the width, so the picture is as large as the text; from `wide` the whole area is wider. Below `md` the compact view of haex-ui
  applies, and controls grow for a finger as well (`pointer: coarse`).

  A page can ask for `centered`: then the content sits in the middle of the free height, so a short
  thought with its picture does not hug the top edge and leave the rest of the screen empty.

  Nothing in a screen may move under the eyes of the person: the scroll area keeps the room of its scrollbar, and what appears later
  (the message of a check, a line of an input problem) has its room reserved before it appears.

  A layout gets only its default slot from a page. A page with the regions turns the layout off in
  its meta (`layout: false`) and writes `<NuxtLayout name="lesson">` with the named slots itself.
-->
<script setup lang="ts">
defineProps<{ centered?: boolean }>();
</script>

<template>
  <div class="flex h-screen w-screen flex-col bg-background text-foreground pointer-coarse:[&_button]:min-h-11" data-testid="lesson-layout">
    <header v-if="$slots.toolbar" class="border-b border-border bg-card px-3 py-1.5">
      <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-3 gap-y-1">
        <slot name="toolbar" />
      </div>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
      <div :class="['mx-auto grid w-full max-w-6xl gap-6 px-4 py-4 split:grid-cols-2 split:py-8 wide:max-w-7xl', centered ? 'min-h-full content-center items-center' : '']">
        <main :class="$slots.visual ? '' : 'split:col-span-full mx-auto w-full max-w-4xl'" class="order-2 flex min-w-0 flex-col gap-6 split:order-1">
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
