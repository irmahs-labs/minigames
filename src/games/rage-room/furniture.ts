import type { ObjectId } from "./objects";
import type { Block } from "./room";

export const ROOMS = {
  grocery: { en: "Grocery store", fr: "Épicerie" },
  kitchen: { en: "Kitchen", fr: "Cuisine" },
  living: { en: "Living room", fr: "Salon" },
  bedroom: { en: "Bedroom", fr: "Chambre" },
  dining: { en: "Dining room", fr: "Salle à manger" },
  office: { en: "Corporate office", fr: "Bureau d’entreprise" },
  museum: { en: "Museum", fr: "Musée" },
  computer: { en: "Computer store", fr: "Magasin informatique" },
  pottery: { en: "Pottery atelier", fr: "Atelier de poterie" },
};

export type Layout = keyof typeof ROOMS;

export const finishes = {
  grocery: { wall: "#f1ede4", accent: "#45836b", wood: "#c68952" },
  office: { wall: "#f1ede4", accent: "#536e80", wood: "#b88e61" },
  museum: { wall: "#f1ede4", accent: "#486962", wood: "#ba935b" },
  computer: { wall: "#f1ede4", accent: "#445774", wood: "#6eaaa6" },
  pottery: { wall: "#f1ede4", accent: "#527f7d", wood: "#c48059" },
  kitchen: { wall: "#f9edca", accent: "#609880", wood: "#daa060" },
  living: { wall: "#ffdfbe", accent: "#247b80", wood: "#925338" },
  bedroom: { wall: "#efdfef", accent: "#9973ad", wood: "#c38d77" },
  dining: { wall: "#dce7ea", accent: "#46678a", wood: "#864934" },
};

export type FrameKind =
  | "chair"
  | "table"
  | "sofa"
  | "bed"
  | "shelf"
  | "counter"
  | "storage"
  | "appliance"
  | "decoration"
  | "plinth"
  | "swivel";

interface Joint {
  frame: { kind: FrameKind; powered?: boolean };
  slot: number;
}

export const part = (
  color: string,
  size: Block["size"],
  at: Block["at"],
  radius = 0.012,
  round = false,
  joint?: Joint
) => ({ color, size, at, radius, round, joint });

// Each call creates an independent assembly, even on a row of identical chairs.
export const assemble = (
  kind: FrameKind,
  parts: ReturnType<typeof part>[],
  powered = false
) => {
  const frame = { kind, powered };

  return parts.map((piece, slot) => ({ ...piece, joint: { frame, slot } }));
};

export const poweredAppliance = (panels: ReturnType<typeof part>[]) =>
  assemble("appliance", panels, true);

export const ivory = "#fff2d6";
export const gold = "#e9b55b";

export const walnut = "#744538";
export const steel = "#a7bac1";
export const dark = "#273444";
export const sides = [-1, 1];

export const place = (
  id: ObjectId,
  x: number,
  y: number,
  z: number,
  longest: number,
  depth = longest
) => ({ id, x, y, z, longest, depth });

export const table = (
  wood: string,
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  extras: ReturnType<typeof part>[] = []
) =>
  assemble("table", [
    part(wood, [w, 0.06, d], [x, h - 0.03, z], 0.025),
    ...sides.flatMap((a) =>
      sides.map((b) =>
        part(
          wood,
          [0.067, h - 0.06, 0.067],
          [x + a * (w / 2 - 0.08), (h - 0.06) / 2, z + b * (d / 2 - 0.08)]
        )
      )
    ),
    ...extras,
  ]);

export const chair = (x: number, z: number, side: number, cloth: string) =>
  assemble("chair", [
    part(cloth, [0.48, 0.1, 0.46], [x, 0.44, z], 0.045),
    part(walnut, [0.48, 0.49, 0.065], [x, 0.72, z + side * 0.21], 0.03),
    part(cloth, [0.41, 0.4, 0.055], [x, 0.745, z + side * 0.18], 0.025),
    ...sides.flatMap((a) =>
      sides.map((b) =>
        part(walnut, [0.046, 0.4, 0.046], [x + a * 0.18, 0.2, z + b * 0.17])
      )
    ),
  ]);

export const cabinet = (
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  n: number,
  color: string,
  top: string
) =>
  assemble("counter", [
    part(color, [w, h - 0.06, 0.048], [x, h / 2 - 0.03, z - d / 2 + 0.024]),
    part(color, [w, 0.06, d - 0.048], [x, 0.03, z + 0.024]),
    ...sides.map((side) =>
      part(
        color,
        [0.04, h - 0.12, d - 0.07],
        [x + side * (w / 2 - 0.02), h / 2, z + 0.018]
      )
    ),

    part(top, [w + 0.035, 0.06, d + 0.035], [x, h - 0.03, z], 0.023),
    ...Array.from({ length: n }, (_, i) => {
      const cx = x + w * ((i + 0.5) / n - 0.5);

      return [
        part(color, [w / n - 0.026, h - 0.15, 0.035], [cx, h / 2, z + d / 2]),
        ...(h > 1
          ? []
          : [
              part(gold, [0.12, 0.025, 0.04], [cx, h - 0.16, z + d / 2 + 0.03]),
            ]),
      ];
    }).flat(),
  ]);

