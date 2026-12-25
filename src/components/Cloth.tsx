import { useId } from "react";
import { COLLAR, CRAFT_CREDITS, CRAFT_TILES, type Craft, type Shape } from "@/lib/crafts";

const Shapes = ({ shapes }: { shapes: Shape[] }) => (
  <>
    {shapes.map(({ d, bead, color }, i) =>
      bead ? (
        <circle key={i} cx={bead[0]} cy={bead[1]} r={bead[2]} fill={`hsl(var(--${color}))`} />
      ) : (
        <path key={i} d={d} fill={`hsl(var(--${color}))`} />
      ),
    )}
  </>
);

/** A field of one craft pattern. It is decoration, so it is hidden from screen readers. */
export const Cloth = ({ craft, className = "" }: { craft: Craft; className?: string }) => {
  const id = useId();
  const { width, height, shapes } = CRAFT_TILES[craft];
  return (
    <svg aria-hidden className={`block w-full ${className}`}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          <Shapes shapes={shapes} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
};

export const Collar = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 420 420" className={className}>
    <Shapes shapes={COLLAR} />
  </svg>
);

/** The stripes of the flag across the full width: black, red and green with white between them */
export const FlagRule = ({ className = "" }: { className?: string }) => (
  <div aria-hidden className={`flex flex-col h-3.5 ${className}`}>
    <i className="flex-[4] bg-fk-black" />
    <i className="flex-1 bg-fk-white" />
    <i className="flex-[4] bg-kenya-red" />
    <i className="flex-1 bg-fk-white" />
    <i className="flex-[4] bg-kenya-green" />
  </div>
);

/** The crafts behind the patterns of the page, each with its people */
export const MadeInKenya = () => (
  <section className="pb-[100px] px-8 max-md:pb-16 max-md:px-5" aria-labelledby="made-in-kenya">
    <div className="max-w-[1100px] mx-auto">
      <h2 id="made-in-kenya" className="font-display leading-[1.1] mb-3" style={{ fontSize: "clamp(26px, 3.4vw, 40px)" }}>
        Made in Kenya
      </h2>
      <p className="text-[17px] text-fk-slate leading-relaxed max-w-[700px] mb-8">
        The patterns on this page are simple drawings after these crafts.
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
        {(Object.keys(CRAFT_CREDITS) as Craft[]).map((craft) => (
          <figure key={craft}>
            <Cloth craft={craft} className="h-24" />
            <figcaption className="pt-2">
              <span className="block font-bold leading-snug">{CRAFT_CREDITS[craft].name}</span>
              <span className="block text-[14px] text-fk-slate leading-snug mt-0.5">{CRAFT_CREDITS[craft].people}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);
