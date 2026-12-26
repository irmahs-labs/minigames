import { chordOf, keyFor } from "./scales";
import type { Key, Note } from "./scales";

/**
 * A tune as the keys played and the time between them, never as pitches: so
 * the same tune can be played on any scale.
 */
export interface TuneNote extends Note {
  /** Milliseconds since the note before it; the first note's is not used. */
  gap: number;
}

export type Tune = readonly TuneNote[];

/** A tune is full at this many notes, and takes no more. */
export const MAX_TUNE = 64;

/** A longer pause, such as to think, is kept this short. */
export const MAX_GAP = 1500;

/** Time between two notes of a scale, for each to float up to its line. */
const SCALE_GAP = 480;

export const addNote = (
  tune: Tune,
  { degree, twin }: Note,
  gap: number
): Tune =>
  tune.length < MAX_TUNE
    ? [
        ...tune,
        {
          degree,
          gap: Math.round(Math.min(MAX_GAP, Math.max(0, gap))),
          twin,
        },
      ]
    : tune;

/** One key to play, and when from the start, in milliseconds. */
export interface Cue {
  at: number;
  /** Which of the piano's keys, from 0 on the left. */
  key: number;
}

/** The scale, or the two together, going up: every key that sounds. */
export const cuesUp = (keys: readonly Key[]): Cue[] =>
  keys
    .flatMap((key, i) => (chordOf(key).length > 0 ? [i] : []))
    .map((key, i) => ({ at: i * SCALE_GAP, key }));

/** A tune on the piano as it is now, in its own rhythm. */
export const cuesFor = (tune: Tune, keys: readonly Key[]): Cue[] => {
  let at = 0;

  return tune.map((note, i) => {
    at += i === 0 ? 0 : note.gap;

    return { at, key: keyFor(keys, note) };
  });
};
