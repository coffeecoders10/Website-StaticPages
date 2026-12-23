import type { Board, Release, Track } from "./types";

const LB = "https://api.listenbrainz.org/1";
const MB = "https://musicbrainz.org/ws/2";
const VARIOUS_ARTISTS = "89ad4ac3-39f7-470e-963a-56509c546377";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** fetch → JSON with a few polite retries. MusicBrainz sheds load with 503 + Retry-After. */
async function getJson<T>(
  url: string,
  init?: RequestInit,
  tries = 3,
  timeoutMs = 12_000,
): Promise<T> {
  let lastStatus = 0;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return (await res.json()) as T;
      lastStatus = res.status;
      if (![429, 502, 503, 504].includes(res.status)) break;
      const retryAfter = Number(res.headers.get("retry-after")) || 1;
      await wait(Math.min(retryAfter, 4) * 1000 * (i + 1));
    } catch {
      await wait(800 * (i + 1));
    }
  }
  throw new Error(`Request failed (${lastStatus || "network"}): ${url}`);
}

/* ───────────── today's releases ───────────── */

type FreshRelease = {
  artist_credit_name: string;
  artist_mbids: string[];
  caa_id: number | null;
  caa_release_mbid: string | null;
  listen_count: number | null;
  release_date: string;
  release_mbid: string;
  release_name: string;
  release_group_primary_type?: string;
  release_tags?: string[];
};

export function coverFor(caaRelease: string | null, caaId: number | null, size = 500) {
  return caaRelease && caaId
    ? `https://coverartarchive.org/release/${caaRelease}/${caaId}-${size}.jpg`
    : null;
}

async function artistListens(mbids: string[]): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  const chunks: string[][] = [];
  for (let i = 0; i < mbids.length; i += 100) chunks.push(mbids.slice(i, i + 100));
  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const rows = await getJson<{ artist_mbid: string; total_listen_count: number | null }[]>(
          `${LB}/popularity/artist`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ artist_mbids: chunk }),
          },
          2,
        );
        for (const r of rows) out.set(r.artist_mbid, r.total_listen_count ?? 0);
      } catch {
        /* ranking falls back to release listens, then alphabetical */
      }
    }),
  );
  return out;
}

/** What day to look up. `year: null` means "any year, picked at random". */
export type DayQuery = { month: number; day: number; year: number | null };

const FIRST_YEAR = 1980;
const MIN_RELEASES = 5;
const MAX_YEAR_TRIES = 6;

export const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

function isRealDay(y: number, m: number, d: number) {
  const t = new Date(y, m - 1, d);
  return t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
}

/** `?date=YYYY-MM-DD` pins the year; `?date=MM-DD` picks the day only. Null if absent or not a real day. */
export function parseDateParam(search: string): DayQuery | null {
  const v = new URLSearchParams(search).get("date");
  const full = v ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(v) : null;
  const short = v ? /^(\d{2})-(\d{2})$/.exec(v) : null;
  const m = full ?? short;
  if (!m) return null;
  const year = full ? Number(m[1]) : null;
  const month = Number(m[full ? 2 : 1]);
  const day = Number(m[full ? 3 : 2]);
  if (year !== null && (year < 1900 || year > new Date().getFullYear())) return null;
  return isRealDay(year ?? 2024, month, day) ? { month, day, year } : null;
}

/** Years to try, in a repeatable random order for this seed. */
function shuffledYears(q: DayQuery, seed: string): number[] {
  const years: number[] = [];
  for (let y = FIRST_YEAR; y <= new Date().getFullYear(); y++) {
    if (isRealDay(y, q.month, q.day)) years.push(y);
  }
  let state = hash(seed) || 1;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  for (let i = years.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [years[i], years[j]] = [years[j], years[i]];
  }
  return years;
}

async function fetchDay(date: string, days: number) {
  const data = await getJson<{ payload: { releases: FreshRelease[] } }>(
    `${LB}/explore/fresh-releases/?release_date=${date}&days=${days}&sort=release_date`,
  );
  const upTo = data.payload.releases.filter((r) => r.release_date <= date);
  const exact = upTo.filter((r) => r.release_date === date);
  if (exact.length > 0 || upTo.length === 0) return { date, rows: exact };
  const latest = upTo.reduce((a, r) => (r.release_date > a ? r.release_date : a), "");
  return { date: latest, rows: upTo.filter((r) => r.release_date === latest) };
}

/* ───────────── ranking ───────────── */

