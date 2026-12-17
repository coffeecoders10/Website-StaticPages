// The poster itself. Uses presentation attributes only, so a serialised copy exports faithfully.
import { memo, type Ref, type SVGProps } from "react";
import { animalById } from "../_content/animals";
import { mix } from "../_lib/colors";
import type { Stone } from "../_lib/geometry/types";
import { animalTransform, paperSize, type Animal, type Composition } from "../_lib/model";

type Halo = { color: string; width: number };

const HIGHLIGHT = "#fff6e0";

const AnimalArt = memo(function AnimalArt({ animal: a, halo }: { animal: Animal; halo?: Halo }) {
  const asset = animalById[a.kind];
  const local = (units: number) => units / a.scale;
  const parts = (props?: SVGProps<SVGPathElement>) => asset.silhouette.map((d, i) => <path key={i} d={d} {...props} />);
  return (
    <g transform={animalTransform(a)} data-hit="animal" data-id={a.id}>
      {halo && (
        <g fill={halo.color} stroke={halo.color} strokeWidth={local((halo.width + a.outlineWidth) * 2)} strokeLinejoin="round">
          {parts()}
        </g>
      )}
      {a.outlineWidth > 0 && (
        <g fill="none" stroke={a.outline} strokeWidth={local(a.outlineWidth * 2)} strokeLinejoin="round">
          {parts()}
        </g>
      )}
      <g fill={a.fill}>{parts()}</g>
      <g fill={mix(a.fill, a.outline, 0.36)}>
        {asset.shade.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill={mix(a.fill, HIGHLIGHT, 0.38)}>
        {asset.light.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill="none" stroke={a.outline} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
        {asset.strokes.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill={a.outline} fillRule="evenodd">
        {asset.marks.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </g>
  );
});

type Props = {
  composition: Composition;
  stones: Stone[];
  slots: number[];
  /** Show a paper halo round animals while the stones are catching up. */
  provisional: boolean;
  ref?: Ref<SVGSVGElement>;
};

export default function Artwork({ composition: c, stones, slots, provisional, ref }: Props) {
  const { w, h } = paperSize(c.orientation);
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" role="img" aria-label="Poster artwork">
      <rect width={w} height={h} fill={c.paper} data-hit="paper" />
      <g fillRule="evenodd">
        {stones.map((s, i) => (
          <path key={i} d={s.d} fill={c.palette[(slots[s.site] ?? 0) % c.palette.length]} />
        ))}
      </g>
      {c.animals.map((a) => (
        <AnimalArt
          key={a.id}
          animal={a}
          halo={provisional ? { color: c.paper, width: c.settings.clearance } : undefined}
        />
      ))}
    </svg>
  );
}
