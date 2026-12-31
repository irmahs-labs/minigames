import type { ObjectId } from "./objects";
import bank from "./sounds.json";

export interface Point {
  x: number;
  y: number;
  z: number;
}

export const GRAVITY = 9.8;

/** The speed of one knock, in metres a second, that breaks each material.
 * Falling off the counter is about 4: enough for glass, not for a book. */
const BREAKS_AT = new Map([
  ["glass", 2.4],
  ["ceramic", 2.8],
  ["stone", 5],
  ["electronics", 5.2],
  ["wood", 5.4],
  ["plastic", 5.6],
  ["paper", 6.4],
  ["metal", 8],
  // Rubber bounces off anything, however hard you throw it.
  ["soft", Infinity],
]);

const OWN: Partial<Record<ObjectId, number>> = {
  watermelon: 3,
  apple: 2.6,
  orange: 2.5,
};

// A globe on a stand and a snow globe have a base. Only freely rolling
// objects use a spherical body.
const ROUND = new Set<ObjectId>([
  "apple",
  "orange",
  "watermelon",
  "crystal_ball",
  "disco_ball",
]);

// Successive rebound speeds relative to the glass clink.
const HOPS = new Map<string, readonly number[]>([
  ["glass", [1]],
  ["ceramic", [1]],
  ["metal", [1.55, 0.93]],
  ["plastic", [1.14]],
  ["electronics", [0.79]],
  ["wood", [0.88]],
  ["paper", [0.48]],
  ["stone", [0.58]],
]);

export const motionFor = (id: ObjectId, size: Point) => {
  const { material } = bank.objects[id];
  const round = ROUND.has(id);
  const small = Math.max(size.x, size.y, size.z) <= 0.45;
  const hops = small && !round ? (HOPS.get(material) ?? []) : [];

  return { round, hops };
};

/** What a blade needs to get through rubber. */
const CUTS_AT = 5;

/** Is it made of something that bounces? */
export const isRubber = (id: ObjectId) =>
  OWN[id] === undefined && bank.objects[id].material === "soft";

/** The share of an object one knock uses up; it breaks once they add up to 1.
 * A gentle bump costs nothing, and a near miss leaves it easier to finish. */
export const wear = (id: ObjectId, speed: number, isSharp = false) => {
  const toughness = OWN[id] ?? BREAKS_AT.get(bank.objects[id].material) ?? 5;
  const share = speed / (isSharp && isRubber(id) ? CUTS_AT : toughness);

  return share < 0.6 ? 0 : share ** 2;
};

/** How fast a thing must be flying, in metres a second, to shatter on the spot.
 * Let go of, it lands at about 5, and the gentlest flick reaches the floor at
 * under 8: those bounce first. A tap throws at 11. */
const SHATTERS_AT = 8;

/** Does it break right where it hit, with no bounce first? It goes by how fast
 * it was flying, not how squarely it hit: clipping a shelf still counts. */
export const shatters = (damage: number, flying: number) =>
  damage >= 1 && flying >= SHATTERS_AT;

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/** How big an object is in the room, from its real size: a pencil is shown
 * bigger and a piano smaller, so both can be seen and grabbed from above. */
export const sizeInRoom = (longest: number) =>
  clamp(0.46 * (longest / 0.3) ** 0.55, 0.24, 1.15);

/** The throw that lands exactly on what was picked, falling as it goes. */
export const aimAt = (from: Point, to: Point, speed: number): Point => {
  const gap = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
  const time = Math.max(0.05, Math.hypot(gap.x, gap.y, gap.z) / speed);

  return {
    x: gap.x / time,
    y: gap.y / time + (GRAVITY * time) / 2,
    z: gap.z / time,
  };
};

export interface Sample {
  at: number;
  x: number;
  z: number;
}

const FLICK = { window: 110, slowest: 1.6, boost: 1.5, least: 6, most: 13 };

/** The throw in the last moments of a drag, or null when the hand was still
 * and the object is only being put down. */
export const fling = (samples: readonly Sample[]): Point | null => {
  const last = samples.at(-1);

  const recent = samples.findIndex(
    (sample) => last && last.at - sample.at <= FLICK.window
  );

  // On a slow device the sample before the last can be older than the window.
  const first = samples[Math.min(recent, samples.length - 2)];

  if (!last || !first || last.at === first.at) {
    return null;
  }

  const seconds = (last.at - first.at) / 1000;
  const x = (last.x - first.x) / seconds;
  const z = (last.z - first.z) / seconds;
  const speed = Math.hypot(x, z);

  if (speed < FLICK.slowest) {
    return null;
  }

  const thrown = clamp(speed * FLICK.boost, FLICK.least, FLICK.most);

  return { x: (x / speed) * thrown, y: 1.4, z: (z / speed) * thrown };
};
