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

/** How high each of a scale's notes is, going up, in semitones. */
export const stepsOf = (scale: Scale): number[] =>
  scale.steps.flatMap((step) => [...heightsOf(step)]);

export const SIZES = [5, 6, 7, 8] as const;

export type Size = (typeof SIZES)[number];

/** How many notes a scale has before the high do comes round again. */
export const sizeOf = (scale: Scale): number => stepsOf(scale).length - 1;

/** The scales of that many notes, or all of them. */
export const scalesOf = (size: Size | null) =>
  SCALES.filter((scale) => size === null || sizeOf(scale) === size);

/** Middle C, the low do of every scale, in hertz. */
const LOW_DO = 261.6256;

const SEMITONES_IN_OCTAVE = 12;

/** A height in semitones above the low do, in hertz. */
export const frequencyOf = (step: number): number =>
  LOW_DO * 2 ** (step / SEMITONES_IN_OCTAVE);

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

/** Where one scale's note is on the staff, over a key of the piano. */
export interface Place extends Note {
  /** How high it sits, or null when there is none. */
  step: number | null;
  /** No note, and none missing: only the other scale uses the name twice. */
  spare: boolean;
}

/** A scale's places beside another's, so the same names line up. */
const rowOf = (scale: Scale, other: Scale): Place[] =>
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

/** A key of the piano, and the note of each scale over it. */
export interface Key extends Note {
  places: readonly Place[];
}

/**
 * The one piano's keys, for one scale or for two compared: a key for each of
 * the eight notes, two where a scale uses a name twice. A key plays every
 * scale's note of that name together.
 */
export const keysOf = (scale: Scale, other: Scale | null): Key[] => {
  const rows = other
    ? [rowOf(scale, other), rowOf(other, scale)]
    : [rowOf(scale, scale)];

  const [first = []] = rows;

  return first.map(({ degree }, i) => {
    const isLow = first[i + 1]?.degree === degree;
    const isHigh = first[i - 1]?.degree === degree;

    const places = rows.flatMap((row) => row.slice(i, i + 1));

    if (isLow) {
      return { degree, places, twin: 0 };
    }

    return { degree, places, twin: isHigh ? 1 : null };
  });
};

/** Closer than this, in semitones, two notes sound the same. */
const SAME = 0.05;

/** What a key sounds: a height for each scale, or one where they agree. */
export const chordOf = ({ places }: Key): number[] => {
  const steps = places.flatMap(({ step }) => (step === null ? [] : [step]));

  return steps.filter(
    (step, i) =>
      !steps.slice(0, i).some((other) => Math.abs(step - other) < SAME)
  );
};

/** Whether the two scales part ways on a key. */
export const differs = (key: Key): boolean =>
  key.places.length > 1 &&
  !(
    key.places.every(({ step }) => step === null) ||
    (key.places.every(({ step }) => step !== null) && chordOf(key).length === 1)
  );

/**
 * The key that plays a note of a tune, which may have been played on other
 * scales, with other keys: the same one of a doubled name, or else the one
 * the first scale to have the note plays it on.
 */
export const keyFor = (keys: readonly Key[], { degree, twin }: Note) => {
  const named = keys.flatMap((key, i) => (key.degree === degree ? [i] : []));

  const played = named.filter((i) =>
    keys[i]?.places.some(({ step }) => step !== null)
  );

  const theFirsts = played.filter((i) => keys[i]?.places[0]?.step !== null);
  const likely = theFirsts.length > 0 ? theFirsts : played;

  const heights = likely.map((i) => {
    const key = keys[i];

    return (key && chordOf(key)[0]) ?? 0;
  });

  return (
    (named.length > 1 && twin !== null ? named[twin] : undefined) ??
    likely[nearest(heights, REFERENCE[degree] ?? 0)] ??
    named[0] ??
    0
  );
};
