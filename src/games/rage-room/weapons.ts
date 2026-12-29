import axe from "./weapons/axe.svg";
import bat from "./weapons/bat.svg";
import hammer from "./weapons/hammer.svg";
import hands from "./weapons/hands.svg";
import pan from "./weapons/pan.svg";
import sledgehammer from "./weapons/sledgehammer.svg";

export { hands };

/** The armory is drawn in 2D, in a room that isn't. Each weapon is one SVG,
 * 160 × 240 and standing on its handle, so a drawing can be swapped for another
 * without touching the code. `head` is where it lands a blow, in the drawing.
 *
 * `speed` counts as hitting a wall that fast (`wear` in rules.ts), `shove` is
 * how fast what it hits flies off, and `reach` how far around it the blow is
 * felt, in metres. */
export const WEAPONS = {
  hammer: {
    art: hammer,
    head: [30, 51],
    name: { en: "Hammer", fr: "Marteau" },
    withIt: { en: "the hammer", fr: "le marteau" },
    speed: 7.2,
    shove: 2,
    reach: 0,
    isSharp: false,
  },
  bat: {
    art: bat,
    head: [72, 50],
    name: { en: "Baseball bat", fr: "Batte de baseball" },
    withIt: { en: "the baseball bat", fr: "la batte de baseball" },
    speed: 4.6,
    shove: 11,
    reach: 0,
    isSharp: false,
  },
  pan: {
    art: pan,
    head: [40, 74],
    name: { en: "Frying pan", fr: "Poêle" },
    withIt: { en: "the frying pan", fr: "la poêle" },
    speed: 5,
    shove: 4,
    reach: 0,
    isSharp: false,
  },
  axe: {
    art: axe,
    head: [16, 65],
    name: { en: "Axe", fr: "Hache" },
    withIt: { en: "the axe", fr: "la hache" },
    speed: 9,
    shove: 1.5,
    reach: 0,
    isSharp: true,
  },
  sledgehammer: {
    art: sledgehammer,
    head: [24, 52],
    name: { en: "Sledgehammer", fr: "Masse" },
    withIt: { en: "the sledgehammer", fr: "la masse" },
    speed: 14,
    shove: 3,
    reach: 1,
    isSharp: false,
  },
} as const;

export type WeaponId = keyof typeof WEAPONS;

export type Tool = "hands" | WeaponId;

// SAFETY: the keys of a constant object with no others.
export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];
