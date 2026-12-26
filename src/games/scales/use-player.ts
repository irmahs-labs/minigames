import { useCallback, useEffect, useRef, useState } from "react";

import { frequencyOf } from "./scales";
import type { Key } from "./scales";
import { playSounds } from "./sound";
import type { Sound } from "./sound";
import type { Cue } from "./tune";

/** How long a key stays lit, in milliseconds. */
const LIT_MS = 320;

/** How long the last note rings before the button is ready again. */
const TAIL_MS = 900;

/** This long after the last key, every note comes back to the staff. */
const PAUSE_MS = 2500;

/** How many times each key's notes have floated up, for those that have. */
export type Floated = ReadonlyMap<number, number>;

const floatUp = (floated: Floated | null, key: number): Floated =>
  new Map([...(floated ?? []), [key, (floated?.get(key) ?? 0) + 1]]);

/**
 * Plays the piano's keys: one at a time as they are tapped, or a whole run of
 * them. `playing` names the run under way, for its button. `floated` is null
 * while the staff shows every note; from the first note played, it is the
 * keys whose notes have floated up to it.
 */
export const usePlayer = <T extends string>(keys: readonly Key[]) => {
  const [lit, setLit] = useState<Cue | null>(null);
  const [floated, setFloated] = useState<Floated | null>(null);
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
    setFloated(null);
    setPlaying(null);
  };

  /** A key's notes, all at once, each scale's in its own voice. */
  const soundsOf = ({ at, key }: Cue): Sound[] =>
    (keys[key]?.places ?? []).flatMap(({ step }, i) =>
      step === null
        ? []
        : [
            {
              at,
              frequency: frequencyOf(step),
              voice: i === 0 ? "first" : "second",
            },
          ]
    );

  /** Lights a key and sends its notes up to the staff. */
  const show = (cue: Cue) => {
    setLit(cue);
    setFloated((before) => floatUp(before, cue.key));
  };

  /** The key goes dark, unless another note has lit one since. */
  const dim = (cue: Cue) =>
    setLit((current) => (current === cue ? null : current));

  /** One key now, over whatever tapped notes still ring. */
  const strike = (key: number) => {
    if (playing) {
      stop();
    }

    const cue: Cue = { at: 0, key };

    // The pause starts over with every key
    for (const timer of timers.current) {
      window.clearTimeout(timer);
    }

    playSounds(soundsOf(cue));
    show(cue);
    timers.current = [
      window.setTimeout(() => dim(cue), LIT_MS),
      window.setTimeout(() => setFloated(null), PAUSE_MS),
    ];
  };

  /** A run of keys, or a stop when that run is the one playing. */
  const toggle = (name: T, cues: readonly Cue[]) => {
    stop();

    if (playing === name) {
      return;
    }

    setPlaying(name);
    setFloated(new Map());
    silence.current = playSounds(cues.flatMap(soundsOf));

    for (const cue of cues) {
      timers.current.push(
        window.setTimeout(() => show(cue), cue.at),
        window.setTimeout(() => dim(cue), cue.at + LIT_MS)
      );
    }

    timers.current.push(
      window.setTimeout(
        () => {
          setPlaying(null);
          setFloated(null);
        },
        (cues.at(-1)?.at ?? 0) + TAIL_MS
      )
    );
  };

  return { floated, lit: lit?.key ?? null, playing, stop, strike, toggle };
};
