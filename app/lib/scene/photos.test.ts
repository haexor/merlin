import { describe, expect, it } from "vitest";
import { ARC_ITEMS, creditLine, photoCurve, photoCurveAt, photoPath, PHOTOS, photosOfFigure } from "./photos";

describe("photographs of the examples", () => {
  it("has a free licence, an author and a source for every photograph", () => {
    for (const id of ARC_ITEMS) {
      const { credit } = PHOTOS[id];
      expect(credit.author.length).toBeGreaterThan(0);
      expect(credit.licence).toMatch(/^CC( |0)/u);
      expect(credit.licenceUrl).toMatch(/^https:\/\/creativecommons\.org\//u);
      expect(credit.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//u);
    }
  });

  it("puts the curve inside the photograph", () => {
    for (const id of ARC_ITEMS) {
      const photo = PHOTOS[id];
      for (const point of photoCurve(photo)) {
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(photo.width);
        expect(point.y).toBeGreaterThanOrEqual(0);
        expect(point.y).toBeLessThanOrEqual(photo.height);
      }
    }
  });

  it("shows a square part of the photograph with the whole curve in it", () => {
    for (const id of ARC_ITEMS) {
      const photo = PHOTOS[id];
      const { view } = photo;
      expect(view.width).toBe(view.height);
      expect(view.x + view.width).toBeLessThanOrEqual(photo.width);
      expect(view.y + view.height).toBeLessThanOrEqual(photo.height);
      for (const point of photoCurve(photo)) {
        expect(point.x).toBeGreaterThanOrEqual(view.x);
        expect(point.x).toBeLessThanOrEqual(view.x + view.width);
        expect(point.y).toBeGreaterThanOrEqual(view.y);
        expect(point.y).toBeLessThanOrEqual(view.y + view.height);
      }
    }
  });

  it("opens the arch of the ball and the jet downwards and the half pipe upwards (y counts downwards in a photograph)", () => {
    expect(PHOTOS.ball.a).toBeGreaterThan(0);
    expect(PHOTOS.jet.a).toBeGreaterThan(0);
    expect(PHOTOS.halfpipe.a).toBeLessThan(0);
  });

  it("is the formula of the unit at the vertex of an unturned frame", () => {
    const { ball } = PHOTOS;
    expect(photoCurveAt(ball, ball.h).y).toBeCloseTo(ball.k, 6);
    expect(photoCurveAt(ball, ball.h + 100).y).toBeCloseTo(photoCurveAt(ball, ball.h - 100).y, 6);
  });

  it("turns the curve back out of its frame", () => {
    const { jet } = PHOTOS;
    const point = photoCurveAt(jet, jet.h);
    const radians = (jet.angle * Math.PI) / 180;
    // Turning the point into the frame gives x = h and y = k again.
    expect(point.x * Math.cos(radians) - point.y * Math.sin(radians)).toBeCloseTo(jet.h, 6);
    expect(point.x * Math.sin(radians) + point.y * Math.cos(radians)).toBeCloseTo(jet.k, 6);
  });

  it("writes the curve as a path and the credit as one line", () => {
    expect(photoPath(PHOTOS.ball, 3)).toMatch(/^M [\d.]+ [\d.]+ L [\d.]+ [\d.]+ L [\d.]+ [\d.]+$/u);
    expect(creditLine(PHOTOS.ball)).toContain("CC BY-SA 3.0");
  });

  it("names the photographs a figure shows, in their order", () => {
    expect(photosOfFigure({ kind: "arcs", items: ["halfpipe", "ball", "jet"] }).map((photo) => photo.id)).toEqual(["ball", "jet", "halfpipe"]);
    expect(photosOfFigure({ kind: "arcs", items: ["ball", "jet"] }).map((photo) => photo.id)).toEqual(["ball", "jet"]);
    expect(photosOfFigure({ kind: "hollow" })).toEqual([]);
    expect(photosOfFigure(undefined)).toEqual([]);
  });
});
