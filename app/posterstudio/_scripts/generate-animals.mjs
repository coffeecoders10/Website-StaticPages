// Writes the animal assets in ../_content/animals/ (snake, koi, turtle, gecko, wolf, lion, crane, swallow).
// Run from the repo root: node app/posterstudio/_scripts/generate-animals.mjs
// Those files are generated: change the shapes here, then run this again.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const out = fileURLToPath(new URL("../_content/animals", import.meta.url));
const f = (n) => Math.round(n * 10) / 10;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, s) => [a[0] * s, a[1] * s];
const len = (a) => Math.hypot(a[0], a[1]);
const norm = (a) => mul(a, 1 / (len(a) || 1));
const dist = (a, b) => len(sub(a, b));

// centripetal Catmull-Rom sampling
function spline(P, closed = false, step = 24) {
  const n = P.length, res = [];
  const get = (i) => closed ? P[(i + n) % n] : i < 0 ? sub(mul(P[0], 2), P[1]) : i >= n ? sub(mul(P[n - 1], 2), P[n - 2]) : P[i];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const t1 = Math.sqrt(dist(p0, p1)) || 1e-4, t2 = t1 + (Math.sqrt(dist(p1, p2)) || 1e-4), t3 = t2 + (Math.sqrt(dist(p2, p3)) || 1e-4);
    const lerp = (a, b, ta, tb, t) => add(mul(a, (tb - t) / (tb - ta)), mul(b, (t - ta) / (tb - ta)));
    for (let s = 0; s < step; s++) {
      const t = t1 + (t2 - t1) * (s / step);
      const a1 = lerp(p0, p1, 0, t1, t), a2 = lerp(p1, p2, t1, t2, t), a3 = lerp(p2, p3, t2, t3, t);
      const b1 = lerp(a1, a2, 0, t2, t), b2 = lerp(a2, a3, t1, t3, t);
      res.push(lerp(b1, b2, t1, t2, t));
    }
  }
  if (!closed) res.push(P[n - 1]);
  return res;
}
// resample polyline at even spacing
function resample(pts, gap, closed) {
  const src = closed ? [...pts, pts[0]] : pts;
  let total = 0; const acc = [0];
  for (let i = 1; i < src.length; i++) acc.push(total += dist(src[i - 1], src[i]));
  const n = Math.max(closed ? 8 : 3, Math.round(total / gap));
  const res = []; let j = 1;
  for (let k = 0; k < (closed ? n : n + 1); k++) {
    const s = total * k / n;
    while (j < src.length - 1 && acc[j] < s) j++;
    const u = (s - acc[j - 1]) / (acc[j] - acc[j - 1] || 1);
    res.push(add(src[j - 1], mul(sub(src[j], src[j - 1]), u)));
  }
  return res;
}
// smooth cubic path through points
function path(P, closed) {
  const n = P.length;
  const get = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1 = add(p1, mul(sub(p2, p0), 1 / 6)), c2 = sub(p2, mul(sub(p3, p1), 1 / 6));
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}
const blob = (P, gap = 9) => path(resample(spline(P, true), gap, true), true);
// monotone smooth profile interpolation
function profile(stops, t) {
  let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
  const slope = (k) => { if (k <= 0 || k >= stops.length - 1) return (stops[Math.min(k + 1, stops.length - 1)][1] - stops[Math.max(k - 1, 0)][1]) / (stops[Math.min(k + 1, stops.length - 1)][0] - stops[Math.max(k - 1, 0)][0]);
    const a = (stops[k][1] - stops[k - 1][1]) / (stops[k][0] - stops[k - 1][0]), b = (stops[k + 1][1] - stops[k][1]) / (stops[k + 1][0] - stops[k][0]);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const [x0, y0] = stops[i], [x1, y1] = stops[i + 1], h = x1 - x0, u = Math.max(0, Math.min(1, (t - x0) / h));
  const u2 = u * u, u3 = u2 * u;
  return y0 * (2 * u3 - 3 * u2 + 1) + h * slope(i) * (u3 - 2 * u2 + u) + y1 * (-2 * u3 + 3 * u2) + h * slope(i + 1) * (u3 - u2);
}
function spineOf(P) {
  const pts = resample(spline(P, false, 40), 3, false);
  const at = (t) => {
    const x = Math.max(0, Math.min(1, t)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), u = x - i;
    const p = add(pts[i], mul(sub(pts[i + 1], pts[i]), u));
    const tan = norm(sub(pts[Math.min(pts.length - 1, i + 3)], pts[Math.max(0, i - 2)]));
    return { p, tan, nor: [-tan[1], tan[0]] };
  };
  return { pts, at };
}
// tapered body from a spine and half-width stops, with round caps
function tube(P, stops, gap = 7) {
  const s = spineOf(P), N = 420, L = [], R = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, { p, nor } = s.at(t), w = Math.max(0.5, profile(stops, t));
    L.push(add(p, mul(nor, w))); R.push(add(p, mul(nor, -w)));
  }
  const cap = (t, dir) => { const { p, tan, nor } = s.at(t), w = Math.max(0.5, profile(stops, t)); const res = [];
    for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8; res.push(add(p, add(mul(nor, Math.cos(a) * w * dir), mul(tan, Math.sin(a) * w * dir)))); } return res; };
  const loop = [...L, ...cap(1, 1), ...R.reverse(), ...cap(0, -1)];
  return path(resample(loop, gap, true), true);
}
const circle = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const local = (s, t, x, y) => { const { p, tan, nor } = s.at(t); return add(p, add(mul(nor, x), mul(tan, y))); };


