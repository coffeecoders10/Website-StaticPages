import { crane } from "./crane";
import { gecko } from "./gecko";
import { koi } from "./koi";
import { lion } from "./lion";
import { snake } from "./snake";
import { swallow } from "./swallow";
import type { AnimalAsset } from "./types";
import { turtle } from "./turtle";
import { wolf } from "./wolf";

/** Add a new animal or pose: create a file beside these and list it here. */
export const animals: AnimalAsset[] = [snake, koi, turtle, gecko, wolf, lion, crane, swallow];

export const animalById: Record<string, AnimalAsset> = Object.fromEntries(animals.map((a) => [a.id, a]));

export type { AnimalAsset };

/** Every animal is added uncoloured: plain pale fill, dark linework. */
export const startingFinish = { fill: "#f7f4ec", outline: "#23282a" };
