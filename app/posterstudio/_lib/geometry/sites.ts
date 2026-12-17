// Site layout: seeded blue noise, relaxed under a squarish, per-site metric.
// The boxy metric is what turns Voronoi honeycomb into cut stones.
import type { Rect } from "../model";
import { noise2, rng } from "../random";

export type Site = {
  x: number;
  y: number;
  cos: number;
  sin: number;
  aspect: number;
  inv: number; // 1 / weight^4
};

export type Grid = { x0: number; y0: number; step: number; cols: number; rows: number };

export type Layout = {
  sites: Site[];
  /** Mean distance between sites. */
  cell: number;
  warp: (x: number, y: number) => [number, number];
  adjacency: number[][];
};

export function makeGrid(region: Rect, pad: number, step: number): Grid {
  const margin = pad + step * 2;
  return {
    x0: region.x - margin,
    y0: region.y - margin,
    step,
    cols: Math.ceil((region.w + margin * 2) / step),
    rows: Math.ceil((region.h + margin * 2) / step),
  };
}

/** Labels every grid point that `open` marks with its nearest site. Others get -1. */
export function label(grid: Grid, layout: Pick<Layout, "sites" | "cell" | "warp">, open: Uint8Array, alive?: Uint8Array) {
  const { sites, cell, warp } = layout;
  const { x0, y0, step, cols, rows } = grid;
  const size = cell * 1.1;
  const bx = Math.ceil((cols * step) / size) + 1;
  const by = Math.ceil((rows * step) / size) + 1;
  const bucket = (v: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(v / size)));
  const buckets: number[][] = Array.from({ length: bx * by }, () => []);
  sites.forEach((s, i) => {
    if (alive && !alive[i]) return;
    buckets[bucket(s.y - y0, by) * bx + bucket(s.x - x0, bx)].push(i);
  });
  // Candidates for each bucket, widening the search where sites are sparse.
  const near: number[][] = buckets.map((_, k) => {
    const cx = k % bx;
    const cy = Math.floor(k / bx);
    for (let reach = 2; reach < Math.max(bx, by) + 2; reach++) {
      const found: number[] = [];
      for (let y = Math.max(0, cy - reach); y <= Math.min(by - 1, cy + reach); y++)
        for (let x = Math.max(0, cx - reach); x <= Math.min(bx - 1, cx + reach); x++) found.push(...buckets[y * bx + x]);
      if (found.length) return found;
    }
    return [];
  });

  const labels = new Int32Array(cols * rows).fill(-1);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (!open[k]) continue;
      const [px, py] = warp(x0 + (i + 0.5) * step, y0 + (j + 0.5) * step);
      const list = near[bucket(py - y0, by) * bx + bucket(px - x0, bx)];
      let best = Infinity;
      for (let n = 0; n < list.length; n++) {
        const s = sites[list[n]];
        const dx = px - s.x;
        const dy = py - s.y;
        const u = (dx * s.cos + dy * s.sin) * s.aspect;
        const v = (dy * s.cos - dx * s.sin) / s.aspect;
        const u2 = u * u;
        const v2 = v * v;
        const d = (u2 * u2 + v2 * v2) * s.inv;
        if (d < best) {
          best = d;
          labels[k] = list[n];
        }
      }
    }
  }
  return labels;
}

/** One Lloyd step: moves the chosen sites toward the centroid of their cells. */
export function relax(grid: Grid, sites: Site[], labels: Int32Array, strength: number, move?: Uint8Array) {
  const sx = new Float64Array(sites.length);
  const sy = new Float64Array(sites.length);
  const n = new Float64Array(sites.length);
  for (let k = 0; k < labels.length; k++) {
    const s = labels[k];
    if (s < 0) continue;
    sx[s] += grid.x0 + ((k % grid.cols) + 0.5) * grid.step;
    sy[s] += grid.y0 + (Math.floor(k / grid.cols) + 0.5) * grid.step;
    n[s]++;
  }
  return sites.map((s, i) =>
    !n[i] || (move && !move[i])
      ? s
      : { ...s, x: s.x + (sx[i] / n[i] - s.x) * strength, y: s.y + (sy[i] / n[i] - s.y) * strength },
  );
}

export function rectMask(grid: Grid, region: Rect, pad: number) {
  const mask = new Uint8Array(grid.cols * grid.rows);
  for (let j = 0; j < grid.rows; j++) {
    const y = grid.y0 + (j + 0.5) * grid.step;
    if (y < region.y - pad || y > region.y + region.h + pad) continue;
    for (let i = 0; i < grid.cols; i++) {
      const x = grid.x0 + (i + 0.5) * grid.step;
      if (x >= region.x - pad && x <= region.x + region.w + pad) mask[j * grid.cols + i] = 1;
    }
  }
  return mask;
}

export function createLayout(region: Rect, count: number, irregularity: number, sizeVariation: number, seed: number): Layout {
  const random = rng(seed);
  const cell = Math.sqrt((region.w * region.h) / count);
  const tilt = (random() - 0.5) * 0.5;

  // Best-candidate sampling keeps the starting points evenly spread.
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    let best = { x: 0, y: 0 };
    let bestD = -1;
    for (let c = 0; c < 12; c++) {
      const p = { x: region.x + random() * region.w, y: region.y + random() * region.h };
      let d = Infinity;
      for (const q of points) d = Math.min(d, (p.x - q.x) ** 2 + (p.y - q.y) ** 2);
      if (d > bestD) {
        bestD = d;
        best = p;
      }
    }
    points.push(best);
  }

  let sites: Site[] = points.map((p) => {
    const angle = tilt + (random() - 0.5) * (0.25 + irregularity * 1.3);
    const weight = Math.exp((random() - 0.5) * sizeVariation * 1.25);
    return {
      ...p,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      aspect: Math.exp((random() - 0.5) * (0.12 + irregularity * 0.55)),
      inv: 1 / weight ** 4,
    };
  });

  const nx = noise2(seed + 11);
  const ny = noise2(seed + 29);
  const amp = cell * (0.03 + irregularity * 0.2);
  const freq = 1 / (cell * 0.95);
  const warp = (x: number, y: number): [number, number] => [
    x + nx(x * freq, y * freq) * amp,
    y + ny(x * freq, y * freq) * amp,
  ];

  const grid = makeGrid(region, 0, cell / 13);
  const open = rectMask(grid, region, 0);
  // Less relaxation leaves more variety.
  const rounds = Math.round(7 - irregularity * 4);
  for (let r = 0; r < rounds; r++) sites = relax(grid, sites, label(grid, { sites, cell, warp }, open), 0.9);

  const labels = label(grid, { sites, cell, warp }, open);
  const sets = sites.map(() => new Set<number>());
  const reach = Math.max(1, Math.round(cell / grid.step / 8));
  for (let k = 0; k < labels.length; k++) {
    const a = labels[k];
    if (a < 0) continue;
    for (const o of [reach, reach * grid.cols]) {
      const b = labels[k + o] ?? -1;
      if (b >= 0 && b !== a) {
        sets[a].add(b);
        sets[b].add(a);
      }
    }
  }
  return { sites, cell, warp, adjacency: sets.map((s) => [...s]) };
}
