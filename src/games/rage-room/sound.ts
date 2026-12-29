import type { Stock } from "./objects";
import bank from "./sounds.json";

type CatalogueId = keyof typeof bank.objects;

const groups: Record<string, string[]> = bank.groups;

interface Layer {
  group: string;
  pitch: number;
  gain: number;
  delay: number;
}

/** Each smash gets a material, an optional accent and a quieter landing. */
export const layersFor = (id: CatalogueId): Layer[] => {
  const { material, accent, pitch } = bank.objects[id];
  const layers = [{ group: material, pitch, gain: 1, delay: 0 }];

  if (accent) {
    layers.push({ group: accent, pitch, gain: 0.86, delay: 0.048 });
  }

  layers.push({ group: "settle", pitch: 1, gain: 0.25, delay: 0.42 });

  return layers;
};

/** The frying pan rings on whatever it hits, so its metal is always there. */
const RING: Layer = { group: "metal", pitch: 1.5, gain: 0.7, delay: 0 };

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
    [RING, ...stock.flatMap(({ id }) => layersFor(id))].flatMap(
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
    const buffers = layers.map(({ group }) => pick(group));
    const ready = await Promise.all(buffers);

    // Whatever broke before the sound was let out stays silent.
    if (round !== current || context.state !== "running") {
      return;
    }

    const now = context.currentTime;

    for (const [index, { delay, gain, pitch }] of layers.entries()) {
      const buffer = ready[index];

      if (!buffer) {
        continue;
      }

      const source = context.createBufferSource();
      const level = context.createGain();
      const position = context.createStereoPanner();
      source.buffer = buffer;
      source.playbackRate.value = pitch * (0.965 + 0.07 * Math.random());
      level.gain.value = gain * (0.9 + 0.1 * Math.random());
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
      source.start(now + delay);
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

      return play(
        [{ delay: 0, gain, group: material, pitch: pitch * 0.86 }],
        pan
      );
    },

    /** A weapon on the walls or the furniture. */
    thud: (pan: number) =>
      play([{ delay: 0, gain: 0.7, group: "settle", pitch: 0.8 }], pan),

    ring: (pan: number) => play([RING], pan),
  };
};
