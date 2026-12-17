"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { examples } from "../_content/examples";
import { assignColors } from "../_lib/colors";
import { download, renderPng } from "../_lib/export";
import { edit, getServerState, getState, redo, subscribe, undo } from "../_lib/store";
import { useMosaic } from "../_lib/useMosaic";
import styles from "../posterstudio.module.css";
import Artwork from "./Artwork";
import Icon from "./icons";
import { AnimalPanel, ColorPanel, duplicateAnimal, LayoutPanel, removeAnimal, reorderAnimal, StonesPanel } from "./panels";
import Stage, { patchAnimal, type Selection } from "./Stage";

const tabs = ["Layout", "Stones", "Colour", "Animals"] as const;
type Tab = (typeof tabs)[number];

export default function Studio() {
  const { present: c, past, future, saveFailed } = useSyncExternalStore(subscribe, getState, getServerState);
  const [selection, setSelection] = useState<Selection>(null);
  const [tab, setTab] = useState<Tab>("Stones");
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const artwork = useRef<SVGSVGElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const { mosaic, pending, error } = useMosaic(c, dragging);
  const slots = useMemo(
    () => assignColors(mosaic?.adjacency ?? [], c.palette.length, c.colorSeed),
    [mosaic?.adjacency, c.palette.length, c.colorSeed],
  );

  const select = (s: Selection) => {
    setSelection(s);
    if (s) setTab(s.type === "animal" ? "Animals" : "Layout");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const field = (e.target as HTMLElement).closest("input, textarea, select");
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod && (key === "z" || key === "y")) {
        e.preventDefault();
        if (key === "y" || e.shiftKey) redo();
        else undo();
        return;
      }
      if (e.key === "Escape") {
        setPreview(false);
        setSelection(null);
        return;
      }
      if (field || preview || selection?.type !== "animal") return;
      const animal = getState().present.animals.find((a) => a.id === selection.id);
      if (!animal) return;
      const step = e.shiftKey ? 25 : 5;
      const nudge: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (nudge[e.key]) {
        patchAnimal(animal.id, { x: animal.x + nudge[e.key][0], y: animal.y + nudge[e.key][1] }, `${animal.id}-nudge`);
      } else if (e.key === "Delete" || e.key === "Backspace") {
        removeAnimal(animal.id, setSelection);
      } else if (mod && key === "d") {
        duplicateAnimal(animal, setSelection);
      } else if (e.key === "]" || e.key === "[") {
        reorderAnimal(animal.id, e.key === "]" ? 1 : -1);
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selection, preview]);

  async function exportPng() {
    if (!artwork.current) return;
    setExporting(true);
    setExportError(false);
    try {
      download(await renderPng(artwork.current, c.orientation), `poster-${c.orientation}-${c.seed}.png`);
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  }

  const load = (index: number) => {
    edit(() => examples[index].composition);
    setSelection(null);
    menu.current?.hidePopover();
  };

  const notice = error
    ? "The stones couldn’t be drawn. Reload the page to try again."
    : exportError
      ? "The PNG couldn’t be made. Close other tabs to free memory, then download again."
      : saveFailed
        ? "This browser isn’t saving changes. Download the poster before leaving."
        : null;

  return (
    <main className={`${styles.studio} ${preview ? styles.previewing : ""}`}>
      {!preview && (
        <header className={styles.bar}>
          <h1>Poster Studio</h1>
          <div className={styles.tools}>
            <button type="button" className={styles.icon} aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!past.length} onClick={undo}>
              <Icon name="undo" />
            </button>
            <button type="button" className={styles.icon} aria-label="Redo" title="Redo (Ctrl+Shift+Z)" disabled={!future.length} onClick={redo}>
              <Icon name="redo" />
            </button>
            <button type="button" className={styles.text} popoverTarget="studio-examples">
              Examples <Icon name="chevron" />
            </button>
            <div id="studio-examples" ref={menu} popover="auto" className={styles.menu}>
              {examples.map((example, i) => (
                <button key={example.name} type="button" onClick={() => load(i)}>
                  <strong>{example.name}</strong>
                  <span>{example.note}</span>
                </button>
              ))}
              <p>Replaces the current poster. Undo brings it back.</p>
            </div>
            <button
              type="button"
              className={styles.text}
              title="Start from an empty sheet. Undo brings your work back."
              onClick={() => {
                edit(() => ({ ...examples[0].composition, animals: [] }));
                setSelection(null);
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className={styles.text}
              aria-label="Preview"
              onClick={() => {
                setPreview(true);
                setSelection(null);
              }}
            >
              <Icon name="eye" /> <span className={styles.wideOnly}>Preview</span>
            </button>
            <button type="button" className={styles.primary} disabled={!mosaic || pending || exporting} onClick={exportPng}>
              <Icon name="download" />
              {exporting ? (
                "Rendering"
              ) : (
                <span>
                  <span className={styles.wideOnly}>Download </span>PNG
                </span>
              )}
            </button>
          </div>
        </header>
      )}

      <div className={styles.wall}>
        <div className={styles.fit}>
          <Stage composition={c} selection={selection} onSelect={select} onDragging={setDragging} preview={preview}>
            <Artwork ref={artwork} composition={c} stones={mosaic?.stones ?? []} slots={slots} provisional={pending} />
          </Stage>
        </div>
        <p className={styles.status} role="status">
          {notice ?? (pending && !dragging && !preview ? "Setting stones…" : "")}
        </p>
        {preview && (
          <button type="button" className={styles.exit} onClick={() => setPreview(false)}>
            Back to editing
          </button>
        )}
      </div>

      {!preview && (
        <aside className={styles.panel} aria-label="Poster settings">
          <div className={styles.tabs} role="tablist">
            {tabs.map((t) => (
              <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="studio-panel" onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          <div className={styles.body} id="studio-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
            {tab === "Layout" && <LayoutPanel composition={c} />}
            {tab === "Stones" && <StonesPanel composition={c} />}
            {tab === "Colour" && <ColorPanel composition={c} />}
            {tab === "Animals" && <AnimalPanel composition={c} selection={selection} onSelect={select} />}
          </div>
        </aside>
      )}
    </main>
  );
}
