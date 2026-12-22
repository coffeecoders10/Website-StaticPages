import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext } from "react";
import type { PhotoBlock } from "../_content/photos.generated";
import { chapterPhotos } from "../_content/photos.generated";
import {
  chapters,
  closing,
  cover,
  dedication,
  pages,
  type Chapter,
  type PageSpec,
  type PhotoSlot,
} from "../_content/magazine";
import styles from "../pages.module.css";

/** Book pages far from the reader don't fetch their images until needed. */
export const LoadImages = createContext(true);

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const pad = (n: number) => String(n).padStart(2, "0");

/* ───────────── building blocks ───────────── */

function Photo({
  slot,
  shape,
  className,
  style,
  children,
}: {
  slot: PhotoSlot;
  shape?: "arch" | "oval";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const load = useContext(LoadImages);
  return (
    <figure
      className={cx(styles.photo, shape === "arch" && styles.arch, shape === "oval" && styles.oval, className)}
      style={style}
    >
      {slot.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={load ? slot.src : undefined}
          alt={slot.alt ?? slot.caption ?? ""}
          decoding="async"
          style={{ objectPosition: slot.pos ?? "50% 35%" }}
        />
      ) : (
        <span className={styles.placeholder} aria-hidden>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.1">
            <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.2-1.8A1 1 0 0 1 9.5 4.700h5a1 1 0 0 1 .8.5L16.500 7h2A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z" />
            <circle cx="12" cy="12.600" r="3.300" />
          </svg>
          <i>Photo</i>
        </span>
      )}
      {slot.caption && <figcaption>{slot.caption}</figcaption>}
      {children}
    </figure>
  );
}

