import type { Language } from "../../lib/language";

/**
 * The scales, as eight notes from do up to the next do. Every scale keeps
 * the same eight names and starts on the same do, so what changes from one
 * to another is only how high each note between them sits: that is what you
 * hear when you compare two.
 */

type Label = Record<Language, string>;

/** The eight notes by name, low do to high do. French says "si" for ti. */
export const NOTE_NAMES: Record<Language, readonly string[]> = {
  en: ["do", "re", "mi", "fa", "sol", "la", "ti", "do"],
  fr: ["do", "ré", "mi", "fa", "sol", "la", "si", "do"],
};

/** How many keys a scale has. */
export const NOTES = 8;

export interface Scale {
  id: string;
  name: Label;
  /** What it sounds like, in a line. */
  about: Label;
  /** How many semitones each of its eight notes is above the low do. */
  steps: readonly number[];
}

export const SCALES = [
  {
    about: {
      en: "Bright and settled: the do re mi everyone knows.",
      fr: "Claire et posée : le do ré mi que tout le monde connaît.",
    },
    id: "major",
    name: { en: "Major", fr: "Majeure" },
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Darker and sadder than major.",
      fr: "Plus sombre et plus triste que la majeure.",
    },
    id: "natural-minor",
    name: { en: "Natural minor", fr: "Mineure naturelle" },
    steps: [0, 2, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Natural minor, with a high seventh note that pulls hard to the last do.",
      fr: "La mineure naturelle, avec une septième note haute qui tire vers le dernier do.",
    },
    id: "harmonic-minor",
    name: { en: "Harmonic minor", fr: "Mineure harmonique" },
    steps: [0, 2, 3, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "Starts out minor, ends like major.",
      fr: "Commence en mineur, finit comme la majeure.",
    },
    id: "melodic-minor",
    name: { en: "Melodic minor", fr: "Mineure mélodique" },
    steps: [0, 2, 3, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Minor with a lighter step in it, heard in folk songs and jazz.",
      fr: "Du mineur en plus léger, courant dans le folk et le jazz.",
    },
    id: "dorian",
    name: { en: "Dorian", fr: "Dorien" },
    steps: [0, 2, 3, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "Tense from its second note, the sound of flamenco.",
      fr: "Tendu dès la deuxième note, la couleur du flamenco.",
    },
    id: "phrygian",
    name: { en: "Phrygian", fr: "Phrygien" },
    steps: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Major with one raised note: dreamy, floating.",
      fr: "La majeure avec une note plus haute : rêveur, flottant.",
    },
    id: "lydian",
    name: { en: "Lydian", fr: "Lydien" },
    steps: [0, 2, 4, 6, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Major with one lowered note: relaxed, at home in blues and rock.",
      fr: "La majeure avec une note plus basse : détendu, chez lui dans le blues et le rock.",
    },
    id: "mixolydian",
    name: { en: "Mixolydian", fr: "Mixolydien" },
    steps: [0, 2, 4, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "The most unsettled one: even its sol is lowered.",
      fr: "Le plus instable : même son sol est abaissé.",
    },
    id: "locrian",
    name: { en: "Locrian", fr: "Locrien" },
    steps: [0, 1, 3, 5, 6, 8, 10, 12],
  },
  {
    about: {
      en: "Two wide leaps between close notes, dramatic and ornate.",
      fr: "Deux grands sauts entre des notes serrées, dramatique et ornée.",
    },
    id: "double-harmonic",
    name: { en: "Double harmonic", fr: "Double harmonique" },
    steps: [0, 1, 4, 5, 7, 8, 11, 12],
  },
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]["id"];

export const SCALE_IDS: readonly ScaleId[] = SCALES.map(({ id }) => id);

const [MAJOR] = SCALES;

export const scaleOf = (id: ScaleId): Scale =>
  SCALES.find((scale) => scale.id === id) ?? MAJOR;

/** Middle C, the low do of every scale, in hertz. */
const LOW_DO = 261.6256;

const SEMITONES_IN_OCTAVE = 12;

/** How high a scale's note is, in hertz; `degree` counts from 0, the low do. */
export const frequencyOf = (scale: Scale, degree: number): number =>
  LOW_DO * 2 ** ((scale.steps[degree] ?? 0) / SEMITONES_IN_OCTAVE);

export type Accidental = "flat" | "sharp" | null;

/** Whether a note sits lower or higher than major's note of the same name. */
export const accidentalOf = (scale: Scale, degree: number): Accidental => {
  const shift = (scale.steps[degree] ?? 0) - (MAJOR.steps[degree] ?? 0);

  if (shift === 0) {
    return null;
  }

  return shift < 0 ? "flat" : "sharp";
};

/** The notes, counted from 0, that two scales do not share. */
export const differences = (first: Scale, second: Scale): number[] =>
  first.steps.flatMap((step, degree) =>
    step === second.steps[degree] ? [] : [degree]
  );
