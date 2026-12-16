/**
 * Whether motion is allowed (FR-036, SC-016): the switch in the settings and the system setting
 * "reduce motion" are read here and decided by `app/lib/motion/useMotion.ts`. The stylesheet knows
 * both ways as well: it sets the durations to zero for the system setting and for the class
 * `motion-off` on the root element, so even a transition that is not asked for stays still.
 *
 * The switch is shared by every user of the composable. Saving it in the settings table comes with
 * the settings (user story 5); until then it is on at the start of every run.
 */
import { useMediaQuery } from "@vueuse/core";
import { computed, ref, watchEffect } from "vue";
import { motionAllowed } from "~/lib/motion/useMotion";

export const MOTION_OFF_CLASS = "motion-off";

const animationsEnabled = ref(true);

/** For tests: the switch back to its start. */
export const resetMotionSwitch = (): void => {
  animationsEnabled.value = true;
};

/** Put the class the stylesheet reads on an element, or take it off. */
export function applyMotionClass(root: { classList: { toggle(name: string, force: boolean): unknown } }, enabled: boolean): void {
  root.classList.toggle(MOTION_OFF_CLASS, !enabled);
}

export function useMotion() {
  const systemReducesMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const allowed = computed(() => motionAllowed({ animationsEnabled: animationsEnabled.value, systemReducesMotion: systemReducesMotion.value }));
  if (typeof document !== "undefined") watchEffect(() => applyMotionClass(document.documentElement, animationsEnabled.value));
  return { allowed, animationsEnabled };
}
