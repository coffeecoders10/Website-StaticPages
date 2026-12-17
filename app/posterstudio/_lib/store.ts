// Composition state with undo history and local persistence.
import { animalById } from "../_content/animals";
import { examples } from "../_content/examples";
import type { Composition } from "./model";

const KEY = "posterstudio:v1";
const LIMIT = 80;

type State = { present: Composition; past: Composition[]; future: Composition[]; saveFailed: boolean };

const initial: State = { present: examples[0].composition, past: [], future: [], saveFailed: false };

let state = initial;
let loaded = false;
let merge: { key: string; at: number } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function isComposition(v: unknown): v is Composition {
  const c = v as Composition | null;
  return (
    c?.version === 1 &&
    !!c.region &&
    !!c.settings &&
    Array.isArray(c.palette) &&
    c.palette.length > 0 &&
    Array.isArray(c.animals) &&
    c.animals.every((a) => a.kind in animalById)
  );
}

function emit(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function save() {
  clearTimeout(timer);
  timer = undefined;
  let failed = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(state.present));
  } catch {
    failed = true;
  }
  if (failed !== state.saveFailed) emit({ ...state, saveFailed: failed });
}

function update(next: State) {
  emit(next);
  clearTimeout(timer);
  timer = setTimeout(save, 250);
}

const flush = () => {
  if (timer !== undefined) save();
};

export function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("pagehide", flush);
  if (!loaded) {
    loaded = true;
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (isComposition(stored)) state = { ...state, present: stored };
    } catch {
      /* unreadable storage: start from the example */
    }
    // React re-reads the snapshot after subscribing, so a silent swap is picked up.
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("pagehide", flush);
  };
}

export const getState = () => state;
export const getServerState = () => initial;

/**
 * Applies an edit. Edits sharing a `mergeKey` in quick succession (a slider drag,
 * a pointer gesture) collapse into one undo step.
 */
export function edit(change: (c: Composition) => Composition, mergeKey?: string) {
  const next = change(state.present);
  if (next === state.present) return;
  const now = performance.now();
  const joins = !!mergeKey && merge?.key === mergeKey && (mergeKey.startsWith("drag:") || now - merge.at < 700);
  merge = mergeKey ? { key: mergeKey, at: now } : null;
  update({
    ...state,
    present: next,
    past: joins ? state.past : [...state.past.slice(-LIMIT + 1), state.present],
    future: [],
  });
}

export function undo() {
  const previous = state.past.at(-1);
  if (!previous) return;
  merge = null;
  update({ ...state, present: previous, past: state.past.slice(0, -1), future: [state.present, ...state.future] });
}

export function redo() {
  const [next, ...future] = state.future;
  if (!next) return;
  merge = null;
  update({ ...state, present: next, past: [...state.past, state.present], future });
}
