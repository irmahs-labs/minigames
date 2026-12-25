import { hasNote } from "./scales";
import type { Scale } from "./scales";

/**
 * A tune as the keys played and the time between them, never as pitches: so
 * the same tune can be played on any scale.
 */
export interface TuneNote {
  /** Which of the eight keys, from 0, the low do. */
  degree: number;
  /** Milliseconds since the note before it; the first note's is not used. */
  gap: number;
}

export type Tune = readonly TuneNote[];

/** Past this many notes, the oldest make room for the new ones. */
export const MAX_TUNE = 32;

/** A longer pause, such as to think, is kept this short. */
export const MAX_GAP = 1500;

/** Time between two notes of a scale played by itself. */
export const SCALE_GAP = 380;

/** The rest between the first scale and the second when both are played. */
export const REST = 500;

export const addNote = (tune: Tune, degree: number, gap: number): Tune =>
  [
    ...tune,
    { degree, gap: Math.round(Math.min(MAX_GAP, Math.max(0, gap))) },
  ].slice(-MAX_TUNE);

const BEAT = 420;

/** "Twinkle, Twinkle, Little Star", an old French tune: its first two lines. */
export const TWINKLE: Tune = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0].map(
  (degree, i) => ({
    degree,
    // The seventh note of each line is held for two beats
    gap: i === 7 ? BEAT * 2 : BEAT,
  })
);

/** A scale's own notes, going up, with no gap for the ones it leaves out. */
export const scaleUp = (scale: Scale): Tune =>
  scale.steps.flatMap((_, degree) =>
    hasNote(scale, degree) ? [{ degree, gap: SCALE_GAP }] : []
  );

/** The two keyboards: the first scale's, and the second's under it. */
export type Row = "first" | "second";

/** One note to play: which key of which keyboard, and when from the start. */
export interface Cue {
  at: number;
  degree: number;
  row: Row;
}

/** `tune` on one keyboard, its first note `from` milliseconds in. */
export const cuesFor = (tune: Tune, row: Row, from = 0): Cue[] => {
  let at = from;

  return tune.map(({ degree, gap }, i) => {
    at += i === 0 ? 0 : gap;

    return { at, degree, row };
  });
};

/** One tune on the first keyboard, a rest, then the other on the second. */
export const cuesForBoth = (first: Tune, second: Tune = first): Cue[] => {
  const cues = cuesFor(first, "first");
  const end = cues.at(-1)?.at ?? 0;

  return [...cues, ...cuesFor(second, "second", end + SCALE_GAP + REST)];
};
