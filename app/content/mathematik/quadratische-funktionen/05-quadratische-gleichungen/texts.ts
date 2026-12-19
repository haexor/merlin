/**
 * The words of unit 5 (Quadratische Gleichungen): the messages are in `de.json`, one tree for the unit,
 * its task types and their typical errors. The content files ask for them here by key.
 */
import { defineTexts } from "~/content/text";
import type { ErrorMatch } from "~/lib/checker/errors";
import de from "./de.json";
import en from "./en.json";

export const t = defineTexts({ de, en });

/** The three hints of a task type, `task.<id>.hint.1` to `.3`. */
export const hintsOf = (id: string): [string, string, string] => [t(`task.${id}.hint.1`), t(`task.${id}.hint.2`), t(`task.${id}.hint.3`)];

/** The label and the hint of a typical error, `error.<group>.<id>.label` and `.hint`. */
export const errorTexts = (group: string, id: string): ErrorMatch => ({ id, label: t(`error.${group}.${id}.label`), hint: t(`error.${group}.${id}.hint`) });
