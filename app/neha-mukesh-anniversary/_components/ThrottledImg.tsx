"use client";

import type { ImgHTMLAttributes } from "react";
import { useEffect, useState } from "react";

/**
 * Images are fetched through a small queue instead of all at once: the host answers a burst of
 * requests with 429 (Too Many Requests), which left most photos blank or very slow on mobile.
 * Each image is loaded at most CONCURRENCY at a time and retried with backoff if it still fails.
 * Loaded files sit in the browser cache, so the <img> that is rendered afterwards shows instantly.
 */
const CONCURRENCY = 4;
const MAX_TRIES = 6;

const done = new Set<string>();
const waiting: Array<() => void> = [];
let active = 0;
let idleWaiters: Array<() => void> = [];

function pump() {
  while (active < CONCURRENCY && waiting.length) {
    active++;
    waiting.shift()!();
  }
  if (!active && !waiting.length) {
    idleWaiters.forEach((r) => r());
    idleWaiters = [];
  }
}

function fetchImage(src: string): Promise<void> {
  if (done.has(src)) return Promise.resolve();
  return new Promise((resolve) => {
    let tries = 0;
    const attempt = () => {
      const img = new Image();
      img.onload = () => {
        done.add(src);
        active--;
        resolve();
        pump();
      };
      img.onerror = () => {
        if (++tries >= MAX_TRIES) {
          active--;
          resolve(); // give up quietly; the <img> will try once more on its own
          pump();
          return;
        }
        setTimeout(attempt, 500 * 2 ** tries + Math.random() * 400); // keeps its queue slot while backing off
      };
      img.src = src;
    };
    waiting.push(attempt);
    pump();
  });
}

/** Resolves once every queued image has finished (or given up). */
export function imagesIdle(): Promise<void> {
  return active || waiting.length ? new Promise((r) => idleWaiters.push(r)) : Promise.resolve();
}

export default function ThrottledImg({ src, ...rest }: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src?: string }) {
  const [ready, setReady] = useState<string | undefined>(() => (src && done.has(src) ? src : undefined));
  useEffect(() => {
    if (!src) return;
    let live = true;
    fetchImage(src).then(() => live && setReady(src));
    return () => {
      live = false;
    };
  }, [src]);
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...rest} src={ready === src ? src : undefined} />;
}
