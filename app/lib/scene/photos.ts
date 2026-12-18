/**
 * The real photographs of the examples a unit starts from (FR-049): a thrown ball, a jet of water, a
 * half pipe. Each has the parabola drawn through it and the credit its licence asks for. The photographs
 * come from Wikimedia Commons under free licences and stay under them; they are no part of the MIT
 * licence of the code. The list of all of them with the exact terms is `CREDITS.md`.
 *
 * The curve is given the way the unit teaches it, as vertex and factor: in the coordinates of the photograph
 * (pixels, x to the right, y downwards) `y = a(x - h)² + k`. A photograph is not taken exactly from the side,
 * so the picture may be turned by `angle` degrees first: the parabola is then given in the turned frame
 * (the formula above holds there). It was fitted through the places read off the photograph, so the line
 * lies on the thing; where a real thing leaves the parabola (far from the vertex, or because the half pipe
 * is a circle arc) the photograph shows it.
 */
export const ARC_ITEMS = ["ball", "jet", "halfpipe"] as const;
export type ArcItem = (typeof ARC_ITEMS)[number];

export interface Photo {
  readonly id: ArcItem;
  /** The size of the file in pixels; all coordinates are in these units. */
  readonly width: number;
  readonly height: number;
  /** The part of the file that is shown: always a square, so the pictures side by side are equally big. */
  readonly view: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  /** The turn of the frame the curve is given in, in degrees (0: the curve is given in the pixels of the photograph). */
  readonly angle: number;
  /** The vertex `(h, k)` and the factor `a` of `y = a(x - h)² + k` in that frame (y downwards). */
  readonly h: number;
  readonly k: number;
  readonly a: number;
  /** The part of the curve that is drawn, as x in that frame from … to …. */
  readonly span: { readonly from: number; readonly to: number };
  readonly credit: {
    readonly title: string;
    readonly author: string;
    readonly licence: string;
    readonly licenceUrl: string;
    readonly source: string;
  };
}

export const PHOTOS: Readonly<Record<ArcItem, Photo>> = {
  ball: {
    id: "ball",
    width: 960,
    height: 618,
    view: { x: 20, y: 0, width: 618, height: 618 },
    angle: 0,
    h: 351.7,
    k: 84.8,
    a: 0.008384,
    span: { from: 110, to: 596 },
    credit: {
      title: "Bouncing ball strobe edit",
      author: "MichaelMaggs, Bearbeitung Richard Bartz",
      licence: "CC BY-SA 3.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      source: "https://commons.wikimedia.org/wiki/File:Bouncing_ball_strobe_edit.jpg",
    },
  },
  jet: {
    id: "jet",
    width: 520,
    height: 580,
    view: { x: 0, y: 30, width: 520, height: 520 },
    angle: -6.8,
    h: 220.9,
    k: 20.2,
    a: 0.035549,
    span: { from: 105, to: 335 },
    credit: {
      title: "DFC 2463 Night view of illuminated water jets arching over a reflective pool",
      author: "PattayaPatrol",
      licence: "CC BY-SA 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      source: "https://commons.wikimedia.org/wiki/File:DFC_2463_Night_view_of_illuminated_water_jets_arching_over_a_reflective_pool_in_front_of_the_brightly_lit_Central_Plaza_shopping_center.jpg",
    },
  },
  halfpipe: {
    id: "halfpipe",
    width: 960,
    height: 720,
    view: { x: 430, y: 330, width: 280, height: 280 },
    angle: -0.3,
    h: 569,
    k: 509.4,
    a: -0.010216,
    span: { from: 470, to: 667 },
    credit: {
      title: "TSV Tauberbischofsheim Halfpipe Skateboard am Tauberstadion",
      author: "Triplec85",
      licence: "CC0",
      licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
      source: "https://commons.wikimedia.org/wiki/File:TSV_Tauberbischofsheim_Halfpipe_Skateboard_am_Tauberstadion.jpg",
    },
  },
};

export interface PhotoPoint {
  readonly x: number;
  readonly y: number;
}

/** The point of the curve at `x` of the turned frame, in the pixels of the photograph. */
export function photoCurveAt(photo: Photo, x: number): PhotoPoint {
  const turned = photo.a * (x - photo.h) ** 2 + photo.k;
  const radians = (photo.angle * Math.PI) / 180;
  // The frame was turned by `angle` to get from the photograph to the frame; the way back turns by -angle.
  return { x: x * Math.cos(radians) + turned * Math.sin(radians), y: -x * Math.sin(radians) + turned * Math.cos(radians) };
}

/** The curve as points from the left to the right end of its span. */
export const photoCurve = (photo: Photo, points = 41): PhotoPoint[] =>
  Array.from({ length: points }, (_unused, index) => photoCurveAt(photo, photo.span.from + ((photo.span.to - photo.span.from) * index) / (points - 1)));

/** The curve as an SVG path. */
export const photoPath = (photo: Photo, points = 41): string =>
  photoCurve(photo, points)
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");

/** The credit as one line of text, for the list at the end of the intro. */
export const creditLine = (photo: Photo): string => `${photo.credit.title}: ${photo.credit.author}, ${photo.credit.licence}, Wikimedia Commons`;

/** The photographs a figure of the content shows, in its order, for the credits at the end of the intro. */
export const photosOfFigure = (figure: { readonly kind: string; readonly items?: readonly string[] } | undefined): Photo[] =>
  figure?.kind === "arcs" ? ARC_ITEMS.filter((id) => figure.items?.includes(id)).map((id) => PHOTOS[id]) : [];
