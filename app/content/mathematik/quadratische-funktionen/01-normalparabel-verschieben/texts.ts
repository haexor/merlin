/** The words of unit 1, from the message files next to it (the way content asks for words: see ~/content/text). */
import { defineTexts } from "~/content/text";
import de from "./de.json";
import en from "./en.json";

export const t = defineTexts({ de, en });
