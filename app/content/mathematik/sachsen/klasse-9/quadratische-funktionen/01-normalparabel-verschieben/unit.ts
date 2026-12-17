/**
 * Unit 1 of the topic: the normal parabola shifted. One goal: from the term y = (x + d)² + e read
 * the vertex S(−d | e) and, the other way round, write the term for a shift. The notation is the one
 * of the student's notes (FR-006); the other common one is named in the last theory step.
 *
 * The context is a hollow in a skatepark; its scale is in skatepark.ts. The scene "throw" is not
 * used here: its parabola opens downwards, this one upwards. A later unit with the factor a and the
 * reflection can take it up (a throw is y = −a·(x − xs)² + ys).
 *
 * The unit stays unreleased until an adult has read the explanations (spec assumption 2).
 */
import type { Unit } from "~/content/schema";
import { PLAN } from "./skatepark";

export const unit: Unit = {
  id: "normalparabel-verschieben",
  goalId: "normalparabel-verschieben",
  title: "Normalparabel verschieben",
  estimatedMinutes: 13,
  intro: {
    hook: "Im Skatepark liegt eine Mulde, in der man Schwung holt: Ihren tiefsten Punkt siehst du auf einen Blick. Wie findest du ihn, wenn du nur die Gleichung der Mulde kennst, ohne Zeichnung?",
    goals: [
      "Du liest an einem Term wie $y = (x - 3)^2 + 1$ ab, wo der tiefste Punkt der Parabel liegt.",
      "Du schreibst zu einer verschobenen Parabel den passenden Term.",
    ],
    prior: "Du kennst die Normalparabel $y = x^2$ und Punkte im Koordinatensystem.",
  },
  application: {
    question: `Du planst im Skatepark eine neue Mulde mit der Form der Normalparabel (waagerecht 1 Einheit = ${PLAN.metresPerUnitX} m, senkrecht 1 Einheit = ${PLAN.metresPerUnitY} m). Ihr tiefster Punkt soll 6 m weiter rechts und 2 m tiefer liegen als der Ursprung deines Plans. Wie lautet die Gleichung der Mulde?`,
    answer: `6 m sind waagerecht ${6 / PLAN.metresPerUnitX} Einheiten, 2 m sind senkrecht ${2 / PLAN.metresPerUnitY} Einheiten. Der Scheitelpunkt ist also $S(${6 / PLAN.metresPerUnitX} | -${2 / PLAN.metresPerUnitY})$, und die Gleichung lautet $y = (x - ${6 / PLAN.metresPerUnitX})^2 - ${2 / PLAN.metresPerUnitY}$. Wer den Scheitelpunkt kennt, kennt die Lage der ganzen Mulde.`,
  },
  released: false,
  contexts: [
    {
      id: "kugelbahn",
      scenario: "In einem Spiel rollt eine Kugel durch ein Tal. Sein Querschnitt ist die Normalparabel $y = x^2$. Eine Einheit ist eine Kachel.",
      values: {},
    },
    {
      id: "skatepark",
      scenario: `Im Plan eines Skateparks ist der Querschnitt einer Mulde die Normalparabel $y = x^2$. Eine Einheit ist waagerecht ${PLAN.metresPerUnitX} m, senkrecht ${PLAN.metresPerUnitY} m. So ist die Mulde ${2 * PLAN.metresPerUnitX} m breit und ${PLAN.metresPerUnitY} m tief (angenommene Maße).`,
      values: {},
    },
  ],
  phases: [
    {
      kind: "activation",
      prompt: "Stell dir die Normalparabel $y = x^2$ als Tal vor. Wo liegt ihr tiefster Punkt, und warum wird kein y-Wert kleiner als 0? Denk kurz nach, dann schau nach.",
      reveal: "Der tiefste Punkt ist $S(0 | 0)$. Ein Quadrat ist nie negativ, und bei $x = 0$ ist es genau 0. Genau diesen Punkt verschieben wir gleich.",
    },
    {
      kind: "theory",
      steps: [
        {
          id: "tal",
          contextId: "kugelbahn",
          text: "Die Kugel rollt in einem Tal, das aussieht wie die Normalparabel $y = x^2$. Der tiefste Punkt heißt Scheitelpunkt, hier ist es $S(0 | 0)$.",
        },
        {
          id: "gleiche-form",
          contextId: "kugelbahn",
          text: "Das Tal wird an eine andere Stelle gesetzt, aber nicht verformt. Die Form bleibt, nur der Scheitelpunkt wandert. Wer ihn kennt, kennt die Lage der ganzen Parabel.",
        },
        {
          id: "senkrecht",
          text: "Nach oben oder unten verschieben ändert jeden y-Wert um dieselbe Zahl: $y = x^2 + e$. Bei $e = 2$ liegt der Scheitelpunkt bei $S(0 | 2)$, bei $e = -3$ bei $S(0 | -3)$.",
        },
        {
          id: "erkunden",
          text: "Jetzt zur Verschiebung nach links und rechts. Sie steckt in der Klammer: $y = (x + d)^2$. Schätze zuerst, dann probiere mit d und e aus.",
          exploration: {
            kind: "parabola",
            variant: "shift",
            initial: { d: 3, e: 1 },
            predictionPrompt: "Wohin liegt der Scheitelpunkt der Parabel $y = (x + 3)^2 + 1$? Sag es voraus: nach links oder rechts, nach oben oder unten, und um wie viel.",
          },
        },
        {
          id: "klammer-warum",
          text: "Warum zieht das $+3$ in der Klammer nach links? Die Klammer $(x + 3)$ ist null bei $x = -3$, denn $(-3 + 3)^2 = 0$. Dort ist das Quadrat am kleinsten. Das Vorzeichen dreht sich um.",
        },
        {
          id: "merksatz",
          text: "Merksatz: Die Parabel $y = (x + d)^2 + e$ ist die Normalparabel, verschoben um $-d$ in x-Richtung und um $e$ in y-Richtung. Ihr Scheitelpunkt ist $S(-d | e)$. Man nennt das die Scheitelpunktform.",
        },
        {
          id: "skatepark-beispiel",
          contextId: "skatepark",
          text: `Dieselbe Idee im Skatepark: Eine zweite Mulde liegt 4 Einheiten (${4 * PLAN.metresPerUnitX} m) weiter rechts und 1 Einheit (${PLAN.metresPerUnitY} m) tiefer. Ihr Scheitelpunkt ist $S(4 | -1)$, also $-d = 4$ und $e = -1$. Die Gleichung ist $y = (x - 4)^2 - 1$.`,
        },
        {
          id: "allgemein",
          abstract: true,
          text: "Ohne Zusammenhang: Aus $y = x^2$ wird $y = (x + d)^2 + e$. Der Scheitelpunkt wandert von $S(0 | 0)$ nach $S(-d | e)$. In der Klammer steht das Gegenteil der Verschiebung, hinten die Verschiebung selbst.",
        },
        {
          id: "andere-schreibweise",
          text: "Manche Bücher schreiben $y = (x - d)^2 + e$. Dann ist der Scheitelpunkt $S(d | e)$. Es ist dieselbe Parabel, nur mit umgekehrtem Vorzeichen bei d. Prüfe immer, welche Schreibweise gerade gilt.",
        },
      ],
    },
    {
      kind: "workedExample",
      lines: [
        { text: "Gegeben: $y = (x + 4)^2 - 1$", reason: "Verglichen mit $y = (x + d)^2 + e$ ist hier $d = 4$ und $e = -1$." },
        { text: "Die Klammer ist null bei $x + 4 = 0$, also bei $x = -4$", reason: "Dort liegt der tiefste Punkt, also die x-Koordinate des Scheitelpunkts. Sie ist $-d$." },
        { text: "Dort ist der Wert $(-4 + 4)^2 - 1 = -1$", reason: "Die Klammer ist 0, übrig bleibt nur die Zahl am Ende. Das ist die y-Koordinate und gleich $e$." },
        { text: "Der Scheitelpunkt ist $S(-4 | -1)$", reason: "Erst die x-Koordinate, dann die y-Koordinate, wie in $S(-d | e)$." },
        { text: "Die Parabel liegt 4 Einheiten links und 1 Einheit unterhalb der Normalparabel", reason: "Die Koordinaten des Scheitelpunkts zeigen die Verschiebung: $-4$ heißt nach links, $-1$ heißt nach unten." },
      ],
    },
    { kind: "guidedPractice", taskTypeIds: ["normalparabel-richtung", "normalparabel-scheitelpunkt-ablesen"] },
    { kind: "freePractice", taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm"] },
    {
      kind: "finalRecall",
      taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm", "normalparabel-richtung"],
      requiredCorrect: 2,
    },
  ],
};
