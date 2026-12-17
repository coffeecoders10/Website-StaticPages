"use client";

// Direct manipulation: turns pointer gestures on the sheet into composition edits.
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { animalById } from "../_content/animals";
import {
  clamp, clampAnimal, clampRegion, MAX_SCALE, MIN_REGION, MIN_SCALE, paperSize,
  type Animal, type Composition, type Rect,
} from "../_lib/model";
import { edit } from "../_lib/store";
import styles from "../posterstudio.module.css";

export type Selection = { type: "animal"; id: string } | { type: "region" } | null;

type Point = { x: number; y: number };
type Gesture = { key: string; start: Point; moved: boolean } & (
  | { kind: "move" | "scale" | "rotate"; animal: Animal }
  | { kind: "pinch"; animal: Animal; span: number; angle: number }
  | { kind: "region" | "resize"; region: Rect; handle: string }
);

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const SNAP = 9;

let gestures = 0;

export const patchAnimal = (id: string, patch: Partial<Animal>, mergeKey?: string) =>
  edit((c) => ({ ...c, animals: c.animals.map((a) => (a.id === id ? clampAnimal({ ...a, ...patch }, c.orientation) : a)) }), mergeKey);

function resized(r: Rect, handle: string, dx: number, dy: number, sheet: { w: number; h: number }): Rect {
  let { x, y } = r;
  let right = r.x + r.w;
  let bottom = r.y + r.h;
  if (handle.includes("w")) x = clamp(x + dx, 0, right - MIN_REGION);
  if (handle.includes("e")) right = clamp(right + dx, x + MIN_REGION, sheet.w);
  if (handle.includes("n")) y = clamp(y + dy, 0, bottom - MIN_REGION);
  if (handle.includes("s")) bottom = clamp(bottom + dy, y + MIN_REGION, sheet.h);
  return { x, y, w: right - x, h: bottom - y };
}

type Props = {
  composition: Composition;
  selection: Selection;
  onSelect: (s: Selection) => void;
  onDragging: (d: boolean) => void;
  preview: boolean;
  children: ReactNode;
};

