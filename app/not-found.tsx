import type { Metadata } from "next";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Wrong address · Coffee Coders",
  description: "This isn't the page you're looking for.",
};

// Shown for "/" and for any URL that doesn't match a site.
export default function NotFound() {
  return (
    <main className={styles.screen}>
      <section className={styles.card} aria-labelledby="nf-title">
        <svg className={styles.cup} viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <path className={`${styles.steam} ${styles.s1}`} d="M44 44c-6-8 6-12 0-22" />
          <path className={`${styles.steam} ${styles.s2}`} d="M60 44c-6-8 6-12 0-22" />
          <path className={`${styles.steam} ${styles.s3}`} d="M76 44c-6-8 6-12 0-22" />
          <path className={styles.mug} d="M30 54h60v22a22 22 0 0 1-22 22H52a22 22 0 0 1-22-22V54Z" />
          <path className={styles.handle} d="M90 62h6a9 9 0 0 1 0 18h-8" />
          <path className={styles.saucer} d="M26 106h68" />
        </svg>

        <p className={styles.code}>404</p>
        <h1 id="nf-title" className={styles.title}>
          This isn&apos;t the page you&apos;re after
        </h1>
        <p className={styles.body}>
          There&apos;s nothing brewing at this address. Double-check that you have the
          correct URL for the Coffee Coders page you were sent.
        </p>

        <ul className={styles.tips}>
          <li>Look for typos or a missing part of the link</li>
          <li>Ask whoever shared it for the full, correct URL</li>
        </ul>
      </section>
    </main>
  );
}
