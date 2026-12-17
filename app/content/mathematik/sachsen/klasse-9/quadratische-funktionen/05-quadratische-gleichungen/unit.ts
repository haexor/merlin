/**
 * Unit 5 of the topic: quadratische Gleichungen lösen. One goal: solve x² = c and the equation with
 * x factored out, and solve x² + px + q = 0 with the p-q formula, reading from D how many solutions
 * there are. The unit is carried by one realistic context, a thrown ball; the same idea comes back in
 * a second context (a garden bed) and in the abstract. The notation is the one of the notes
 * (FR-006): D = (p/2)² − q, x₁ and x₂, L = {…}; the abc-Formel (Mitternachtsformel) is named where
 * it comes up. There is no plus-minus sign: the two solutions are written as two lines.
 *
 * The unit stays unreleased until an adult has read the explanations (spec assumption 2). The notes
 * the unit was made from say, in one place, "Ist D ≤ 0, gibt es gar keine Lösung", which contradicts
 * the line before it; this unit teaches D < 0 (task T066, point (1) of the assumptions).
 */
import type { Unit } from "~/content/schema";
import { GOAL } from "./equations";

export const unit: Unit = {
  id: "quadratische-gleichungen-loesen",
  goalId: GOAL,
  title: "Quadratische Gleichungen lösen",
  estimatedMinutes: 18,
  intro: {
    hook: "Wirfst du einen Ball, fliegt er in einem Bogen. Wo er wieder auf dem Boden landet, kannst du ausrechnen. Dafür brauchst du quadratische Gleichungen.",
    goals: [
      "Du löst Gleichungen wie $x^2 = 25$ und $x^2 + 6x = 0$.",
      "Du löst auch Gleichungen wie $x^2 - 4x - 5 = 0$ mit einer Formel, der p-q-Formel.",
      "Du siehst schon vor dem Rechnen, ob eine solche Gleichung keine, eine oder zwei Lösungen hat.",
    ],
    prior: "Du kannst einfache Gleichungen umformen, zum Beispiel $x + 3 = 5$, und du kennst die Normalparabel $y = x^2$.",
  },
  application: {
    question:
      "Beim Basketball muss der Ball von oben durch den Ring in 3,05 m Höhe. Setzt man $y = 3,05$ in die Gleichung der Wurfbahn ein, hat sie zwei Lösungen. Welche gehört zum Korb, und woran erkennst du das? Die Szene zeigt einen Freiwurf.",
    answer:
      "Der Ball fliegt zweimal durch die Höhe 3,05 m: auf dem Weg nach oben und auf dem Weg nach unten. Beim Freiwurf der Szene sind das etwa $x₁ = 0,7$ und $x₂ = 4,2$. Der Ring ist etwa 4,2 m entfernt, und der Ball muss von oben hineinfallen. Also gehört die größere Lösung zum Korb, die kleinere liegt noch auf dem Weg nach oben.",
    scene: { id: "throw", view: "freethrow", params: { peak: 4, distance: 4.225 } },
  },
  released: false,
  contexts: [
    {
      id: "wurf",
      scenario: "Ein Ball wird geworfen. Seine Bahn ist die Parabel $y = -x^2 + 6x$. Dabei ist x der Weg in Metern und y die Höhe in Metern.",
      values: {},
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
      prompt: "Ein Ball fliegt auf der Bahn $y = -x^2 + 6x$. Wo trifft er wieder auf den Boden? Überlege, welche Gleichung du dafür lösen musst. Denk kurz nach, dann schau nach.",
      reveal: "Am Boden ist $y = 0$, also gilt $-x^2 + 6x = 0$. Gleichungen mit $x^2$ heißen quadratische Gleichungen. Wie du sie löst, hängt von ihrer Form ab.",
    },
    {
      kind: "theory",
      steps: [
        {
          id: "ziel",
          contextId: "wurf",
          text: "Der Ball trifft den Boden dort, wo $y = 0$ ist. Gesucht sind also die Zahlen $x$ mit $-x^2 + 6x = 0$. Die Zahlen, die die Gleichung wahr machen, bilden die Lösungsmenge $L$.",
        },
        {
          id: "ausklammern",
          contextId: "wurf",
          text: "In beiden Summanden steckt ein $x$: $x(-x + 6) = 0$. Ein Produkt ist null, wenn ein Faktor null ist. Also gilt $x₁ = 0$ (der Abwurf) oder $-x + 6 = 0$, das heißt $x₂ = 6$. Die Lösungsmenge ist $L = {0; 6}$.",
        },
        {
          id: "rein-quadratisch",
          text: "Fehlt der Summand mit $x$, bleibt $x^2$ und eine Zahl: $x^2 - 16 = 0$ gibt $x^2 = 16$. Zwei Zahlen haben das Quadrat 16: $x₁ = 4$ und $x₂ = -4$. Beim Wurzelziehen gehören immer beide Vorzeichen zur Lösung: $L = {-4; 4}$.",
        },
        {
          id: "erkunden",
          text: "Zu $x^2 + px + q = 0$ gehört die Parabel $y = x^2 + px + q$. Ihre Schnittpunkte mit der x-Achse sind die Lösungen der Gleichung. Schätze zuerst, dann probiere mit d und e aus.",
          exploration: {
            kind: "parabola",
            variant: "shift",
            initial: { d: -3, e: -4 },
            predictionPrompt:
              "Eine Parabel $y = (x + d)^2 + e$ schneidet die x-Achse bei $x = 1$ und $x = 5$. Ihr tiefster Punkt liegt 4 Einheiten unter der x-Achse. Wo liegt ihr Scheitelpunkt? Die Parabel ist symmetrisch.",
          },
        },
        {
          id: "p-q-formel",
          text: "Für $x^2 + px + q = 0$ berechnest du zuerst $D = (p/2)^2 - q$. Die Lösungen sind $x₁ = -p/2 + √D$ und $x₂ = -p/2 - √D$. Beispiel: $x^2 - 6x + 5 = 0$ hat $p = -6$ und $q = 5$, also $D = 4$, $x₁ = 5$ und $x₂ = 1$.",
        },
        {
          id: "diskriminante",
          text: "$D$ nennt man die Diskriminante. Bei $D > 0$ gibt es zwei Lösungen, bei $D = 0$ genau eine, nämlich $x = -p/2$, und bei $D < 0$ keine, also $L = {}$. Aus einer negativen Zahl lässt sich keine Wurzel ziehen.",
        },
        {
          id: "beet-beispiel",
          contextId: "beet",
          text: "Mit der Breite $x$ gilt $x(x + 2) = 35$, also $x^2 + 2x - 35 = 0$. Mit $p = 2$ und $q = -35$ ist $D = 36$, und es folgt $x₁ = 5$ und $x₂ = -7$. Eine Breite ist nicht negativ, also ist das Beet 5 m breit.",
        },
        {
          id: "allgemein",
          abstract: true,
          text: "Ohne Zusammenhang: Eine quadratische Gleichung $x^2 + px + q = 0$ hat höchstens zwei Lösungen. Wie viele es sind, zeigt $D = (p/2)^2 - q$. Die Lösungen liegen symmetrisch um $-p/2$.",
        },
        {
          id: "andere-namen",
          text: "Für $ax^2 + bx + c = 0$ gibt es die abc-Formel, auch Mitternachtsformel genannt. Sie liefert dieselben Lösungen. Für $a = 1$ gilt $b^2 - 4ac = 4D$. Hier üben wir die p-q-Formel.",
        },
      ],
    },
    {
      kind: "workedExample",
      lines: [
        { text: "Gegeben: $x^2 - 6x + 5 = 0$", reason: "Die Gleichung hat die Form $x^2 + px + q = 0$ mit $p = -6$ und $q = 5$. Das Minus gehört zu $p$." },
        { text: "$D = (-6/2)^2 - 5$", reason: "Erst $p$ halbieren, dann quadrieren, dann $q$ abziehen. Man setzt $p$ und $q$ mit ihrem Vorzeichen ein." },
        { text: "$D = 4$", reason: "Es ist $D > 0$, also gibt es zwei Lösungen, und die Wurzel $√4 = 2$ lässt sich ziehen." },
        { text: "$x₁ = 3 + √4$ und $x₂ = 3 - √4$", reason: "Aus $-p/2 + √D$ und $-p/2 - √D$: Wegen $p = -6$ ist $-p/2 = 3$." },
        { text: "$x₁ = 5$ und $x₂ = 1$", reason: "Die Wurzel ist 2, also $3 + 2$ und $3 - 2$. Jedes Vorzeichen gibt eine Lösung." },
        { text: "$L = {1; 5}$", reason: "Beide Lösungen gehören in die Lösungsmenge." },
        { text: "Probe für $x = 5$: $5^2 - 6 * 5 + 5 = 0$", reason: "Das Einsetzen in die Gleichung zeigt, dass die Zahl wirklich eine Lösung ist: $25 - 30 + 5 = 0$." },
      ],
    },
    { kind: "guidedPractice", taskTypeIds: ["quadgl-pq-werte", "quadgl-pq-formel"] },
    { kind: "freePractice", taskTypeIds: ["quadgl-rein", "quadgl-ausklammern", "quadgl-beet", "quadgl-anzahl-loesungen"] },
    {
      kind: "finalRecall",
      taskTypeIds: ["quadgl-rein", "quadgl-pq-formel", "quadgl-anzahl-loesungen"],
      requiredCorrect: 2,
    },
  ],
};
