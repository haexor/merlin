/**
 * The days until the date of a plan (FR-020 to FR-022, research.md R8). Pure: today and the date are
 * parameters, and the result depends only on what is open, so a new date or a missed day simply gives a
 * new distribution from today on: nothing done is reset, and a day that was missed is never made up or
 * shown as a backlog. The amount of a day follows the goal of the day in modules (one, two, or none for
 * "only repetition"); the due repetitions go on today; the stage checks go on the last day before the
 * date. When the days do not suffice the result says `tight` and proposes an order that begins with the
 * placement test and takes skills with fewer stars first. It never counts down and never warns.
 */
import type { DailyGoal } from "~/lib/progress/vocabulary";
import { addDays, daysBetween } from "~/lib/schedule/days";
import { progressOf, type SkillProgress } from "./progress";
import type { Route, Station } from "./route";

/** How many new modules a day takes for each goal of the day. */
export const MODULES_PER_DAY: Readonly<Record<DailyGoal, number>> = { repetition_only: 0, one_unit: 1, two_units: 2 };

export interface Day {
  readonly day: string;
  /** New modules, and the stage checks on the last day. */
  readonly stations: readonly Station[];
  /** The skills to repeat that day. */
  readonly repetitions: readonly string[];
}

export interface DayPlan {
  readonly days: readonly Day[];
  /** The days do not suffice for the open modules. */
  readonly tight: boolean;
  /** The modules in the order they are taken: the plan's, or the proposal when `tight`. */
  readonly order: readonly Station[];
  /** Begin with the placement test (only proposed when `tight`). */
  readonly startWithPlacement: boolean;
  /** Open modules that found no day. */
  readonly unplaced: readonly Station[];
}

export interface DistributeInput {
  readonly route: Route;
  readonly goal: DailyGoal;
  /** The skills whose repetition is due. */
  readonly due: readonly string[];
  readonly progress: ReadonlyMap<string, SkillProgress>;
  readonly today: string;
  /** The date of the plan: the work is done by the day before. */
  readonly date: string;
}

export function distribute(input: DistributeInput): DayPlan {
  const stations = input.route.stages.flatMap((stage) => stage.stations);
  const open = stations.filter((station) => station.kind === "module" && station.state !== "done" && station.state !== "missing");
  const checks = stations.filter((station) => station.kind === "check" && station.state !== "done");

  const count = Math.max(0, daysBetween(input.today, input.date));
  const days = Array.from({ length: count }, (_, index) => addDays(input.today, index));
  const perDay = MODULES_PER_DAY[input.goal];
  // The last day belongs to the checks when there is more than one day.
  const moduleDays = checks.length > 0 && days.length > 1 ? days.length - 1 : days.length;
  const capacity = moduleDays * perDay;
  const tight = open.length > capacity;

  const stars = (station: Station): number => (station.skillId ? progressOf(input.progress, station.skillId).stars : 0);
  const order = tight ? open.map((station, index) => ({ station, index })).sort((left, right) => stars(left.station) - stars(right.station) || left.index - right.index).map((entry) => entry.station) : open;

  const placed = order.slice(0, capacity);
  const plan: Day[] = days.map((day, index) => ({
    day,
    stations: [...placed.slice(index * perDay, (index + 1) * perDay), ...(index === days.length - 1 ? checks : [])],
    repetitions: index === 0 ? input.due : [],
  }));

  return { days: plan, tight, order, startWithPlacement: tight, unplaced: order.slice(capacity) };
}
