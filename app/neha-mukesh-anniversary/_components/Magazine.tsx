"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MAGAZINE_TITLE, pages } from "../_content/magazine";
import styles from "../magazine.module.css";
import PageView, { LoadImages } from "./Pages";
import { imagesIdle } from "./ThrottledImg";

const PW = 793.7;
const PH = 1122.5;
const N = pages.length; // always even: cover … back cover
const LAST = N - 1;

type View = { single: boolean; scale: number };

const NEAR = 3; // pages around the reader whose photos are fetched

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function statusLabel(page: number, single: boolean) {
  if (single) return page === 0 ? "Cover" : page === LAST ? "Back cover" : `Page ${page + 1} of ${N}`;
  const n = Math.ceil(page / 2);
  if (n === 0) return "Cover";
  if (n === N / 2) return "Back cover";
  return `Pages ${2 * n - 1}–${2 * n}`;
}

export default function Magazine() {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeX = useRef<number | null>(null);
  const swiped = useRef(false);
  const [view, setView] = useState<View | null>(null);
  /** Canonical position: the left-most visible page (0 = cover … LAST = back cover). */
  const [page, setPage] = useState(0);
  /** true until the first position is applied, so a deep link doesn't replay every flip */
  const [settling, setSettling] = useState(true);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set(Array.from({ length: NEAR + 1 }, (_, i) => i)));
  const [printing, setPrinting] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const single = view?.single ?? false;

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const isSingle = width / height < 1.15;
      const bookW = isSingle ? PW : PW * 2;
      const margin = isSingle ? 4 : 10;
      const scale = Math.min((width - margin * 2) / bookW, (height - margin * 2) / PH);
      setView({ single: isSingle, scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Deep-link: /neha-mukesh-anniversary#5 opens at page 5.
  useEffect(() => {
    const n = Number.parseInt(window.location.hash.slice(1), 10);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isFinite(n)) setPage(clamp(n, 0, LAST));
    if (new URLSearchParams(window.location.search).has("print")) setPrinting(true); // /…?print opens the PDF dialog
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setSettling(false));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);
  useEffect(() => {
    if (settling) return;
    history.replaceState(null, "", page === 0 ? window.location.pathname : `#${page}`);
  }, [page, settling]);

  // fetch photos for pages near the reader (and keep them once fetched)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSeen((prev) => {
      const next = new Set(prev);
      for (let i = Math.max(0, page - NEAR); i <= Math.min(LAST, page + NEAR); i++) next.add(i);
      return next.size === prev.size ? prev : next;
    });
  }, [page]);

  const go = useCallback(
    (dir: 1 | -1) =>
      setPage((p) => {
        if (single) return clamp(p + dir, 0, LAST);
        const m = clamp(Math.ceil(p / 2) + dir, 0, N / 2);
        return m === 0 ? 0 : 2 * m - 1;
      }),
    [single],
  );
  const jump = useCallback((p: number) => setPage(clamp(p, 0, LAST)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") go(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") go(-1);
      else if (e.key === "Home") jump(0);
      else if (e.key === "End") jump(LAST);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, jump]);

  // "Download PDF": mount every page, wait for the photos, then open the print dialog (Save as PDF).
  useEffect(() => {
    if (!printing) return;
    let cancelled = false;
    let restore: (() => void) | undefined;
    (async () => {
      await imagesIdle();
      await new Promise((r) => requestAnimationFrame(r));
      if (cancelled) return;
      const imgs = Array.from(printRef.current?.querySelectorAll("img") ?? []);
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((done) => {
                img.onload = img.onerror = () => done();
              }),
        ),
      );
      if (cancelled) return;
      const previous = document.title;
      document.title = "Neha-and-Mukesh-30th-Anniversary-Magazine";
      restore = () => {
        document.title = previous;
        window.removeEventListener("afterprint", restore!);
        setPrinting(false);
      };
      window.addEventListener("afterprint", restore);
      window.print();
    })();
    return () => {
      cancelled = true;
      if (restore) window.removeEventListener("afterprint", restore);
    };
  }, [printing]);

  /* ── leaves ── */
  const leaves = single
    ? pages.map((_, i) => ({ front: i, back: null as number | null }))
    : Array.from({ length: N / 2 }, (_, k) => ({ front: 2 * k, back: 2 * k + 1 as number | null }));
  const total = leaves.length;
  const flipped = single ? page : Math.ceil(page / 2);

  const bookShift = single ? 0 : flipped === 0 ? -0.5 : flipped === total ? 0.5 : 0;
  const bookStyle: CSSProperties = { transform: `translateX(calc(var(--pw) * ${bookShift}))` };
  const scalerStyle: CSSProperties = view
    ? {
        width: single ? PW : PW * 2,
        transform: `translate(-50%, -50%) scale(${view.scale})`,
      }
    : { width: PW * 2 };

  const onPointerDown = (e: React.PointerEvent) => {
    swipeX.current = e.clientX;
    swiped.current = false;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) > 60) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };
  const faceClick = (dir: 1 | -1) => () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    go(dir);
  };

  return (
    <>
      <div className={styles.app}>
        <div className={styles.bar}>
          <p className={styles.brand}>
            {MAGAZINE_TITLE} <small>The Anniversary Issue</small>
          </p>
          <span className={styles.status} aria-live="polite">
            {statusLabel(page, single)}
          </span>
          <button type="button" className={`${styles.pill} ${styles.solid}`} onClick={() => setPrinting(true)} disabled={printing}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 3v12m0 0-4.500-4.500M12 15l4.500-4.500M4 20h16" />
            </svg>
            {printing ? "Preparing…" : "Download PDF"}
          </button>
        </div>

        <div className={styles.stage} ref={stageRef} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          <div className={`${styles.scaler} ${view ? "" : styles.hidden}`} style={scalerStyle}>
            <div className={`${styles.book} ${single ? styles.single : ""} ${settling ? styles.settling : ""}`} style={bookStyle}>
              {leaves.map((leaf, i) => {
                const isFlipped = i < flipped;
                const frontVisible = i === flipped;
                const backVisible = i === flipped - 1;
                const leafStyle: CSSProperties = {
                  zIndex: isFlipped ? i + 1 : total - i,
                  transform: isFlipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                };
                return (
                  <div key={leaf.front} className={styles.leaf} style={leafStyle}>
                    <div
                      className={`${styles.face} ${styles.front}`}
                      inert={!frontVisible}
                      aria-hidden={!frontVisible}
                      onClick={frontVisible ? faceClick(1) : undefined}
                    >
                      <LoadImages.Provider value={seen.has(leaf.front)}>
                        <PageView index={leaf.front} side={leaf.front % 2 === 0 ? "right" : "left"} onJump={jump} />
                      </LoadImages.Provider>
                    </div>
                    {leaf.back !== null && (
                      <div
                        className={`${styles.face} ${styles.back}`}
                        inert={!backVisible}
                        aria-hidden={!backVisible}
                        onClick={backVisible ? faceClick(-1) : undefined}
                      >
                        <LoadImages.Provider value={seen.has(leaf.back)}>
                          <PageView index={leaf.back} side={leaf.back % 2 === 0 ? "right" : "left"} onJump={jump} />
                        </LoadImages.Provider>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => go(-1)} disabled={page === 0} aria-label="Previous page">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(1)} disabled={page === LAST} aria-label="Next page">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>

      </div>

      {/* Every page in order — only mounted while preparing the PDF */}
      {printing && (
        <div className={styles.print} ref={printRef} aria-hidden>
          {pages.map((_, i) => (
            <div className={styles.sheet} key={i}>
              <PageView index={i} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
