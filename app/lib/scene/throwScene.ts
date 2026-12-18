/**
 * The scene "a throw becomes a parabola" (task T124): its contract, its two views and how a set of
 * values becomes the setup of the model in `throw.ts`. The values are in the language of the
 * mathematics units (the height of release, the highest point, the distance and the height of the
 * target); the angle and the speed are worked out from them and only shown.
 *
 * The views are one scene with two worlds: a free throw in basketball and a free kick in football.
 * Same mathematics, another context. The measures are from the rules of the sports, retrieved on
 * 2026-12-17, with the exceptions marked "unchecked" below.
 */
import { parseScene, type SceneEntry } from "./contract";
import { anchorOf, blendPose, jointsOf, poseAt, type Pose, type PoseKind } from "./puppet";
import { fitStage, type Box, type Fit, type Stage } from "./stage";
import { launchThrough, RELEASE_AT, stateAt, type Gate, type Obstacle, type Point, type ThrowSetup, type ThroughSolution } from "./throw";

export const THROW_ID = "throw";
export type ThrowAction = "throw" | "kick";

export interface ThrowValues {
  readonly h0: number;
  readonly peak: number;
  readonly distance: number;
  readonly targetHeight: number;
}

/** What a view sets besides the numbers: the figure, the target, the walls and the ball. */
interface ThrowWorld {
  readonly action: ThrowAction;
  readonly gateAt: (values: ThrowValues) => Gate;
  readonly obstacles: readonly Obstacle[];
  /** Half the width of the ball in m (from its circumference in the rules). */
  readonly ballRadius: number;
  /** The radius the ball is drawn with: larger than the true one where the picture is too small to see it. */
  readonly drawRadius: number;
}

export const WORLDS: Readonly<Record<string, ThrowWorld>> = {
  // Basketball (FIBA Official Basketball Rules 2024, rules and equipment): the ring's top edge is 3.05 m above the floor and its
  // inside diameter is 45 cm (at least 450, at most 459 mm); a size 7 ball has a circumference of 750 to 770 mm, so a radius of
  // about 12 cm. The free-throw line is 5.80 m from the inner edge of the end line and the centre of the basket is 1.575 m from
  // it: 4.225 m. UNCHECKED: the height of release of 2.2 m is an assumption for a player, the rules do not give one.
  freethrow: {
    action: "throw",
    gateAt: ({ distance, targetHeight }) => ({ x: distance, yLow: targetHeight, yHigh: targetHeight, width: 0.45, entry: "top" }),
    obstacles: [],
    ballRadius: 0.12,
    drawRadius: 0.12,
  },
  // Football (IFAB Laws of the Game): the goal is 7.32 m wide between the posts and 2.44 m high below the crossbar (Law 1);
  // opponents stand at least 9.15 m from the ball at a free kick (Law 13); the ball has a circumference of 68 to 70 cm, so a
  // radius of about 11 cm (Law 2). UNCHECKED: the wall of 1.8 m (no rule gives a height, it is about the size of an adult) and
  // the distance of 20 m to the goal (an example, not a rule). The ball is drawn larger than it is, or it would not be seen.
  freekick: {
    action: "kick",
    gateAt: ({ distance }) => ({ x: distance, yLow: 0, yHigh: 2.44, width: 7.32, entry: "side" }),
    obstacles: [{ x: 9.15, height: 1.8 }],
    ballRadius: 0.11,
    drawRadius: 0.3,
  },
};

const P = "scene.throw";

