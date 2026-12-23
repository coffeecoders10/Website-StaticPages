"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  dayIndex,
  iso,
  loadBoard,
  loadTrack,
  localToday,
  parseDateParam,
  prettyDate,
  youtubeUrl,
  type DayQuery,
} from "../_lib/api";
import type { Board, Release, Track } from "../_lib/types";
import styles from "../dailyspin.module.css";

const CACHE_KEY = "dailyspin:v6:";
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

type Status = "loading" | "ready" | "error";

export default function DailyPick() {
  const [query, setQuery] = useState<DayQuery | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [pickId, setPickId] = useState<string | null>(null);
  const [track, setTrack] = useState<Track | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [reroll, setReroll] = useState(0);
  const trackCache = useRef(new Map<string, Track>());

  // 1. Load the board for this month and day. The year is the URL's, or a random one that
  //    stays the same all day (cached in this browser).
  useEffect(() => {
    let live = true;
    const now = new Date();
    const q: DayQuery = parseDateParam(window.location.search) ?? {
      month: now.getMonth() + 1,
      day: now.getDate(),
      year: null,
    };
    const seed = `${localToday()}#${reroll}`;
    const key = `${q.month}-${q.day}:${q.year ?? "any"}:${seed}`;

    (async () => {
      try {
        const cached = readCache(key);
        const next = cached ?? (await loadBoard(q, seed));
        if (!cached) writeCache(key, next);
        if (!live) return;
        setQuery(q);
        setBoard(next);
        setPickId(next.top[dayIndex(next.date, next.top.length)].mbid);
        setStatus("ready");
      } catch {
        if (live) {
          setQuery(q);
          setStatus("error");
        }
      }
    })();

    return () => {
      live = false;
    };
  }, [attempt, reroll]);

  const index = board ? Math.max(0, board.top.findIndex((r) => r.mbid === pickId)) : 0;
  const release: Release | undefined = board?.top[index];

  // 2. Work out which song to show for the selected release.
  useEffect(() => {
    if (!release) return;
    const known = trackCache.current.get(release.mbid);
    if (known) {
      setTrack(known);
      return;
    }
    let live = true;
    // Show the release title right away; swap in the real song if MusicBrainz answers.
    setTrack({ title: release.title, isExact: false });
    loadTrack(release).then((t) => {
      if (!live) return;
      if (t.isExact) trackCache.current.set(release.mbid, t);
      setTrack(t);
    });
    return () => {
      live = false;
    };
  }, [release]);

  const pickAnother = useCallback(() => {
    if (!board || board.top.length < 2) return;
    const others = board.top.filter((r) => r.mbid !== pickId);
    setPickId(others[Math.floor(Math.random() * others.length)].mbid);
  }, [board, pickId]);

  if (status === "error") return (
      <Failure
        title="The records didn&apos;t load"
        message="ListenBrainz or MusicBrainz didn&apos;t answer. Both are free community services and sometimes get busy. Try again in a moment."
        onRetry={() => {
          setStatus("loading");
                    setPickId(null);
          setAttempt((n) => n + 1);
        }}
      />
    );
  if (status === "loading" || !board || !release) return <Loading query={query} />;

  const songTitle = track?.title ?? "";
  const href = track ? youtubeUrl(track.title, release.artist) : undefined;
  const kind = release.type ? release.type.toLowerCase() : "release";
  const isNew = board.year === new Date().getFullYear();
  const anotherYear = () => {
    setStatus("loading");
        setPickId(null);
    setReroll((n) => n + 1);
  };

  return (
    <>
      <Ambient release={release} />
      <main className={styles.wrap}>
        <Header board={board} />

        {board.isFallback && (
          <p className={styles.notice} role="status">
            Nothing was released on {prettyDate(board.requested)}, so this is from the closest earlier day,{" "}
            {prettyDate(board.date)}.
          </p>
        )}

        <section className={styles.hero} aria-labelledby="song">
          <Stage release={release} key={release.mbid} />

          <div className={styles.info}>
            <h1 id="song" className={styles.song} aria-busy={!track}>
              {track ? songTitle : <span className={styles.skelTitle} aria-label="Finding the song" />}
            </h1>
            <p className={styles.artist}>{release.artist}</p>
            <p className={styles.from}>
              From the
              {isNew ? " new " : " "}
              {kind} <em>{release.title}</em>
            </p>

            <div className={styles.actions}>
              <a
                className={styles.play}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!href}
                tabIndex={href ? 0 : -1}
              >
                <PlayIcon />
                Play on YouTube
              </a>
              <button type="button" className={styles.again} onClick={pickAnother}>
                <ShuffleIcon />
                Pick another
              </button>
              {board.yearSource === "random" && (
                <button type="button" className={styles.again} onClick={anotherYear}>
                  <ClockIcon />
                  Another year
                </button>
              )}
            </div>

            <p className={styles.rank}>
              Number {index + 1} of the top {board.top.length} for {prettyDate(board.date, false, false)}
              {release.genres.length > 0 && <>, tagged {release.genres.slice(0, 3).join(", ")}</>}
            </p>
          </div>
        </section>

        <section className={styles.board} aria-labelledby="board-title">
          <h2 id="board-title" className={styles.boardTitle}>
            Top {board.top.length} for {prettyDate(board.date, false, false)}, {board.year}
          </h2>
          <ol className={styles.rows}>
            {board.top.map((r, i) => (
              <li key={r.mbid}>
                <button
                  type="button"
                  className={`${styles.row} ${i === index ? styles.rowOn : ""}`}
                  aria-pressed={i === index}
                  onClick={() => setPickId(r.mbid)}
                >
                  <span className={styles.rowNum}>{i + 1}</span>
                  <span className={styles.rowText}>
                    <span className={styles.rowTitle}>{r.title}</span>
                    <span className={styles.rowArtist}>{r.artist}</span>
                  </span>
                  <span className={styles.rowStat}>{statFor(r)}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className={styles.how}>
            Ranked by listens on ListenBrainz. Individual releases rarely have their own count, so ties go to
            the artist with the most listens overall.
          </p>
        </section>
      </main>
    </>
  );
}

/* ───────────── pieces ───────────── */

function Header({ board }: { board: Board }) {
  return (
    <header className={styles.top}>
      <span className={styles.brand}>Daily Spin</span>
      <p className={styles.date}>
        <time dateTime={board.date}>
          {prettyDate(board.date, true, false)}, <strong>{board.year}</strong>
        </time>
        <span className={styles.yearNote}>
          {board.yearSource === "random" ? "Year picked at random" : "Year from the link"}
        </span>
      </p>
    </header>
  );
}

function Stage({ release }: { release: Release }) {
  const [broken, setBroken] = useState(false);
  const art = release.coverUrl && !broken ? release.coverUrl : null;

  return (
    <div className={styles.stage}>
      <div className={styles.disc} aria-hidden="true">
        <div className={styles.spin}>
          <Vinyl art={art} seed={release.title} />
        </div>
        <div className={styles.sheen} />
      </div>
      <div className={styles.sleeve}>
        {art ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote cover art, size unknown
          <img
            src={art}
            alt={`Cover of ${release.title} by ${release.artist}`}
            width={500}
            height={500}
            onError={() => setBroken(true)}
          />
        ) : (
          <Placeholder release={release} />
        )}
      </div>
    </div>
  );
}

function Vinyl({ art, seed }: { art: string | null; seed: string }) {
  const id = `label-${seed.length}-${seed.charCodeAt(0) || 0}`;
  return (
    <svg viewBox="0 0 200 200" className={styles.vinyl}>
      <defs>
        <clipPath id={id}>
          <circle cx="100" cy="100" r="35" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="100" fill="#0e0d14" />
      {Array.from({ length: 14 }, (_, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={42 + i * 4}
          fill="none"
          stroke="#fff"
          strokeOpacity={i % 3 === 0 ? 0.09 : 0.04}
          strokeWidth="0.6"
        />
      ))}
      <circle cx="100" cy="100" r="35" fill="var(--accent)" />
      {art && (
        <image
          href={art}
          x="65"
          y="65"
          width="70"
          height="70"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${id})`}
        />
      )}
      <circle cx="100" cy="100" r="35" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="1" />
      <circle cx="100" cy="100" r="3.5" fill="#0b0a10" />
    </svg>
  );
}

/** Stands in when a release has no cover art, so the pick still has a face. */
function Placeholder({ release }: { release: Release }) {
  const hue = dayIndex(release.title + release.artist, 360);
  return (
    <div
      className={styles.placeholder}
      style={{ background: `linear-gradient(145deg, hsl(${hue} 45% 28%), hsl(${(hue + 50) % 360} 55% 14%))` }}
      role="img"
      aria-label={`No cover art for ${release.title}`}
    >
      <span>{Array.from(release.artist.trim())[0]?.toUpperCase() ?? "?"}</span>
    </div>
  );
}

/** The cover bleeding into the room. Decorative, so it's hidden from assistive tech. */
function Ambient({ release }: { release: Release }) {
  if (!release.coverUrl) return <div className={styles.ambient} aria-hidden="true" />;
  return (
    <div className={styles.ambient} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative backdrop */}
      <img key={release.mbid} src={release.coverUrl} alt="" />
    </div>
  );
}

function Loading({ query }: { query: DayQuery | null }) {
  return (
    <main className={styles.wrap} aria-busy="true">
      <header className={styles.top}>
        <span className={styles.brand}>Daily Spin</span>
        {query && (
          <p className={styles.date}>
            {prettyDate(iso(query.year ?? 2024, query.month, query.day), true, false)}
            {query.year ? `, ${query.year}` : ""}
          </p>
        )}
      </header>
      <section className={styles.hero} aria-label="Loading the daily pick">
        <div className={styles.stage}>
          <div className={`${styles.sleeve} ${styles.skel}`} />
        </div>
        <div className={styles.info}>
          <span className={styles.skelTitle} />
          <span className={`${styles.skelLine} ${styles.skel}`} />
          <p className={styles.status} role="status">
            {query?.year ? "Digging through that day's releases…" : "Picking a year and digging through its releases…"}
          </p>
        </div>
      </section>
    </main>
  );
}

function Failure({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className={styles.wrap}>
      <header className={styles.top}>
        <span className={styles.brand}>Daily Spin</span>
      </header>
      <section className={styles.failure} role="alert">
        <h1 className={styles.song}>{title}</h1>
        <p className={styles.from}>{message}</p>
        {onRetry && (
          <div className={styles.actions}>
            <button type="button" className={styles.play} onClick={onRetry}>
              Try again
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.6-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
      <path d="m18 2 4 4-4 4" />
      <path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
      <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" />
      <path d="m18 14 4 4-4 4" />
    </svg>
  );
}

/* ───────────── small helpers ───────────── */

function statFor(r: Release) {
  if (r.listens > 0) return `${compact.format(r.listens)} listens`;
  if (r.artistListens > 0) return `Artist: ${compact.format(r.artistListens)}`;
  return "New to the charts";
}

function readCache(key: string): Board | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY + key);
    if (!raw) return null;
    const { at, board } = JSON.parse(raw) as { at: number; board: Board };
    // A day's board changes as releases land, so re-fetch after a few hours.
    return Date.now() - at < 3 * 3600_000 && board.top.length > 0 ? board : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, board: Board) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith(CACHE_KEY) && k !== CACHE_KEY + key) localStorage.removeItem(k);
    }
    localStorage.setItem(CACHE_KEY + key, JSON.stringify({ at: Date.now(), board }));
  } catch {
    /* storage full or blocked: the board just won't be cached */
  }
}
