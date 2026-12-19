/** The words of the topic, from the message file next to it (the way content asks for words: see ~/content/text). */
import { defineTexts } from "~/content/text";
import de from "./de.json";
import en from "./en.json";

export const t = defineTexts({ de, en });