export const throwContract = parseScene({
  id: THROW_ID,
  version: 1,
  kind: "simulation",
  subject: "mathematics",
  curriculumRef: "quadratische-funktionen",
  purpose: "Shows that the path of a thrown or kicked ball is a parabola and how its highest point, its zeros and the target belong together.",
  params: [
    { name: "h0", unit: "m", min: 0, max: 3, step: 0.01, default: 2.2, labelKey: `${P}.param.h0`, steerable: false },
    { name: "peak", unit: "m", min: 1.5, max: 8, step: 0.1, default: 4, labelKey: `${P}.param.peak`, steerable: true },
    { name: "distance", unit: "m", min: 2, max: 30, step: 0.1, default: 4.225, labelKey: `${P}.param.distance`, steerable: true },
    { name: "targetHeight", unit: "m", min: 0, max: 3.5, step: 0.05, default: 3.05, labelKey: `${P}.param.targetHeight`, steerable: true },
  ],
  views: [
    {
      id: "freethrow", labelKey: `${P}.view.freethrow`,
      values: { h0: 2.2, peak: 4, distance: 4.225, targetHeight: 3.05 },
      steer: ["peak", "distance"],
      ranges: { h0: { min: 2.2, max: 2.2 }, peak: { min: 3.3, max: 6 }, distance: { min: 3, max: 7 }, targetHeight: { min: 3.05, max: 3.05 } },
      stage: { width: 720, height: 512, world: { xMin: -1.5, xMax: 7.5, yMin: -0.4, yMax: 6 }, axes: true },
    },
    {
      id: "freekick", labelKey: `${P}.view.freekick`,
      values: { h0: 0.11, peak: 4, distance: 20, targetHeight: 1.5 },
      steer: ["peak", "targetHeight"],
      // h0: the ball lies on the ground, its middle 0.11 m up (its radius); a unit of the mathematics may set 0 and treat the ball as a point.
      ranges: { h0: { min: 0, max: 0.11 }, peak: { min: 1.6, max: 6 }, distance: { min: 20, max: 20 }, targetHeight: { min: 0.2, max: 3 } },
      stage: { width: 840, height: 280, world: { xMin: -3, xMax: 27, yMin: -1.7, yMax: 8.3 }, axes: true },
    },
  ],
  time: { start: 0, end: 3.6, unit: "s", defaultDuration: 7.2, speeds: [0.5, 1, 2] },
  steps: [
    { id: "windup", at: 0, textKey: `${P}.step.windup` },
    { id: "release", at: RELEASE_AT, textKey: `${P}.step.release` },
    { id: "flight", at: 1.4, textKey: `${P}.step.flight` },
    { id: "result", at: 3.6, textKey: `${P}.step.result` },
  ],
  endState: 3.6,
  stage: { width: 720, height: 512, world: { xMin: -1.5, xMax: 7.5, yMin: -0.4, yMax: 6 }, axes: true },
  actors: [
    { id: "merlin", symbol: "merlin", role: "primary" },
    { id: "ball", symbol: "ball", role: "chart-1" },
    { id: "target", symbol: "target", role: "chart-2" },
    { id: "wall", symbol: "wall", role: "muted-foreground" },
  ],
  a11y: {
    titleKey: `${P}.title`,
    summaryKey: `${P}.summary`,
    stepKeys: [`${P}.a11y.windup`, `${P}.a11y.release`, `${P}.a11y.flight`, `${P}.a11y.result`],
  },
  // Worked out by hand from the formulas (see throw.test.ts): the throw through the ring, 0.5 s and 0.8 s after the release,
  // and at the end; the kick through the goal.
  tests: [
    { view: "freethrow", params: {}, t: RELEASE_AT + 0.5, expected: { ballX: 2.0198430531467952, ballY: 3.9451133234594513, angle: 55.79331788971955, speed: 7.185754228846228 }, tolerance: 1e-6 },
    { view: "freethrow", params: {}, t: 3.6, expected: { ballX: 4.225, ballY: 3.05, hit: 1 }, tolerance: 1e-6 },
    { view: "freekick", params: {}, t: RELEASE_AT + 0.5, expected: { ballX: 6.232605643866574, ballY: 3.2518674434760806, angle: 35.024666631748715, speed: 15.221803193046147 }, tolerance: 1e-6 },
    { view: "freekick", params: {}, t: 3.6, expected: { ballX: 20, ballY: 1.5, hit: 1 }, tolerance: 1e-6 },
  ],
  provenance: {
    sources: [
      { id: "ifab-law1", title: "IFAB, Laws of the Game, Law 1 The Field of Play (goal: 7.32 m between the posts, 2.44 m under the crossbar)", url: "https://www.theifab.com/laws/latest/the-field-of-play/", retrieved: "2026-12-17" },
      { id: "ifab-law2", title: "IFAB, Laws of the Game, Law 2 The Ball (circumference 68 to 70 cm)", url: "https://www.theifab.com/laws/latest/the-ball/", retrieved: "2026-12-17" },
      { id: "ifab-law13", title: "IFAB, Laws of the Game, Law 13 Free Kicks (opponents at least 9.15 m from the ball)", url: "https://www.theifab.com/laws/latest/free-kicks/", retrieved: "2026-12-17" },
      { id: "fiba-rules-2024", title: "FIBA, Official Basketball Rules 2024 (free-throw line 5.80 m, basket centre 1.575 m from the end line)", url: "https://www.dlbb.ie/Documents/Fiba%20Official%20Rules%202024.pdf", retrieved: "2026-12-17", note: "A copy of the rules; the original is on fiba.basketball." },
      { id: "fiba-equipment-2024", title: "FIBA, Basketball Equipment 2024 (ring top edge 3,050 mm, inside diameter 450 to 459 mm, size 7 ball 750 to 770 mm)", url: "https://d3syc56w7foqy0.cloudfront.net/assets/files/15512/2024_fiba_koripallopelin_varusteet_241001_eng.pdf", retrieved: "2026-12-17", note: "A copy of the equipment rules." },
      { id: "assumptions", title: "Unchecked: height of release 2.2 m (throw), wall of 1.8 m and distance of 20 m (kick); no rule gives them", retrieved: "2026-12-17" },
    ],
    symbols: ["merlin", "ball", "target", "wall"],
  },
  i18n: [
    `${P}.title`, `${P}.summary`, `${P}.view.freethrow`, `${P}.view.freekick`,
    `${P}.param.h0`, `${P}.param.peak`, `${P}.param.distance`, `${P}.param.targetHeight`,
    `${P}.step.windup`, `${P}.step.release`, `${P}.step.flight`, `${P}.step.result`,
    `${P}.a11y.windup`, `${P}.a11y.release`, `${P}.a11y.flight`, `${P}.a11y.result`,
    `${P}.angle`, `${P}.speed`, `${P}.fixed`, `${P}.invalid`, `${P}.model`,
    `${P}.outcome.hit`, `${P}.outcome.short`, `${P}.outcome.long`, `${P}.outcome.over`, `${P}.outcome.blocked`, `${P}.outcome.flying`,
    `${P}.facts.freethrow`, `${P}.facts.freekick`, `${P}.vertex`, `${P}.zeros`, `${P}.parabola`,
  ],
});

