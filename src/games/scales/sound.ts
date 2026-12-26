/**
 * The notes, made on the spot with the Web Audio API (no sound file), fading
 * like a music box's.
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

/**
 * Each scale has a voice of its own, so two are heard even on the same note:
 * the first a soft struck tone, a little to the left, the second hollow like
 * a clarinet, a little to the right.
 */
const VOICES = {
  first: {
    pan: -0.3,
    partials: [
      { level: 1, ratio: 1, type: "triangle" },
      { level: 0.18, ratio: 2, type: "sine" },
    ],
  },
  second: {
    pan: 0.3,
    partials: [
      { level: 0.7, ratio: 1, type: "sine" },
      { level: 0.3, ratio: 3, type: "sine" },
      { level: 0.14, ratio: 5, type: "sine" },
    ],
  },
} as const;

export interface Sound {
  /** Milliseconds from now. */
  at: number;
  frequency: number;
  voice: keyof typeof VOICES;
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

  // One moment for them all, or notes meant to sound together would drift
  const now = ctx.currentTime + LEAD_S;
  const twoVoices = sounds.some(({ voice }) => voice === "second");

  for (const { at, frequency, voice } of sounds) {
    const start = now + at / 1000;
    const { pan, partials } = VOICES[voice];
    // By itself, a scale sits in the middle, at full volume
    const side = twoVoices ? ctx.createStereoPanner() : null;

    if (side) {
      side.pan.value = pan;
      side.connect(out);
    }

    for (const { level, ratio, type } of partials) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + FADE_S);
      oscillator.connect(envelope).connect(side ?? out);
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