// ---------- detail helpers (flat tones and tapered ink) ----------
const poly = (P) => "M" + P.map((p) => `${f(p[0])} ${f(p[1])}`).join("L") + "Z";
const smooth = (P, gap = 6) => path(resample(spline(P, true, 10), gap, true), true);
// filled stroke that swells in the middle (or at the start) and dies to a point
function ink(P, w, mode = "both") {
  const fine = spline(P, false, 16), total = fine.reduce((a, q, i) => a + (i ? dist(fine[i - 1], q) : 0), 0);
  const pts = resample(fine, total < 70 ? 2.8 : 8, false), L = [], R = [], n = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n, tan = norm(sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])), nor = [-tan[1], tan[0]];
    const k = mode === "start" ? (1 - t) ** 0.8 : Math.sin(Math.PI * t) ** 0.7;
    const h = Math.max(0.25, (w / 2) * k);
    L.push(add(pts[i], mul(nor, h))); R.push(add(pts[i], mul(nor, -h)));
  }
  return poly([...L, ...R.reverse()]);
}
const on = (s, W, t, u) => local(s, t, u * profile(W, t), 0);
// region of a body between two lateral fractions, pinched to nothing at both ends
function band(s, W, t0, t1, u0, u1, n = 40) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, t = t0 + (t1 - t0) * k, open = Math.min(1, Math.sin(Math.PI * k) * 3);
    A.push(on(s, W, t, u1)); B.push(on(s, W, t, u1 + (u0 - u1) * open));
  }
  return poly([...A, ...B.reverse()]);
}
// closed shape given as [t offset, u] pairs on the body
const patch = (s, W, t, list) => smooth(list.map(([dt, u]) => on(s, W, t + dt, u)), 5);
const inset = (P, k, c) => { const m = c || mul(P.reduce(add, [0, 0]), 1 / P.length); return P.map((p) => add(m, mul(sub(p, m), k))); };
const oval = (c, rx, ry, dir = [0, 1]) => { const nor = [-dir[1], dir[0]]; return smooth(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return add(c, add(mul(nor, Math.cos(a) * rx), mul(dir, Math.sin(a) * ry))); }), 4); };
// Eyes sit on the sides of the head, so from above each one is seen nearly edge-on:
// a narrow lens bulging past the outline, pupil facing outwards, under a brow ridge.
// `c` is on the head's edge, `along` runs down that edge and `out` points away from the head.
function eye(d, parts, c, along, out, r) {
  const a = norm(along), o = norm(out), w = r * 0.56;
  const at = (x, y) => add(c, add(mul(o, x), mul(a, y)));
  parts.push(oval(c, w + 1, r, a));
  d.light.push(oval(c, w, r * 0.92, a));
  d.marks.push(oval(c, w + 1.3, r + 0.8, a) + oval(c, w - 0.5, r * 0.84, a));
  d.marks.push(oval(at(w * 0.42, 0), w * 0.55, r * 0.46, a));
  d.marks.push(ink([at(-w * 0.9, -r * 1.55), at(-w - r * 0.42, 0), at(-w * 0.9, r * 1.45)], r * 0.5));
}
let seed = 11;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function emit(id, name, a) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of a.silhouette) { const nums = d.replace(/a[^aZ]*/g, "").match(/-?\d+(\.\d+)?/g).map(Number); for (let i = 0; i + 1 < nums.length; i += 2) { x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]); } }
  const bounds = [f(x0), f(y0), f(x1 - x0), f(y1 - y0)];
  const list = (v) => "[\n" + v.map((x) => "    " + JSON.stringify(x) + ",\n").join("") + "  ]";
  fs.writeFileSync(`${out}/${id}.ts`, `import type { AnimalAsset } from "./types";

// Vector asset: paths in its own coordinate space. \`silhouette\` parts may overlap;
// their union is the body, both for drawing and for carving the background.
export const ${id}: AnimalAsset = {
  id: "${id}",
  name: "${name}",
  bounds: ${JSON.stringify(bounds)},
  silhouette: ${list(a.silhouette)},
  shade: ${list(a.shade)},
  light: ${list(a.light)},
  strokes: ${list(a.strokes)},
  marks: ${list(a.marks)},
};
`);
  console.log(id, bounds);
}
const snout = (length, width, rest) => [...[0, 0.04, 0.12, 0.25, 0.45, 0.7].map((u) => [u * length, Math.max(2.5, width * Math.sqrt(1 - (1 - u) ** 2))]), [length, width], ...rest];

