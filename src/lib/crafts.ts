/** Patterns drawn for this app after Kenyan crafts. Every page that uses one also credits it. */
export type Craft = "beads" | "basket" | "kikoi" | "kanga" | "gourd";

export const CRAFT_CREDITS: Record<Craft, { name: string; people: string }> = {
  beads: { name: "Beadwork", people: "Maasai and Samburu" },
  basket: { name: "Kiondo basket", people: "Kikuyu, Kamba and Taita" },
  kikoi: { name: "Kikoi cloth", people: "Swahili coast" },
  kanga: { name: "Kanga border", people: "Swahili coast, worn across the country" },
  gourd: { name: "Sotet, the beaded gourd", people: "Kalenjin" },
};

export interface Shape {
  /** An SVG path, or a bead with a centre and a radius */
  d?: string;
  bead?: [x: number, y: number, r: number];
  /** The name of a colour in index.css */
  color: string;
}

export interface Tile {
  width: number;
  height: number;
  shapes: Shape[];
}

const block = (x: number, y: number, width: number, height: number, color: string): Shape => ({
  d: `M${x} ${y}h${width}v${height}h${-width}z`,
  color,
});

const row = (count: number) => Array.from({ length: count }, (_, i) => i);

function beads(): Tile {
  const colors = ["bead-red", "bead-red", "bead-white", "bead-blue", "bead-blue", "bead-orange"];
  return {
    width: 64,
    height: 48,
    shapes: [
      block(0, 0, 64, 48, "black"),
      ...row(6).flatMap((r) =>
        row(8).map((i): Shape => ({
          bead: [i * 8 + 4, r * 8 + 4, 3.5],
          color: colors[Math.floor(r + Math.abs(i - 3.5)) % colors.length],
        })),
      ),
    ],
  };
}

function basket(): Tile {
  const rows = ["twine", "twine", "bead-red", "twine", "leather", "twine", "twine", "bead-green"];
  return {
    width: 8,
    height: 48,
    shapes: [
      block(0, 0, 8, 48, "leather"),
      ...rows.flatMap((color, r) =>
        [-8, 0, 8].map((x): Shape => {
          const lean = r % 2 ? -3 : 3;
          return { d: `M${x + (r % 2 ? 3 : 0)} ${r * 6 + 0.5}h6.5l${lean} 5h-6.5z`, color };
        }),
      ),
    ],
  };
}

function kikoi(): Tile {
  const stripes: [string, number][] = [
    ["bead-white", 44], ["bead-blue", 28], ["bead-white", 4], ["bead-orange", 10], ["bead-white", 4], ["bead-blue", 6],
    ["bead-white", 22], ["bead-green", 6], ["bead-white", 4], ["bead-green", 16], ["bead-white", 4], ["bead-green", 6],
  ];
  let width = 0;
  const shapes = stripes.map(([color, size]) => {
    const stripe = block(width, 0, size, 48, color);
    width += size;
    return stripe;
  });
  return { width, height: 48, shapes };
}

const kanga = (): Tile => ({
  width: 24,
  height: 24,
  shapes: [
    block(0, 0, 24, 24, "black"),
    { d: "M0 0h24L12 9zM0 24h24L12 15z", color: "kenya-red" },
    { d: "M0 7l5 5-5 5zM24 7l-5 5 5 5z", color: "bead-white" },
    { bead: [12, 12, 1.8], color: "bead-white" },
  ],
});

const gourd = (): Tile => ({
  width: 48,
  height: 48,
  shapes: [
    block(0, 0, 48, 48, "gourd"),
    ...([[8, "bead-white"], [16, "bead-blue"], [24, "bead-white"]] as [number, string][]).flatMap(([y, color]) =>
      row(8).map((i): Shape => ({ bead: [i * 6 + 3, y + Math.abs(i - 3.5) * 4, 2.4], color })),
    ),
  ],
});

export const CRAFT_TILES: Record<Craft, Tile> = {
  beads: beads(),
  basket: basket(),
  kikoi: kikoi(),
  kanga: kanga(),
  gourd: gourd(),
};

/** A beaded collar in a square of 420: rings of beads around an open centre */
export const COLLAR: Shape[] = [
  "bead-white", "bead-red", "bead-red", "bead-orange", "bead-blue", "bead-blue", "bead-white", "bead-red", "bead-orange", "bead-white",
].flatMap((color, ring, rings) => {
  const radius = 84 + ring * 13;
  const count = Math.floor((2 * Math.PI * radius) / 13);
  const edge = ring === 0 || ring === rings.length - 1;
  return row(count).map((i): Shape => {
    const angle = (i / count) * 2 * Math.PI;
    const gap = !edge && Math.floor((i / count) * 12) % 3 === 0;
    return {
      bead: [+(210 + radius * Math.cos(angle)).toFixed(1), +(210 + radius * Math.sin(angle)).toFixed(1), 5.6],
      color: gap ? "black" : color,
    };
  });
});