/** Justified rows: each row exactly fills the width, photos keep their proportions. */
function BlockView({ block }: { block: PhotoBlock }) {
  return (
    <div className={styles.block}>
      <div className={styles.rows} style={{ height: block.height }}>
        {block.rows.map((row, r) => (
          <div key={r} className={styles.prow} style={{ flexGrow: row.h }}>
            {row.items.map((p, k) => (
              <Photo key={p.src ?? `ph${k}`} slot={p} style={{ flexGrow: p.ratio * 1000 }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function RunningHead({ left, right }: { left: string; right: string }) {
  return (
    <header className={styles.head}>
      <span>{left}</span>
      <span>{right}</span>
    </header>
  );
}

function Folio({ n, label }: { n: number; label?: string }) {
  return (
    <footer className={styles.folio}>
      <b>{n}</b>
      <span>{label ?? "Three Decades of Togetherness"}</span>
    </footer>
  );
}

const accentStyle = (accent: string) => ({ "--accent": accent }) as CSSProperties;

/* ───────────── individual pages ───────────── */

const PEARL_PHOTO = "/neha-mukesh-anniversary/photos/c6-03.jpg";
const VILLA_PHOTO = "/neha-mukesh-anniversary/villa.jpg";

/** Scalloped rim: a row of little arcs between x0 and x1 at height y (opening downward). */
const scallops = (x0: number, x1: number, y: number, n: number, depth: number) => {
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let k = 0; k < n; k++) d += ` q${w / 2} ${-depth * 2} ${w} 0`;
  return d;
};

function PearlShell() {
  const load = useContext(LoadImages);
  const ribs = Array.from({ length: 15 }, (_, k) => k);
  return (
    <svg className={styles.shell} viewBox="0 0 600 540" role="img" aria-label="A pearl resting in an open shell, holding a portrait of the couple">
      <defs>
        <linearGradient id="shellIn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6e8" />
          <stop offset="0.55" stopColor="#f2d9b8" />
          <stop offset="1" stopColor="#d9ae7c" />
        </linearGradient>
        <linearGradient id="shellLid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3df" />
          <stop offset="0.6" stopColor="#ecd2ae" />
          <stop offset="1" stopColor="#b9dad6" />
        </linearGradient>
        <radialGradient id="pearlShine" cx="0.34" cy="0.28" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#7a5a3a" stopOpacity="0.38" />
        </radialGradient>
        <radialGradient id="gem" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.6" stopColor="#d8ecec" />
          <stop offset="1" stopColor="#8fb9bb" />
        </radialGradient>
        <clipPath id="pearlClip">
          <circle cx="292" cy="290" r="150" />
        </clipPath>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      <ellipse cx="300" cy="500" rx="270" ry="26" fill="#5a3a1c" opacity="0.35" filter="url(#soft)" />

      {/* upper shell (lid) */}
      <g transform="rotate(-6 320 300)">
        <path
          d={`${scallops(90, 585, 300, 11, 9)} C 600 150 480 40 340 52 C 200 64 90 160 90 300 Z`}
          fill="url(#shellLid)"
          stroke="#c79a68"
          strokeWidth="2"
        />
        {ribs.map((k) => {
          const a = (Math.PI * (0.98 - k * 0.0675));
          const x = 330 + Math.cos(a) * 260;
          const y = 320 - Math.sin(a) * 270;
          return <line key={k} x1="330" y1="320" x2={x} y2={y} stroke="#b88a58" strokeOpacity="0.35" strokeWidth="2" />;
        })}
        {[
          [470, 92, 8], [505, 132, 10], [528, 182, 9], [545, 236, 11], [440, 74, 7], [402, 62, 6],
          [488, 168, 7], [508, 214, 8], [470, 140, 6], [520, 262, 7], [430, 108, 6], [455, 190, 5],
        ].map(([x, y, r], k) => (
          <circle key={k} cx={x} cy={y} r={r} fill="url(#gem)" stroke="#fff" strokeOpacity="0.7" />
        ))}
      </g>

      {/* lower shell */}
      <path
        d={`${scallops(46, 586, 318, 13, 10)} C 590 440 470 512 316 512 C 160 512 46 440 46 318 Z`}
        fill="url(#shellIn)"
        stroke="#c79a68"
        strokeWidth="2"
      />
      {ribs.map((k) => {
        const x = 70 + k * 36.5;
        return <path key={k} d={`M${x} 330 Q ${(x + 316) / 2} 440 316 512`} fill="none" stroke="#b88a58" strokeOpacity="0.3" strokeWidth="2" />;
      })}

      {/* pearl with portrait */}
      <circle cx="292" cy="290" r="154" fill="#f4e6d4" />
      <g clipPath="url(#pearlClip)">
        <rect x="130" y="130" width="330" height="330" fill="#c9b9a6" />
        <image href={load ? PEARL_PHOTO : undefined} x="92" y="150" width="400" height="300" preserveAspectRatio="xMidYMid slice" />
        <circle cx="292" cy="290" r="150" fill="url(#pearlShine)" />
      </g>
      <circle cx="292" cy="290" r="150" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" />

      {/* front lip hides the bottom of the pearl */}
      <path d={`${scallops(110, 520, 408, 9, 8)} C 480 470 400 500 316 500 C 230 500 150 470 110 408 Z`} fill="url(#shellIn)" opacity="0.97" stroke="#c79a68" strokeWidth="1.5" />
    </svg>
  );
}

function Cover() {
  return (
    <div className={cx(styles.page, styles.pearlCover)}>
      <p className={styles.edition}>Special Collector&rsquo;s Edition <i>▪</i> January 2027</p>
      <h1 className={styles.mast}>
        <span>The Pearl</span>
        <span>Chronicle</span>
      </h1>
      <p className={styles.mastSub}>The wonderful journey of thirty years</p>

      <div className={cx(styles.teaser, styles.tl)}>
        <h3>Mumbai<br />to Dubai</h3>
        <p>Eternal Love Stories..</p>
      </div>
      <div className={cx(styles.teaser, styles.tr)}>
        <h3>Eternal<br />Moments</h3>
        <p>Capturing Love in<br />Golden Radiance</p>
        <h4>Destinations<br />of Wonder</h4>
      </div>

      <div className={styles.shellWrap}>
        <PearlShell />
        <i className={styles.loosePearl} aria-hidden />
      </div>

      <div className={cx(styles.teaser, styles.bl)}>
        <h3>Winter<br />Romance</h3>
        <p>The Art of Living<br />&amp; Exploring</p>
      </div>
      <div className={styles.barcodeBox} aria-hidden>
        <div className={styles.bars} />
        <span>0 39044 339098 05</span>
      </div>
    </div>
  );
}

function Back() {
  const load = useContext(LoadImages);
  return (
    <div className={cx(styles.page, styles.backPage)}>
      <h2 className={styles.graceTitle}>Thirty Years of Grace</h2>
      <div className={styles.pearlDot} aria-hidden />
      <figure className={styles.villa}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={load ? VILLA_PHOTO : undefined} alt="The villa lit up with fairy lights" decoding="async" />
      </figure>
      <p className={styles.graceText}>
        Three decades of shared laughter, endless adventures, and a love that shines brighter with every passing year.
      </p>
      <p className={styles.graceText}>
        From the shores of Mumbai to the skyline of Dubai, here is to the memories they have built and the many more still ahead.
      </p>
      <p className={styles.graceAddr}>La Rosa 4 · Villa 732</p>
    </div>
  );
}

function Contents({ side, onJump }: { side?: Side; onJump?: (page: number) => void }) {
  const startOf = (c: Chapter) => pages.findIndex((p) => p.kind === "people" && p.chapter === c);
  const entries = [
    { key: "d", num: "—", title: "Dedication", sub: "With endless gratitude", page: 2, accent: "#8c8372" },
    ...chapters.map((c) => ({
      key: `c${c.n}`,
      num: pad(c.n),
      title: c.title,
      sub: c.years,
      page: startOf(c),
      accent: c.accent,
    })),
    { key: "e", num: "∞", title: "The Journey Continues…", sub: "Happy 30th Anniversary", page: pages.findIndex((p) => p.kind === "collage"), accent: "#8c8372" },
  ];
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])}>
      <RunningHead left="The Anniversary Issue" right="Contents" />
      <h2 className={styles.contentsTitle}>
        In This <em>Issue</em>
      </h2>
      <ol className={styles.toc}>
        {entries.map((e) => {
          const inner = (
            <>
              <span className={styles.tocNum} style={{ color: e.accent }}>{e.num}</span>
              <span className={styles.tocText}>
                <strong>{e.title}</strong>
                <small>{e.sub}</small>
              </span>
              <span className={styles.tocDots} />
              <span className={styles.tocPage}>{e.page}</span>
            </>
          );
          return (
            <li key={e.key}>
              {onJump ? (
                <button type="button" className={styles.tocRow} onClick={(ev) => { ev.stopPropagation(); onJump(e.page); }}>
                  {inner}
                </button>
              ) : (
                <div className={styles.tocRow}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
      <Photo slot={cover.frontispiece} className={styles.frontis} />
      <Folio n={1} />
    </div>
  );
}

function Dedication({ side }: { side?: Side }) {
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])}>
      <RunningHead left="Dedication" right="Three Decades of Togetherness" />
      <div className={styles.dedWrap}>
        <p className={styles.kicker}>Dedication</p>
        <h2 className={styles.dedTitle}>With endless gratitude</h2>
        <p className={styles.dedIntro}>{dedication.intro}</p>
        <div className={styles.orn} aria-hidden><i /><b>✦</b><i /></div>
        <p className={styles.dedLead}>{dedication.lead}</p>
        <div className={styles.dedGrid}>
          {dedication.names.map((name, i) => (
            <div key={name} className={styles.dedPerson}>
              <Photo slot={dedication.photos[i]} shape="oval" />
              <span>{name}</span>
            </div>
          ))}
        </div>
        <p className={styles.dedClosing}>{dedication.closing}</p>
      </div>
      <Folio n={2} />
    </div>
  );
}

function People({ chapter, folio, side }: { chapter: Chapter; folio: number; side?: Side }) {
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle(chapter.accent)}>
      <RunningHead left="Three Decades of Togetherness" right={`Chapter ${pad(chapter.n)}`} />
      <div className={styles.titleBlock}>
        <span className={styles.numeral} aria-hidden>{pad(chapter.n)}</span>
        <div className={styles.titleText}>
          <p className={styles.years}>{chapter.years}</p>
          <h2>{chapter.title}</h2>
        </div>
      </div>
      <p className={styles.label}>The People in the Story</p>
      <dl className={styles.cast}>
        {chapter.cast.map((p) => (
          <div key={p.name}>
            <dt>{p.name}</dt>
            <dd>{p.role}</dd>
          </div>
        ))}
      </dl>
      <BlockView block={chapterPhotos[chapter.n].left} />
      <Folio n={folio} />
    </div>
  );
}

function Story({ chapter, folio, side }: { chapter: Chapter; folio: number; side?: Side }) {
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle(chapter.accent)}>
      <RunningHead left={`Chapter ${pad(chapter.n)} · ${chapter.years}`} right="Three Decades of Togetherness" />
      <p className={styles.kicker}>{chapter.years}</p>
      <h2 className={styles.storyTitle}>{chapter.title}</h2>
      <div className={styles.body}>
        {chapter.story.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
      <blockquote className={styles.pull}>
        <span aria-hidden>“</span>
        {chapter.pull}
      </blockquote>
      <BlockView block={chapterPhotos[chapter.n].right} />
      <Folio n={folio} />
    </div>
  );
}

function Album({
  chapter,
  block,
  part,
  of,
  folio,
  side,
}: {
  chapter: Chapter;
  block: PhotoBlock;
  part: number;
  of: number;
  folio: number;
  side?: Side;
}) {
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle(chapter.accent)}>
      <RunningHead
        left={`Chapter ${pad(chapter.n)} · ${chapter.title}`}
        right={`Photographs ${part} / ${of}`}
      />
      <BlockView block={block} />
      <Folio n={folio} />
    </div>
  );
}

function Collage({ folio, side }: { folio: number; side?: Side }) {
  const [a, b, d, e] = closing.photos;
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle("#8c2f3d")}>
      <RunningHead left="Three Decades of Togetherness" right="Together, always" />
      <p className={styles.kicker}>{closing.quoteLead}</p>
      <blockquote className={styles.bigQuote}>{closing.quote}</blockquote>
      <div className={styles.collage}>
        <Photo slot={a} className={styles.c1} />
        <Photo slot={{ ...b, pos: "50% 8%" }} className={cx(styles.c2, styles.poster)}>
          <span className={styles.posterTop} aria-hidden><i>Neha</i><i>Mukesh</i></span>
          <span className={styles.posterTitle} aria-hidden>
            <b>We Live <em>In Time</em></b>
            <small>Some moments last forever&hellip;</small>
          </span>
          <span className={styles.posterFoot} aria-hidden>
            <small>A film about love, life and everyday magic</small>
            <b>Coming Soon</b>
          </span>
        </Photo>
        <Photo slot={d} className={styles.c4} />
        <Photo slot={e} className={styles.c5} />
      </div>
      <Folio n={folio} />
    </div>
  );
}

