import { buildMosaic } from "./mosaic";
import type { MosaicInput } from "./types";

self.onmessage = (e: MessageEvent<MosaicInput>) => {
  self.postMessage(buildMosaic(e.data));
};
