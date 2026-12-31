import type { Stock } from "./objects";
import bank from "./sounds.json";

type CatalogueId = keyof typeof bank.objects;

const groups: Record<string, string[]> = bank.groups;

interface Layer {
  group: string;
  pitch: number;
  gain: number;
  highpass?: number;
  delay?: number;
  hold?: number;
  clip?: { file: string; offset: number; duration: number };
}

// One isolated clink between the initial crash and the next scattering
// of fragments. Times are in the original recording, before pitch changes.
const ceramicClink = {
  file: "audio/ceramic_01.mp3",
  offset: 0.647,
  duration: 0.036,
};

// Keep the low impact before the descending squeak in the soft recordings.
const softThump = {
  file: "audio/soft_03.mp3",
  offset: 0,
  duration: 0.1,
};

// The first paper recording has a short rustle without a pitched tail.
const pageRustle = {
  file: "audio/paper_01.mp3",
  offset: 0,
  duration: 0.34,
};

const tableware = {
  cup: { pitch: 1.62, highpass: 1050 },
  mug: { pitch: 1.46, highpass: 850 },
  plate: { pitch: 1.36, highpass: 760 },
};

/** Plates, cups and mugs use the same recordings as larger vessels. Keep the low
 * thump out even on the quiet taps that normally pitch a recording down. */
export const contactLayer = (
  id: CatalogueId,
  kind: "knock" | "bounce" | "break",
  speed = 0
): Layer => {
  const { material: group, pitch } = bank.objects[id];

  const gains = {
    break: 1,
    bounce: Math.min(0.48, speed * 0.095),
    knock: Math.min(0.5, speed / 18),
  };

  const gain = gains[kind];

  if (id === "watermelon" || id === "apple" || id === "orange") {
    return { group, clip: softThump, pitch, gain };
  }

  if (group === "ceramic" && kind !== "break") {
    return {
      group,
      clip: ceramicClink,
      pitch: id === "plate" || id === "mug" ? tableware[id].pitch : pitch,
      highpass:
        id === "mug" ? tableware.mug.highpass : tableware.plate.highpass,
      gain: gain * 1.65,
    };
  }

  if (id === "cup" || id === "mug" || id === "plate") {
    const { pitch: base, highpass } = tableware[id];
    const boost = { break: 1, bounce: 1.04, knock: 1.02 };

    return {
      group,
      pitch: base * boost[kind],
      gain: gain * 0.78,
      highpass,
    };
  }

  const shifts = { break: 1, bounce: 1.04, knock: 0.96 };

  return { group, pitch: pitch * shifts[kind], gain };
};

const books = new Set<CatalogueId>([
  "pop_up_book",
  "thick_novel",
  "slim_book",
  "encyclopedia",
  "sketchbook",
]);

export const layersFor = (
  id: CatalogueId,
  kind: "knock" | "bounce" | "break" = "break",
  speed = 0
): Layer[] => {
  const { accent, pitch } = bank.objects[id];
  const hit = contactLayer(id, kind, speed);

  // The cover lands first. Give the pages time to flutter before fading.
  if (books.has(id)) {
    return [
      {
        group: "soft",
        clip: softThump,
        pitch: hit.pitch * 0.9,
        gain: hit.gain * 0.72,
      },
      { ...hit, delay: 0.09, clip: pageRustle },
    ];
  }

  const layers = [hit];

  if (kind !== "break") {
    return layers;
  }

  // Keep the ceramic crack up front, with brighter fragments scattering behind it.
  if (hit.group === "ceramic") {
    layers.push({
      group: "glass",
      pitch: Math.min(hit.pitch, 1.15),
      highpass: 1400,
      gain: 0.42,
      hold: 0.36,
    });
  }

  if (id === "music_box") {
    return [
      { ...contactLayer(id, "break"), gain: 0.55, highpass: 420 },
      { group: "piano", pitch: 1.18, gain: 0.21, highpass: 1000 },
    ];
  }

  // Keep the pack’s catalogue intact, but skip its cartoon effects.
  if (accent && accent !== "zap" && accent !== "spring") {
    layers.push({
      group: accent,
      pitch,
      gain: accent === "squish" ? 0.85 : 0.5,
    });
  }

  return layers;
};

