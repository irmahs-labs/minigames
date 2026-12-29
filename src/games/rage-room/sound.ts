import type { Stock } from "./objects";
import bank from "./sounds.json";

type CatalogueId = keyof typeof bank.objects;

const groups: Record<string, string[]> = bank.groups;

interface Layer {
  group: string;
  pitch: number;
  gain: number;
}

/** The material and any accent hit together. */
export const layersFor = (id: CatalogueId): Layer[] => {
  const { material, accent, pitch } = bank.objects[id];
  const layers = [{ group: material, pitch, gain: 1 }];

  if (accent) {
    layers.push({ group: accent, pitch, gain: 0.86 });
  }

  return layers;
};

/** The frying pan rings on whatever it hits, so its metal is always there. */
const RING: Layer = { group: "metal", pitch: 1.5, gain: 0.7 };
const THUD: Layer = { group: "settle", pitch: 0.8, gain: 0.7 };

// Some recordings include later crashes. Fade out after the initial impact.
const IMPACT_SECONDS = 0.18;
const FADE_SECONDS = 0.06;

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

  const decode = async (file: string) => {
    const response = await fetch(`/rage-room/${file}`, { signal });

    if (!response.ok) {
      return null;
    }

    return context.decodeAudioData(await response.arrayBuffer());
  };

  const needed = new Set(
    [RING, THUD, ...stock.flatMap(({ id }) => layersFor(id))].flatMap(
      ({ group }) => groups[group] ?? []
    )
  );

  const clips = new Map(
    [...needed].map((file) => [file, decode(file).catch(() => null)])
  );

  const last = new Map<string, string>();
  const playing = new Set<AudioBufferSourceNode>();
  let round = 0;
  let isOn = true;

  const silence = () => {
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

  const play = async (layers: readonly Layer[], pan: number) => {
    if (!isOn) {
      return;
    }

    const current = round;
    const impact = context.currentTime;
    const buffers = layers.map(({ group }) => pick(group));
    const ready = await Promise.all(buffers);

    const now = context.currentTime;

    // Skip a missed impact if the clips were still loading.
    if (
      round !== current ||
      context.state !== "running" ||
      now - impact > 0.03
    ) {
      return;
    }

    const end = now + IMPACT_SECONDS;

    for (const [index, { gain, pitch }] of layers.entries()) {
      const buffer = ready[index];

      if (!buffer) {
        continue;
      }

      const source = context.createBufferSource();
      const level = context.createGain();
      const position = context.createStereoPanner();
      source.buffer = buffer;
      source.playbackRate.value = pitch * (0.965 + 0.07 * Math.random());
      const volume = gain * (0.9 + 0.1 * Math.random());
      level.gain.setValueAtTime(volume, now);
      level.gain.setValueAtTime(volume, end - FADE_SECONDS);
      level.gain.linearRampToValueAtTime(0, end);
      position.pan.value = pan;
      source.connect(level).connect(position).connect(bus);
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
      source.start(now);
      source.stop(end);
    }
  };

  return {
    silence,

    turn(next: boolean) {
      isOn = next;

      if (!isOn) {
        silence();
      }
    },

    /** Let the sound out: browsers only allow it from a press or a key, and a
     * throw lands after both. */
    wake() {
      void context.resume();
    },

    smash: (id: CatalogueId, pan: number) => play(layersFor(id), pan),

    /** A hit it survived: the same material, duller and quieter. */
    knock(id: CatalogueId, pan: number, speed: number) {
      const { material, pitch } = bank.objects[id];
      const gain = Math.min(0.5, speed / 18);

      return play([{ gain, group: material, pitch: pitch * 0.86 }], pan);
    },

    /** A weapon on the walls or the furniture. */
    thud: (pan: number) => play([THUD], pan),

    ring: (pan: number) => play([RING], pan),
  };
};
