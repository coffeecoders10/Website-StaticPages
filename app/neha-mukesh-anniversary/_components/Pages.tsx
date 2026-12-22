import type { CSSProperties } from "react";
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

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");
const pad = (n: number) => String(n).padStart(2, "0");

/* ───────────── building blocks ───────────── */

function Photo({
  slot,
  shape,
  className,
  style,
}: {
  slot: PhotoSlot;
  shape?: "arch" | "oval";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <figure
      className={cx(styles.photo, shape === "arch" && styles.arch, shape === "oval" && styles.oval, className)}
      style={style}
    >
      {slot.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slot.src} alt={slot.alt ?? slot.caption ?? ""} style={{ objectPosition: slot.pos ?? "50% 30%" }} />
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
    </figure>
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

function Cover() {
  return (
    <div className={cx(styles.page, styles.coverPage)}>
      <div className={styles.coverFrame} />
      <div className={styles.coverTop}>
        <span>The Anniversary Issue</span>
        <span>Vol. XXX · No. 30</span>
      </div>
      <h1 className={styles.coverTitle}>
        <span>{cover.title[0]}</span>
        <em>of</em>
        <span>{cover.title[1].replace("of ", "")}</span>
      </h1>
      <p className={styles.coverSub}>{cover.subtitle}</p>

      <div className={styles.coverStage}>
        <div className={styles.seal} aria-hidden><b>30</b><i>Years</i></div>
        <Photo slot={cover.photo} shape="arch" className={styles.coverPhoto} />
      </div>
      <ul className={styles.coverLines}>
        <li><b>Six</b> chapters of a life together</li>
        <li><b>1997</b> a thousand dreams begin</li>
        <li><b>2027</b> still unfolding</li>
      </ul>

      <div className={styles.coverBottom}>
        <p className={styles.coverNames}>{cover.couple}</p>
        <p className={styles.coverDates}>{cover.dates}</p>
      </div>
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
  const [a, b, c] = chapter.photosLeft;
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
      <div className={styles.mosaic}>
        <Photo slot={a} className={styles.m1} />
        <Photo slot={b} className={styles.m2} />
        <Photo slot={c} className={styles.m3} />
      </div>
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
      <div className={styles.row}>
        {chapter.photosRight.map((slot, i) => (
          <Photo key={i} slot={slot} style={{ flexGrow: slot.ratio ?? 1.4 }} />
        ))}
      </div>
      <Folio n={folio} />
    </div>
  );
}

function Collage({ side }: { side?: Side }) {
  const [a, b, c, d, e] = closing.photos;
  return (
    <div className={cx(styles.page, styles.paper, side && styles[side])} style={accentStyle("#8c2f3d")}>
      <RunningHead left="Three Decades of Togetherness" right="Together, always" />
      <p className={styles.kicker}>{closing.quoteLead}</p>
      <blockquote className={styles.bigQuote}>{closing.quote}</blockquote>
      <div className={styles.collage}>
        <Photo slot={a} className={styles.c1} />
        <Photo slot={b} className={styles.c2} />
        <Photo slot={c} className={styles.c3} />
        <Photo slot={d} className={styles.c4} />
        <Photo slot={e} className={styles.c5} />
      </div>
      <Folio n={15} />
    </div>
  );
}

function Closing({ side }: { side?: Side }) {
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
      <Folio n={16} />
    </div>
  );
}

function Back() {
  return (
    <div className={cx(styles.page, styles.coverPage, styles.backPage)}>
      <div className={styles.coverFrame} />
      <div className={styles.monogram} aria-hidden>
        <span>N</span>
        <i>&amp;</i>
        <span>M</span>
      </div>
      <p className={styles.backTitle}>Thirty years of love.</p>
      <p className={styles.backSub}>Countless memories. A beautiful journey still unfolding.</p>
      <div className={styles.backFoot}>
        <p>1997 — 2027</p>
        <div className={styles.barcode} aria-hidden />
        <p className={styles.issn}>The Anniversary Issue · No. 30</p>
      </div>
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
    case "collage":
      return <Collage side={side} />;
    case "closing":
      return <Closing side={side} />;
    case "back":
      return <Back />;
  }
}
