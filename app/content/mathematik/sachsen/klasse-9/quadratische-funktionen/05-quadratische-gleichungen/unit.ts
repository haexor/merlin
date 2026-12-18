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
 * The unit stays unreleased until an adult has read the explanations (spec assumption 2). The notes
 * the unit was made from say, in one place, "Ist D ≤ 0, gibt es gar keine Lösung", which contradicts
 * the line before it; this unit teaches D < 0 (task T066, point (1) of the assumptions).
 */
import type { Unit } from "~/content/schema";
import { GOAL } from "./equations";
import { decimal, GOAL_BALL_HEIGHT, GOAL_DISTANCE, heightEquation, KICK, KICK_SCENE, landingEquation, pathTerm, peakOf } from "./kick";

const path = pathTerm(KICK);
const landing = landingEquation(KICK);
const half = KICK.s / 2;
/** The solutions of the equation for the height of the ball at the goal: on the way up and on the way down. */
const spread = Math.sqrt(half ** 2 - KICK.m * GOAL_BALL_HEIGHT);
const peak = decimal(peakOf(KICK));
/** A height above the highest point, to show D < 0. */
const TOO_HIGH = 4;
const dAt = (height: number): number => half ** 2 - KICK.m * height;

export const unit: Unit = {
  id: "quadratische-gleichungen-loesen",
  goalId: GOAL,
  title: "Quadratische Gleichungen lösen",
  estimatedMinutes: 20,
  intro: {
    lead: "Ein geschossener Ball fliegt im Bogen, und dieser Bogen ist eine Parabel. Wo der Ball landet und wann er eine bestimmte Höhe hat, findest du, wenn du eine quadratische Gleichung löst. Hier lernst du, wie das geht und warum die Formel stimmt.",
    hook: `Merlin schießt einen Freistoß aus etwa ${GOAL_DISTANCE} m Entfernung. Wo landet der Ball, und an welchen Stellen ist er genau ${GOAL_BALL_HEIGHT} m hoch?`,
    goals: [
      "Du rechnest aus, wo ein geschossener Ball landet und wo er eine bestimmte Höhe hat.",
      "Du löst Gleichungen wie $x^2 = 25$ und $x^2 + 6x = 0$.",
      "Du löst auch Gleichungen wie $x^2 - 4x - 5 = 0$ mit einer festen Lösungsformel.",
      "Du erklärst, woher diese Formel kommt.",
      "Du siehst vor dem Rechnen, ob es keine, eine oder zwei Lösungen gibt.",
    ],
    prior: "Du kannst Gleichungen umformen, zum Beispiel $x + 3 = 5$, und du kennst die Normalparabel $y = x^2$.",
    scene: KICK_SCENE,
  },
  application: {
    question:
      "Beim Basketball muss der Ball von oben durch den Ring in 3,05 m Höhe. Setzt du $y = 3,05$ in die Gleichung der Wurfbahn ein, kommen zwei Lösungen heraus. Welche gehört zum Korb, und woran siehst du das? Die Szene zeigt einen Freiwurf.",
    answer:
      "Der Ball fliegt zweimal durch die Höhe 3,05 m: auf dem Weg nach oben und auf dem Weg nach unten. Beim Freiwurf der Szene sind das etwa $x₁ = 0,7$ und $x₂ = 4,2$. Der Ring ist etwa 4,2 m entfernt, und der Ball muss von oben hineinfallen. Also gehört die größere Lösung zum Korb, die kleinere liegt noch auf dem Weg nach oben.",
    scene: { id: "throw", view: "freethrow", params: { peak: 4, distance: 4.225 } },
  },
  released: false,
  contexts: [
    {
      id: "wurf",
      scenario: `Merlin schießt einen Freistoß, das Tor ist etwa ${GOAL_DISTANCE} m entfernt. Die Bahn des Balls ist $y = ${path}$ (x: Weg, y: Höhe, in Metern).`,
      assumptions: "Der Ball zählt als Punkt, es gibt keinen Luftwiderstand. Der Abstand zum Tor ist angenommen, die Regeln geben für einen Freistoß keinen vor.",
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
      scenario: "Ein rechteckiges Beet ist 2 m länger als breit und hat eine Fläche von 35 m². Die Breite in Metern nennen wir $x$.",
      values: {},
    },
  ],
  phases: [
    {
      kind: "activation",
      prompt: `Merlins Freistoß fliegt auf der Bahn $y = ${path}$ (x: Weg in Metern, y: Höhe in Metern). Welche Gleichung musst du lösen, um zu finden, wo der Ball landet?`,
      choice: {
        correctId: "boden",
        options: [
          { id: "boden", text: `$${path} = 0$` },
          { id: "start", text: "$x = 0$", why: "Bei $x = 0$ steht der Ball vor dem Schuss. Dort fliegt er los, gelandet ist er da noch nicht." },
          { id: "spitze", text: `$${path} = ${peak}$`, why: `Das ist die höchste Höhe des Balls, ${peak} m. Dort ist er in der Luft und landet nicht.` },
        ],
      },
      reveal: `Am Boden ist $y = 0$, also gilt $${path} = 0$. Eine Gleichung mit $x^2$ heißt quadratische Gleichung. Wie du sie löst, hängt von ihrer Form ab.`,
    },
    {
      kind: "theory",
      steps: [
        {
          id: "ziel",
          contextId: "wurf",
          text: `Der Ball landet dort, wo $y = 0$ ist. Gesucht sind also die Zahlen $x$ mit $${path} = 0$. Mal ${KICK.m} fallen die Kommazahlen weg: $${landing}$. Alle Zahlen, die passen, bilden die Lösungsmenge $L$.`,
        },
        {
          id: "ausklammern",
          contextId: "wurf",
          text: `In beiden Summanden steckt ein $x$. Klammere es aus: $x(-x + ${KICK.s}) = 0$. Ein Produkt ist null, wenn ein Faktor null ist. Also gilt $x₁ = 0$ (der Schuss) oder $x₂ = ${KICK.s}$. Der Ball landet nach ${KICK.s} m, es ist $L = {0; ${KICK.s}}$.`,
        },
        {
          id: "rein-quadratisch",
          text: "Fehlt der Summand mit $x$, bleibt $x^2$ und eine Zahl: $x^2 - 16 = 0$ gibt $x^2 = 16$. Zwei Zahlen haben das Quadrat 16: $x₁ = 4$ und $x₂ = -4$, denn $(-4)^2 = 16$. Beim Wurzelziehen gehören immer beide Vorzeichen dazu: $L = {-4; 4}$.",
        },
        {
          id: "erkunden",
          text: "Zu $x^2 + px + q = 0$ gehört die Parabel $y = x^2 + px + q$. Ihre Schnittpunkte mit der x-Achse sind die Lösungen. Probier mit d und e aus, wie sich die Parabel verschiebt.",
          exploration: {
            kind: "parabola",
            variant: "shift",
            initial: { d: -3, e: -4 },
            challenge:
              "Stell die Regler so ein, dass die Parabel die x-Achse bei $x = 1$ und $x = 5$ schneidet. Ihr tiefster Punkt liegt dabei 4 Einheiten unter der x-Achse. Die Parabel ist symmetrisch, das hilft dir.",
          },
        },
        {
          id: "quadrat-bauen",
          role: "origin",
          text: "Kannst du nichts ausklammern, wie bei $x^2 - 6x + 5 = 0$, hilft ein Trick: Mach aus dem Anfang ein Quadrat: $(x - 3)^2 = x^2 - 6x + 9$. Dir fehlt die 9. Du addierst sie und ziehst sie gleich wieder ab. Das ändert nichts.",
        },
        {
          id: "aufloesen",
          text: "Dann steht da $(x - 3)^2 - 9 + 5 = 0$, also $(x - 3)^2 = 4$. Wurzelziehen gibt $x - 3 = 2$ oder $x - 3 = -2$, das heißt $x₁ = 5$ und $x₂ = 1$. Diesen Trick nennt man quadratische Ergänzung. Die 9 ist $(-6/2)^2$: die Hälfte von $p$, quadriert.",
        },
        {
          id: "p-q-formel",
          text: "Mit jedem $p$ und $q$ geht das genauso. Daraus entsteht die p-q-Formel für $x^2 + px + q = 0$: erst $D = (p/2)^2 - q$, dann $x₁ = -p/2 + √D$ und $x₂ = -p/2 - √D$. Bei $x^2 - 6x + 5 = 0$ ist $p = -6$ und $q = 5$, also $D = 4$, $x₁ = 5$ und $x₂ = 1$. Wie eben.",
        },
        {
          id: "hoehe",
          contextId: "wurf",
          text: `Die Höhe ${GOAL_BALL_HEIGHT} m erreicht der Ball, wenn gilt $${path} = ${GOAL_BALL_HEIGHT}$. Mal $-${KICK.m}$ und alles auf eine Seite: $${heightEquation(KICK, GOAL_BALL_HEIGHT)}$. Mit $p = -${KICK.s}$, $q = ${KICK.m * GOAL_BALL_HEIGHT}$ und $D = ${dAt(GOAL_BALL_HEIGHT)}$ folgt $x₁ = ${half - spread}$ und $x₂ = ${half + spread}$. Bei ${half - spread} m steigt der Ball durch diese Höhe, bei ${half + spread} m sinkt er hindurch: Dort ist das Tor.`,
        },
        {
          id: "diskriminante",
          text: "$D$ steht unter der Wurzel und heißt Diskriminante. Bei $D > 0$ gibt es zwei Lösungen, denn $+√D$ und $-√D$ sind verschieden. Bei $D = 0$ gibt es genau eine, nämlich $x = -p/2$. Bei $D < 0$ gibt es keine, denn aus einer negativen Zahl lässt sich keine Wurzel ziehen: $L = {}$.",
        },
        {
          id: "hoechster-punkt",
          contextId: "wurf",
          text: `Im höchsten Punkt, bei $x = ${half}$, ist der Ball ${peak} m hoch. Dazu passt $${heightEquation(KICK, peakOf(KICK))}$ mit $D = ${dAt(peakOf(KICK))}$: genau eine Lösung, denn höher kommt der Ball nie. Für ${TOO_HIGH} m ist $D = ${dAt(TOO_HIGH)}$. Wegen $D < 0$ ist $L = {}$.`,
        },
        {
          id: "beet-beispiel",
          contextId: "beet",
          text: "Aus $x(x + 2) = 35$ wird $x^2 + 2x - 35 = 0$. Mit $p = 2$ und $q = -35$ ist $D = 36$, also $x₁ = 5$ und $x₂ = -7$. Eine Breite ist nicht negativ. Das Beet ist also 5 m breit.",
        },
        {
          id: "allgemein",
          abstract: true,
          text: "Ohne Zusammenhang: Eine quadratische Gleichung $x^2 + px + q = 0$ hat höchstens zwei Lösungen. Wie viele es sind, zeigt $D = (p/2)^2 - q$. Die Lösungen liegen symmetrisch um $-p/2$.",
        },
        {
          id: "grenze",
          role: "limit",
          text: "Die p-q-Formel gilt, wenn vor $x^2$ keine Zahl steht. Steht dort eine, teilst du erst durch sie. Es gibt auch die abc-Formel für $ax^2 + bx + c = 0$, die Mitternachtsformel. Sie liefert dieselben Lösungen.",
        },
      ],
    },
    {
      kind: "workedExample",
      lines: [
        { text: "Aufgabe: Löse $x^2 - 6x + 5 = 0$.", reason: "Die Gleichung hat die Form $x^2 + px + q = 0$ mit $p = -6$ und $q = 5$. Das Minus gehört zu $p$." },
        { text: "$D = (-6/2)^2 - 5$", reason: "Erst $p$ halbieren, dann quadrieren, dann $q$ abziehen. Du setzt $p$ und $q$ mit ihrem Vorzeichen ein." },
        { text: "$D = 4$", reason: "Es ist $D > 0$, also gibt es zwei Lösungen, und die Wurzel $√4 = 2$ lässt sich ziehen." },
        { text: "$x₁ = 3 + √4$ und $x₂ = 3 - √4$", reason: "Aus $-p/2 + √D$ und $-p/2 - √D$: Wegen $p = -6$ ist $-p/2 = 3$." },
        { text: "$x₁ = 5$ und $x₂ = 1$", reason: "Die Wurzel ist 2, also $3 + 2$ und $3 - 2$. Jedes Vorzeichen gibt eine Lösung." },
        { text: "$L = {1; 5}$", reason: "Beide Lösungen gehören in die Lösungsmenge." },
        { text: "Probe für $x = 5$: $5^2 - 6 * 5 + 5 = 0$", reason: "Das Einsetzen zeigt, dass die Zahl wirklich eine Lösung ist: $25 - 30 + 5 = 0$." },
      ],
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
