/**
 * The real photographs of the examples a unit starts from (FR-049), each with the parabola drawn
 * through it and with the credit its licence asks for. The photographs come from Wikimedia Commons
 * under free licences and stay under them; they are no part of the MIT licence of the code. The list
 * of all of them with the exact terms is `CREDITS.md`.
 *
 * The curve is given the way the unit teaches it, as vertex and factor: in the coordinates of the
 * photograph (x to the right, y downwards, in pixels) `y = a(x - h)² + k` with the vertex `(h, k)`.
 * It was fitted through the centres of the balls near the top, so the line runs through them; the
 * photograph then shows where a real flight leaves the parabola (far from the vertex).
 */
export const PHOTO_IDS = ["ball"] as const;
export type PhotoId = (typeof PHOTO_IDS)[number];

export interface Photo {
  readonly id: PhotoId;
  /** The size of the photograph in pixels; the picture is drawn in these units. */
  readonly width: number;
  readonly height: number;
  /** The vertex of the curve, and the factor `a` of `y = a(x - h)² + k` in these units (y downwards). */
  readonly vertex: { readonly h: number; readonly k: number };
  readonly a: number;
  /** The part of the curve that is drawn, as x from … to …. */
  readonly span: { readonly from: number; readonly to: number };
  readonly credit: {
    readonly title: string;
    readonly author: string;
    readonly licence: string;
    readonly licenceUrl: string;
    readonly source: string;
  };
}

export const PHOTOS: Readonly<Record<PhotoId, Photo>> = {
  ball: {
    id: "ball",
    width: 960,
    height: 618,
    vertex: { h: 351.7, k: 84.8 },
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
};

export interface PhotoPoint {
  readonly x: number;
  readonly y: number;
}

/** The point of the curve of a photograph at `x`, in the units of the photograph. */
export const photoCurveAt = (photo: Photo, x: number): PhotoPoint => ({
  x,
  y: photo.a * (x - photo.vertex.h) ** 2 + photo.vertex.k,
});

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

/** The photographs a figure of the content shows, for the credits at the end of the intro. */
export const photosOfFigure = (figure: { readonly kind: string; readonly items?: readonly string[] } | undefined): Photo[] =>
  figure?.kind === "arcs" ? PHOTO_IDS.filter((id) => figure.items?.includes(id)).map((id) => PHOTOS[id]) : [];
