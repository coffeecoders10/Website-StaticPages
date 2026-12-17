// Spatial exclusion: rasterises the real silhouettes, grown by an offset, onto a grid.
// A round-joined stroke of width 2r around a filled path is exactly its offset by r.
import type { Grid } from "./sites";
import type { Obstacle } from "./types";

export function carve(open: Uint8Array, grid: Grid, obstacles: Obstacle[], offset: number) {
  if (!obstacles.length) return open;
  const canvas = new OffscreenCanvas(grid.cols, grid.rows);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return open;
  const k = 1 / grid.step;
  ctx.fillStyle = ctx.strokeStyle = "#000";
  ctx.lineJoin = ctx.lineCap = "round";
  for (const o of obstacles) {
    ctx.setTransform(k, 0, 0, k, -grid.x0 * k, -grid.y0 * k);
    ctx.transform(...o.matrix);
    const width = (2 * Math.max(0, offset + o.outlineWidth)) / o.scale;
    ctx.lineWidth = width || 0.001;
    for (const d of o.paths) {
      const path = new Path2D(d);
      ctx.fill(path);
      if (width) ctx.stroke(path);
    }
  }
  const data = ctx.getImageData(0, 0, grid.cols, grid.rows).data;
  const out = new Uint8Array(open);
  for (let i = 0; i < out.length; i++) if (data[i * 4 + 3] > 100) out[i] = 0;
  return out;
}
