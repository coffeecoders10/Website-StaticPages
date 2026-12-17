import { animalById } from "../_content/animals";

export type Orientation = "portrait" | "landscape";

export type Rect = { x: number; y: number; w: number; h: number };

export type BackgroundSettings = {
  density: number; // number of stones
  roundness: number; // 0..1
  spacing: number; // gap between stones, paper units
  irregularity: number; // 0..1
  sizeVariation: number; // 0..1
  clearance: number; // gap around animals, paper units
};

export type Animal = {
  id: string;
  kind: string;
  x: number; // centre of the asset's bounds, paper units
  y: number;
  scale: number;
  rotation: number; // degrees
  flipX: boolean;
  flipY: boolean;
  fill: string;
  outline: string;
  outlineWidth: number; // paper units
};

export type Composition = {
  version: 1;
  orientation: Orientation;
  paper: string;
  region: Rect;
  settings: BackgroundSettings;
  seed: number;
  colorSeed: number;
  palette: string[];
  animals: Animal[]; // back to front
};

// A4 at 5 units per millimetre.
export const paperSize = (o: Orientation) => (o === "portrait" ? { w: 1050, h: 1485 } : { w: 1485, h: 1050 });
export const exportSize = (o: Orientation) => (o === "portrait" ? { w: 2480, h: 3508 } : { w: 3508, h: 2480 });

export const MIN_REGION = 150;
export const MIN_SCALE = 0.12;
export const MAX_SCALE = 3.5;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function clampRegion(r: Rect, o: Orientation): Rect {
  const p = paperSize(o);
  const w = clamp(r.w, MIN_REGION, p.w);
  const h = clamp(r.h, MIN_REGION, p.h);
  return { x: clamp(r.x, 0, p.w - w), y: clamp(r.y, 0, p.h - h), w, h };
}

/** Half extents of an animal's axis-aligned box after scale and rotation. */
export function halfExtents(a: Animal) {
  const [, , w, h] = animalById[a.kind].bounds;
  const r = (a.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(r));
  const s = Math.abs(Math.sin(r));
  return { x: ((w * c + h * s) * a.scale) / 2, y: ((w * s + h * c) * a.scale) / 2 };
}

/** Keeps an animal on the sheet. One larger than the sheet stays centred on that axis. */
export function clampAnimal(a: Animal, o: Orientation): Animal {
  const p = paperSize(o);
  const e = halfExtents(a);
  const x = e.x * 2 > p.w ? p.w / 2 : clamp(a.x, e.x, p.w - e.x);
  const y = e.y * 2 > p.h ? p.h / 2 : clamp(a.y, e.y, p.h - e.y);
  return { ...a, x, y };
}

export function animalTransform(a: Animal) {
  const [bx, by, bw, bh] = animalById[a.kind].bounds;
  return `translate(${a.x} ${a.y}) rotate(${a.rotation}) scale(${a.flipX ? -a.scale : a.scale} ${
    a.flipY ? -a.scale : a.scale
  }) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})`;
}

/** Turns the sheet, keeping the layout proportional. Turning back restores sizes. */
export function reorient(c: Composition, orientation: Orientation): Composition {
  if (c.orientation === orientation) return c;
  const from = paperSize(c.orientation);
  const to = paperSize(orientation);
  const kx = to.w / from.w;
  const ky = to.h / from.h;
  const k = orientation === "landscape" ? ky : 1 / kx;
  return {
    ...c,
    orientation,
    region: clampRegion(
      { x: c.region.x * kx, y: c.region.y * ky, w: c.region.w * kx, h: c.region.h * ky },
      orientation,
    ),
    animals: c.animals.map((a) =>
      clampAnimal({ ...a, x: a.x * kx, y: a.y * ky, scale: clamp(a.scale * k, MIN_SCALE, MAX_SCALE) }, orientation),
    ),
  };
}
