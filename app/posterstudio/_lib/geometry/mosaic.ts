// The background generator. Pure apart from rasterising silhouettes; no UI knowledge.
//
//  1. A seeded layout of sites, independent of any animal.
//  2. Silhouettes carve the free space; only sites near them move.
//  3. Free points split into pieces; slivers merge into their best neighbour.
//  4. Each piece is inset and re-grown (morphological opening) into a rounded stone.
import { area, contours, smoothPath, type Point } from "./contour";
import { distanceTo } from "./distance";
import { carve } from "./exclusion";
import { createLayout, label, makeGrid, rectMask, relax, type Layout, type Site } from "./sites";
import type { Mosaic, MosaicInput, Stone } from "./types";

let cache: { key: string; layout: Layout } | null = null;

function layoutFor({ region, density, irregularity, sizeVariation, seed }: MosaicInput) {
  const key = JSON.stringify([region, density, irregularity, sizeVariation, seed]);
  if (cache?.key !== key) cache = { key, layout: createLayout(region, density, irregularity, sizeVariation, seed) };
  return cache.layout;
}

/** Re-spaces the sites that the silhouettes disturb; every other site stays put. */
function adapt(input: MosaicInput, layout: Layout, offset: number): { sites: Site[]; alive: Uint8Array } {
  let sites = layout.sites;
  const alive = new Uint8Array(sites.length).fill(1);
  if (!input.obstacles.length) return { sites, alive };

  const grid = makeGrid(input.region, 0, layout.cell / 13);
  const rect = rectMask(grid, input.region, 0);
  const open = carve(rect, grid, input.obstacles, offset);
  const count = (labels: Int32Array) => {
    const n = new Float64Array(sites.length);
    for (const s of labels) if (s >= 0) n[s]++;
    return n;
  };

  const full = count(label(grid, layout, rect));
  const free = count(label(grid, layout, open));
  const move = new Uint8Array(sites.length);
  for (let i = 0; i < sites.length; i++) {
    const kept = full[i] ? free[i] / full[i] : 0;
    if (kept < 0.995) move[i] = 1;
    if (kept < 0.28) alive[i] = 0;
  }
  // Let neighbours of swallowed stones help fill the space.
  for (let i = 0; i < sites.length; i++) if (!alive[i]) for (const n of layout.adjacency[i]) move[n] = 1;

  for (let r = 0; r < 4; r++) sites = relax(grid, sites, label(grid, { ...layout, sites }, open, alive), 0.7, move);
  return { sites, alive };
}

type Piece = { site: number; cells: number[]; touch: Map<number, number> };

/** Connected runs of a single label. */
function split(labels: Int32Array, cols: number) {
  const owner = new Int32Array(labels.length).fill(-1);
  const list: Piece[] = [];
  const stack: number[] = [];
  const steps = [1, -1, cols, -cols];
  for (let start = 0; start < labels.length; start++) {
    if (labels[start] < 0 || owner[start] >= 0) continue;
    const id = list.length;
    const piece: Piece = { site: labels[start], cells: [], touch: new Map() };
    owner[start] = id;
    stack.push(start);
    while (stack.length) {
      const k = stack.pop()!;
      piece.cells.push(k);
      for (const s of steps) {
        const n = k + s;
        if (labels[n] === piece.site && owner[n] < 0) {
          owner[n] = id;
          stack.push(n);
        }
      }
    }
    list.push(piece);
  }
  for (let k = 0; k < labels.length; k++) {
    const a = owner[k];
    if (a < 0) continue;
    for (const s of [1, cols]) {
      const b = owner[k + s] ?? -1;
      if (b >= 0 && b !== a) {
        list[a].touch.set(b, (list[a].touch.get(b) ?? 0) + 1);
        list[b].touch.set(a, (list[b].touch.get(a) ?? 0) + 1);
      }
    }
  }
  return list;
}

/** Folds pieces under `minCells` into the neighbour they share the longest edge with. */
function mergeSlivers(list: Piece[], minCells: number) {
  const gone = new Uint8Array(list.length);
  const order = list.map((_, i) => i).sort((a, b) => list[a].cells.length - list[b].cells.length);
  for (const i of order) {
    const piece = list[i];
    if (piece.cells.length >= minCells) continue;
    let into = -1;
    let edge = 0;
    for (const [n, length] of piece.touch) {
      if (!gone[n] && length > edge) {
        into = n;
        edge = length;
      }
    }
    if (into < 0) continue;
    const target = list[into];
    for (const k of piece.cells) target.cells.push(k);
    for (const [n, length] of piece.touch) {
      if (n === into || gone[n]) continue;
      target.touch.set(n, (target.touch.get(n) ?? 0) + length);
      list[n].touch.set(into, (list[n].touch.get(into) ?? 0) + length);
    }
    gone[i] = 1;
  }
  return list.filter((_, i) => !gone[i]);
}

export function buildMosaic(input: MosaicInput): Mosaic {
  const { region, spacing, roundness, clearance } = input;
  const layout = layoutFor(input);
  const half = spacing / 2;
  // Stones are inset by half the gap, so grow silhouettes by the remainder.
  const offset = clearance - half;
  const { sites, alive } = adapt(input, layout, offset);

  const step = Math.max(1.5, Math.sqrt((region.w * region.h) / 420_000));
  const grid = makeGrid(region, half, step);
  const open = carve(rectMask(grid, region, half), grid, input.obstacles, offset);
  const labels = label(grid, { ...layout, sites }, open, alive);
  const meanCells = (region.w * region.h) / input.density / (step * step);
  const list = mergeSlivers(split(labels, grid.cols), meanCells * 0.32);

  const stones: Stone[] = [];
  const corner = 2 + roundness * layout.cell * 0.08 + roundness * roundness * layout.cell * 0.25;
  const pad = 2;
  for (const piece of list) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = 0;
    let y1 = 0;
    for (const k of piece.cells) {
      const x = k % grid.cols;
      const y = (k - x) / grid.cols;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const cols = x1 - x0 + 1 + pad * 2;
    const rows = y1 - y0 + 1 + pad * 2;
    const outside = new Uint8Array(cols * rows).fill(1);
    for (const k of piece.cells) {
      const x = k % grid.cols;
      const y = (k - x) / grid.cols;
      outside[(y - y0 + pad) * cols + (x - x0 + pad)] = 0;
    }
    const depth = distanceTo(outside, cols, rows);
    let deepest = 0;
    for (const d of depth) if (d > deepest) deepest = d;
    const inradius = (deepest - 0.5) * step - half;
    // Too thin to read as a stone: leave it as negative space.
    if (inradius < Math.max(5, layout.cell * 0.12)) continue;

    const radius = Math.min(corner, inradius * (0.45 + roundness * 0.5));
    const limit = (half + radius) / step + 0.5;
    const core = new Uint8Array(cols * rows);
    for (let i = 0; i < core.length; i++) core[i] = depth[i] >= limit ? 1 : 0;
    const reach = distanceTo(core, cols, rows);
    const field = new Float64Array(cols * rows);
    for (let i = 0; i < field.length; i++) field[i] = radius / step - reach[i] + 0.001;

    const toPaper = ([x, y]: Point): Point => [
      grid.x0 + (x + x0 - pad + 0.5) * step,
      grid.y0 + (y + y0 - pad + 0.5) * step,
    ];
    const d = contours(field, cols, rows)
      .filter((loop) => area(loop) > meanCells * 0.13)
      .map((loop) => smoothPath(loop.map(toPaper), 4 + roundness * 4))
      .join("");
    if (d) stones.push({ site: piece.site, d });
  }
  return { stones, adjacency: layout.adjacency };
}
