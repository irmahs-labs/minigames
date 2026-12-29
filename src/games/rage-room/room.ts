import type { Point } from "./rules";

/** The room's plan, in metres: the floor's middle is 0, y goes up, and the
 * back wall, with the window and the armory, is at -z. */
export const ROOM = { width: 5.2, depth: 4.2, height: 2.7 };

const BACK = -ROOM.depth / 2;

interface Block {
  at: [x: number, y: number, z: number];
  size: [width: number, height: number, depth: number];
}

export const COUNTER: Block = {
  at: [0, 0.45, BACK + 0.31],
  size: [ROOM.width, 0.9, 0.62],
};

const TABLE = { x: 0, z: 0.35, width: 1.6, depth: 0.84, height: 0.74 };

export const TABLE_TOP: Block = {
  at: [TABLE.x, TABLE.height - 0.03, TABLE.z],
  size: [TABLE.width, 0.06, TABLE.depth],
};

export const TABLE_LEGS: Block[] = [-1, 1].flatMap((x) =>
  [-1, 1].map((z): Block => ({
    at: [
      TABLE.x + x * (TABLE.width / 2 - 0.09),
      (TABLE.height - 0.06) / 2,
      TABLE.z + z * (TABLE.depth / 2 - 0.09),
    ],
    size: [0.08, TABLE.height - 0.06, 0.08],
  }))
);

export const SHELVES: Block[] = [1.44, 1.94].map((top) => ({
  at: [1.78, top - 0.02, BACK + 0.14],
  size: [1.4, 0.04, 0.28],
}));

export const CRATES: Block[] = [-1.95, 1.95].map((x) => ({
  at: [x, 0.21, -0.4],
  size: [0.56, 0.42, 0.56],
}));

/** Everything that things can stand on, fall off and be thrown against. */
export const FURNITURE = [
  COUNTER,
  TABLE_TOP,
  ...TABLE_LEGS,
  ...SHELVES,
  ...CRATES,
];

/** Where the armory hangs on the back wall, and a hook for each weapon. */
export const ARMORY = { x: 0.06, y: 1.9, width: 1.92, height: 0.84 };

export type WallId = "back" | "left" | "right" | "front";

export const WALLS: Record<WallId, Pick<Block, "at"> & { turn: number }> = {
  back: { at: [0, 0, BACK], turn: 0 },
  left: { at: [-ROOM.width / 2, 0, 0], turn: Math.PI / 2 },
  right: { at: [ROOM.width / 2, 0, 0], turn: -Math.PI / 2 },
  front: { at: [0, 0, -BACK], turn: Math.PI },
};

export const WALL_IDS: readonly WallId[] = ["back", "left", "right", "front"];

/** A place for one object: where it stands, the longest it can be, and how
 * far it can come forward. */
interface Spot extends Point {
  longest: number;
  depth: number;
}

const row = (at: Omit<Spot, "x">, places: number[]) =>
  places.map((x): Spot => ({ ...at, x }));

/** One spot for each object in a delivery (`STOCK_SIZE`). */
export const SPOTS: Spot[] = [
  ...row({ depth: 1.3, longest: 1.15, y: 0, z: 1.1 }, [-1.75, 1.75]),
  ...row({ depth: 0.5, longest: 0.62, y: 0.42, z: -0.4 }, [-1.95, 1.95]),
  ...row(
    { depth: 0.5, longest: 0.48, y: 0.9, z: BACK + 0.33 },
    [-2.2, -1.45, -0.72, 0, 0.72, 1.45, 2.2]
  ),
  ...row(
    { depth: 0.6, longest: 0.42, y: TABLE.height, z: TABLE.z },
    [-0.52, 0, 0.52]
  ),
  ...row(
    { depth: 0.24, longest: 0.3, y: 1.44, z: BACK + 0.15 },
    [1.3, 1.78, 2.26]
  ),
  ...row(
    { depth: 0.24, longest: 0.36, y: 1.94, z: BACK + 0.15 },
    [1.3, 1.78, 2.26]
  ),
];

/** Give the longest objects the roomiest spots. Each object gets the index of
 * its spot, in the order the objects came. */
export const arrange = (sizes: readonly number[]) => {
  const bySize = sizes
    .map((size, index) => ({ index, size }))
    .toSorted((a, b) => b.size - a.size);

  const byRoom = SPOTS.map((spot, index) => ({
    index,
    longest: spot.longest,
  })).toSorted((a, b) => b.longest - a.longest);

  const places = sizes.map(() => 0);

  for (const [rank, { index }] of bySize.entries()) {
    places[index] = byRoom[rank]?.index ?? 0;
  }

  return places;
};

/** How high things are carried across the room. */
export const CARRY_HEIGHT = 1.12;

/** How high the hand holds something here: over the table and the counter it
 * comes down close, so letting go puts it down rather than dropping it. */
export const carryHeight = ({ x, z }: Pick<Point, "x" | "z">) => {
  const under = [COUNTER, TABLE_TOP].find(
    ({ at, size }) =>
      Math.abs(x - at[0]) < size[0] / 2 && Math.abs(z - at[2]) < size[2] / 2
  );

  return under ? under.at[1] + under.size[1] / 2 + 0.08 : CARRY_HEIGHT;
};

const EDGE = 0.32;

export const insideRoom = ({ x, z }: Pick<Point, "x" | "z">) => ({
  x: Math.min(ROOM.width / 2 - EDGE, Math.max(EDGE - ROOM.width / 2, x)),
  z: Math.min(ROOM.depth / 2 - EDGE, Math.max(EDGE - ROOM.depth / 2, z)),
});
