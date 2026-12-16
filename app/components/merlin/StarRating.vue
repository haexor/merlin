<!--
  The stars of a Stoffgebiet (DESIGN.md section 4, `StarRating`). Reached stars are filled in the
  role `star`, open ones are a quiet outline in `muted`; a missing star is never shown as a lack. The
  stars 4 and 5 are their own group "Vertiefung" and show only from the third star on (FR-034). A new
  star animates once, with the tokens of motion.css, and only when motion is allowed (FR-036).
-->
<script setup lang="ts">
import { Star as StarIcon } from "@lucide/vue";
import { computed } from "vue";
import { starSlots, type StarDisplay } from "~/lib/progress/stars";
import type { Star } from "~/lib/progress/vocabulary";

const props = withDefaults(defineProps<{ display: StarDisplay; variant?: "compact" | "detail"; newStar?: Star }>(), { variant: "compact", newStar: undefined });
const { t } = useI18n();
const { allowed } = useMotion();

const slots = computed(() => starSlots(props.display));
const basis = computed(() => slots.value.filter((slot) => slot.group === "basis"));
const deepening = computed(() => slots.value.filter((slot) => slot.group === "vertiefung"));
const label = computed(() => t("stars.summary", { count: props.display.earned.length }));
const pops = (star: Star): boolean => allowed.value && props.newStar === star;
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-3" role="img" :aria-label="label">
      <span class="flex items-center gap-1">
        <StarIcon v-for="slot in basis" :key="slot.star" :class="['size-5', slot.reached ? 'fill-star text-star' : 'text-muted-foreground', pops(slot.star) && 'star-new']" aria-hidden="true" />
      </span>
      <span v-if="deepening.length > 0" class="flex items-center gap-1" :title="t('stars.deepening')">
        <span class="text-xs text-muted-foreground">{{ t("stars.deepening") }}</span>
        <StarIcon v-for="slot in deepening" :key="slot.star" :class="['size-5', slot.reached ? 'fill-star text-star' : 'text-muted-foreground', pops(slot.star) && 'star-new']" aria-hidden="true" />
      </span>
    </div>
    <ul v-if="variant === 'detail'" class="flex flex-col gap-1 text-sm text-muted-foreground">
      <li v-for="slot in slots" :key="slot.star">{{ t(`stars.meaning.${slot.star}`) }}</li>
    </ul>
  </div>
</template>

<style scoped>
.star-new {
  animation: star-pop var(--motion-duration-long) var(--motion-ease-emphasized) 1;
}

@keyframes star-pop {
  from {
    transform: scale(0.4);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
