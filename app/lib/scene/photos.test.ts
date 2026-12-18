import { describe, expect, it } from "vitest";
import { creditLine, photosOfFigure, PHOTO_IDS, PHOTOS, photoCurve, photoCurveAt, photoPath } from "./photos";

describe("photographs of the examples", () => {
  it("has a free licence, an author and a source for every photograph", () => {
    for (const id of PHOTO_IDS) {
      const { credit } = PHOTOS[id];
      expect(credit.author.length).toBeGreaterThan(0);
      expect(credit.licence).toMatch(/^CC /u);
      expect(credit.licenceUrl).toMatch(/^https:\/\/creativecommons\.org\//u);
      expect(credit.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//u);
    }
  });

  it("puts the curve inside the photograph and opens it downwards like an arch", () => {
    for (const id of PHOTO_IDS) {
      const photo = PHOTOS[id];
      const points = photoCurve(photo);
      for (const point of points) {
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(photo.width);
        expect(point.y).toBeGreaterThan(0);
        expect(point.y).toBeLessThanOrEqual(photo.height);
      }
      // y counts downwards in the photograph: an arch has its smallest y at the vertex
      expect(photoCurveAt(photo, photo.vertex.h).y).toBeCloseTo(photo.vertex.k, 6);
      expect(photoCurveAt(photo, photo.vertex.h + 100).y).toBeGreaterThan(photo.vertex.k);
      expect(photoCurveAt(photo, photo.vertex.h - 100).y).toBeCloseTo(photoCurveAt(photo, photo.vertex.h + 100).y, 6);
    }
  });

  it("writes the curve as a path and the credit as one line", () => {
    expect(photoPath(PHOTOS.ball, 3)).toMatch(/^M [\d.]+ [\d.]+ L [\d.]+ [\d.]+ L [\d.]+ [\d.]+$/u);
    expect(creditLine(PHOTOS.ball)).toContain("CC BY-SA 3.0");
  });

  it("names the photographs a figure shows", () => {
    expect(photosOfFigure({ kind: "arcs", items: ["ball", "jet"] }).map((photo) => photo.id)).toEqual(["ball"]);
    expect(photosOfFigure({ kind: "arcs", items: ["jet", "halfpipe"] })).toEqual([]);
    expect(photosOfFigure({ kind: "hollow" })).toEqual([]);
    expect(photosOfFigure(undefined)).toEqual([]);
  });
});
