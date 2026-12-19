/**
 * The curriculum of Merlin for Mathematik in Klasse 9 at the Gymnasium in Sachsen (plan-format.md
 * section 1). It orders the modules of the library into stages in the order of the official curriculum;
 * the hours are its guide values. Stages without a module say "kommt noch" on the route until their
 * modules exist. The modules are named by their id: `normalparabel-verschieben` and
 * `quadratische-gleichungen-loesen` are the two units of the topic "Quadratische Funktionen".
 *
 * The link in `curriculumRef` leads to the curriculum database of Sachsen, not yet to the exact page of
 * the curriculum; a person sets that and the stages against the official text before the plan is
 * released (tasks T084).
 */
import { PLAN_FORMAT, type Plan } from "~/content/curriculum";
import { localized } from "~/content/text";
import { t } from "./sn-gym-9-mathe/texts";

export const plan: Plan = localized(() => ({
  format: PLAN_FORMAT,
  id: "sn-gym-9-mathe",
  version: 1,
  title: t("title"),
  license: "CC-BY-SA-4.0",
  context: {
    subject: "mathematik",
    region: "sachsen",
    schoolType: "gymnasium",
    grade: 9,
    curriculumRef: "https://www.schulportal.sachsen.de/lplandb/",
  },
  stages: [
    { title: t("stage.functions"), hours: 48, modules: ["normalparabel-verschieben", "quadratische-gleichungen-loesen"] },
    { title: t("stage.circles"), hours: 8, modules: [] },
    { title: t("stage.triangles"), hours: 32, modules: [] },
    { title: t("stage.data"), hours: 12, modules: [] },
    { title: t("stage.connect"), hours: 4, modules: [] },
    {
      title: t("stage.choice"),
      modules: [],
      choices: [
        { title: t("choice.golden"), modules: [] },
        { title: t("choice.pythagoras"), modules: [] },
        { title: t("choice.blueprints"), modules: [] },
      ],
    },
  ],
}));
