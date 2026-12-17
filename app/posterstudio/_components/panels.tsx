"use client";

import { animalById, animals, startingFinish } from "../_content/animals";
import { palettes, paperColors } from "../_content/palettes";
import {
  clamp, clampAnimal, clampRegion, MAX_SCALE, MIN_REGION, MIN_SCALE, paperSize, reorient,
  type Animal, type BackgroundSettings, type Composition,
} from "../_lib/model";
import { edit } from "../_lib/store";
import styles from "../posterstudio.module.css";
import { ColorField, percent, Slider } from "./fields";
import Icon from "./icons";
import { patchAnimal, type Selection } from "./Stage";

const newSeed = () => Math.floor(Math.random() * 1e9);
const newId = () => Math.random().toString(36).slice(2, 9);

export function LayoutPanel({ composition: c }: { composition: Composition }) {
  const sheet = paperSize(c.orientation);
  const setRegion = (patch: Partial<Composition["region"]>, key: string) =>
    edit((s) => ({ ...s, region: clampRegion({ ...s.region, ...patch }, s.orientation) }), key);
  // Sizing keeps the region's centre where it is.
  const setWidth = (w: number) => setRegion({ w, x: c.region.x + (c.region.w - w) / 2 }, "region-w");
  const setHeight = (h: number) => setRegion({ h, y: c.region.y + (c.region.h - h) / 2 }, "region-h");
  const mm = (v: number) => `${Math.round(v / 5)} mm`;

  return (
    <>
      <section>
        <h2>Sheet</h2>
        <div className={styles.segmented} role="group" aria-label="Orientation">
          {(["portrait", "landscape"] as const).map((o) => (
            <button key={o} type="button" aria-pressed={c.orientation === o} onClick={() => edit((s) => reorient(s, o))}>
              {o === "portrait" ? "Portrait" : "Landscape"}
            </button>
          ))}
        </div>
        <h3>Paper colour</h3>
        <div className={styles.swatches}>
          {paperColors.map((color) => (
            <button
              key={color}
              type="button"
              className={styles.dab}
              style={{ background: color }}
              aria-label={`Paper ${color}`}
              aria-pressed={c.paper === color}
              onClick={() => edit((s) => ({ ...s, paper: color }))}
            />
          ))}
          <input type="color" className={styles.well} aria-label="Custom paper colour" value={c.paper} onChange={(e) => edit((s) => ({ ...s, paper: e.target.value }), "paper")} />
        </div>
      </section>
      <section>
        <h2>Background region</h2>
        <p className={styles.hint}>Drag it on the sheet, or pull its handles.</p>
        <Slider label="Width" value={c.region.w} min={MIN_REGION} max={sheet.w} format={mm} onChange={setWidth} />
        <Slider label="Height" value={c.region.h} min={MIN_REGION} max={sheet.h} format={mm} onChange={setHeight} />
        <div className={styles.row}>
          <button type="button" className={styles.button} onClick={() => setRegion({ x: (sheet.w - c.region.w) / 2 }, "center-x")}>
            <Icon name="centerH" /> Centre across
          </button>
          <button type="button" className={styles.button} onClick={() => setRegion({ y: (sheet.h - c.region.h) / 2 }, "center-y")}>
            <Icon name="centerV" /> Centre down
          </button>
        </div>
      </section>
    </>
  );
}

export function StonesPanel({ composition: c }: { composition: Composition }) {
  const set = (key: keyof BackgroundSettings) => (value: number) =>
    edit((s) => ({ ...s, settings: { ...s.settings, [key]: value } }), key);
  const s = c.settings;
  return (
    <section>
      <h2>Stones</h2>
      <button type="button" className={`${styles.button} ${styles.wide}`} onClick={() => edit((x) => ({ ...x, seed: newSeed() }))}>
        <Icon name="shuffle" /> New arrangement
      </button>
      <Slider label="Density" value={s.density} min={16} max={220} onChange={set("density")} />
      <Slider label="Roundness" value={s.roundness} min={0} max={1} step={0.01} format={percent} onChange={set("roundness")} />
      <Slider label="Spacing" value={s.spacing} min={3} max={34} onChange={set("spacing")} />
      <Slider label="Irregularity" value={s.irregularity} min={0} max={1} step={0.01} format={percent} onChange={set("irregularity")} />
      <Slider label="Size variation" value={s.sizeVariation} min={0} max={1} step={0.01} format={percent} onChange={set("sizeVariation")} />
      <Slider label="Gap around animals" value={s.clearance} min={4} max={70} onChange={set("clearance")} />
    </section>
  );
}