export type ThrowParams = Readonly<Record<string, number>>;

/** The values of a view, with the overrides on top. */
export function valuesOf(params: ThrowParams, viewId: string = throwContract.views[0]?.id ?? "freethrow"): ThrowValues {
  const view = throwContract.views.find((candidate) => candidate.id === viewId) ?? throwContract.views[0];
  const merged = { ...view?.values, ...params };
  return { h0: merged.h0 ?? 0, peak: merged.peak ?? 0, distance: merged.distance ?? 0, targetHeight: merged.targetHeight ?? 0 };
}

export interface ThrowModel {
  readonly world: ThrowWorld;
  readonly values: ThrowValues;
  readonly solution: ThroughSolution;
  readonly setup: ThrowSetup;
}

/** The model for a view and values; `null` when no throw passes through the target (the highest point must lie above it). */
export function modelOf(params: ThrowParams, viewId?: string): ThrowModel | null {
  const world = WORLDS[viewId ?? throwContract.views[0]?.id ?? "freethrow"];
  if (!world) return null;
  const values = valuesOf(params, viewId);
  const solution = launchThrough(values);
  if (!solution) return null;
  return { world, values, solution, setup: { launch: solution.launch, gate: world.gateAt(values), obstacles: world.obstacles, ballRadius: world.ballRadius } };
}

