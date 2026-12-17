import type { Animal, Composition } from "../_lib/model";
import { palettes } from "./palettes";

const palette = (name: string) => palettes.find((p) => p.name === name)!.colors;

const animal = (id: string, kind: string, over: Partial<Animal> & Pick<Animal, "x" | "y">): Animal => ({
  id,
  kind,
  scale: 1,
  rotation: 0,
  flipX: false,
  flipY: false,
  fill: "#3f7a55",
  outline: "#163526",
  outlineWidth: 3,
  ...over,
});

const serpent: Composition = {
  version: 1,
  orientation: "portrait",
  paper: "#f5f2ea",
  region: { x: 125, y: 215, w: 800, h: 1055 },
  settings: { density: 74, roundness: 0.55, spacing: 11, irregularity: 0.55, sizeVariation: 0.5, clearance: 19 },
  seed: 4127,
  colorSeed: 9,
  palette: palette("Ocean blues"),
  animals: [animal("a1", "snake", { x: 525, y: 742, scale: 1.3, fill: "#6f9f55", outline: "#1d3b27" })],
};

const koiPond: Composition = {
  version: 1,
  orientation: "portrait",
  paper: "#f3f1ea",
  region: { x: 110, y: 150, w: 830, h: 1185 },
  settings: { density: 96, roundness: 0.62, spacing: 10, irregularity: 0.6, sizeVariation: 0.6, clearance: 18 },
  seed: 812,
  colorSeed: 31,
  palette: ["#123f5c", "#1b6076", "#2a8089", "#4f9f9f", "#86bdb4", "#21506f"],
  animals: [
    animal("a1", "koi", { x: 405, y: 560, scale: 1.12, rotation: -28, fill: "#e8663c", outline: "#5a1f12" }),
    animal("a2", "koi", { x: 690, y: 1035, scale: 0.78, rotation: 152, fill: "#f4efe4", outline: "#33454d" }),
  ],
};

const desertGecko: Composition = {
  version: 1,
  orientation: "portrait",
  paper: "#f4ecdf",
  region: { x: 140, y: 250, w: 770, h: 990 },
  settings: { density: 82, roundness: 0.45, spacing: 10, irregularity: 0.65, sizeVariation: 0.6, clearance: 17 },
  seed: 2290,
  colorSeed: 14,
  palette: palette("Desert earth"),
  animals: [animal("a1", "gecko", { x: 535, y: 740, scale: 1.55, rotation: 14, fill: "#33564a", outline: "#14251f" })],
};

export const examples = [
  { name: "Serpent", note: "A green snake on ocean blues", composition: serpent },
  { name: "Koi pond", note: "Two koi passing over teal stones", composition: koiPond },
  { name: "Desert gecko", note: "A gecko on terracotta and sand", composition: desertGecko },
];
