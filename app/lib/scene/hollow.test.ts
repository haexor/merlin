import { describe, expect, it } from "vitest";
import { ballOf, contentOf, curveOf, HALF_WIDTH, HOLLOW_WIDTH, labelsOf, stageOf, riderOf, verticesText, type HollowFigure } from "./hollow";

const pipes: HollowFigure = { kind: "hollow", setting: "halfpipe", shifts: [{ d: 0, e: 0 }, { d: 4, e: -1 }] };

describe("the picture of a hollow", () => {
  it("draws the normal parabola from rim to rim, with the lowest point in the middle", () => {
    const curve = curveOf({ d: 0, e: 0 });
    expect(curve[0]).toEqual({ x: -HALF_WIDTH, y: HALF_WIDTH ** 2 });
    expect(curve.at(-1)).toEqual({ x: HALF_WIDTH, y: HALF_WIDTH ** 2 });
    expect(Math.min(...curve.map((point) => point.y))).toBe(0);
  });

  it("moves the hollow by d to the right and e up", () => {
    const curve = curveOf({ d: 4, e: -1 });
    expect(Math.min(...curve.map((point) => point.y))).toBeCloseTo(-1, 9);
    expect(curve[Math.floor(curve.length / 2)]).toEqual({ x: 4, y: -1 });
    for (const point of curve) expect(point.y).toBeCloseTo((point.x - 4) ** 2 - 1, 9);
  });

  it("holds every hollow and the origin, so the axes are in the picture", () => {
    const box = contentOf(pipes.shifts);
    expect(box.xMin).toBeLessThanOrEqual(-HALF_WIDTH);
    expect(box.xMax).toBeGreaterThanOrEqual(4 + HALF_WIDTH);
    expect(box.yMin).toBeLessThanOrEqual(-1);
    expect(box.yMax).toBeGreaterThanOrEqual(HALF_WIDTH ** 2);
    expect(contentOf([{ d: 3, e: 2 }]).xMin).toBeLessThanOrEqual(0);
  });

  it("keeps one scale for both axes and a picture that is neither a strip nor a tower", () => {
    const stage = stageOf(pipes);
    const [dx, dy] = [stage.world.xMax - stage.world.xMin, stage.world.yMax - stage.world.yMin];
    expect(stage.width).toBe(HOLLOW_WIDTH);
    expect(stage.height / stage.width).toBeGreaterThanOrEqual(0.4 - 0.01);
    expect(stage.height / stage.width).toBeLessThanOrEqual(0.75 + 0.01);
    expect(stage.width / dx).toBeCloseTo(stage.height / dy, 1);
    expect(stage.axes).toBe(true);
  });

  it("puts the ball on the slope", () => {
    const ball = ballOf({ d: 1, e: 2 });
    expect(ball.y).toBeCloseTo((ball.x - 1) ** 2 + 2, 9);
    expect(ball.x).toBeLessThan(1);
  });

  it("lets the skateboarder stand on the left slope with the board tilted along it", () => {
    const { point, angleDeg } = riderOf({ d: 1, e: 2 });
    expect(point.y).toBeCloseTo((point.x - 1) ** 2 + 2, 9);
    expect(point.x).toBeLessThan(1);
    expect(angleDeg).toBeGreaterThan(0);
    expect(angleDeg).toBeLessThan(90);
  });

  it("names the lowest points for the text alternative", () => {
    expect(verticesText(pipes)).toBe("S(0 | 0), S(4 | -1)");
  });

  it("labels the axes with few numbers", () => {
    const labels = labelsOf(stageOf(pipes));
    expect(labels.x.length).toBeLessThanOrEqual(12);
    expect(labels.y.length).toBeLessThanOrEqual(8);
  });
});
