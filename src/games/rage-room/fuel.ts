import type { part } from "./furniture";
import { steel, gold } from "./furniture";
import type { Layout } from "./homes";
import type { ObjectId } from "./objects";
import bank from "./sounds.json";

export type Fuel = "combustible" | "electronic";

export const objectFuel = (id: ObjectId): Fuel | null => {
  const { material } = bank.objects[id];

  if (
    material === "electronics" ||
    [
      "computer_mouse",
      "case_fan",
      "keyboard",
      "calculator",
      "psu",
      "hdd",
      "sata_ssd",
      "desk_fan",
    ].includes(id)
  ) {
    return "electronic";
  }

  return ["wood", "paper", "plastic"].includes(material) || id === "rubber_duck"
    ? "combustible"
    : null;
};

export const fixtureFuel = (
  piece: ReturnType<typeof part>,
  layout: Layout
): Fuel | null => {
  if (piece.joint?.frame.powered) {
    return "electronic";
  }

  const kind = piece.joint?.frame.kind;

  if (
    !kind ||
    piece.color === steel ||
    (piece.color === gold && kind !== "sofa") ||
    kind === "appliance"
  ) {
    return null;
  }

  if (kind === "storage" && layout === "office") {
    return null;
  }

  if (kind === "decoration" && layout === "museum") {
    return null;
  }

  return "combustible";
};

export const blastRadius = (size: { x: number; y: number; z: number }) =>
  Math.min(1.95, 0.32 + Math.max(size.x, size.y, size.z) * 1.95);
