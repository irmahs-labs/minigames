import type { Language } from "../../lib/language";
import { SCALES } from "./catalogue";
import type { Scale, ScaleId, Step } from "./catalogue";

/**
 * What a scale is made of, and how two of them line up. Each is set against
 * the same eight notes, do to do: Western major's, the reference. A scale
 * can sit some of them higher or lower, leave some out, or use one twice.
 */

/** The eight notes by name, low do to high do. French says "si" for ti. */
export const NOTE_NAMES: Record<Language, readonly string[]> = {
  en: ["do", "re", "mi", "fa", "sol", "la", "ti", "do"],
  fr: ["do", "ré", "mi", "fa", "sol", "la", "si", "do"],
};

/** The eight notes' names, whether or not a scale has them all. */
export const NOTES = 8;

/** The reference's steps, in semitones above the low do. */
const REFERENCE = [0, 2, 4, 5, 7, 9, 11, 12];

const [MAJOR] = SCALES;

export const scaleOf = (id: ScaleId): Scale =>
  SCALES.find((scale) => scale.id === id) ?? MAJOR;

/** The names a scale gives the eight notes. */
export const namesOf = (scale: Scale, language: Language): readonly string[] =>
  scale.names ?? NOTE_NAMES[language];

/**
 * A note by its name: `degree` counts from 0, the low do. `twin` is which of
 * the two, low or high, on a scale that uses the name twice, and null where
 * there is only one.
 */
export interface Note {
  degree: number;
  twin: 0 | 1 | null;
}

/** One height, two, or none. */
const heightsOf = (step: Step | undefined): readonly number[] =>
  [step ?? []].flat();

/** Which of `heights` is the nearest to `target`. */
const nearest = (heights: readonly number[], target: number): number => {
  const gaps = heights.map((height) => Math.abs(height - target));

  return gaps.indexOf(Math.min(...gaps));
};

/**
 * How high a scale sits a note, in semitones above the low do, or null when
 * it leaves it out. A note played on another scale, with no twin, takes the
 * nearer of two to the reference.
 */
export const stepOf = (scale: Scale, { degree, twin }: Note): number | null => {
  const heights = heightsOf(scale.steps[degree]);

  const which =
    heights.length > 1 ? (twin ?? nearest(heights, REFERENCE[degree] ?? 0)) : 0;

  return heights[which] ?? null;
};

/** The notes a scale has, going up. */
export const notesOf = (scale: Scale): Note[] =>
  scale.steps.flatMap((step, degree): Note[] => {
    const { length } = heightsOf(step);

    if (length === 0) {
      return [];
    }

    return length === 1
      ? [{ degree, twin: null }]
      : [
          { degree, twin: 0 },
          { degree, twin: 1 },
        ];
  });

export const SIZES = [5, 6, 7, 8] as const;

export type Size = (typeof SIZES)[number];

/** How many notes a scale has before the high do comes round again. */
export const sizeOf = (scale: Scale): number => notesOf(scale).length - 1;

/** The scales of that many notes, or all of them. */
export const scalesOf = (size: Size | null) =>
  SCALES.filter((scale) => size === null || sizeOf(scale) === size);

/** Middle C, the low do of every scale, in hertz. */
const LOW_DO = 261.6256;

const SEMITONES_IN_OCTAVE = 12;

/** How high a scale's note is, in hertz, or null when it leaves it out. */
export const frequencyOf = (scale: Scale, note: Note): number | null => {
  const step = stepOf(scale, note);

  return step === null ? null : LOW_DO * 2 ** (step / SEMITONES_IN_OCTAVE);
};

export type Accidental =
  | "flat"
  | "halfFlat"
  | "halfSharp"
  | "natural"
  | "sharp"
  | null;

/** How far a height is from the reference's note of that name, in cents. */
export const centsOff = (step: number, degree: number): number =>
  Math.round((step - (REFERENCE[degree] ?? 0)) * 100);

const QUARTER_TONE = 50;

/** Whether music on a page can write it exactly: in whole quarter tones. */
export const isWritten = (step: number, degree: number): boolean =>
  centsOff(step, degree) % QUARTER_TONE === 0;

/** From a semitone down to a semitone up, a quarter tone at a time. */
const SIGNS: readonly Accidental[] = [
  "flat",
  "halfFlat",
  null,
  "halfSharp",
  "sharp",
];

/** The sign to write before a note, the nearest one when none is exact. */
export const accidentalOf = (
  step: number,
  { degree, twin }: Note
): Accidental => {
  const quarters = Math.round(centsOff(step, degree) / QUARTER_TONE);
  const sign = SIGNS[Math.max(-2, Math.min(2, quarters)) + 2] ?? null;

  // After mi♭, a plain mi needs saying
  return sign === null && twin === 1 ? "natural" : sign;
};

/** One place in a row of keys. */
export interface Place extends Note {
  /** How high its note sits, or null when there is none. */
  step: number | null;
  /** No note, and none missing: only the other scale uses the name twice. */
  spare: boolean;
}

/**
 * A scale's row of keys beside another's, so the same names line up: a key
 * for each of the eight notes, two where either scale uses a name twice.
 */
export const rowOf = (scale: Scale, other: Scale): Place[] =>
  REFERENCE.flatMap((_, degree): Place[] => {
    const mine = heightsOf(scale.steps[degree]);
    const theirs = heightsOf(other.steps[degree]);

    if (mine.length > 1) {
      return [
        { degree, spare: false, step: mine[0] ?? null, twin: 0 },
        { degree, spare: false, step: mine[1] ?? null, twin: 1 },
      ];
    }

    const step = mine[0] ?? null;
    const only: Place = { degree, spare: false, step, twin: null };

    if (theirs.length < 2) {
      return [only];
    }

    const spare: Place = { degree, spare: true, step: null, twin: null };

    return step !== null && nearest(theirs, step) === 1
      ? [spare, only]
      : [only, spare];
  });

/** Closer than this, in semitones, two notes sound the same. */
const SAME = 0.05;

/** Whether each key of `scale`'s row sounds unlike the one across from it. */
export const differences = (scale: Scale, other: Scale): boolean[] => {
  const across = rowOf(other, scale);

  return rowOf(scale, other).map(({ step }, i) => {
    const theirs = across[i]?.step ?? null;

    return step === null || theirs === null
      ? step !== theirs
      : Math.abs(step - theirs) > SAME;
  });
};
