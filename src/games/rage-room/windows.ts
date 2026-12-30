import type { Layout } from "./homes";
import type { WallId } from "./room";
import type { Point } from "./rules";

export const PANE = { width: 1.44, height: 1.2, y: 1.78 };

export type WindowWall = "back" | "left";

export const windowsFor = (layout: Layout): WindowWall[] =>
  layout === "dining" ? ["back", "left"] : ["back"];

export const windowX = (wall: WindowWall) => (wall === "left" ? 0 : -1.63);

// An impact on the left wall runs along -z in the wall's local coordinates.
export const hitsWindow = (layout: Layout, wall: WallId, at: Point) => {
  if (wall !== "back" && wall !== "left") {
    return false;
  }

  const x = wall === "left" ? -at.z : at.x;

  return (
    windowsFor(layout).includes(wall) &&
    Math.abs(x - windowX(wall)) < PANE.width / 2 &&
    Math.abs(at.y - PANE.y) < PANE.height / 2
  );
};
