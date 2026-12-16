/**
 * The topic "Quadratische Funktionen" for Klasse 9 at the Gymnasium in Sachsen: its areas and the
 * criteria for the stars of each area (data-model.md section 1). Only the first and the fifth area
 * have a unit so far; the others follow with their units (FR-005).
 */
import type { Topic } from "~/content/schema";

export const topic: Topic = {
  id: "quadratische-funktionen",
  title: "Quadratische Funktionen",
  subject: "mathematik",
  region: "sachsen",
  grade: 9,
  areas: [
    {
      id: "normalparabel-verschieben",
      title: "Normalparabel verschieben",
      order: 1,
      // ★1: the final recall of the unit passed. ★2: two free tasks without help. ★3 needs a repetition
      // one day later; ★4 and ★5 need three deepening tasks each (they come with the later phases).
      starCriteria: { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
      goals: [{ id: "normalparabel-verschieben", title: "Die Normalparabel verschieben und ihren Scheitelpunkt angeben" }],
    },
    {
      id: "quadratische-gleichungen",
      title: "Quadratische Gleichungen",
      order: 5,
      starCriteria: { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
      goals: [{ id: "quadratische-gleichungen-loesen", title: "Quadratische Gleichungen mit Sonderfällen und der p-q-Formel lösen und die Zahl der Lösungen aus D ablesen" }],
    },
  ],
};
