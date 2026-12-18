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
import { PLAN } from "./skatepark";

export const unit: Unit = {
  id: "normalparabel-verschieben",
  goalId: "normalparabel-verschieben",
  title: "Normalparabel verschieben",
  estimatedMinutes: 14,
  intro: {
    lead: "Ein geworfener Ball und ein Wasserstrahl fliegen im Bogen, und dieser Bogen heißt Parabel. Der Querschnitt einer Half Pipe hat dieselbe Form, nur nach oben offen. Mit einer kurzen Gleichung beschreibst du so eine Kurve genau, zum Beispiel, wo ihr tiefster Punkt liegt.",
    figure: { kind: "arcs", items: ["ball", "jet", "halfpipe"] },
    hook: "Im Skatepark stehen zwei gleiche Half Pipes, die zweite weiter rechts und tiefer. Wie sagst du das mit einer Gleichung?",
    questionFigure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }, { d: 4, e: -1 }] },
    goals: [
      "Du liest an $y = (x - 3)^2 + 1$ ab, wo der tiefste Punkt liegt.",
      "Du schreibst zu einer verschobenen Parabel die Gleichung auf.",
      "Du erklärst, warum in der Klammer das Gegenteil steht.",
    ],
    prior: "Du kennst die Normalparabel $y = x^2$ und Punkte im Koordinatensystem.",
  },
  application: {
    question: `Du zeichnest eine dritte Half Pipe in den Plan (eine Einheit im Plan ist ${PLAN.metresPerUnitX} m breit und ${PLAN.metresPerUnitY} m hoch). Ihr tiefster Punkt soll 6 m weiter rechts und 2 m tiefer liegen als der Ursprung. Wie lautet ihre Gleichung?`,
    answer: `6 m sind ${6 / PLAN.metresPerUnitX} Einheiten nach rechts, 2 m sind ${2 / PLAN.metresPerUnitY} Einheiten nach unten. Der Scheitelpunkt ist $S(${6 / PLAN.metresPerUnitX} | -${2 / PLAN.metresPerUnitY})$, die Gleichung ist $y = (x - ${6 / PLAN.metresPerUnitX})^2 - ${2 / PLAN.metresPerUnitY}$. Zur Probe: Bei $x = ${6 / PLAN.metresPerUnitX}$ ist die Klammer null.`,
  },
  released: false,
  contexts: [
    {
      id: "halfpipe",
      scenario: "Zurück zur Half Pipe aus dem Einstieg. Ihr Querschnitt ist die Normalparabel $y = x^2$.",
      figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }] },
      values: {},
    },
    {
      id: "skatepark",
      scenario: `Im Plan eines Skateparks ist der Querschnitt einer Half Pipe die Normalparabel $y = x^2$. Wir nehmen an: Eine Einheit ist waagerecht ${PLAN.metresPerUnitX} m, senkrecht ${PLAN.metresPerUnitY} m. Dann ist die Half Pipe ${2 * PLAN.metresPerUnitX} m breit und ${PLAN.metresPerUnitY} m tief.`,
      figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }, { d: 4, e: -1 }] },
      values: {},
    },
  ],
  phases: [
    {
      kind: "activation",
      prompt: "Die Normalparabel $y = x^2$ ist wie eine Half Pipe. Wo liegt ihr tiefster Punkt? Setz im Kopf ein paar x-Werte ein, dann wähle.",
      choice: {
        correctId: "ursprung",
        options: [
          { id: "ursprung", text: "$S(0 | 0)$" },
          { id: "unten", text: "$S(0 | -1)$", why: "Dafür müsste $x^2$ irgendwo $-1$ ergeben. Ein Quadrat ist aber nie negativ." },
          { id: "seite", text: "$S(1 | 0)$", why: "Bei $x = 1$ ist $x^2 = 1$ und nicht $0$. Die $0$ kommt bei $x = 0$ heraus." },
          { id: "keiner", text: "Sie hat keinen tiefsten Punkt", why: "Nach unten geht sie nie weiter, denn $y$ ist immer $0$ oder größer. Nur nach oben wird sie immer steiler." },
        ],
      },
      reveal: "Bei $x = 0$ ist $x^2 = 0$, und ein Quadrat ist nie negativ. Darum wird kein y-Wert kleiner als 0, und der tiefste Punkt ist $S(0 | 0)$. Genau den schieben wir gleich.",
    },
    {
      kind: "theory",
      steps: [
        {
          id: "tal",
          contextId: "halfpipe",
          text: "Ihr tiefster Punkt heißt Scheitelpunkt, hier $S(0 | 0)$. Stellst du die Half Pipe woanders hin, bleibt die Form. Nur der Scheitelpunkt wandert.",
        },
        {
          id: "senkrecht",
          text: "Schieben wir erst nur nach oben oder unten. Dann ändert sich jeder y-Wert um dieselbe Zahl: $y = x^2 + e$. Bei $e = 2$ ist der Scheitelpunkt $S(0 | 2)$, bei $e = -3$ ist er $S(0 | -3)$.",
          exploration: {
            kind: "parabola",
            variant: "vertical",
            initial: { d: 0, e: -3 },
            challenge: "Schieb den Regler an der y-Achse, bis der tiefste Punkt bei $S(0 | -3)$ liegt. Was fällt dir an der Zahl e auf?",
          },
        },
        {
          id: "erkunden",
          text: "Jetzt nach links und rechts. Das steckt in der Klammer: $y = (x + d)^2$. Schieb die Regler und schau, was mit der Parabel passiert.",
          exploration: {
            kind: "parabola",
            variant: "shift",
            initial: { d: 3, e: 1 },
            challenge: "Stell die Regler so ein, dass der tiefste Punkt bei $S(-3 | 1)$ liegt. Was fällt dir bei d auf?",
          },
        },
        {
          id: "klammer-warum",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          role: "origin",
          text: "Warum zieht das $+3$ nach links? Frag dich, wann die Klammer null ist: $(x + 3)$ ist null bei $x = -3$. Dort ist das Quadrat am kleinsten, denn unter null geht es nie. Also steht in der Klammer das Gegenteil der Verschiebung.",
        },
        {
          id: "pruefen",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          text: "Probe: Setz $x = -3$ ein. Dann ist $(-3 + 3)^2 + 1 = 1$. Der tiefste Punkt von $y = (x + 3)^2 + 1$ ist also wirklich $S(-3 | 1)$. Mach diese Probe, wenn du beim Vorzeichen unsicher bist.",
        },
        {
          id: "merksatz",
          figure: { kind: "hollow", setting: "halfpipe", shifts: [{ d: -3, e: 1 }] },
          text: "Merksatz: Die Parabel $y = (x + d)^2 + e$ ist die Normalparabel, verschoben um $-d$ in x-Richtung und um $e$ in y-Richtung. Ihr Scheitelpunkt ist $S(-d | e)$. Man nennt das die Scheitelpunktform.",
        },
        {
          id: "skatepark-beispiel",
          contextId: "skatepark",
          text: `Dieselbe Idee im Skatepark: Eine zweite Half Pipe liegt 4 Einheiten (${4 * PLAN.metresPerUnitX} m) weiter rechts und 1 Einheit (${PLAN.metresPerUnitY} m) tiefer. Ihr Scheitelpunkt ist $S(4 | -1)$, also $-d = 4$ und $e = -1$. Die Gleichung ist $y = (x - 4)^2 - 1$.`,
        },
        {
          id: "allgemein",
          abstract: true,
          text: "Ohne Zusammenhang: Aus $y = x^2$ wird $y = (x + d)^2 + e$. Der Scheitelpunkt wandert von $S(0 | 0)$ nach $S(-d | e)$. In der Klammer steht das Gegenteil der Verschiebung, hinten die Verschiebung selbst.",
        },
        {
          id: "grenze",
          role: "limit",
          text: "Das gilt, solange vor der Klammer keine Zahl steht. Steht dort eine andere Zahl, wird die Parabel zusätzlich gestreckt oder gestaucht. Das kommt in einer späteren Einheit.",
        },
        {
          id: "andere-schreibweise",
          text: "Manche Bücher schreiben $y = (x - d)^2 + e$. Dann ist der Scheitelpunkt $S(d | e)$. Es ist dieselbe Parabel, nur steht das Vorzeichen anders. Schau also nach, welche Schreibweise gerade gilt.",
        },
      ],
    },
    {
      kind: "workedExample",
      lines: [
        { text: "Aufgabe: Wo liegt der tiefste Punkt von $y = (x + 4)^2 - 1$?", reason: "Wir vergleichen mit $y = (x + d)^2 + e$. Hier ist $d = 4$ und $e = -1$." },
        { text: "Wann ist die Klammer null? Bei $x + 4 = 0$, also bei $x = -4$.", reason: "Dort ist das Quadrat am kleinsten. Das ist die x-Koordinate des Scheitelpunkts, also $-d$." },
        { text: "Wie groß ist y dort? $(-4 + 4)^2 - 1 = -1$.", reason: "Die Klammer ist 0, übrig bleibt die Zahl am Ende. Das ist die y-Koordinate, also $e$." },
        { text: "Der Scheitelpunkt ist $S(-4 | -1)$.", reason: "Erst x, dann y, so wie in $S(-d | e)$." },
        { text: "Die Parabel liegt 4 Einheiten links und 1 Einheit unter der Normalparabel.", reason: "$-4$ heißt nach links, $-1$ heißt nach unten. So liest du die Verschiebung am Scheitelpunkt ab." },
      ],
    },
    { kind: "guidedPractice", taskTypeIds: ["normalparabel-richtung", "normalparabel-scheitelpunkt-ablesen"] },
    { kind: "freePractice", taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm", "normalparabel-begruendung"] },
    {
      kind: "finalRecall",
      taskTypeIds: ["normalparabel-scheitelpunkt-ablesen", "normalparabel-funktionsterm", "normalparabel-richtung"],
      requiredCorrect: 2,
    },
  ],
};
