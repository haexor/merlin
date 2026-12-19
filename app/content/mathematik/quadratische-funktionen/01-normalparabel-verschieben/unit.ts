/**
 * Unit 1 of the topic: the normal parabola shifted. One goal: from the term y = (x + d)² + e read
 * the vertex S(−d | e) and, the other way round, write the term for a shift. The notation is the one
 * of the student's notes (FR-006); the other common one is named in the last theory step.
 *
 * The context is a half pipe in a skatepark (we assume its cross-section is a parabola); its scale
 * is in skatepark.ts. The scene "throw" is not used here: its parabola opens downwards, this one
 * upwards. A later unit with the factor a and the reflection can take it up (a throw is
 * y = −a·(x − xs)² + ys).
 *
 * The goal is understanding (FR-047, DESIGN.md section 11): the problem comes first, the bracket's
 * sign is derived from "when is the bracket zero", the student checks with a test value, and the
 * limit of the rule (the factor in front of the bracket) is named.
 *
 * The unit stays unreleased until an adult has read the explanations (spec assumption 2).
 */
import type { Unit } from "~/content/schema";
import { localized } from "~/content/text";
import { PLAN } from "./skatepark";
import { t } from "./texts";

export const unit: Unit = localized(() => ({
  id: "normalparabel-verschieben",
  skillId: "normalparabel-verschieben",
  kind: "concept",
  version: 1,
  publisher: "merlin",
  license: "CC-BY-SA-4.0",
  title: t("title"),
  estimatedMinutes: 14,
  intro: {
    lead: t("intro.lead"),
    figure: { kind: "arcs", items: ["ball", "jet", "halfpipe"] },
    hook: t("intro.hook"),
    questionFigure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }, { d: 4, e: -1 }] },
    goals: [t("intro.goal1"), t("intro.goal2"), t("intro.goal3")],
    prior: t("intro.prior"),
  },
  application: {
    question: t("application.question", { mx: PLAN.metresPerUnitX, my: PLAN.metresPerUnitY }),
    answer: t("application.answer", { right: 6 / PLAN.metresPerUnitX, down: 2 / PLAN.metresPerUnitY }),
  },
  released: false,
  contexts: [
    {
      id: "halfpipe",
      scenario: t("context.halfpipe.scenario"),
      figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }] },
      values: {},
    },
    {
      id: "skatepark",
      scenario: t("context.skatepark.scenario", { mx: PLAN.metresPerUnitX, my: PLAN.metresPerUnitY, width: 2 * PLAN.metresPerUnitX, depth: PLAN.metresPerUnitY }),
      figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }, { d: 4, e: -1 }] },
      values: {},
    },
  ],
  phases: [
    {
      kind: "activation",
      prompt: t("activation.prompt"),
      choice: {
        correctId: "ursprung",
        options: [
          { id: "ursprung", text: t("activation.ursprung.text") },
          { id: "unten", text: t("activation.below.text"), why: t("activation.below.why") },
          { id: "seite", text: t("activation.seite.text"), why: t("activation.seite.why") },
          { id: "keiner", text: t("activation.keiner.text"), why: t("activation.keiner.why") },
        ],
      },
      reveal: t("activation.reveal"),
    },
    {
      kind: "theory",
      steps: [
        { id: "tal", contextId: "halfpipe", formula: "$y = x^2$", text: t("theory.tal.text") },
        {
          id: "senkrecht",
          text: t("theory.senkrecht.text"),
          exploration: { kind: "parabola", variant: "vertical", initial: { d: 0, e: -3 }, challenge: t("theory.senkrecht.challenge") },
        },
        {
          id: "erkunden",
          text: t("theory.erkunden.text"),
          exploration: { kind: "parabola", variant: "shift", initial: { d: 3, e: 1 }, challenge: t("theory.erkunden.challenge") },
        },
        {
          id: "klammer-warum",
          formula: "$y = (x + 3)^2 + 1$",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          role: "origin",
          text: t("theory.klammer-warum.text"),
        },
        {
          id: "pruefen",
          formula: "$y = (x + 3)^2 + 1$",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          text: t("theory.pruefen.text"),
        },
        {
          id: "merksatz",
          role: "rule",
          formula: "$y = (x + d)^2 + e$",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          text: t("theory.merksatz.text"),
        },
        {
          id: "skatepark-beispiel",
          contextId: "skatepark",
          text: t("theory.skatepark-beispiel.text", { metresRight: 4 * PLAN.metresPerUnitX, metresDown: PLAN.metresPerUnitY }),
        },
        { id: "allgemein", abstract: true, formula: "$y = (x + d)^2 + e$", text: t("theory.allgemein.text") },
        { id: "grenze", role: "limit", text: t("theory.grenze.text") },
        { id: "andere-schreibweise", text: t("theory.andere-schreibweise.text") },
      ],
    },
    {
      kind: "workedExample",
      lines: [1, 2, 3, 4, 5].map((n) => ({ text: t(`workedExample.line${n}.text`), reason: t(`workedExample.line${n}.reason`) })),
    },
    { kind: "guidedPractice", taskTypeIds: ["normalparabel-richtung", "normalparabel-scheitelpunkt-ablesen"] },
    { kind: "freePractice", taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm", "normalparabel-begruendung"] },
    {
      kind: "finalRecall",
      taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm", "normalparabel-richtung"],
      requiredCorrect: 2,
    },
  ],
}));