export default function Stage({ composition: c, selection, onSelect, onDragging, preview, children }: Props) {
  const sheet = paperSize(c.orientation);
  const frame = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const [px, setPx] = useState(0.5); // screen pixels per paper unit
  const [guides, setGuides] = useState({ v: false, h: false });

  useEffect(() => {
    const el = frame.current!;
    const watch = new ResizeObserver(([entry]) => setPx(entry.contentRect.width / sheet.w || 0.5));
    watch.observe(el);
    return () => watch.disconnect();
  }, [sheet.w]);

  const toPaper = (e: PointerEvent): Point => {
    const box = frame.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * sheet.w, y: ((e.clientY - box.top) / box.height) * sheet.h };
  };
  const selected = selection?.type === "animal" ? c.animals.find((a) => a.id === selection.id) : undefined;

  const begin = (e: PointerEvent) => {
    if (preview || e.button > 0) return;
    const p = toPaper(e);
    pointers.current.set(e.pointerId, p);
    frame.current!.setPointerCapture(e.pointerId);
    const key = `drag:${++gestures}`;

    if (pointers.current.size === 2 && selected) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        kind: "pinch", key, start: p, moved: false, animal: selected,
        span: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
      return;
    }

    const target = e.target as Element;
    const handle = target.closest("[data-handle]")?.getAttribute("data-handle")?.replace(/\d$/, "");
    const hit = target.closest("[data-hit]");
    if (handle && selected && (handle === "scale" || handle === "rotate")) {
      gesture.current = { kind: handle, key, start: p, moved: false, animal: selected };
    } else if (handle) {
      gesture.current = { kind: "resize", key, start: p, moved: false, region: c.region, handle };
    } else if (hit?.getAttribute("data-hit") === "animal") {
      const animal = c.animals.find((a) => a.id === hit.getAttribute("data-id"))!;
      onSelect({ type: "animal", id: animal.id });
      gesture.current = { kind: "move", key, start: p, moved: false, animal };
    } else {
      const r = c.region;
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        onSelect({ type: "region" });
        gesture.current = { kind: "region", key, start: p, moved: false, region: r, handle: "" };
      } else {
        onSelect(null);
        gesture.current = null;
      }
    }
  };

  const move = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = toPaper(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (!g) return;
    const dx = p.x - g.start.x;
    const dy = p.y - g.start.y;
    if (!g.moved) {
      if (g.kind !== "pinch" && Math.hypot(dx, dy) * px < 3) return;
      g.moved = true;
      onDragging(true);
    }

    if ("region" in g) {
      let next = g.kind === "resize" ? resized(g.region, g.handle, dx, dy, sheet) : { ...g.region, x: g.region.x + dx, y: g.region.y + dy };
      if (g.kind === "region") {
        const v = Math.abs(next.x + next.w / 2 - sheet.w / 2) < SNAP / px;
        const h = Math.abs(next.y + next.h / 2 - sheet.h / 2) < SNAP / px;
        if (v) next.x = (sheet.w - next.w) / 2;
        if (h) next.y = (sheet.h - next.h) / 2;
        setGuides({ v, h });
        next = clampRegion(next, c.orientation);
      }
      edit((s) => ({ ...s, region: next }), g.key);
      return;
    }

    const a = g.animal;
    if (g.kind === "move") {
      patchAnimal(a.id, { x: a.x + dx, y: a.y + dy }, g.key);
    } else if (g.kind === "scale") {
      const ratio = Math.hypot(p.x - a.x, p.y - a.y) / Math.max(1, Math.hypot(g.start.x - a.x, g.start.y - a.y));
      patchAnimal(a.id, { scale: clamp(a.scale * ratio, MIN_SCALE, MAX_SCALE) }, g.key);
    } else if (g.kind === "rotate") {
      const turn = ((Math.atan2(p.y - a.y, p.x - a.x) - Math.atan2(g.start.y - a.y, g.start.x - a.x)) * 180) / Math.PI;
      const angle = a.rotation + turn;
      const rotation = e.shiftKey ? Math.round(angle / 15) * 15 : Math.round(angle);
      patchAnimal(a.id, { rotation: ((rotation % 360) + 360) % 360 }, g.key);
    } else if (g.kind === "pinch" && pointers.current.size === 2) {
      const [m, n] = [...pointers.current.values()];
      const span = Math.hypot(n.x - m.x, n.y - m.y);
      const turn = ((Math.atan2(n.y - m.y, n.x - m.x) - g.angle) * 180) / Math.PI;
      patchAnimal(
        a.id,
        { scale: clamp((a.scale * span) / g.span, MIN_SCALE, MAX_SCALE), rotation: (Math.round(a.rotation + turn) + 720) % 360 },
        g.key,
      );
    }
  };

  const end = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (gesture.current) {
      gesture.current = null;
      setGuides({ v: false, h: false });
      onDragging(false);
    }
  };

  const u = 1 / px; // one screen pixel in paper units
  const knob = (x: number, y: number, handle: string, cursor: string) => (
    <g key={handle} data-handle={handle} className={styles.handle} style={{ cursor }}>
      <circle cx={x} cy={y} r={16 * u} fill="transparent" />
      <circle cx={x} cy={y} r={5.5 * u} className={styles.knob} strokeWidth={1.5 * u} />
    </g>
  );

  let tools: ReactNode = null;
  if (!preview && selected) {
    const [, , bw, bh] = animalById[selected.kind].bounds;
    const hw = (bw * selected.scale) / 2;
    const hh = (bh * selected.scale) / 2;
    tools = (
      <g transform={`translate(${selected.x} ${selected.y}) rotate(${selected.rotation})`}>
        <rect x={-hw} y={-hh} width={hw * 2} height={hh * 2} className={styles.outline} strokeWidth={1.25 * u} />
        <line x1={0} y1={-hh} x2={0} y2={-hh - 28 * u} className={styles.outline} strokeWidth={1.25 * u} />
        {knob(0, -hh - 28 * u, "rotate", "grab")}
        {knob(-hw, -hh, "scale", "nwse-resize")}
        {knob(hw, -hh, "scale2", "nesw-resize")}
        {knob(hw, hh, "scale3", "nwse-resize")}
        {knob(-hw, hh, "scale4", "nesw-resize")}
      </g>
    );
  } else if (!preview && selection?.type === "region") {
    const r = c.region;
    tools = (
      <g>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} className={styles.outline} strokeWidth={1.25 * u} strokeDasharray={`${6 * u} ${4 * u}`} />
        {HANDLES.map((h) =>
          knob(
            r.x + (h.includes("w") ? 0 : h.includes("e") ? r.w : r.w / 2),
            r.y + (h.includes("n") ? 0 : h.includes("s") ? r.h : r.h / 2),
            h,
            `${h}-resize`,
          ),
        )}
      </g>
    );
  }

  return (
    <div
      ref={frame}
      className={styles.sheet}
      style={{ "--ratio": sheet.w / sheet.h } as React.CSSProperties}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {children}
      <svg className={styles.overlay} viewBox={`0 0 ${sheet.w} ${sheet.h}`} aria-hidden="true">
        {guides.v && <line x1={sheet.w / 2} y1={0} x2={sheet.w / 2} y2={sheet.h} className={styles.guide} strokeWidth={u} />}
        {guides.h && <line x1={0} y1={sheet.h / 2} x2={sheet.w} y2={sheet.h / 2} className={styles.guide} strokeWidth={u} />}
        {tools}
      </svg>
    </div>
  );
}