const furnitureSounds = {
  metal: [{ group: "metal", gain: 0.8, pitch: 1 }],
  tear: [
    { group: "paper", gain: 0.78, pitch: 0.73 },
    { group: "soft", clip: softThump, pitch: 1.24, gain: 0.62 },
  ],
  soft: [{ group: "soft", clip: softThump, pitch: 0.9, gain: 0.9 }],
  snap: [{ group: "wood", pitch: 1.18, gain: 0.94 }],
  knock: [{ group: "wood", pitch: 0.87, gain: 0.46 }],
};

export type FurnitureSound = keyof typeof furnitureSounds;

// Keep the initial hit, then let it decay. Later crashes in the same
// recording should be quiet enough to avoid sounding like another hit.
const IMPACT = { hold: 0.12, decay: 0.105 };
const RINGING = { hold: 0.14, decay: 0.15 };
const BOUNCE = { hold: 0.035, decay: 0.045 };
const MELON_SPLIT = { hold: 0.48, decay: 0.11 };
const TEAR = { hold: 0.27, decay: 0.1 };

/** Adapted from the pack's sfx.js. Fetch only the groups this room uses. */
export const roomSounds = (signal: AbortSignal, stock: Stock) => {
  if (!window.AudioContext) {
    return null;
  }

  const context = new AudioContext();
  const bus = context.createGain();
  const limiter = context.createDynamicsCompressor();
  bus.gain.value = 0.62;
  limiter.threshold.value = -7;
  limiter.ratio.value = 10;
  limiter.attack.value = 0.003;
  bus.connect(limiter).connect(context.destination);

  const filters = new Map<number, BiquadFilterNode>();

  const outputFor = (frequency?: number) => {
    if (!frequency) {
      return bus;
    }

    const existing = filters.get(frequency);

    if (existing) {
      return existing;
    }

    const filter = context.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = frequency;
    filter.Q.value = -3;
    filter.connect(bus);
    filters.set(frequency, filter);

    return filter;
  };

  const decode = async (file: string) => {
    const response = await fetch(`/rage-room/${file}`, { signal });

    if (!response.ok) {
      return null;
    }

    return context.decodeAudioData(await response.arrayBuffer());
  };

  const needed = new Set(
    [
      ...Object.values(furnitureSounds).flat(),
      ...layersFor("wine_glass"),
      { group: "vortex" },
      { group: "drum" },
      { group: "electronics" },
      ...stock.flatMap(({ id }) => layersFor(id)),
    ].flatMap(({ group }) => groups[group] ?? [])
  );

  const clips = new Map(
    [...needed].map((file) => [file, decode(file).catch(() => null)])
  );

  // One shared loop for the whole room, even when several surfaces burn.
  let crackle: { source: AudioBufferSourceNode; level: GainNode } | null = null;
  let fireRequest = 0;
  let recording: Promise<AudioBuffer | null> | undefined;

  const burning = async (active: boolean) => {
    fireRequest += 1;
    const request = fireRequest;

    if (!active) {
      if (crackle) {
        const { source, level } = crackle;
        level.gain.setTargetAtTime(0, context.currentTime, 0.08);
        source.stop(context.currentTime + 0.5);
        crackle = null;
      }

      return;
    }

    if (crackle || signal.aborted) {
      return;
    }

    recording ??= decode(bank.groups.fire[0] ?? "").catch(() => null);
    const buffer = await recording;

    if (!buffer || request !== fireRequest || signal.aborted) {
      return;
    }

    const source = context.createBufferSource();
    source.loop = true;
    source.buffer = buffer;
    const level = context.createGain();
    level.gain.setValueAtTime(0, context.currentTime);
    level.gain.setTargetAtTime(0.8, context.currentTime, 0.1);
    source.connect(level).connect(bus);
    source.addEventListener(
      "ended",
      () => {
        source.disconnect();
        level.disconnect();
      },
      { once: true }
    );

    source.start();
    crackle = { source, level };
  };

  const last = new Map<string, string>();
  const playing = new Set<AudioBufferSourceNode>();
  let round = 0;

  const silence = () => {
    void burning(false);
    round += 1;

    for (const source of playing) {
      source.stop();
    }

    playing.clear();
  };

  signal.addEventListener(
    "abort",
    () => {
      silence();
      void context.close();
    },
    { once: true }
  );

  const pick = (group: string) => {
    const files = groups[group] ?? [];

    const choices =
      files.length > 1
        ? files.filter((file) => file !== last.get(group))
        : files;

    const file = choices[Math.floor(Math.random() * choices.length)];

    if (!file) {
      return null;
    }

    last.set(group, file);

    return clips.get(file);
  };

  const play = async (
    layers: readonly Layer[],
    pan: number,
    envelope = IMPACT,
    deadline = 0.03
  ) => {
    const current = round;
    const impact = context.currentTime;

    const buffers = layers.map(({ group, clip }) =>
      clip ? clips.get(clip.file) : pick(group)
    );

    const ready = await Promise.all(buffers);

    const now = context.currentTime;

    // Skip a missed impact if the clips were still loading.
    if (
      round !== current ||
      context.state !== "running" ||
      now - impact > deadline
    ) {
      return;
    }

    for (const [index, layer] of layers.entries()) {
      const { gain, pitch, highpass, delay = 0, hold = envelope.hold } = layer;
      const start = now + delay;
      const buffer = ready[index];

      if (!buffer) {
        continue;
      }

      const source = context.createBufferSource();
      const level = context.createGain();
      const position = context.createStereoPanner();
      source.buffer = buffer;
      source.playbackRate.value = pitch * (0.985 + 0.03 * Math.random());
      const volume = gain * (0.9 + 0.1 * Math.random());
      level.gain.setValueAtTime(volume, start);
      const { clip } = layer;

      // After seven time constants the signal is over 60 dB down.
      const end =
        start +
        (clip
          ? clip.duration / source.playbackRate.value
          : hold + 7 * envelope.decay);

      if (clip) {
        level.gain.setValueAtTime(volume, start + (end - start) * 0.45);
        level.gain.linearRampToValueAtTime(0, end);
      } else {
        level.gain.setTargetAtTime(0, start + hold, envelope.decay);
      }

      position.pan.value = pan;
      source.connect(level).connect(position).connect(outputFor(highpass));
      source.addEventListener(
        "ended",
        () => {
          playing.delete(source);
          source.disconnect();
          level.disconnect();
          position.disconnect();
        },
        { once: true }
      );

      playing.add(source);
      source.start(start, clip?.offset ?? 0);
      source.stop(end);
    }
  };

  return {
    silence,
    burning,
    vortex: (pan: number) =>
      play(
        [
          { group: "glass", pitch: 1.18, gain: 0.38, hold: 0.06 },
          { group: "vortex", pitch: 1, gain: 1, delay: 0.055, hold: 1.37 },
        ],
        pan,
        { hold: 1.37, decay: 0.07 },
        // Rendering the first vortex frame can take longer than a hit.
        Infinity
      ),
    explosion: (radius: number, pan: number) =>
      play(
        [
          {
            group: "drum",
            pitch: 1.04 - radius * 0.26,
            gain: 0.62 + radius * 0.22,
          },
          { group: "electronics", pitch: 0.8, gain: 0.55 },
        ],
        pan,
        { hold: 0.17, decay: 0.15 }
      ),

    /** Let the sound out: browsers only allow it from a press or a key, and a
     * throw lands after both. */
    wake() {
      void context.resume();
    },

    smash: (id: CatalogueId, pan: number) => {
      const layers = layersFor(id);

      if (id === "watermelon") {
        return play(layers, pan, MELON_SPLIT);
      }

      const rings = ["glass", "ceramic", "metal"].includes(
        bank.objects[id].material
      );

      return play(layers, pan, rings ? RINGING : IMPACT);
    },

    // A brighter, shorter tap from the same material before the full smash.
    clink: (id: CatalogueId, pan: number, speed: number) =>
      play(
        layersFor(id, "bounce", speed),
        pan,
        id === "watermelon" ? IMPACT : BOUNCE
      ),
    knock: (id: CatalogueId, pan: number, speed: number) =>
      play(layersFor(id, "knock", speed), pan),

    furniture: (damage: FurnitureSound, pan: number) =>
      play(furnitureSounds[damage], pan, damage === "tear" ? TEAR : IMPACT),
  };
};
