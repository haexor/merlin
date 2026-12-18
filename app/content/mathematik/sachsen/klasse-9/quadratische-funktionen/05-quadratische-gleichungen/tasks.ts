/**
 * The task types of unit 5, Quadratische Gleichungen: the ways of solving with a solution path, then
 * the numbers p, q and D, the number of solutions and a reason for "no solution" (FR-047). The notation is the one of the notes
 * (FR-006): D = (p/2)² − q, L = {…}, x₁ and x₂. No solution is for D < 0; D = 0 has one.
 */
import type { TaskType } from "~/content/schema";
import { countingTypes } from "./counting";
import { pathTypes } from "./paths";
import { warum } from "./reasoning";

export const taskTypes: readonly TaskType[] = [...pathTypes, ...countingTypes, warum];
