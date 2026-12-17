// Marching squares over a scalar field, then smoothing into curved SVG paths.
export type Point = [number, number];

/** Closed loops where the field crosses zero. The field border must be negative. */
export function contours(field: Float64Array, cols: number, rows: number): Point[][] {
  const points = new Map<number, Point>();
  const next = new Map<number, number>();
  const hKey = (x: number, y: number) => (y * cols + x) * 2;
  const vKey = (x: number, y: number) => (y * cols + x) * 2 + 1;
  const cross = (key: number, ax: number, ay: number, bx: number, by: number) => {
    if (!points.has(key)) {
      const a = field[ay * cols + ax];
      const b = field[by * cols + bx];
      const t = a / (a - b);
      points.set(key, [ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
    return key;
  };

  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const tl = field[y * cols + x] > 0;
      const tr = field[y * cols + x + 1] > 0;
      const br = field[(y + 1) * cols + x + 1] > 0;
      const bl = field[(y + 1) * cols + x] > 0;
      if (tl === tr && tr === br && br === bl) continue;
      // Walk the cell edges clockwise; each segment runs from an exit to an entry.
      const edges: { key: number; enters: boolean }[] = [];
      if (tl !== tr) edges.push({ key: cross(hKey(x, y), x, y, x + 1, y), enters: tr });
      if (tr !== br) edges.push({ key: cross(vKey(x + 1, y), x + 1, y, x + 1, y + 1), enters: br });
      if (br !== bl) edges.push({ key: cross(hKey(x, y + 1), x, y + 1, x + 1, y + 1), enters: bl });
      if (bl !== tl) edges.push({ key: cross(vKey(x, y), x, y, x, y + 1), enters: tl });
      edges.forEach((e, i) => {
        if (e.enters) next.set(e.key, edges[(i + 1) % edges.length].key);
      });
    }
  }

  const loops: Point[][] = [];
  for (const start of [...next.keys()]) {
    const loop: Point[] = [];
    let key = start;
    while (next.has(key)) {
      loop.push(points.get(key)!);
      const following = next.get(key)!;
      next.delete(key);
      key = following;
    }
    if (loop.length > 5) loops.push(loop);
  }
  return loops;
}

export function area(loop: Point[]) {
  let a = 0;
  for (let i = 0; i < loop.length; i++) {
    const [x0, y0] = loop[i];
    const [x1, y1] = loop[(i + 1) % loop.length];
    a += x0 * y1 - x1 * y0;
  }
  return Math.abs(a / 2);
}

/** Resamples evenly, relaxes pixel noise and emits quadratic curves through midpoints. */
export function smoothPath(loop: Point[], spacing: number) {
  const lengths = loop.map((p, i) => {
    const q = loop[(i + 1) % loop.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const total = lengths.reduce((a, b) => a + b, 0);
  const count = Math.max(8, Math.round(total / spacing));
  let pts: Point[] = [];
  let seg = 0;
  let walked = 0;
  for (let i = 0; i < count; i++) {
    const s = (total * i) / count;
    while (walked + lengths[seg] < s) walked += lengths[seg++];
    const t = lengths[seg] ? (s - walked) / lengths[seg] : 0;
    const a = loop[seg];
    const b = loop[(seg + 1) % loop.length];
    pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  for (let r = 0; r < 2; r++) {
    pts = pts.map((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length];
      const b = pts[(i + 1) % pts.length];
      return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4];
    });
  }
  const f = (n: number) => Math.round(n * 10) / 10;
  const mid = (i: number) => {
    const a = pts[i % pts.length];
    const b = pts[(i + 1) % pts.length];
    return `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  };
  let d = `M${mid(pts.length - 1)}`;
  for (let i = 0; i < pts.length; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${mid(i)}`;
  return d + "Z";
}