async function rank(rows: FreshRelease[]): Promise<Release[]> {
  const mbids = [
    ...new Set(rows.flatMap((r) => r.artist_mbids).filter((id) => id !== VARIOUS_ARTISTS)),
  ];
  const popularity = await artistListens(mbids);

  const releases: Release[] = rows.map((r) => ({
    mbid: r.release_mbid,
    title: r.release_name,
    artist: r.artist_credit_name,
    artistMbids: r.artist_mbids,
    type: r.release_group_primary_type ?? null,
    date: r.release_date,
    listens: r.listen_count ?? 0,
    artistListens: Math.max(0, ...r.artist_mbids.map((id) => popularity.get(id) ?? 0)),
    coverUrl: coverFor(r.caa_release_mbid, r.caa_id),
    genres: r.release_tags ?? [],
  }));

  // Poster is part of the pick, so releases with art outrank those without.
  return releases.sort(
    (a, b) =>
      Number(!!b.coverUrl) - Number(!!a.coverUrl) ||
      b.listens - a.listens ||
      b.artistListens - a.artistListens ||
      a.title.localeCompare(b.title),
  );
}

/**
 * Releases for a month and day, ranked, trimmed to ten. With no year given, tries random years
 * until one has enough releases to make a decent top 10. `seed` keeps the random year stable
 * for the whole day; change it to roll another.
 */
export async function loadBoard(q: DayQuery, seed: string): Promise<Board> {
  let best: { date: string; rows: FreshRelease[] } | null = null;

  if (q.year !== null) {
    best = await fetchDay(iso(q.year, q.month, q.day), 4);
  } else {
    for (const y of shuffledYears(q, seed).slice(0, MAX_YEAR_TRIES)) {
      let day;
      try {
        day = await fetchDay(iso(y, q.month, q.day), 1);
      } catch (e) {
        if (!best) throw e;
        break;
      }
      if (day.rows.length > (best?.rows.length ?? 0)) best = day;
      if (day.rows.length >= MIN_RELEASES) break;
    }
  }
  if (!best || best.rows.length === 0) throw new Error("No releases found");

  const year = Number(best.date.slice(0, 4));
  const requested = iso(q.year ?? year, q.month, q.day);
  return {
    date: best.date,
    requested,
    year,
    yearSource: q.year === null ? "random" : "url",
    isFallback: best.date !== requested,
    top: (await rank(best.rows)).slice(0, 10),
  };
}

/* ───────────── which song? ───────────── */

type MbRelease = {
  media?: { tracks?: { title: string; recording?: { id: string } }[] }[];
};

type PopularTrack = { title: string };

/** The most-listened track on the release (per ListenBrainz), or the lead track. Null if unknown. */
async function popularTrack(release: Release): Promise<PopularTrack | null> {
  try {
    const mb = await getJson<MbRelease>(
      `${MB}/release/${release.mbid}?inc=recordings&fmt=json`,
      undefined,
      1,
      6_000, // MusicBrainz is often overloaded; the page shows the release title meanwhile
    );
    const tracks = (mb.media ?? [])
      .flatMap((m) => m.tracks ?? [])
      .filter((t) => t.title && t.recording?.id);
    if (tracks.length === 0) return null;

    let best = tracks[0];
    if (tracks.length > 1) {
      try {
        const rows = await getJson<{ recording_mbid: string; total_listen_count: number | null }[]>(
          `${LB}/popularity/recording`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ recording_mbids: tracks.map((t) => t.recording!.id).slice(0, 100) }),
          },
          1,
          6_000,
        );
        const count = new Map(rows.map((r) => [r.recording_mbid, r.total_listen_count ?? 0]));
        for (const t of tracks) {
          if ((count.get(t.recording!.id) ?? 0) > (count.get(best.recording!.id) ?? 0)) best = t;
        }
      } catch {
        /* keep the lead track */
      }
    }
    return { title: best.title };
  } catch {
    return null;
  }
}

/** Which song to show: the most-listened track on the release, or the release title as a fallback. */
export async function loadTrack(release: Release): Promise<Track> {
  const picked = await popularTrack(release);
  return picked
    ? { title: picked.title, isExact: true }
    : { title: release.title, isExact: false };
}

/* ───────────── helpers ───────────── */

/** A YouTube search for the song. Opens the results page; the right video is almost always first. */
export function youtubeUrl(track: string, artist: string) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${track} ${artist}`)}`;
}

/** Local calendar day, YYYY-MM-DD. Call from effects/handlers only. */
export function localToday() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Same day → same number, so everybody lands on the same daily pick. */
export function dayIndex(date: string, size: number) {
  return hash(date) % size;
}

export function prettyDate(iso: string, short = false, withYear = true) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: short ? "short" : "long",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
  });
}
