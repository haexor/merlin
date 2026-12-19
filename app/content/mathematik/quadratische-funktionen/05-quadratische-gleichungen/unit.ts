/**
 * Unit 5 of the topic: quadratische Gleichungen lösen. One goal: solve x² = c and the equation with
 * x factored out, and solve x² + px + q = 0 with the p-q formula, reading from D how many solutions
 * there are. The unit is carried by one realistic context, a free kick in football, shown by the
 * scene "throw" (the ball is a point, there is no air resistance); the same idea comes back in a
 * second context (a garden bed) and in the abstract. The numbers of the kick are in kick.ts, and
 * unit.scene.test.ts holds the text against the scene. The application question at the end turns to
 * basketball: the same scene, a free throw. The notation is the one of the notes (FR-006):
 * D = (p/2)² − q, x₁ and x₂, L = {…}; the abc-Formel (Mitternachtsformel) is named where it comes
 * up. There is no plus-minus sign: the two solutions are written as two lines.
 *
 * The goal is understanding (FR-047, DESIGN.md section 11): the p-q formula is not given but built
 * in front of the student, from the quadratic completion of one equation; the reason for each case
 * of D is said; the limit of the formula (a number in front of x²) is named. The model of the kick
 * (a point, no air resistance) is in `assumptions` of the context, for the review pages only.
 *
 * The words are in de.json (see texts.ts); this file holds the structure and the numbers.
 *
 * The unit stays unreleased until an adult has read the explanations (spec assumption 2). The notes
 * the unit was made from say, in one place, "Ist D ≤ 0, gibt es gar keine Lösung", which contradicts
 * the line before it; this unit teaches D < 0 (task T066, point (1) of the assumptions).
 */
import type { Unit } from "~/content/schema";
import { localized } from "~/content/text";
import { SKILL } from "./equations";
import { decimal, GOAL_BALL_HEIGHT, GOAL_DISTANCE, heightEquation, KICK, KICK_SCENE, landingEquation, pathTerm, peakOf } from "./kick";
import { t } from "./texts";

const landing = landingEquation(KICK);
const half = KICK.s / 2;
/** The solutions of the equation for the height of the ball at the goal: on the way up and on the way down. */
const spread = Math.sqrt(half ** 2 - KICK.m * GOAL_BALL_HEIGHT);
/** A height above the highest point, to show D < 0. */
const TOO_HIGH = 4;
const dAt = (height: number): number => half ** 2 - KICK.m * height;

