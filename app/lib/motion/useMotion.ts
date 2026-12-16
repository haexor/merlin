/**
 * Whether motion is allowed (FR-036, SC-016): the switch in the settings must be on and the system
 * setting "reduce motion" must not apply. Either one turns it off. The composable
 * `app/composables/useMotion.ts` reads the two inputs; this is only the decision.
 */
export interface MotionInputs {
  /** The switch in the settings (`settings.animations_enabled`). */
  readonly animationsEnabled: boolean;
  /** The system setting `prefers-reduced-motion: reduce`. */
  readonly systemReducesMotion: boolean;
}

export const motionAllowed = ({ animationsEnabled, systemReducesMotion }: MotionInputs): boolean => animationsEnabled && !systemReducesMotion;