export function ColorPanel({ composition: c }: { composition: Composition }) {
  const setColor = (i: number, color: string) =>
    edit((s) => ({ ...s, palette: s.palette.map((p, n) => (n === i ? color : p)) }), `palette-${i}`);
  return (
    <>
      <section>
        <h2>Your colours</h2>
        <ul className={styles.paletteList}>
          {c.palette.map((color, i) => (
            <li key={i}>
              <input type="color" className={styles.well} value={color} aria-label={`Colour ${i + 1}`} onChange={(e) => setColor(i, e.target.value)} />
              <button
                type="button"
                aria-label={`Remove colour ${i + 1}`}
                disabled={c.palette.length === 1}
                onClick={() => edit((s) => ({ ...s, palette: s.palette.filter((_, n) => n !== i) }))}
              >
                <Icon name="close" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className={styles.add}
              aria-label="Add a colour"
              disabled={c.palette.length >= 12}
              onClick={() => edit((s) => ({ ...s, palette: [...s.palette, s.palette[s.palette.length - 1]] }))}
            >
              <Icon name="plus" />
            </button>
          </li>
        </ul>
        <button type="button" className={`${styles.button} ${styles.wide}`} onClick={() => edit((s) => ({ ...s, colorSeed: newSeed() }))}>
          <Icon name="shuffle" /> Redistribute colours
        </button>
      </section>
      <section>
        <h2>Palettes</h2>
        <div className={styles.palettes}>
          {palettes.map((p) => (
            <button key={p.name} type="button" aria-pressed={p.colors.join() === c.palette.join()} onClick={() => edit((s) => ({ ...s, palette: p.colors }))}>
              <span className={styles.strip} aria-hidden="true">
                {p.colors.map((color) => (
                  <i key={color} style={{ background: color }} />
                ))}
              </span>
              {p.name}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

export function addAnimal(kind: string, onSelect: (s: Selection) => void) {
  const id = newId();
  edit((c) => {
    const [, , bw, bh] = animalById[kind].bounds;
    const r = c.region;
    const nudge = (c.animals.length % 5) * 36;
    const animal: Animal = {
      id,
      kind,
      x: r.x + r.w / 2 + nudge,
      y: r.y + r.h / 2 + nudge,
      scale: clamp(Math.min(r.w / bw, r.h / bh) * (c.animals.length ? 0.45 : 0.75), MIN_SCALE, MAX_SCALE),
      rotation: 0,
      flipX: false,
      flipY: false,
      ...startingFinish,
      outlineWidth: 3,
    };
    return { ...c, animals: [...c.animals, clampAnimal(animal, c.orientation)] };
  });
  onSelect({ type: "animal", id });
}

export function duplicateAnimal(animal: Animal, onSelect: (s: Selection) => void) {
  const id = newId();
  edit((c) => ({ ...c, animals: [...c.animals, clampAnimal({ ...animal, id, x: animal.x + 50, y: animal.y + 50 }, c.orientation)] }));
  onSelect({ type: "animal", id });
}

export function removeAnimal(id: string, onSelect: (s: Selection) => void) {
  edit((c) => ({ ...c, animals: c.animals.filter((a) => a.id !== id) }));
  onSelect(null);
}

export function reorderAnimal(id: string, by: 1 | -1) {
  edit((c) => {
    const i = c.animals.findIndex((a) => a.id === id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= c.animals.length) return c;
    const next = [...c.animals];
    [next[i], next[j]] = [next[j], next[i]];
    return { ...c, animals: next };
  });
}

function Thumb({ kind, color, outline }: { kind: string; color: string; outline?: string }) {
  const asset = animalById[kind];
  return (
    <svg viewBox={asset.bounds.join(" ")} fill={color} aria-hidden="true">
      {/* A rim under the fill keeps pale animals visible on the pale panel. */}
      {outline &&
        asset.silhouette.map((d, i) => <path key={`rim-${i}`} d={d} stroke={outline} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
      {asset.silhouette.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

function Inspector({ composition: c, animal: a, onSelect }: { composition: Composition; animal: Animal; onSelect: (s: Selection) => void }) {
  const set = (patch: Partial<Animal>, key?: string) => patchAnimal(a.id, patch, key && `${a.id}-${key}`);
  const index = c.animals.findIndex((x) => x.id === a.id);
  return (
    <section>
      <div className={styles.title}>
        <h2>{animalById[a.kind].name}</h2>
        <button type="button" className={styles.quiet} onClick={() => onSelect(null)}>Done</button>
      </div>
      <Slider label="Size" value={a.scale} min={MIN_SCALE} max={MAX_SCALE} step={0.01} format={percent} onChange={(scale) => set({ scale }, "scale")} />
      <Slider label="Rotation" value={a.rotation} min={0} max={359} format={(v) => `${Math.round(v)}°`} onChange={(rotation) => set({ rotation }, "rotation")} />
      <div className={styles.row}>
        <ColorField label="Fill" value={a.fill} onChange={(fill) => set({ fill }, "fill")} />
        <ColorField label="Outline" value={a.outline} onChange={(outline) => set({ outline }, "outline")} />
      </div>
      <Slider label="Outline width" value={a.outlineWidth} min={0} max={14} step={0.5} format={String} onChange={(outlineWidth) => set({ outlineWidth }, "width")} />
      <div className={styles.actions}>
        <button type="button" onClick={() => set({ flipX: !a.flipX })}><Icon name="flipH" />Flip across</button>
        <button type="button" onClick={() => set({ flipY: !a.flipY })}><Icon name="flipV" />Flip down</button>
        <button type="button" disabled={index === c.animals.length - 1} onClick={() => reorderAnimal(a.id, 1)}><Icon name="up" />Forward</button>
        <button type="button" disabled={index === 0} onClick={() => reorderAnimal(a.id, -1)}><Icon name="down" />Backward</button>
        <button type="button" onClick={() => duplicateAnimal(a, onSelect)}><Icon name="copy" />Duplicate</button>
        <button type="button" onClick={() => removeAnimal(a.id, onSelect)}><Icon name="trash" />Delete</button>
      </div>
    </section>
  );
}

export function AnimalPanel({ composition: c, selection, onSelect }: { composition: Composition; selection: Selection; onSelect: (s: Selection) => void }) {
  const selected = selection?.type === "animal" ? c.animals.find((a) => a.id === selection.id) : undefined;
  return (
    <>
      {selected && <Inspector composition={c} animal={selected} onSelect={onSelect} />}
      <section>
        <h2>Add an animal</h2>
        <div className={styles.library}>
          {animals.map((asset) => (
            <button key={asset.id} type="button" onClick={() => addAnimal(asset.id, onSelect)}>
              <Thumb kind={asset.id} color="currentColor" />
              {asset.name}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>On the poster</h2>
        {c.animals.length === 0 ? (
          <p className={styles.hint}>No animals yet. Add one above and the stones will make room for it.</p>
        ) : (
          <ul className={styles.layers}>
            {[...c.animals].reverse().map((a) => (
              <li key={a.id}>
                <button type="button" aria-pressed={selected?.id === a.id} onClick={() => onSelect({ type: "animal", id: a.id })}>
                  <Thumb kind={a.kind} color={a.fill} outline={a.outline} />
                  {animalById[a.kind].name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
