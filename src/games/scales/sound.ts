/**
 * The notes, made on the spot with the Web Audio API (no sound file): a soft
 * struck tone, a triangle wave with a quiet octave above it, fading like a
 * music box.
 */
let context: AudioContext | null = null;

const audio = (): AudioContext | null => {
  if (typeof window === "undefined" || !("AudioContext" in window)) {
    return null;
  }

  context ??= new AudioContext();

  return context;
};

/**
 * Whether a note would be heard now. Browsers keep sound off until a tap is
 * over, so the first tap has to play as it ends; every one after can play as
 * it begins.
 */
export const isAwake = () => context?.state === "running";

const VOLUME = 0.32;
const FADE_S = 1.1;

/** A moment's head start, so the first note isn't clipped. */
const LEAD_S = 0.03;

const PARTIALS = [
  { level: 1, ratio: 1, type: "triangle" },
  { level: 0.18, ratio: 2, type: "sine" },
] as const;

export interface Sound {
  /** Milliseconds from now. */
  at: number;
  frequency: number;
}

const nothing = () => {
  // No sound to stop
};

/** Plays the notes at their times; what it returns silences them all. */
export const playSounds = (sounds: readonly Sound[]): (() => void) => {
  const ctx = audio();

  if (!ctx) {
    return nothing;
  }

  void ctx.resume();

  const out = ctx.createGain();

  out.gain.value = VOLUME;
  out.connect(ctx.destination);

  for (const { at, frequency } of sounds) {
    const start = ctx.currentTime + LEAD_S + at / 1000;

    for (const { level, ratio, type } of PARTIALS) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + FADE_S);
      oscillator.connect(envelope).connect(out);
      oscillator.start(start);
      oscillator.stop(start + FADE_S);
    }
  }

  return () => {
    // A quick fade: cutting the sound dead would click
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    window.setTimeout(() => out.disconnect(), 200);
  };
};
