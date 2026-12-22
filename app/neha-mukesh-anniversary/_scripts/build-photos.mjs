/*
 * Turns the raw photo folders in /public/photos-anniversary into
 *   1. web-sized copies in /public/neha-mukesh-anniversary/photos/
 *   2. _content/photos.generated.ts — the album layout (which photo goes on which page)
 *
 * Layout = "justified rows": every row of photos is as tall as it needs to be so the
 * row exactly fills the page width, so photos keep their own proportions and are
 * (almost) never cropped. A small dynamic-programming pass decides how many photos
 * each page gets.
 *
 * Run:  node app/neha-mukesh-anniversary/_scripts/build-photos.mjs
 * (needs `sharp`, which ships with Next.js)
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const require = createRequire(path.join(root, "package.json"));
const sharp = require("sharp");

const SRC = path.join(root, "public/photos-anniversary");
const OUT = path.join(root, "public/neha-mukesh-anniversary/photos");
const GEN = path.join(here, "../_content/photos.generated.ts");

const W = 666; // content width of an A4 page (px @96dpi)
const G = 10; // gap between photos
const ALBUM_H = 912; // height of the photo area on an album page
// Estimated free height under the cast list (left page) / under the pull quote (right page)
const AREAS = {
  1: { L: 436, R: 284 },
  2: { L: 460, R: 330 },
  3: { L: 435, R: 280 },
  4: { L: 460, R: 330 },
  5: { L: 290, R: 232 },
  6: { L: 338, R: 205 },
};
const CHAPTERS = {
  1: { folder: "1.The Begining1997-2001", years: [1997, 2001] },
  2: { folder: "2.building years2002-2006", years: [2002, 2006] },
  3: { folder: "3.Growing years2007-2011", years: [2007, 2011] },
  4: { folder: "4.Precious years2012-2016", years: [2012, 2016] },
  5: { folder: "5.Memorable years2017-2021", years: [2017, 2021] },
  6: { folder: "6.present years2022-2026", years: [2022, 2026] },
};

/* ───────── files ───────── */

const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

const JUNK = new Set(["img", "wa", "dsc", "picture", "cover", "page", "us", "ft"]);
const PLACE = { balui: "Bali", leh: "Leh", "dubai eye": "Dubai Eye", "31st dubai": "Dubai", "25 th anniversary": "25th anniversary" };
const titleCase = (s) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

