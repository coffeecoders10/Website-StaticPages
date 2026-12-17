"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animalById } from "../_content/animals";
import type { Mosaic, MosaicInput, Obstacle } from "./geometry/types";
import type { Animal, Composition } from "./model";

function obstacle(a: Animal): Obstacle {
  const asset = animalById[a.kind];
  const [bx, by, bw, bh] = asset.bounds;
  const r = (a.rotation * Math.PI) / 180;
  const sx = a.flipX ? -a.scale : a.scale;
  const sy = a.flipY ? -a.scale : a.scale;
  const [m0, m1, m2, m3] = [Math.cos(r) * sx, Math.sin(r) * sx, -Math.sin(r) * sy, Math.cos(r) * sy];
  const cx = bx + bw / 2;
  const cy = by + bh / 2;
  return {
    paths: asset.silhouette,
    matrix: [m0, m1, m2, m3, a.x - m0 * cx - m2 * cy, a.y - m1 * cx - m3 * cy],
    scale: a.scale,
    outlineWidth: a.outlineWidth,
  };
}

type Job = { key: string; input: MosaicInput };

/**
 * Runs the generator in a worker, one job at a time, always finishing on the newest input.
 * While `paused` (mid-drag) the previous stones stay up.
 */
export function useMosaic(c: Composition, paused: boolean) {
  const input: MosaicInput = useMemo(
    () => ({ region: c.region, ...c.settings, seed: c.seed, obstacles: c.animals.map(obstacle) }),
    [c.region, c.settings, c.seed, c.animals],
  );
  // Recolouring or reordering nothing geometric yields an equal key, so nothing is rebuilt.
  const key = useMemo(
    () =>
      JSON.stringify({
        ...input,
        obstacles: input.obstacles.map((o) => [o.paths.length, o.paths[0].length, o.matrix, o.outlineWidth]).sort(),
      }),
    [input],
  );
  const [result, setResult] = useState<{ key: string; mosaic: Mosaic } | null>(null);
  const [error, setError] = useState(false);
  const queue = useRef<{ worker: Worker | null; busy: string | null; next: Job | null; asked: string | null }>({
    worker: null,
    busy: null,
    next: null,
    asked: null,
  });
  const send = useRef(() => {
    const q = queue.current;
    if (!q.worker || q.busy !== null || !q.next) return;
    q.busy = q.next.key;
    q.worker.postMessage(q.next.input);
    q.next = null;
  });

  useEffect(() => {
    const q = queue.current;
    const post = send.current;
    const worker = new Worker(new URL("./geometry/mosaic.worker.ts", import.meta.url), { type: "module" });
    q.worker = worker;
    worker.onmessage = (e: MessageEvent<Mosaic>) => {
      setResult({ key: q.busy!, mosaic: e.data });
      setError(false);
      q.busy = null;
      post();
    };
    worker.onerror = () => {
      q.busy = null;
      setError(true);
    };
    post();
    return () => {
      worker.terminate();
      q.worker = null;
      q.busy = null;
      q.asked = null;
    };
  }, []);

  useEffect(() => {
    const q = queue.current;
    if (paused || q.asked === key) return;
    q.asked = key;
    q.next = { key, input };
    send.current();
  }, [key, input, paused]);

  return { mosaic: result?.mosaic ?? null, pending: result?.key !== key, error };
}