export const shelving = (
  x: number,
  width: number,
  levels: number[],
  wood: string
) =>
  assemble("shelf", [
    ...levels.map((y) => part(wood, [width, 0.04, 0.36], [x, y - 0.02, -1.91])),
    ...sides.map((side) =>
      part(wood, [0.045, 2.1, 0.37], [x + (side * width) / 2, 1.05, -1.91])
    ),
  ]);

// The front of each cabinet is a separate hinged body in the simulation.
export const storage = {
  grocery: {
    x: 1.55,
    z: -1.45,
    width: 0.94,
    height: 2.07,
    depth: 0.06,
    shelves: [0.22, 0.83, 1.44],
    color: finishes.grocery.accent,
  },
  office: {
    x: 1.5,
    z: -1.45,
    width: 0.98,
    height: 1.39,
    depth: 0.05,
    shelves: [0.13, 0.77],
    color: finishes.office.accent,
  },
  museum: {
    x: 1.47,
    z: -1.47,
    width: 1.02,
    height: 0.82,
    depth: 0.05,
    shelves: [0.16],
    color: finishes.museum.accent,
  },
  computer: {
    x: 1.54,
    z: -1.465,
    width: 0.94,
    height: 1.42,
    depth: 0.05,
    shelves: [0.12, 0.76],
    color: finishes.computer.accent,
  },
  pottery: {
    x: 1.48,
    z: -1.46,
    width: 1.01,
    height: 0.86,
    depth: 0.05,
    shelves: [0.13],
    color: finishes.pottery.accent,
  },
  kitchen: {
    x: 1.635,
    z: -1.202,
    width: 0.87,
    height: 2.04,
    depth: 0.104,
    shelves: [0.48, 1, 1.52],
    color: "#ecf5e8",
  },
  bedroom: {
    x: 1.62,
    z: -1.36,
    width: 0.9,
    height: 2.16,
    depth: 0.052,
    shelves: [0.17, 0.82, 1.47],
    color: "#f6d8bc",
  },
  living: {
    x: -2.36,
    z: -1.345,
    width: 0.88,
    height: 0.65,
    depth: 0.048,
    shelves: [0.11],
    color: finishes.living.wood,
  },
  dining: {
    x: 1.46,
    z: -1.56,
    width: 0.96,
    height: 0.74,
    depth: 0.048,
    shelves: [0.14],
    color: walnut,
  },
};

export const insideStorage = (
  layout: Layout,
  position: { x: number; y: number; z: number }
) => {
  const { x, z, width, height } = storage[layout];

  return (
    position.x > x &&
    position.x < x + width &&
    position.z < z &&
    position.y < height
  );
};

export const storageSpots = (layout: Layout) => {
  const { x, z, width, shelves } = storage[layout];

  return shelves.flatMap((y) =>
    [0.27, 0.73].map((fraction) => ({
      x: x + width * fraction,
      y,
      z: z - 0.223,
      longest: 0.33,
      depth: 0.28,
    }))
  );
};

export const storageUnit = (
  layout: Layout,
  panels: ReturnType<typeof part>[]
) => {
  const { color, width, height, depth, x, z } = storage[layout];

  return assemble(
    "storage",
    [
      part(
        color,
        [width, height, depth],
        [x + width / 2, height / 2, z],
        0.046
      ),
      ...panels,
    ],
    layout === "kitchen" || layout === "grocery"
  );
};

export const cupboard = (layout: Layout, top: string) => {
  const { x, z, width, height, shelves, color } = storage[layout];
  const mid = x + width / 2;
  const depth = 0.49;

  return storageUnit(layout, [
    part(color, [width, height, 0.04], [mid, height / 2, z - depth]),
    ...sides.map((side) =>
      part(
        color,
        [0.04, height, depth - 0.037],
        [mid + side * (width / 2 - 0.02), height / 2, z - depth / 2 - 0.016]
      )
    ),
    ...shelves.map((y) =>
      part(
        top,
        [width, 0.04, depth - 0.04],
        [mid, y - 0.02, z - depth / 2 - 0.02]
      )
    ),
    part(
      top,
      [width + 0.03, 0.06, depth + 0.045],
      [mid, height + 0.03, z - depth / 2]
    ),
  ]);
};