// ---------- snake ----------
{
  const P = [[392,52],[345,92],[268,138],[170,210],[128,312],[168,408],[282,452],[402,492],[476,582],[452,690],[350,732],[232,734],[138,790],[134,882],[214,938],[322,928],[376,872],[356,822]];
  const W = snout(0.036, 31, [[0.052,30],[0.086,17.5],[0.15,28],[0.28,40],[0.45,43],[0.62,36],[0.78,23],[0.9,11.5],[1,1.6]]);
  const s = spineOf(P), d = { shade: [], light: [], strokes: [], marks: [] }, eyes = [];
  d.shade.push(band(s, W, 0.075, 0.985, 0.66, 1, 120), band(s, W, 0.075, 0.985, -1, -0.66, 120));
  const step = 0.052;
  for (let t = 0.135; t < 0.9; t += step) {
    const saddle = [[-0.022,0],[-0.012,0.3],[0,0.6],[0.012,0.3],[0.022,0],[0.012,-0.3],[0,-0.6],[-0.012,-0.3]];
    d.shade.push(patch(s, W, t, saddle));
    d.light.push(patch(s, W, t, saddle.map(([a, u]) => [a * 0.42, u * 0.42])));
    const edge = saddle.map(([a, u]) => on(s, W, t + a, u));
    d.marks.push(ink([edge[6], edge[7], edge[0], edge[1], edge[2]], 3.4), ink([edge[2], edge[3], edge[4], edge[5], edge[6]], 3.4));
    for (const k of [1, -1]) {
      d.marks.push(oval(on(s, W, t + step / 2, k * 0.5), Math.max(1.4, profile(W, t) * 0.08), Math.max(2, profile(W, t) * 0.13), s.at(t + step / 2).tan));
      // flank scales: small crescents riding the cross-contour
      for (const [dt, u] of [[0.008, 0.82], [0.026, 0.86], [0.043, 0.82]]) d.marks.push(ink([on(s, W, t + dt - 0.008, k * (u - 0.1)), on(s, W, t + dt + 0.003, k * u), on(s, W, t + dt - 0.006, k * (u + 0.12))], 2.4));
    }
  }
  for (let t = 0.905; t < 0.97; t += 0.014) d.marks.push(ink([on(s, W, t, -0.55), on(s, W, t + 0.006, 0), on(s, W, t, 0.55)], 1.8));
  // head
  d.light.push(patch(s, W, 0.047, [[-0.026,0],[0,0.2],[0.03,0.3],[0.016,0],[0.03,-0.3],[0,-0.2]]));
  d.shade.push(patch(s, W, 0.06, [[-0.02,0.5],[0,0.92],[0.03,0.7],[0.005,0.5]]), patch(s, W, 0.06, [[-0.02,-0.5],[0,-0.92],[0.03,-0.7],[0.005,-0.5]]));
  for (const k of [1, -1]) {
    eye(d, eyes, on(s, W, 0.042, k * 0.9), s.at(0.042).tan, sub(on(s, W, 0.042, k), on(s, W, 0.042, 0)), 8);
    d.marks.push(oval(on(s, W, 0.008, k * 0.42), 1.8, 2.4, s.at(0.008).tan));
    d.marks.push(ink([on(s, W, 0.02, k * 0.12), on(s, W, 0.03, k * 0.34), on(s, W, 0.024, k * 0.62)], 2.6));
    d.marks.push(ink([on(s, W, 0.047, k * 0.66), on(s, W, 0.064, k * 0.62), on(s, W, 0.08, k * 0.3)], 3));
  }
  const { tan, nor } = s.at(0), root = s.at(0.004).p;
  const tip = (a, x) => add(root, add(mul(tan, -a), mul(nor, x)));
  const tongue = [ink([tip(0, 0), tip(22, 1), tip(36, 0)], 9), ink([tip(31, 0), tip(42, 4), tip(52, 11)], 5.5, "start"), ink([tip(31, 0), tip(42, -4), tip(52, -11)], 5.5, "start")];
  d.marks.push(...tongue);
  emit("snake", "Snake", { silhouette: [...tongue, tube(P, W), ...eyes], ...d });
}
// ---------- koi ----------
{
  const P = [[14,-214],[-4,-156],[-16,-76],[-6,12],[20,86],[34,146],[24,192]];
  const W = snout(0.085, 37, [[0.17,47],[0.33,55],[0.5,48],[0.72,29],[0.89,14],[1,9]]);
  const s = spineOf(P), d = { shade: [], light: [], strokes: [], marks: [] };
  const eyes = [];
  const tailP = [[22,176],[40,200],[68,224],[104,250],[124,296],[120,334],[96,304],[70,282],[46,272],[28,268],[18,300],[-4,348],[-44,376],[-84,378],[-52,352],[-34,312],[-20,262],[-2,212],[16,176]];
  const fins = [
    { P: [[-46,-100],[-84,-94],[-128,-68],[-160,-24],[-170,26],[-142,10],[-112,-8],[-82,-30],[-52,-56]], base: [-48,-84], tips: [[-158,4],[-150,-24],[-130,-46],[-116,-14],[-96,-26]] },
    { P: [[40,-104],[78,-108],[124,-92],[160,-58],[180,-10],[148,-22],[114,-28],[78,-44],[42,-62]], base: [42,-86], tips: [[168,-20],[158,-48],[134,-74],[122,-34],[100,-42]] },
    { P: [[-30,34],[-58,48],[-78,76],[-82,108],[-62,94],[-40,80],[-18,66]], base: [-24,44], tips: [[-76,98],[-70,72],[-52,80]] },
    { P: [[34,30],[60,38],[86,60],[100,90],[76,80],[56,72],[34,62]], base: [32,44], tips: [[92,82],[80,60],[62,68]] },
  ];
  for (const fin of fins) {
    d.light.push(smooth(inset(fin.P, 0.68, add(fin.base, mul(sub(mul(fin.P.reduce(add, [0,0]), 1 / fin.P.length), fin.base), 1.25))), 6));
    for (const tip of fin.tips) { const mid = add(fin.base, mul(sub(tip, fin.base), 0.55)); d.marks.push(ink([fin.base, add(mid, [0, -5]), tip], 3.8, "start")); }
  }
  d.light.push(
    smooth([[16,214],[6,262],[-14,314],[-42,352],[-58,362],[-34,326],[-18,276],[2,228]], 6),
    smooth([[30,212],[58,242],[92,266],[108,298],[110,316],[86,286],[58,264],[36,242]], 6));
  for (const q of [[[108,310],[74,252],[26,196]],[[84,282],[54,236],[24,194]],[[52,262],[36,226],[20,194]],[[-72,374],[-24,298],[14,194]],[[-46,350],[-12,276],[18,196]],[[-4,336],[2,262],[20,200]],[[20,286],[18,236],[20,200]]]) d.marks.push(ink([...q].reverse(), 3.8, "start"));
  // body: shaded flanks, pale kohaku patches, overlapping scales
  d.shade.push(band(s, W, 0.04, 0.99, 0.72, 1, 80), band(s, W, 0.04, 0.99, -1, -0.72, 80));
  d.light.push(
    patch(s, W, 0.075, [[-0.045,0],[-0.02,0.42],[0.03,0.3],[0.05,-0.05],[0.02,-0.42],[-0.02,-0.36]]),
    patch(s, W, 0.37, [[-0.09,0.05],[-0.05,0.62],[0.02,0.82],[0.07,0.34],[0.11,0.12],[0.06,-0.3],[0.02,-0.7],[-0.04,-0.46]]),
    patch(s, W, 0.66, [[-0.06,-0.1],[-0.03,0.45],[0.04,0.7],[0.08,0.1],[0.11,-0.45],[0.03,-0.74],[-0.01,-0.4]]),
  );
  const row = 0.042;
  for (let r = 0, t = 0.285; t < 0.84; t += row, r++) {
    const w = profile(W, t), n = w > 40 ? 3 : w > 24 ? 2 : 1;
    for (let i = -n; i <= n; i++) {
      const u = (i + (r % 2 ? 0.5 : 0)) * (0.74 / n);
      if (Math.abs(u) > 0.78 || (t > 0.34 && t < 0.7 && u > -0.1 && u < 0.24)) continue;
      const half = 0.36 / n;
      d.marks.push(ink([on(s, W, t, u - half), on(s, W, t + row * 0.5, u - half * 0.55), on(s, W, t + row * 0.68, u), on(s, W, t + row * 0.5, u + half * 0.55), on(s, W, t, u + half)], 2.1));
    }
  }
  d.shade.push(patch(s, W, 0.5, [[-0.17,0],[-0.1,0.17],[0.04,0.21],[0.19,0.05],[0.05,-0.03],[-0.08,-0.05]]));
  d.marks.push(ink([on(s, W, 0.33, 0), on(s, W, 0.4, -0.05), on(s, W, 0.52, -0.02), on(s, W, 0.69, 0.04)], 3.4));
  d.marks.push(ink([on(s, W, 0.33, 0), on(s, W, 0.46, 0.21), on(s, W, 0.6, 0.19), on(s, W, 0.69, 0.04)], 3.4));
  for (let t = 0.36; t < 0.68; t += 0.045) d.marks.push(ink([on(s, W, t, 0), on(s, W, t + 0.035, 0.17)], 2.2, "start"));
  for (const k of [1, -1]) {
    const gill = [on(s, W, 0.155, k * 0.96), on(s, W, 0.215, k * 0.74), on(s, W, 0.245, k * 0.36), on(s, W, 0.25, k * 0.04)];
    d.marks.push(ink(gill, 4.6));
    d.shade.push(smooth([...gill, on(s, W, 0.225, k * 0.2), on(s, W, 0.19, k * 0.66)], 5));
    d.marks.push(ink([on(s, W, 0.025, k * 0.2), on(s, W, 0.06, k * 0.3), on(s, W, 0.085, k * 0.55)], 2.6));
    eye(d, eyes, on(s, W, 0.102, k * 0.93), s.at(0.102).tan, sub(on(s, W, 0.102, k), on(s, W, 0.102, 0)), 9.5);
  }
  d.marks.push(ink([on(s, W, 0.022, -0.55), on(s, W, 0.012, 0), on(s, W, 0.022, 0.55)], 3.2));
  const barbL = tube([[2,-204],[-10,-222],[-26,-228],[-42,-220]], [[0,3.4],[1,1.2]], 4);
  const barbR = tube([[24,-204],[40,-218],[56,-220],[68,-206]], [[0,3.4],[1,1.2]], 4);
  emit("koi", "Koi", { silhouette: [blob(tailP), ...fins.map((x) => blob(x.P)), barbL, barbR, tube(P, W), ...eyes], ...d });
}
// ---------- sea turtle ----------
{
  const shellP = [[0,-132],[58,-120],[100,-78],[116,-14],[106,54],[74,116],[32,158],[0,174],[-32,158],[-74,116],[-106,54],[-116,-14],[-100,-78],[-58,-120]];
  const rimP = [[0,-112],[50,-102],[84,-66],[98,-12],[90,46],[62,100],[28,136],[0,148],[-28,136],[-62,100],[-90,46],[-98,-12],[-84,-66],[-50,-102]];
  const headP = [[-20,-118],[-25,-150],[-38,-180],[-36,-212],[-20,-236],[0,-244],[20,-236],[36,-212],[38,-180],[25,-150],[20,-118]];
  const front = [[62,-108],[108,-138],[166,-146],[222,-122],[262,-76],[284,-18],[292,44],[268,28],[236,-16],[196,-52],[150,-66],[106,-58],[86,-40]];
  const rear = [[58,106],[92,116],[126,146],[140,188],[126,212],[100,204],[72,178],[44,140]];
  const mir = (P) => P.map(([x, y]) => [-x, y]).reverse();
  const d = { shade: [], light: [], strokes: [], marks: [] }, eyes = [];
  const seam = (P, w = 3.2) => P.forEach((p, i) => d.marks.push(ink([p, P[(i + 1) % P.length]].flatMap((q, j, a) => j ? [mul(add(a[0], q), 0.5), q] : [q]), w + 0.0)));
  const scute = (P, centreDrop = 0) => {
    seam(P);
    d.shade.push(poly(inset(P, 0.84)));
    const m = add(mul(P.reduce(add, [0,0]), 1 / P.length), [0, centreDrop]);
    d.light.push(smooth(inset(P, 0.36, m), 5));
    d.strokes.push(poly(inset(P, 0.62)));
    // radiating growth lines from the areola
    for (const p of P) d.marks.push(ink([add(m, mul(sub(p, m), 0.4)), add(m, mul(sub(p, m), 0.76))], 2.2, "start"));
  };
  scute([[-26,-108],[26,-108],[36,-68],[0,-48],[-36,-68]], 6);
  scute([[0,-48],[42,-20],[40,28],[0,48],[-40,28],[-42,-20]]);
  scute([[0,48],[34,70],[28,110],[0,128],[-28,110],[-34,70]]);
  for (const k of [1, -1]) {
    const m = (P) => P.map(([x, y]) => [x * k, y]);
    scute(m([[36,-68],[82,-64],[96,-13],[42,-20]]));
    scute(m([[42,-20],[96,-13],[88,44],[40,28]]));
    scute(m([[40,28],[88,44],[60,98],[34,70]]));
    scute(m([[34,70],[60,98],[29,132],[28,110]]));
    scute(m([[27,-108],[49,-101],[81,-66],[36,-68]]));
  }
  // marginal scutes: alternate tones between rim and shell edge
  const rim = resample(spline(rimP, true, 40), 2, true), edge = resample(spline(shellP, true, 40), 2, true), N = 26;
  const pick = (L, t) => L[Math.round(((t % 1) + 1) % 1 * L.length) % L.length];
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, run = (L, a, b) => Array.from({ length: 7 }, (_, j) => pick(L, a + (b - a) * j / 6));
    (i % 2 ? d.light : d.shade).push(poly([...run(rim, t0, t1), ...run(edge, t1, t0)]));
    d.marks.push(ink([pick(rim, t0), mul(add(pick(rim, t0), pick(edge, t0)), 0.5), inset([pick(edge, t0)], 0.99, [0,20])[0]], 2.8));
  }
  d.strokes.push(blob(rimP));
  // flippers: a row of plates along the leading edge, then speckled skin
  for (const k of [1, -1]) {
    const m = (p) => [p[0] * k, p[1]];
    const lead = spineOf([[88,-106],[140,-130],[192,-122],[236,-90],[262,-50],[276,-6],[284,28]]);
    for (let i = 0; i < 9; i++) {
      const t = 0.04 + i * 0.112, a = lead.at(t), size = 15 - i * 1.1;
      const c = m(a.p), dir = norm(m(a.tan));
      d.shade.push(oval(c, size * 0.62, size * 0.88, dir));
      d.marks.push(ink(Array.from({ length: 7 }, (_, j) => { const g = -0.4 + j / 6 * Math.PI * 1.25; return add(c, add(mul(dir, Math.cos(g) * size), mul([-dir[1] * k, dir[0] * k], Math.sin(g) * size * 0.78))); }), 2.6));
    }
    for (let i = 0; i < 26; i++) {
      const t = 0.08 + rand() * 0.84, a = lead.at(t), off = 20 + rand() * 24 * (1 - t);
      const p = add(a.p, mul(a.nor, off));
      d.marks.push(oval(m(p), 1.6 + rand() * 2.2 * (1 - t), 2.4 + rand() * 3 * (1 - t), norm(m(a.tan))));
    }
    d.light.push(ink([[96,-84],[150,-96],[204,-74],[242,-36],[268,6]].map(m), 17));
    const rl = [[72,128],[98,148],[116,174],[124,196]].map(m);
    d.light.push(ink(rl, 15));
    for (const [x, y, r] of [[108,146,6],[121,164,5],[128,184,4.2],[96,132,6.5],[86,160,4],[104,184,3.4]]) { d.shade.push(oval(m([x, y]), r, r * 1.3, norm(m([0.6, 1])))); }
  }
  // head plates, eyes, beak
  for (const P of [[[-9,-214],[9,-214],[13,-198],[0,-188],[-13,-198]],[[0,-185],[13,-174],[10,-156],[-10,-156],[-13,-174]],[[-9,-152],[9,-152],[7,-136],[-7,-136]]]) { d.shade.push(poly(P)); seam(P, 2.6); }
  for (const k of [1, -1]) {
    for (const P of [[[14,-196],[26,-188],[26,-172],[15,-176]],[[11,-218],[20,-226],[25,-218],[16,-210]],[[17,-170],[27,-166],[22,-150],[15,-156]]]) { const Q = P.map(([x, y]) => [x * k, y]); d.shade.push(poly(Q)); seam(Q, 2.2); }
    eye(d, eyes, [35 * k, -204], [0.08 * k, 1], [k, -0.08], 9);
    d.marks.push(oval([6 * k, -235], 1.7, 2.6));
    d.marks.push(ink([[3 * k,-225],[18 * k,-222],[31 * k,-214]], 2.4));
  }
  const tail = blob([[-13,158],[0,210],[13,158],[0,150]], 6);
  emit("turtle", "Sea turtle", { silhouette: [blob(front, 8), blob(mir(front), 8), blob(rear, 8), blob(mir(rear), 8), tail, blob(headP, 7), blob(shellP), ...eyes], ...d });
}
// ---------- gecko ----------
{
  const P = [[0,-262],[-4,-196],[-14,-126],[-10,-44],[10,30],[22,94],[14,160],[-22,214],[-76,244],[-128,226],[-142,184],[-118,156],[-88,164]];
  const W = snout(0.055, 39, [[0.08,42],[0.105,37],[0.15,22],[0.235,34],[0.32,37],[0.42,23],[0.49,19],[0.6,18],[0.78,11],[0.92,5.5],[1,2]]);
  const s = spineOf(P), d = { shade: [], light: [], strokes: [], marks: [] };
  const parts = [tube(P, W)];
  d.shade.push(band(s, W, 0.14, 0.985, 0.68, 1, 90), band(s, W, 0.14, 0.985, -1, -0.68, 90));
  // pale dorsal stripe with a scalloped edge
  const A = [], B = [];
  for (let i = 0; i <= 90; i++) { const k = i / 90, t = 0.125 + 0.42 * k, h = (0.17 + 0.07 * Math.sin(k * 34)) * Math.min(1, Math.sin(Math.PI * k) * 3); A.push(on(s, W, t, h)); B.push(on(s, W, t, -h)); }
  d.light.push(poly([...A, ...B.reverse()]));
  for (let t = 0.57; t < 0.94; t += 0.062) {
    const bar = [[-0.014,-0.96],[0,-0.3],[0.008,0],[0,0.3],[-0.014,0.96],[0.012,0.96],[0.028,0],[0.012,-0.96]];
    d.light.push(patch(s, W, t, bar));
    d.marks.push(ink([0,1,2,3,4].map((i) => on(s, W, t + bar[i][0], bar[i][1])), 2.6));
  }
  const spot = (t, u, r) => { const c = on(s, W, t, u), dir = s.at(t).tan; d.shade.push(oval(c, r * 1.5, r * 1.8, dir)); d.marks.push(oval(c, r * 0.8, r, dir)); };
  for (let t = 0.17, i = 0; t < 0.54; t += 0.027, i++) for (const k of [1, -1]) spot(t + rand() * 0.008, k * (0.38 + 0.28 * ((i + (k > 0 ? 0 : 1)) % 2) + rand() * 0.06), 1.8 + rand() * 2.8);
  for (let i = 0; i < 70; i++) { const t = 0.16 + rand() * 0.4, u = (rand() - 0.5) * 1.7; const c = on(s, W, t, u); d.marks.push(circle(f(c[0]), f(c[1]), 1.3)); }
  const toes = (cx, cy, dir) => {
    parts.push(circle(cx, cy, 11));
    d.light.push(oval([cx, cy], 6, 6));
    for (const off of [-84, -42, 0, 42, 84]) {
      const a = (dir + off) * Math.PI / 180, L = 42 - Math.abs(off) * 0.07, b = (dir + off * 1.12) * Math.PI / 180;
      const tip = [cx + Math.cos(b) * L, cy + Math.sin(b) * L], mid = [cx + Math.cos(a) * L * 0.55, cy + Math.sin(a) * L * 0.55];
      parts.push(tube([[cx, cy], mid, tip], [[0,6.5],[0.55,3.8],[0.86,6.8],[1,5.6]], 4));
      d.light.push(oval(add(tip, mul(norm(sub(mid, tip)), 3)), 3.8, 4.6, norm(sub(tip, mid))));
      d.marks.push(ink([[cx + Math.cos(a) * 8, cy + Math.sin(a) * 8], mid, add(tip, mul(norm(sub(mid, tip)), 9))], 2.2));
    }
  };
  const leg = (pts, w) => {
    parts.push(tube(pts, w, 5));
    const l = spineOf(pts);
    for (const t of [0.3, 0.52, 0.74]) { const c = l.at(t); d.shade.push(oval(c.p, 6.5, 4.5, c.tan)); d.marks.push(oval(c.p, 3, 2.2, c.tan)); }
    for (const [t, x] of [[0.4, 6], [0.62, -6], [0.86, 2]]) { const c = l.at(t), p = add(c.p, mul(c.nor, x)); d.marks.push(circle(f(p[0]), f(p[1]), 1.5)); }
    const e = l.at(0.46);
    d.marks.push(ink([add(e.p, mul(e.nor, 9)), add(e.p, mul(e.tan, 5)), add(e.p, mul(e.nor, -9))], 2.4));
  };
  const F = [[0,19],[0.4,12.5],[0.55,13.5],[1,8]], Bk = [[0,23],[0.4,14],[0.55,15.5],[1,8.5]];
  leg([[-30,-132],[-70,-124],[-98,-138],[-106,-176],[-110,-196]], F); toes(-112, -199, -108);
  leg([[8,-124],[48,-106],[86,-108],[106,-140],[114,-156]], F); toes(116, -159, -58);
  leg([[-6,18],[-52,14],[-86,36],[-86,80],[-92,104]], Bk); toes(-93, 108, 124);
  leg([[24,30],[68,42],[94,74],[84,116],[90,140]], Bk); toes(91, 143, 62);
  for (const k of [1, -1]) {
    eye(d, parts, on(s, W, 0.062, k * 0.94), s.at(0.062).tan, sub(on(s, W, 0.062, k), on(s, W, 0.062, 0)), 12.5);
    d.marks.push(oval(on(s, W, 0.012, k * 0.36), 1.6, 2.2, s.at(0.012).tan));
    d.marks.push(ink([on(s, W, 0.105, k * 0.8), on(s, W, 0.118, k * 0.45), on(s, W, 0.112, k * 0.12)], 2.4));
  }
  d.light.push(patch(s, W, 0.045, [[-0.022,0],[0,0.2],[0.035,0.14],[0.048,0],[0.035,-0.14],[0,-0.2]]));
  emit("gecko", "Gecko", { silhouette: parts, ...d });
}

