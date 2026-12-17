// Rasterises the artwork SVG at print size, independent of its on-screen size.
import { exportSize, type Orientation } from "./model";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

/** Inserts a pHYs chunk so the file opens as A4 at 300 dpi. */
async function withDpi(png: Blob) {
  const bytes = new Uint8Array(await png.arrayBuffer());
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([112, 72, 89, 115], 4); // "pHYs"
  view.setUint32(8, 11811);
  view.setUint32(12, 11811);
  chunk[16] = 1; // per metre
  let crc = 0xffffffff;
  for (let i = 4; i < 17; i++) crc = crcTable[(crc ^ chunk[i]) & 255] ^ (crc >>> 8);
  view.setUint32(17, (crc ^ 0xffffffff) >>> 0);
  const after = 33; // signature + IHDR
  return new Blob([bytes.slice(0, after), chunk, bytes.slice(after)], { type: "image/png" });
}

export async function renderPng(artwork: SVGSVGElement, orientation: Orientation) {
  const { w, h } = exportSize(orientation);
  const svg = artwork.cloneNode(true) as SVGSVGElement;
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));
  svg.setAttribute("preserveAspectRatio", "none");
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(image, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("Encoding failed");
    return await withDpi(blob);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