export const unit: Unit = localized((): Unit => {
  // The path and its highest point are written with the decimal sign of the language.
  const path = pathTerm(KICK);
  const peak = decimal(peakOf(KICK));
  return {
    id: "quadratische-gleichungen-loesen",
    skillId: SKILL,
    kind: "procedure",
    version: 1,
    publisher: "merlin",
    license: "CC-BY-SA-4.0",
    title: t("unit.title"),
    estimatedMinutes: 20,
    intro: {
      lead: t("unit.intro.lead"),
      hook: t("unit.intro.hook", { distance: GOAL_DISTANCE, height: GOAL_BALL_HEIGHT }),
      goals: [1, 2, 3, 4, 5].map((number) => t(`unit.intro.goal.${number}`)),
      prior: t("unit.intro.prior"),
      scene: KICK_SCENE,
    },
    application: {
      question: t("unit.application.question"),
      answer: t("unit.application.answer"),
      scene: { id: "throw", view: "freethrow", params: { peak: 4, distance: 4.225 } },
    },
    released: false,
    contexts: [
      {
        id: "wurf",
        scenario: t("unit.context.wurf.scenario", { distance: GOAL_DISTANCE, path }),
        assumptions: t("unit.context.wurf.assumptions"),
        values: { goalHeight: 2.44, wallDistance: 9.15 },
        scene: KICK_SCENE,
        source: {
          title: "IFAB, Laws of the Game: Law 1 The Field of Play (goal 2.44 m high) and Law 13 Free Kicks (wall at least 9.15 m from the ball)",
          url: "https://www.theifab.com/laws/latest/the-field-of-play/",
          retrieved: "2026-12-17",
        },
      },
      {
        id: "beet",
        scenario: t("unit.context.beet.scenario"),
        values: {},
      },
    ],
    phases: [
      {
        kind: "activation",
        prompt: t("unit.activation.prompt", { path }),
        choice: {
          correctId: "boden",
          options: [
            { id: "boden", text: `$${path} = 0$` },
            { id: "start", text: "$x = 0$", why: t("unit.activation.start") },
            { id: "spitze", text: `$${path} = ${peak}$`, why: t("unit.activation.peak", { peak }) },
          ],
        },
        reveal: t("unit.activation.reveal", { path }),
      },
      {
        kind: "theory",
        steps: [
          { id: "ziel", contextId: "wurf", formula: `$${landing}$`, text: t("unit.theory.ziel", { path, m: KICK.m }) },
          { id: "ausklammern", contextId: "wurf", formula: `$x(-x + ${KICK.s}) = 0$`, text: t("unit.theory.ausklammern", { s: KICK.s }) },
          { id: "rein-quadratisch", text: t("unit.theory.rein-quadratisch") },
          {
            id: "erkunden",
            text: t("unit.theory.erkunden.text"),
            exploration: {
              kind: "parabola",
              variant: "shift",
              initial: { d: -3, e: -4 },
              challenge: t("unit.theory.erkunden.challenge"),
            },
          },
          { id: "quadrat-bauen", role: "origin", text: t("unit.theory.quadrat-bauen") },
          { id: "aufloesen", text: t("unit.theory.aufloesen") },
          { id: "p-und-q", formula: "$x^2 + px + q = 0$", text: t("unit.theory.p-und-q") },
          { id: "p-q-formel", formula: "$D = (p/2)^2 - q$", text: t("unit.theory.p-q-formel") },
          {
            id: "hoehe",
            contextId: "wurf",
            formula: `$${heightEquation(KICK, GOAL_BALL_HEIGHT)}$`,
            text: t("unit.theory.hoehe", {
              height: GOAL_BALL_HEIGHT,
              path,
              m: KICK.m,
              s: KICK.s,
              q: KICK.m * GOAL_BALL_HEIGHT,
              d: dAt(GOAL_BALL_HEIGHT),
              x1: half - spread,
              x2: half + spread,
            }),
          },
          { id: "diskriminante", text: t("unit.theory.diskriminante") },
          { id: "merksatz", role: "rule", formula: "$x^2 + px + q = 0$", text: t("unit.theory.merksatz") },
          {
            id: "hoechster-punkt",
            contextId: "wurf",
            text: t("unit.theory.hoechster-punkt", {
              half,
              peak,
              equation: heightEquation(KICK, peakOf(KICK)),
              d: dAt(peakOf(KICK)),
              tooHigh: TOO_HIGH,
              dTooHigh: dAt(TOO_HIGH),
            }),
          },
          { id: "beet-beispiel", contextId: "beet", formula: "$x^2 + 2x - 35 = 0$", text: t("unit.theory.beet-beispiel") },
          { id: "allgemein", abstract: true, text: t("unit.theory.allgemein") },
          { id: "grenze", role: "limit", text: t("unit.theory.grenze") },
        ],
      },
      {
        kind: "workedExample",
        lines: [1, 2, 3, 4, 5, 6, 7].map((number) => ({ text: t(`unit.example.${number}.text`), reason: t(`unit.example.${number}.reason`) })),
      },
      { kind: "guidedPractice", taskTypeIds: ["quadgl-pq-werte", "quadgl-pq-formel"] },
      { kind: "freePractice", taskTypeIds: ["quadgl-rein", "quadgl-ausklammern", "quadgl-beet", "quadgl-anzahl-loesungen", "quadgl-warum-keine-loesung"] },
      {
        kind: "finalRecall",
        taskTypeIds: ["quadgl-rein", "quadgl-pq-formel", "quadgl-anzahl-loesungen"],
        requiredCorrect: 2,
      },
    ],
  };
});
