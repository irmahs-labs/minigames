import type { Point } from "./rules";

/** The room's plan, in metres: the floor's middle is 0, y goes up, and the
 * back wall, with the window, is at -z. */
export const ROOM = { width: 5.2, depth: 4.2, height: 2.7 };

const BACK = -ROOM.depth / 2;

export interface Block {
  at: [x: number, y: number, z: number];
  size: [width: number, height: number, depth: number];
}

export type WallId = "back" | "left" | "right" | "front";

export const WALLS: Record<WallId, Pick<Block, "at"> & { turn: number }> = {
  back: { at: [0, 0, BACK], turn: 0 },
  left: { at: [-ROOM.width / 2, 0, 0], turn: Math.PI / 2 },
  right: { at: [ROOM.width / 2, 0, 0], turn: -Math.PI / 2 },
  front: { at: [0, 0, -BACK], turn: Math.PI },
};

export const WALL_IDS: readonly WallId[] = ["back", "left", "right", "front"];

/** How high things are carried across the room. */
export const CARRY_HEIGHT = 1.12;

/** How high the hand holds something here: over the table and the counter it
 * comes down close, so letting go puts it down rather than dropping it. */
export const carryHeight = (
  { x, z }: Pick<Point, "x" | "z">,
  surfaces: Block[]
) => {
  const under = surfaces.find(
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