function Closing({ folio, side }: { folio: number; side?: Side }) {
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle("#8c2f3d")}>
      <RunningHead left="Epilogue" right="Three Decades of Togetherness" />
      <p className={styles.kicker}>Epilogue</p>
      <h2 className={styles.closingTitle}>{closing.title}</h2>
      <div className={styles.closingBody}>
        {closing.paras.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
      <div className={styles.greeting}>
        <div className={styles.orn} aria-hidden><i /><b>✦</b><i /></div>
        <p className={styles.greetLine}>{closing.greeting}</p>
        <p className={styles.greetNames}>{closing.couple}</p>
        <p className={styles.greetDates}>{closing.dates}</p>
        <p className={styles.greetTag}>{closing.tagline}</p>
      </div>
      <Folio n={folio} />
    </div>
  );
}

/* ───────────── dispatcher ───────────── */

export type Side = "left" | "right";

export default function PageView({
  index,
  side,
  onJump,
}: {
  index: number;
  side?: Side;
  onJump?: (page: number) => void;
}) {
  const spec: PageSpec = pages[index];
  switch (spec.kind) {
    case "cover":
      return <Cover />;
    case "contents":
      return <Contents side={side} onJump={onJump} />;
    case "dedication":
      return <Dedication side={side} />;
    case "people":
      return <People chapter={spec.chapter} folio={index} side={side} />;
    case "story":
      return <Story chapter={spec.chapter} folio={index} side={side} />;
    case "album":
      return <Album chapter={spec.chapter} block={spec.block} part={spec.part} of={spec.of} folio={index} side={side} />;
    case "collage":
      return <Collage folio={index} side={side} />;
    case "closing":
      return <Closing folio={index} side={side} />;
    case "back":
      return <Back />;
  }
}