function describe(chapter, file) {
  const rel = path.relative(path.join(SRC, CHAPTERS[chapter].folder), file).replace(/\\/g, "/");
  const parts = rel.split("/");
  const stem = path.basename(file, path.extname(file));
  const folderYear = parts.length > 1 && /^(19|20)\d{2}$/.test(parts[0]) ? Number(parts[0]) : null;
  const scan = /^IMG_2026/i.test(stem); // scanned prints carry the scan date, not the photo date
  const m = stem.match(/(19|20)\d{2}/);
  const year = folderYear ?? (!scan && m ? Number(m[0]) : null);
  const [lo, hi] = CHAPTERS[chapter].years;
  const inRange = year !== null && year >= lo && year <= hi;

  let words = stem
    .replace(/^\d+\.\s*/, "")
    .replace(/\d+/g, " ")
    .replace(/[_\-()]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  words = PLACE[words] ?? words;
  const tokens = words.split(" ").filter((t) => t && !JUNK.has(t));
  let place = tokens.length && tokens.join("").length >= 3 ? titleCase(PLACE[tokens.join(" ")] ?? tokens.join(" ")) : "";
  if (parts[0].toLowerCase().includes("astha")) place = place || "Ashtavinayak";
  const bits = [place, inRange ? String(year) : ""].filter(Boolean);
  const order = year ?? (lo + hi) / 2;
  const numbered = /^\d+\./.test(stem) ? Number(stem.match(/^(\d+)\./)[1]) : 999;
  return { caption: bits.join(" · ") || undefined, order, numbered };
}

/* ───────── perceptual hash (to drop duplicates inside a chapter) ───────── */

async function dhash(buf) {
  const px = await sharp(buf).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = "";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += px[y * 9 + x] > px[y * 9 + x + 1] ? "1" : "0";
  return bits;
}
const ham = (a, b) => [...a].reduce((n, c, i) => n + (c !== b[i] ? 1 : 0), 0);

/* ───────── justified-row layout ───────── */

function rowsFor(ratios, t) {
  const rows = [];
  let cur = [];
  let sum = 0;
  for (let i = 0; i < ratios.length; i++) {
    const r = ratios[i];
    const wNow = cur.length ? sum * t + (cur.length - 1) * G : 0;
    const wNew = (sum + r) * t + cur.length * G;
    if (cur.length && wNew > W && wNew - W > W - wNow) {
      rows.push(cur);
      cur = [i];
      sum = r;
    } else {
      cur.push(i);
      sum += r;
    }
    if (sum * t + (cur.length - 1) * G >= W) {
      rows.push(cur);
      cur = [];
      sum = 0;
    }
  }
  if (cur.length) rows.push(cur);
  return rows.map((idx) => {
    const s = idx.reduce((n, i) => n + ratios[i], 0);
    return { idx, h: (W - (idx.length - 1) * G) / s };
  });
}

/** best layout of these ratios into an area of height H, or null */
function bestLayout(ratios, H, pref) {
  let best = null;
  for (let t = 90; t <= 620; t += 5) {
    const rows = rowsFor(ratios, t);
    const natural = rows.reduce((n, r) => n + r.h, 0) + (rows.length - 1) * G;
    if (rows.some((r) => r.h < 95)) continue;
    const pen = rows.reduce((n, r) => n + Math.max(0, Math.abs(r.h / t - 1) - 0.3), 0);
    // skinny photos (tall portraits squeezed into a row) are hard to see
    let narrow = 0;
    for (const r of rows) {
      const sum = r.idx.reduce((n, i) => n + ratios[i], 0);
      for (const i of r.idx) narrow += Math.max(0, 110 - ((W - (r.idx.length - 1) * G) * ratios[i]) / sum) / 110;
    }
    const s = Math.min(1.3, Math.max(0.85, H / natural)); // allowed stretch/squeeze
    const block = natural * s;
    const blank = Math.max(0, (H - block) / H);
    const over = Math.max(0, (block - H) / H);
    const avg = rows.reduce((n, r) => n + r.h, 0) / rows.length;
    const cost = 4 * blank + 14 * over + 5 * Math.abs(Math.log(s)) + 4 * pen + 3 * narrow + 0.25 * Math.abs(Math.log((avg * s) / pref));
    if (!best || cost < best.cost) best = { cost, rows, natural, s, height: block };
  }
  return best;
}

function plan(photos, areas) {
  const N = photos.length;
  const ratios = photos.map((p) => p.ratio);
  const MAXC = { L: 9, R: 6, A: 16 };
  const memo = new Map();
  const cost = (kind, H, pref, start, c) => {
    const key = `${kind}:${start}:${c}`;
    if (!memo.has(key)) memo.set(key, bestLayout(ratios.slice(start, start + c), H, pref));
    return memo.get(key);
  };
  let result = null;
  for (let pages = 0; pages <= 12; pages += 2) {
    const slots = [
      { kind: "L", H: areas.L, pref: 200, max: MAXC.L },
      { kind: "R", H: areas.R, pref: 170, max: MAXC.R },
      ...Array.from({ length: pages }, () => ({ kind: "A", H: ALBUM_H, pref: 215, max: MAXC.A })),
    ];
    if (N < slots.length) break;
    // dp[s][i]: best cost placing first i photos into first s slots
    const dp = Array.from({ length: slots.length + 1 }, () => new Array(N + 1).fill(Infinity));
    const pick = Array.from({ length: slots.length + 1 }, () => new Array(N + 1).fill(0));
    dp[0][0] = 0;
    for (let s = 1; s <= slots.length; s++) {
      const sl = slots[s - 1];
      for (let i = s; i <= N; i++) {
        for (let c = 1; c <= Math.min(sl.max, i); c++) {
          if (dp[s - 1][i - c] === Infinity) continue;
          const lay = cost(sl.kind, sl.H, sl.pref, i - c, c);
          if (!lay) continue;
          const v = dp[s - 1][i - c] + lay.cost;
          if (v < dp[s][i]) {
            dp[s][i] = v;
            pick[s][i] = c;
          }
        }
      }
    }
    const total = dp[slots.length][N] + 2 * pages;
    if (Number.isFinite(total) && (!result || total < result.total)) {
      const counts = [];
      let i = N;
      for (let s = slots.length; s >= 1; s--) {
        counts.unshift(pick[s][i]);
        i -= pick[s][i];
      }
      result = { total, pages, counts, slots };
    }
  }
  if (!result) throw new Error("no layout found");
  let at = 0;
  const out = result.counts.map((c, k) => {
    const sl = result.slots[k];
    const lay = cost(sl.kind, sl.H, sl.pref, at, c);
    const block = lay.rows.map((r) => ({
      h: Math.round(r.h * 10) / 10,
      items: r.idx.map((j) => {
        const sum = r.idx.reduce((n, i) => n + photos[at + i].ratio, 0);
        const width = ((W - (r.idx.length - 1) * G) * photos[at + j].ratio) / sum;
        return width < 150 ? { ...photos[at + j], caption: undefined } : photos[at + j];
      }),
    }));
    at += c;
    return { rows: block, height: Math.round(lay.height), scale: Math.round(lay.s * 100) / 100 };
  });
  return { left: out[0], right: out[1], album: out.slice(2), total: result.total };
}

/* ───────── main ───────── */

const all = walk(SRC).filter((f) => /\.(jpe?g|png|heic)$/i.test(f));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const report = [];
const generated = {};
for (const [chStr, cfg] of Object.entries(CHAPTERS)) {
  const ch = Number(chStr);
  const files = all.filter((f) => path.relative(SRC, f).replace(/\\/g, "/").startsWith(cfg.folder + "/"));
  const items = [];
  for (const file of files) {
    try {
      const base = sharp(file, { failOn: "none" }).rotate();
      const buf = await base.clone().resize(1280, 1280, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer({ resolveWithObject: true });
      items.push({ file, buf: buf.data, w: buf.info.width, h: buf.info.height, hash: await dhash(buf.data), ...describe(ch, file) });
    } catch (e) {
      report.push(`SKIPPED (cannot decode) ${path.relative(SRC, file)}: ${String(e.message).split("\n")[0]}`);
    }
  }
  // drop near-identical shots within the chapter (keep the sharper one)
  const kept = [];
  for (const it of items.sort((a, b) => b.w * b.h - a.w * a.h)) {
    const dupe = kept.find((k) => ham(k.hash, it.hash) <= 1);
    if (dupe) report.push(`duplicate (d=${ham(dupe.hash, it.hash)}) in ch${ch}: ${path.relative(SRC, it.file)}  ≈  ${path.relative(SRC, dupe.file)}`);
    else kept.push(it);
  }
  kept.sort((a, b) => a.numbered - b.numbered || a.order - b.order || a.file.localeCompare(b.file));
  const photos = [];
  for (let i = 0; i < kept.length; i++) {
    const k = kept[i];
    const name = `c${ch}-${String(i + 1).padStart(2, "0")}.jpg`;
    fs.writeFileSync(path.join(OUT, name), k.buf);
    photos.push({ src: `/neha-mukesh-anniversary/photos/${name}`, ratio: Math.round((k.w / k.h) * 1000) / 1000, caption: k.caption });
  }
  let laid = plan(photos, AREAS[ch]);
  if (photos.length <= 6) {
    // very few photos: try every order (small penalty for leaving chronological order)
    const perm = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    let best = { ...laid, total: laid.total };
    for (const order of perm(photos.map((_, i) => i))) {
      let inv = 0;
      for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) if (order[i] > order[j]) inv++;
      const cand = plan(order.map((i) => photos[i]), AREAS[ch]);
      cand.total += 0.2 * inv;
      if (cand.total < best.total) best = cand;
    }
    laid = best;
  }
  generated[ch] = { left: laid.left, right: laid.right, album: laid.album };
  report.push(`ch${ch}: ${files.length} files → ${photos.length} photos → main spread (${laid.left.rows.flatMap((r) => r.items).length}+${laid.right.rows.flatMap((r) => r.items).length}) + ${laid.album.length} album pages   [cost ${laid.total.toFixed(2)}]`);
}

const header = `// GENERATED by _scripts/build-photos.mjs — do not edit by hand.
export type LaidPhoto = { src: string; ratio: number; caption?: string };
export type PhotoRow = { h: number; items: LaidPhoto[] };
export type PhotoBlock = { rows: PhotoRow[]; height: number; scale: number };
export type ChapterPhotos = { left: PhotoBlock; right: PhotoBlock; album: PhotoBlock[] };

export const chapterPhotos: Record<number, ChapterPhotos> = `;
fs.writeFileSync(GEN, header + JSON.stringify(generated, null, 1).replace(/"(\w+)":/g, "$1:") + ";\n");
console.log(report.join("\n"));
