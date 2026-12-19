/**
 * The route of the current plan, put together from the stores: the plan, what the record says about
 * its skills, which repetitions are due. The rules are pure functions (`app/lib/plan`,
 * `app/lib/schedule`); this reads the clock once and hands them what they need. The route changes when
 * the record does, so after a module or a check it shows the new "Du bist hier" without a reload.
 */
import { computed } from "vue";
import type { Plan } from "~/content/curriculum";
import type { Library } from "~/lib/plan/graph";
import { skillProgressOf } from "~/lib/plan/progress";
import { route as routeOf } from "~/lib/plan/route";
import { localDay } from "~/lib/schedule/days";
import { DEFAULT_INTERVALS, dueSkills } from "~/lib/schedule/repetition";
import { usePlansStore } from "~/stores/plans";
import { useProgressStore } from "~/stores/progress";

export function usePlanRoute() {
  const content = useContent();
  const plans = usePlansStore();
  const progress = useProgressStore();
  const today = localDay(Date.now());

  const library = computed<Library>(() => ({ skills: content.value.topics.flatMap((topic) => topic.skills), units: content.value.units }));
  const skillOfUnit = (unitId: string): string | undefined => content.value.allUnits.find((unit) => unit.id === unitId)?.skillId;

  const skills = computed(() => skillProgressOf({ awards: progress.awards, attempts: progress.attempts, runs: progress.runs, skillOfUnit }));
  const due = computed(() => {
    const stars = new Map([...skills.value].map(([skill, own]) => [skill, own.stars]));
    return dueSkills(stars, progress.attempts, plans.settings.repetitionIntervals ?? DEFAULT_INTERVALS, today);
  });
  const current = computed(() => {
    const entry = plans.current;
    if (entry?.origin !== "merlin") return entry;
    return { ...entry, plan: content.value.plans.find((candidate) => candidate.id === entry.plan.id) ?? entry.plan };
  });
  const route = computed(() => (current.value ? routeOf(current.value.plan, library.value, skills.value, due.value, plans.choicesOf(current.value.plan.id)) : null));

  /** The title of a skill or a module, for texts that name them. */
  const skillTitle = (id: string): string => content.value.topics.flatMap((topic) => topic.skills).find((skill) => skill.id === id)?.title ?? id;
  const unitTitle = (id: string): string => content.value.units.find((unit) => unit.id === id)?.title ?? id;

  /** How many skills a plan has on its main line and how many of them are worked out, for the cards of the plans. */
  const summaryOf = (plan: Plan): { skills: number; worked: number } => {
    const stages = routeOf(plan, library.value, skills.value, [], plans.choicesOf(plan.id)).stages;
    return { skills: stages.reduce((sum, stage) => sum + stage.skills, 0), worked: stages.reduce((sum, stage) => sum + stage.worked, 0) };
  };

  return { summaryOf, library, skills, due, current, route, today, skillTitle, unitTitle };
}
