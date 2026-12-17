import { rng } from "./random";

/** Blend two #rrggbb colours; t is the share of the second. */
export function mix(a: string, b: string, t: number) {
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return "#" + [1, 3, 5].map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, "0")).join("");
}

/**
 * A palette slot for every site. Independent of the colours themselves, so editing
 * a swatch repaints without reshuffling, and neighbours avoid sharing a slot.
 */
export function assignColors(adjacency: number[][], paletteSize: number, colorSeed: number) {
  const random = rng(colorSeed);
  const slots = new Array<number>(adjacency.length).fill(-1);
  const used = new Array<number>(paletteSize).fill(0);
  adjacency.forEach((neighbours, site) => {
    const taken = new Set(neighbours.map((n) => slots[n]));
    let best = 0;
    let bestScore = Infinity;
    for (let c = 0; c < paletteSize; c++) {
      const score = (taken.has(c) ? 1000 : 0) + used[c] * 0.35 + random() * 4;
      if (score < bestScore) {
        best = c;
        bestScore = score;
      }
    }
    slots[site] = best;
    used[best]++;
  });
  return slots;
}
