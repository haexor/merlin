/**
 * The one drawing surface of all 3D figures (FR-045). A browser keeps only a few WebGL contexts
 * alive, and the companion, a scene and the celebration may be on one page, so the figures share a
 * single context: each is drawn into the shared canvas and copied (`drawImage`) into the plain 2D
 * canvas of its own component. Where there is no WebGL, `mountFigure` returns `null` and the flat
 * figure takes over.
 *
 * Drawing happens only while a figure is on screen. A figure that stands still is drawn when it
 * changes (a pose, a size); one that is lively is drawn at most 30 times a second, which is plenty
 * for blinking and breathing and light on a tablet's battery (FR-036).
 */
import {
  AmbientLight, DirectionalLight, Group, PerspectiveCamera, Scene, WebGLRenderer, type Object3D,
} from "three";
import type { Pose } from "../scene/puppet";
import { createFigure, type Figure } from "./figure";
import { idleAt } from "./idle";
import { readPalette } from "./palette";

export type FigureView = "full" | "bust";

/** What a figure sees of the world, in cm: the centre of the picture and half of its height. */
export const FRAMES: Record<FigureView, { readonly x: number; readonly y: number; readonly half: number }> = {
  full: { x: 10, y: 135, half: 144 },
  bust: { x: 6, y: 198, half: 72 },
};
/** The figure is turned a little towards the viewer: a three-quarter view shows the face and keeps the body round. */
export const TURN = -0.95;
const FOV = 20;
const FRAME_MS = 1000 / 30;

export interface FigureHandle {
  setPose(pose: Pose): void;
  setView(view: FigureView): void;
  setStaff(on: boolean): void;
  /** Lively: blinks and breathes by itself, drawn about 30 times a second while visible. */
  setLively(on: boolean): void;
  /** Make the canvas draw again, for instance after it was resized. */
  redraw(): void;
  dispose(): void;
}

interface Shared {
  readonly renderer: WebGLRenderer;
  readonly camera: PerspectiveCamera;
}

let shared: Shared | null | undefined;

/** The shared context, made on first use; `null` when the browser has no WebGL. */
function sharedRenderer(): Shared | null {
  if (shared !== undefined) return shared;
  try {
    const renderer = new WebGLRenderer({ canvas: document.createElement("canvas"), antialias: true, alpha: true, premultipliedAlpha: true });
    renderer.setClearColor(0x000000, 0);
    shared = { renderer, camera: new PerspectiveCamera(FOV, 1, 10, 2000) };
  } catch {
    shared = null;
  }
  return shared;
}

/** For tests and for a lost context: forget the shared context. */
export const resetRenderer = (): void => {
  shared?.renderer.dispose();
  shared = undefined;
};

const live = new Set<Instance>();
let frame = 0;
let lastFrame = 0;

interface Instance {
  lively: boolean;
  visible: boolean;
  readonly started: number;
  draw(now: number): void;
}

function tick(now: number): void {
  frame = 0;
  const due = now - lastFrame >= FRAME_MS - 1;
  if (due) lastFrame = now;
  let any = false;
  for (const instance of live) {
    if (!instance.lively || !instance.visible) continue;
    any = true;
    if (due) instance.draw(now);
  }
  if (any) frame = requestAnimationFrame(tick);
}

const wake = (): void => {
  if (frame === 0) frame = requestAnimationFrame(tick);
};

/**
 * Put a 3D Merlin into a canvas. The canvas keeps its own size (set by the component, in device
 * pixels); the figure is drawn into it. Returns `null` when 3D is not available here.
 */
export function mountFigure(canvas: HTMLCanvasElement, options: { view: FigureView; staff: boolean; pose: Pose }): FigureHandle | null {
  const context = sharedRenderer();
  const target = canvas.getContext("2d");
  if (!context || !target) return null;
  const { renderer, camera } = context;

  const figure: Figure = createFigure(readPalette(document.documentElement));
  figure.setStaff(options.staff);
  const turned = new Group();
  turned.rotation.y = TURN;
  turned.add(figure.group as Object3D);
  const scene = new Scene();
  scene.add(turned, new AmbientLight(0xffffff, 1.05));
  const sun = new DirectionalLight(0xffffff, 1.5);
  sun.position.set(-120, 220, 260);
  scene.add(sun);

  let { view, pose } = options;
  const instance: Instance = {
    lively: false,
    visible: true,
    started: performance.now(),
    draw(now) {
      const [w, h] = [canvas.width, canvas.height];
      if (w === 0 || h === 0) return;
      figure.apply(pose, idleAt((now - instance.started) / 1000, instance.lively));
      const framing = FRAMES[view];
      camera.aspect = w / h;
      // Distance so that `half` cm of height fill the picture; for a wide canvas the width follows.
      const distance = framing.half / Math.tan((FOV * Math.PI) / 360);
      camera.position.set(framing.x, framing.y, distance);
      camera.lookAt(framing.x, framing.y, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.render(scene, camera);
      target.clearRect(0, 0, w, h);
      target.drawImage(renderer.domElement, 0, 0, w, h);
    },
  };
  live.add(instance);

  let queued = 0;
  const redraw = (): void => {
    if (queued !== 0 || !instance.visible) return;
    queued = requestAnimationFrame((now) => { queued = 0; instance.draw(now); });
  };
  const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
    instance.visible = entries.some((entry) => entry.isIntersecting);
    if (instance.visible) { redraw(); if (instance.lively) wake(); }
  });
  observer?.observe(canvas);
  redraw();

  return {
    setPose(next) { pose = next; redraw(); },
    setView(next) { view = next; redraw(); },
    setStaff(on) { figure.setStaff(on); redraw(); },
    setLively(on) { instance.lively = on; if (on) wake(); redraw(); },
    redraw,
    dispose() {
      observer?.disconnect();
      live.delete(instance);
      if (queued !== 0) cancelAnimationFrame(queued);
      figure.dispose();
    },
  };
}

