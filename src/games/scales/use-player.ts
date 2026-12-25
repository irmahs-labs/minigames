import { useCallback, useEffect, useRef, useState } from "react";

import type { Scale } from "./catalogue";
import { frequencyOf } from "./scales";
import type { Note } from "./scales";
import { playSounds } from "./sound";
import type { Cue, Row } from "./tune";

/** How long a key stays lit, in milliseconds. */
const LIT_MS = 260;

/** How long the last note rings before the button is ready again. */
const TAIL_MS = 600;

/**
 * Plays notes and lights their keys: one at a time as they are tapped, or a
 * whole run of them. `playing` names the run under way, for its button.
 */
export const usePlayer = <T extends string>(scales: Record<Row, Scale>) => {
  const [lit, setLit] = useState<Cue | null>(null);
  const [playing, setPlaying] = useState<T | null>(null);
  const timers = useRef<number[]>([]);
  const silence = useRef<(() => void) | null>(null);

  const halt = useCallback(() => {
    for (const timer of timers.current) {
      window.clearTimeout(timer);
    }

    timers.current = [];
    silence.current?.();
    silence.current = null;
  }, []);

  // Leaving the page stops the music
  useEffect(() => halt, [halt]);

  const stop = () => {
    halt();
    setLit(null);
    setPlaying(null);
  };

  /** The cue's sound, or none when its scale leaves the note out. */
  const soundOf = (cue: Cue) => {
    const frequency = frequencyOf(scales[cue.row], cue);

    return frequency === null ? [] : [{ at: cue.at, frequency }];
  };

  /** The key goes dark, unless another note has lit one since. */
  const dim = (cue: Cue) =>
    setLit((current) => (current === cue ? null : current));

  /** One note now, over whatever tapped notes still ring. */
  const strike = (row: Row, { degree, twin }: Note) => {
    if (playing) {
      stop();
    }

    const cue: Cue = { at: 0, degree, row, twin };

    playSounds(soundOf(cue));
    setLit(cue);
    window.setTimeout(() => dim(cue), LIT_MS);
  };

  /** A run of notes, or a stop when that run is the one playing. */
  const toggle = (name: T, cues: readonly Cue[]) => {
    stop();

    if (playing === name) {
      return;
    }

    setPlaying(name);
    silence.current = playSounds(cues.flatMap(soundOf));

    for (const cue of cues) {
      timers.current.push(
        window.setTimeout(() => setLit(cue), cue.at),
        window.setTimeout(() => dim(cue), cue.at + LIT_MS)
      );
    }

    timers.current.push(
      window.setTimeout(
        () => setPlaying(null),
        (cues.at(-1)?.at ?? 0) + TAIL_MS
      )
    );
  };

  return { lit, playing, stop, strike, toggle };
};
