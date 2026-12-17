export type AnimalAsset = {
  id: string;
  name: string;
  /** Tight [x, y, width, height] of the silhouette in the asset's own units. */
  bounds: [number, number, number, number];
  /** Closed SVG paths; their union is the body. */
  silhouette: string[];
  /** Flat tones inside the body, derived from the fill colour. Lit from straight
   *  above, so they stay correct however the animal is rotated or flipped. */
  shade: string[];
  light: string[];
  /** Optional interior linework, stroked in the outline colour. */
  strokes: string[];
  /** Ink shapes (eyes, scales, tapered lines), filled with the outline colour, even-odd. */
  marks: string[];
};