// ---------- helpers for mammals and birds (head towards -y, mirrored by k) ----------
const flip = (P, k) => (k > 0 ? P : P.map(([x, y]) => [-x, y]).reverse());
const sym = (P) => [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
// closed shape whose edge breaks into pointed tufts that sweep along `drag`
function furry(P, step, depth, drag = [0, 1]) {
  const pts = resample(spline(P, true, 16), step, true), n = pts.length;
  const area = pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], t = norm(sub(b, a)), o = mul([t[1], -t[0]], Math.sign(area));
    const tip = add(mul(add(a, b), 0.5), add(mul(o, depth), mul(drag, depth * 0.9)));
    const c1 = add(a, mul(o, depth * 0.7)), c2 = add(b, mul(o, depth * 0.3));
    d += `Q${f(c1[0])} ${f(c1[1])} ${f(tip[0])} ${f(tip[1])}Q${f(c2[0])} ${f(c2[1])} ${f(b[0])} ${f(b[1])}`;
  }
  return d + "Z";
}
// a leaf-shaped lock of hair or feather from base to tip
function lock(base, tip, w, bend = 0) {
  const t = norm(sub(tip, base)), nor = [-t[1], t[0]], m = add(mul(add(base, tip), 0.5), mul(nor, bend));
  return smooth([base, add(m, mul(nor, w / 2)), tip, add(m, mul(nor, -w / 2))], 5);
}
const feather = (base, tip, w, bend = 0) => {
  const t = norm(sub(tip, base)), m = add(mul(add(base, tip), 0.5), mul([-t[1], t[0]], bend));
  return tube([base, m, tip], [[0, w * 0.3], [0.3, w * 0.5], [0.82, w * 0.4], [1, w * 0.16]], 6);
};
const paw = (parts, d, c, dir, r) => {
  const t = norm(dir), n = [-t[1], t[0]];
  const at = (x, y) => add(c, add(mul(n, x * r), mul(t, y * r)));
  parts.push(smooth([at(-0.8, -0.7), at(-1.05, 0.2), at(-0.7, 0.9), at(0, 1.1), at(0.7, 0.9), at(1.05, 0.2), at(0.8, -0.7), at(0, -0.9)], 6));
  for (const [x, y] of [[-0.74, 0.86], [-0.27, 1.14], [0.27, 1.14], [0.74, 0.86]]) {
    const p = at(x, y);
    parts.push(circle(f(p[0]), f(p[1]), f(r * 0.29)));
    d.light.push(oval(at(x, y * 1.02), r * 0.17, r * 0.22, t));
  }
  for (const x of [-0.5, 0, 0.5]) d.marks.push(ink([at(x, 1.12), at(x * 0.9, 0.7), at(x * 0.7, 0.25)], 3));
};
const fresh = () => ({ shade: [], light: [], strokes: [], marks: [] });
// hair strokes scattered in a box, lying along `dir`
const hair = (d, cx, cy, rx, ry, count, dir, length, width = 2.2) => {
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
    const p = [cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry];
    const t = norm(add(dir, [(p[0] - cx) / rx * 0.35, 0])), l = length * (0.6 + rand() * 0.8);
    d.marks.push(ink([p, add(p, add(mul(t, l * 0.5), [(rand() - 0.5) * 3, 0])), add(p, mul(t, l))], width, "start"));
  }
};

