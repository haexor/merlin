/** The scenes the app has. A content file refers to one by its id (app/content/schema.ts, `scene`). */
import type { SceneEntry } from "./contract";
import { throwEntry } from "./throwScene";

export const scenes: readonly SceneEntry[] = [throwEntry];

export const sceneById = (id: string): SceneEntry | undefined => scenes.find((entry) => entry.contract.id === id);
