import { describe, expect, it } from "vitest";
import { KICK_SCENE } from "~/content/mathematik/sachsen/klasse-9/quadratische-funktionen/05-quadratische-gleichungen/kick";
import { axisTicks } from "./stage";
import { contentOf, FIGURE_BOX, frameOf, modelOf, throwContract, type ThrowParams } from "./throwScene";

/**
 * The picture is cut to its content (DESIGN.md section 12, FR-046): the parabola fills at least two
 * thirds of the width and half of the height, the figure is at least a quarter as high as the stage,
 * the axes are labelled in steps of 1, 2, 5 or 10, and nothing of the content is cut off.
 */
const CASES: { name: string; view: string; params: ThrowParams }[] = [
  { name: "the free throw with its default values", view: "freethrow", params: {} },
  { name: "the free kick with its default values", view: "freekick", params: {} },
  { name: "the free kick of unit 5", view: KICK_SCENE.view ?? "freekick", params: KICK_SCENE.params },
  { name: "the free throw of the application question", view: "freethrow", params: { peak: 4, distance: 4.225 } },
];

function framed(view: string, params: ThrowParams) {
  const model = modelOf(params, view);
  if (!model) throw new Error(`no model for ${view}`);
  const base = throwContract.views.find((candidate) => candidate.id === view)?.stage ?? throwContract.stage;
  return { model, stage: frameOf(model, base) };
}

describe("the frame of a throw", () => {
  for (const { name, view, params } of CASES) {
    describe(name, () => {
      const { model, stage } = framed(view, params);
      const content = contentOf(model);
      const worldWidth = stage.world.xMax - stage.world.xMin;
      const worldHeight = stage.world.yMax - stage.world.yMin;

      it("lets the flight fill at least two thirds of the width", () => {
        const flight = content.xMax - 0;
        expect(flight / worldWidth).toBeGreaterThanOrEqual(2 / 3);
      });

      it("lets the highest point of the parabola fill at least half of the height", () => {
        expect(model.solution.ys / worldHeight).toBeGreaterThanOrEqual(0.5);
      });

      it("makes the figure at least a quarter as high as the stage", () => {
        expect(FIGURE_BOX.height / worldHeight).toBeGreaterThanOrEqual(0.25);
      });

      it("cuts nothing off: the content is inside the world, and the picture is as high as the scale says", () => {
        expect(content.xMin).toBeGreaterThanOrEqual(stage.world.xMin);
        expect(content.xMax).toBeLessThanOrEqual(stage.world.xMax);
        expect(content.yMax).toBeLessThanOrEqual(stage.world.yMax);
        expect(stage.world.yMin).toBeLessThan(0);
        expect(stage.height / stage.width).toBeCloseTo(worldHeight / worldWidth, 2);
      });

      it("labels both axes in steps of 1, 2, 5 or 10", () => {
        for (const [min, max, maxTicks] of [[stage.world.xMin, stage.world.xMax, 12], [stage.world.yMin, stage.world.yMax, 8]] as const) {
          const ticks = axisTicks(min, max, maxTicks);
          const steps = new Set(ticks.slice(1).map((tick, index) => tick - (ticks[index] ?? 0)).filter((gap) => gap < 20 && gap > 0));
          for (const step of steps) expect([1, 2, 5, 10]).toContain(step);
        }
      });
    });
  }

  it("keeps all of the content in the picture when the sliders are moved to the ends of their ranges", () => {
    for (const view of throwContract.views) {
      for (const peak of [view.ranges?.peak?.min ?? 3, view.ranges?.peak?.max ?? 6]) {
        for (const distance of [view.ranges?.distance?.min ?? 3, view.ranges?.distance?.max ?? 7]) {
          const model = modelOf({ peak, distance }, view.id);
          if (!model) continue;
          const stage = frameOf(model, view.stage ?? throwContract.stage);
          const content = contentOf(model);
          expect(content.xMax, `${view.id} ${peak} ${distance}`).toBeLessThanOrEqual(stage.world.xMax);
          expect(content.yMax, `${view.id} ${peak} ${distance}`).toBeLessThanOrEqual(stage.world.yMax);
        }
      }
    }
  });
});