export const throwEntry: SceneEntry = {
  contract: throwContract,
  probe(params, t, viewId): Record<string, number> {
    const model = modelOf(params, viewId);
    if (!model) return {};
    const state = stateAt(model.setup, t);
    return { ballX: state.ball.x, ballY: state.ball.y, angle: model.solution.launch.angleDeg, speed: model.solution.launch.v, hit: state.hit ? 1 : 0 };
  },
  validate(params, viewId) {
    const values = valuesOf(params, viewId);
    return launchThrough(values) ? [] : [`the highest point ${values.peak} must be above the start ${values.h0} and the target ${values.targetHeight}`];
  },
};

// ---------------------------------------------------------------- the figure

/** How long the figure takes to change from the follow-through to the pose of the result, in seconds. */
const FINISH_BLEND = 0.4;

const actionKind = (model: ThrowModel): PoseKind => (model.world.action === "throw" ? "throws" : "kicks");

/** Where the middle of the soles of the figure stands in the world, so that its hand or foot is at the start of the path at the release. */
export const figureX = (model: ThrowModel): number => -(anchorOf(actionKind(model))?.forward ?? 0);

/** The pose of the figure at the time `t`: the throw or the kick, and when the flight is over, cheering for a hit and thinking for a miss. */
export function figureOf(model: ThrowModel, t: number): { kind: PoseKind; pose: Pose } {
  const kind = actionKind(model);
  const base = poseAt(kind, t);
  const verdict = stateAt(model.setup, t).verdict;
  if (!verdict) return { kind, pose: base };
  const ending: PoseKind = verdict.outcome === "hit" ? "cheers" : "thinks";
  const since = t - (RELEASE_AT + verdict.t);
  const amount = since / FINISH_BLEND;
  return { kind: amount >= 0.5 ? ending : kind, pose: blendPose(base, poseAt(ending, since), amount) };
}

/** The ball before the release: carried in the hand of the thrower, or lying at the foot of the kicker. */
export function heldBallAt(model: ThrowModel, t: number): Point {
  if (model.world.action === "kick") return { x: 0, y: model.values.h0 };
  const hand = jointsOf(poseAt("throws", t)).handFront;
  return { x: figureX(model) + hand.x / 100, y: -hand.y / 100 };
}

// ---------------------------------------------------------------- the frame

/** The figure in metres: from its left edge to the hand or foot that reaches forward, and from the soles to the tip of the hat (the viewbox of the puppet, 100 units to the metre). */
export const FIGURE_BOX = { left: 0.75, right: 1, height: 2.45 } as const;
/** How the picture is fitted around the content (DESIGN.md section 12). */
export const FRAME_FIT: Fit = { margin: 0.05, minRatio: 0.25, maxRatio: 0.75 };

/** What the picture has to show of a throw: the figure, the flight to its end, the target and the walls and the highest point. */
export function contentOf(model: ThrowModel): Box {
  const end = stateAt(model.setup, throwContract.endState);
  const gate = model.setup.gate;
  const reach = Math.max(end.trail.at(-1)?.x ?? 0, gate.entry === "side" ? gate.x + 1.2 : gate.x + gate.width / 2);
  const top = Math.max(model.solution.ys, FIGURE_BOX.height, gate.yHigh, ...model.setup.obstacles.map((wall) => wall.height));
  return { xMin: figureX(model) - FIGURE_BOX.left, xMax: reach, yMin: 0, yMax: top };
}

/** The stage of a throw: as wide as the one of its view, cut to the content so the parabola and the figure fill it. */
export function frameOf(model: ThrowModel, base: Stage): Stage {
  return fitStage(contentOf(model), base.width, FRAME_FIT, base.axes);
}
