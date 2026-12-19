/**
 * The topic "Quadratische Funktionen" of the library: its skills and the criteria for the stars of
 * each skill (data-model.md section 1). The topic knows neither a region nor a grade; the curricula
 * under `app/content/lehrplaene/` say which module comes into which stage of which plan. A skill is
 * what used to be an area, and its id is the old id (research.md R1). Only two skills have a module
 * so far; the others follow with their modules.
 */
import type { Topic } from "~/content/schema";
import { localized } from "~/content/text";
import { t } from "./texts";

export const topic: Topic = localized(() => ({
  id: "quadratische-funktionen",
  title: t("title"),
  subject: "mathematik",
  skills: [
    {
      id: "normalparabel-verschieben",
      title: t("skill.normalparabel-verschieben.title"),
      requires: [],
      // ★1: the final recall of the module passed. ★2: two free tasks without help. ★3 needs a repetition
      // one day later; ★4 and ★5 need three deepening tasks each (they come with the later phases).
      starCriteria: { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
    },
    {
      id: "quadratische-gleichungen",
      title: t("skill.quadratische-gleichungen.title"),
      // Unit 5 only needs the standard parabola and rearranging equations; it builds the square itself (its "prior").
      requires: [],
      starCriteria: { recallUnits: 1, freeTasks: 2, repetitionAfterDays: 1, deepeningTasks: { star4: 3, star5: 3 } },
    },
  ],
}));
