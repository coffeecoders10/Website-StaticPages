import type { Rect } from "../model";

/** Everything the background depends on. Colours are deliberately absent. */
export type MosaicInput = {
  region: Rect;
  density: number;
  roundness: number;
  spacing: number;
  irregularity: number;
  sizeVariation: number;
  clearance: number;
  seed: number;
  /** Silhouettes to keep clear of, already placed on the sheet. */
  obstacles: Obstacle[];
};

export type Obstacle = {
  paths: string[];
  /** 2D affine [a, b, c, d, e, f] from asset units to paper units. */
  matrix: [number, number, number, number, number, number];
  scale: number;
  outlineWidth: number;
};

export type Stone = { site: number; d: string };

export type Mosaic = {
  stones: Stone[];
  /** Neighbouring sites of the undisturbed layout, used to colour without repeats. */
  adjacency: number[][];
};