// ---------- wolf ----------
// Seen from straight above, a walking animal hides its legs under the body: only the
// shoulders and haunches show, with a paw peeking out ahead or behind mid-stride.
{
  const d = fresh(), parts = [];
  const step = (pts, w, at, dir, r) => { parts.push(tube(pts, [[0,w],[1,w * 0.7]], 6)); paw(parts, d, at, dir, r); };
  step([[-52,-96],[-72,-136],[-68,-168]], 21, [-67,-178], [0.05,-1], 16);
  step([[-44,134],[-60,170],[-57,200]], 21, [-56,210], [0.05,1], 15);
  const tail = [[-14,150],[16,150],[36,194],[52,250],[50,306],[30,358],[4,388],[-12,356],[-30,300],[-34,234],[-24,184]];
  parts.push(furry(tail, 24, 6, [0.1,1]));
  d.shade.push(smooth([[-2,156],[14,200],[24,258],[20,316],[6,366],[-4,320],[-8,250],[-8,192]], 6));
  d.light.push(smooth([[18,206],[28,252],[28,304],[20,330],[20,270],[14,226]], 5), smooth([[-14,218],[-16,270],[-10,322],[-8,276],[-9,232]], 5));
  const body = [[0,-190],[34,-164],[52,-124],[80,-90],[76,-46],[52,0],[36,46],[50,82],[74,116],[62,152],[28,174],[0,178],[-30,174],[-64,152],[-74,114],[-52,80],[-38,42],[-54,-4],[-76,-48],[-82,-92],[-54,-126],[-34,-164]];
  parts.push(furry(body, 24, 4.5));
  // back: dark saddle, pale flanks, shoulder blades and hips under the coat
  d.shade.push(furry(sym([[0,-150],[24,-116],[30,-66],[18,-8],[14,44],[30,96],[18,142],[0,166]]), 20, 6));
  for (const k of [1, -1]) {
    d.light.push(smooth(flip([[40,-108],[56,-76],[48,-38],[38,-12],[40,-54],[34,-86]], k), 5), smooth(flip([[38,88],[52,116],[42,144],[26,156],[32,128],[28,104]], k), 5));
    d.marks.push(ink(flip([[22,-112],[42,-94],[48,-66],[36,-38]], k), 3.6), ink(flip([[18,84],[40,100],[44,126],[30,150]], k), 3.4));
  }
  const ruff = sym([[0,-222],[36,-208],[54,-176],[58,-140],[38,-118],[18,-100],[0,-90]]);
  parts.push(furry(ruff, 20, 6));
  d.light.push(furry(sym([[0,-184],[30,-176],[44,-150],[38,-128],[20,-130],[0,-112]]), 16, 4));
  d.shade.push(furry(sym([[0,-190],[13,-174],[11,-140],[0,-112]]), 14, 4));
  // head from above: broad skull, ears up, long muzzle ahead
  const skull = sym([[0,-318],[11,-312],[15,-286],[22,-260],[40,-238],[48,-212],[36,-200],[40,-184],[22,-176],[0,-172]]);
  parts.push(furry(skull, 18, 3));
  d.shade.push(smooth(sym([[0,-308],[7,-292],[8,-258],[20,-232],[16,-202],[0,-190]]), 5));
  for (const k of [1, -1]) {
    d.light.push(smooth(flip([[9,-296],[14,-272],[24,-250],[42,-226],[28,-224],[13,-250],[8,-278]], k), 5));
    const ear = flip([[16,-206],[22,-236],[44,-260],[52,-228],[46,-196],[30,-190]], k);
    parts.push(smooth(ear, 5));
    d.shade.push(smooth(inset(ear, 0.62), 4));
    d.marks.push(ink(flip([[18,-206],[24,-234],[43,-258],[50,-230],[46,-200]], k), 3.4));
    d.light.push(ink([[k * 29,-206],[k * 35,-222],[k * 41,-240]], 6, "start"));
    eye(d, [], [k * 23,-249], [k * 0.6,1], [k, -0.6], 7); // mammals: set in the skull, no bulge
  }
  d.marks.push(smooth([[-9,-312],[0,-319],[9,-312],[5,-303],[0,-300],[-5,-303]], 4));
  d.marks.push(ink([[0,-298],[0,-272],[0,-244]], 2));
  hair(d, 0, -140, 46, 36, 26, [0,1], 18, 2.4);
  hair(d, 0, 20, 32, 130, 44, [0,1], 17);
  for (let i = 0; i < 10; i++) { const t = i / 9; d.marks.push(ink([[-6 + t * 14 + (i % 2) * 12, 178 + t * 160], [-2 + t * 14 + (i % 2) * 12, 204 + t * 160]], 2.6, "start")); }
  emit("wolf", "Wolf", { silhouette: parts, ...d });
}
// ---------- lion ----------
{
  const d = fresh(), parts = [];
  const step = (pts, w, at, dir, r) => { parts.push(tube(pts, [[0,w],[1,w * 0.74]], 6)); paw(parts, d, at, dir, r); };
  step([[-54,-70],[-92,-132],[-90,-186]], 27, [-89,-198], [0.05,-1], 22);
  step([[-40,140],[-56,184],[-54,220]], 26, [-53,232], [0.05,1], 20);
  const tail = [[0,168],[4,228],[22,282],[52,322],[68,368],[60,402]];
  parts.push(tube(tail, [[0,15],[0.2,9],[1,7]], 6));
  parts.push(furry([[56,386],[76,394],[78,418],[62,446],[46,424],[44,398]], 14, 5, [0,1]));
  d.shade.push(furry([[58,398],[68,404],[69,420],[61,436],[53,420],[52,406]], 10, 4, [0,1]));
  parts.push(smooth(sym([[0,-120],[52,-104],[76,-62],[72,-20],[52,26],[44,66],[56,104],[66,136],[52,166],[26,186],[0,190]]), 8));
  d.shade.push(lock([0,-30], [0,180], 30));
  for (const k of [1, -1]) {
    d.shade.push(smooth(flip([[60,-60],[70,-30],[56,8],[42,38],[46,-4],[54,-36]], k), 5), smooth(flip([[48,100],[62,134],[50,162],[32,176],[44,140]], k), 5));
    d.light.push(smooth(flip([[16,-30],[38,-18],[34,22],[18,48],[18,8]], k), 5), smooth(flip([[16,112],[38,118],[40,146],[20,160],[14,136]], k), 5));
    d.marks.push(ink(flip([[20,-52],[46,-34],[48,0],[30,32]], k), 3.6), ink(flip([[16,96],[44,110],[50,142],[32,170]], k), 3.4), ink(flip([[50,-72],[66,-44],[62,-14]], k), 2.6));
  }
  d.marks.push(ink([[0,-30],[0,40],[0,110],[0,178]], 3));
  // mane: tufted collar, its locks swept back from the brow
  const ring = (a, k) => [Math.sin(a) * 104 * k, -116 - Math.cos(a) * 110 * k];
  parts.push(furry(Array.from({ length: 14 }, (_, i) => ring(i / 14 * Math.PI * 2, 1)), 28, 11, [0,1]));
  const brow = [0,-182];
  const rows = [[26, 0.66, 1.07, 26, "shade", 0], [22, 0.54, 0.92, 20, "light", 0.5], [18, 0.46, 0.76, 17, "shade", 0.1]];
  for (const [n, from, to, w, tone, off] of rows) {
    for (let i = 0; i < n; i++) {
      const a = (i + off) / n * Math.PI * 2;
      if (Math.cos(a) > 0.78) continue; // the face pokes out in front
      const out = ring(a, to + rand() * 0.08), v = sub(out, brow);
      const base = add(brow, mul(v, from)), tip = add(brow, mul(v, 1)), bend = Math.sin(a) * 8;
      d[tone].push(lock(base, tip, w, bend));
      if (!(Math.abs(Math.abs(base[0]) - 46) < 30 && Math.abs(base[1] + 176) < 34)) d.marks.push(ink([add(brow, mul(v, from + 0.06)), add(mul(add(base, tip), 0.5), [Math.sin(a) * bend, bend * 0.3]), tip], 2.4));
    }
  }
  // head from above: brow and muzzle reaching past the mane, round ears on top
  const head = sym([[0,-292],[18,-288],[25,-268],[27,-246],[44,-226],[52,-196],[46,-166],[28,-144],[0,-130]]);
  parts.push(smooth(head, 6));
  d.light.push(smooth(sym([[0,-268],[13,-252],[20,-226],[34,-206],[30,-172],[0,-148]]), 5));
  d.shade.push(lock([0,-276], [0,-150], 17));
  for (const k of [1, -1]) {
    d.light.push(oval([k * 14,-277], 8.5, 10, [0,1]));
    d.marks.push(ink(flip([[27,-248],[44,-224],[51,-196],[45,-166],[28,-146]], k), 3.4));
    // a cupped ear: rounded back, hollow opening forward
    const ear = flip([[28,-184],[40,-197],[56,-196],[66,-182],[62,-166],[48,-158],[34,-164]], k);
    parts.push(smooth(ear, 5));
    d.light.push(smooth(ear, 5));
    d.marks.push(ink(flip([[28,-184],[36,-165],[49,-158],[63,-167],[66,-183]], k), 4.2));
    d.marks.push(smooth(flip([[35,-185],[44,-193],[55,-191],[59,-183],[48,-187],[40,-182]], k), 4));
    eye(d, [], [k * 29,-233], [k * 0.8,1], [k, -0.8], 7.5);
    for (let i = 0; i < 3; i++) d.marks.push(ink([[k * 20,-276 + i * 6],[k * 40,-282 + i * 9],[k * 58,-274 + i * 13]], 1.8, "start"));
  }
  d.marks.push(smooth([[-10,-287],[0,-291],[10,-287],[6,-277],[0,-273],[-6,-277]], 4));
  d.marks.push(ink([[0,-272],[0,-252],[0,-226]], 2.4));
  emit("lion", "Lion", { silhouette: parts, ...d });
}
// ---------- crane ----------
{
  const d = fresh(), parts = [];
  for (const k of [1, -1]) {
    const m = ([x, y]) => [x * k, y];
    // long flight feathers along the trailing edge, then spread fingers at the tip
    for (let i = 0; i < 9; i++) {
      const base = m([40 + i * 21, -46 + i * -3]), tip = m([50 + i * 24, 58 - i * 2 - (i > 6 ? 6 : 0)]);
      parts.push(feather(base, tip, 30, k * 4));
      d.shade.push(lock(add(mul(base, 0.45), mul(tip, 0.55)), tip, 17));
      d.marks.push(ink([base, add(mul(base, 0.4), mul(tip, 0.6)), add(mul(base, 0.08), mul(tip, 0.92))], 2.4));
    }
    for (const [bx, by, tx, ty] of [[216,-84,316,-132],[228,-76,340,-100],[236,-66,346,-62],[234,-56,336,-24],[224,-48,312,10],[210,-42,278,36]]) {
      const base = m([bx, by]), tip = m([tx, ty]);
      parts.push(feather(base, tip, 24, -k * 7));
      d.shade.push(lock(add(mul(base, 0.72), mul(tip, 0.28)), tip, 17, -k * 5));
      d.marks.push(ink([base, add(add(mul(base, 0.5), mul(tip, 0.5)), [0, -5]), tip], 2.6, "start"));
    }
    const arm = flip([[14,-78],[70,-112],[130,-126],[190,-108],[248,-80],[232,-48],[170,-38],[100,-26],[34,-4],[14,-30]], k);
    parts.push(smooth(arm, 7));
    d.light.push(smooth(flip([[20,-74],[72,-106],[132,-118],[196,-100],[232,-78],[170,-70],[110,-62],[40,-40]], k), 6));
    for (const [y0, len, count, x0, dx] of [[-80,30,11,44,17],[-56,34,10,40,19]]) {
      for (let i = 0; i < count; i++) {
        const x = x0 + i * dx, y = y0 - Math.sin(i / count * Math.PI) * 24;
        d.marks.push(ink([m([x - 9, y]), m([x + 3, y + len * 0.7]), m([x + 10, y + len * 0.2])], 2.4));
      }
    }
    // trailing legs and toes
    parts.push(tube([m([11,80]), m([17,160]), m([15,238])], [[0,7],[0.2,4],[1,3.4]], 5));
    for (const [tx, ty] of [[2,266],[17,272],[31,262]]) parts.push(tube([m([15,236]), m([tx, ty])], [[0,3.4],[1,1.8]], 4));
  }
  for (const [tx, ty] of [[-40,120],[-22,140],[0,148],[22,140],[40,120]]) {
    parts.push(feather([tx * 0.2,40], [tx, ty], 28));
    d.shade.push(lock([tx * 0.7, ty - 46], [tx, ty], 14));
    d.marks.push(ink([[tx * 0.2,46], [tx * 0.6,(ty + 46) / 2], [tx * 0.94, ty - 8]], 2.4));
  }
  parts.push(tube([[0,-96],[0,-40],[0,30],[0,92]], [[0,17],[0.3,38],[0.6,32],[1,8]]));
  for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) {
    const x = i * 11 + (r % 2) * 5, y = -58 + r * 22;
    if (Math.abs(x) < 28 - r * 2) d.marks.push(ink([[x - 6, y], [x, y + 9], [x + 6, y]], 2));
  }
  const neck = [[0,-80],[7,-132],[-2,-182],[0,-222]];
  parts.push(tube(neck, [[0,18],[0.25,11],[0.85,10],[1,13]], 6));
  d.shade.push(band(spineOf(neck), [[0,9],[1,7]], 0.1, 0.9, -0.55, 0.55, 30));
  parts.push(smooth(sym([[0,-262],[11,-254],[17,-236],[12,-218],[0,-212]]), 5));
  parts.push(tube([[0,-252],[0,-286],[0,-322]], [[0,7.5],[0.4,4.4],[1,1]], 4));
  d.light.push(oval([0,-240], 6, 11));
  d.shade.push(lock([0,-254], [0,-318], 6));
  d.marks.push(ink([[0,-256],[0,-288],[0,-316]], 2.2));
  for (const k of [1, -1]) { eye(d, parts, [k * 15,-240], [k * 0.15,1], [k, -0.15], 5.5); d.marks.push(ink([[k * 6,-226],[k * 9,-214],[k * 5,-200]], 3)); }
  emit("crane", "Crane", { silhouette: parts, ...d });
}
// ---------- swallow ----------
{
  const d = fresh(), parts = [];
  for (const k of [1, -1]) {
    const m = ([x, y]) => [x * k, y];
    const wing = flip([[22,-92],[78,-132],[150,-138],[226,-102],[290,-30],[336,70],[268,20],[220,4],[182,6],[150,-2],[116,4],[86,6],[54,14],[24,24]], k);
    parts.push(smooth(wing, 7));
    d.light.push(smooth(flip([[24,-86],[78,-124],[146,-128],[204,-102],[150,-92],[96,-70],[34,-44]], k), 6));
    d.shade.push(smooth(flip([[150,-78],[220,-88],[284,-30],[328,58],[268,10],[212,-18]], k), 6));
    for (const [bx, by, tx, ty] of [[150,-110,322,54],[140,-92,272,16],[128,-78,230,-2],[112,-66,190,2],[98,-60,156,-6],[82,-56,122,0],[66,-52,90,2],[50,-46,60,8]]) {
      d.marks.push(ink([m([bx, by]), add(mul(add(m([bx, by]), m([tx, ty])), 0.5), [0, -8]), m([tx, ty])], 3, "start"));
    }
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 20, y = -78 - Math.sin((i + 1) / 10 * Math.PI) * 42;
      d.marks.push(ink([m([x - 8, y]), m([x + 4, y + 17]), m([x + 12, y + 2])], 2.4));
    }
    // forked tail with long outer streamers
    parts.push(smooth(flip([[2,40],[30,56],[52,120],[88,238],[50,184],[22,132],[2,116]], k), 6));
    d.shade.push(smooth(flip([[26,80],[48,126],[78,214],[44,160],[26,116]], k), 5));
    for (const [tx, ty] of [[76,218],[40,150],[20,122],[6,108]]) d.marks.push(ink([m([8,56]), m([(8 + tx) / 2, (56 + ty) / 2 - 4]), m([tx, ty])], 2.6, "start"));
  }
  parts.push(smooth(sym([[0,-168],[18,-160],[31,-136],[29,-110],[37,-72],[34,-20],[22,40],[12,76],[0,86]]), 7));
  d.shade.push(smooth(sym([[0,-154],[20,-138],[18,-112],[0,-102]]), 5), smooth(sym([[0,30],[20,40],[10,72],[0,80]]), 5));
  d.light.push(lock([0,-88], [0,34], 26));
  for (let r = 0; r < 6; r++) for (let i = -1; i <= 1; i++) {
    const x = i * 13 + (r % 2) * 6, y = -84 + r * 20;
    if (Math.abs(x) < 20) d.marks.push(ink([[x - 7, y], [x, y + 10], [x + 7, y]], 2));
  }
  parts.push(smooth([[-9,-160],[0,-192],[9,-160],[0,-156]], 4));
  d.marks.push(ink([[0,-188],[0,-172],[0,-156]], 3));
  for (const k of [1, -1]) { eye(d, parts, [k * 29,-139], [k * 0.4,1], [k, -0.4], 8); d.marks.push(ink([[k * 8,-158],[k * 20,-148],[k * 28,-126],[k * 24,-108]], 3.6)); }
  emit("swallow", "Swallow", { silhouette: parts, ...d });
}
