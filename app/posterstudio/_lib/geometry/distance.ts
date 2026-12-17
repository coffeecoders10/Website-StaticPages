// Exact Euclidean distance transform (Felzenszwalb & Huttenlocher).
const FAR = 1e12;

function pass(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -FAR;
  z[1] = FAR;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    v[++k] = q;
    z[k] = s;
    z[k + 1] = FAR;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

/** Distance, in cells, from every cell to the nearest cell where `target` is 1. */
export function distanceTo(target: Uint8Array, cols: number, rows: number) {
  const n = Math.max(cols, rows);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  const g = new Float64Array(cols * rows);
  for (let i = 0; i < g.length; i++) g[i] = target[i] ? 0 : FAR;
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) f[y] = g[y * cols + x];
    pass(f, rows, d, v, z);
    for (let y = 0; y < rows; y++) g[y * cols + x] = d[y];
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) f[x] = g[y * cols + x];
    pass(f, cols, d, v, z);
    for (let x = 0; x < cols; x++) g[y * cols + x] = Math.sqrt(d[x]);
  }
  return g;
}
