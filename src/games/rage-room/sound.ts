import type { Shelf } from "./objects";
import bank from "./sounds.json";

type CatalogueId = keyof typeof bank.objects;

const groups: Record<string, string[]> = bank.groups;

/** Each smash gets a material, an optional accent and a quieter landing. */
export const layersFor = (id: CatalogueId) => {
  const { material, accent, pitch } = bank.objects[id];
  const layers = [{ group: material, pitch, gain: 1, delay: 0 }];

  if (accent) {
    layers.push({ group: accent, pitch, gain: 0.86, delay: 0.048 });
  }

  layers.push({ group: "settle", pitch: 1, gain: 0.25, delay: 0.42 });

  return layers;
};

/** Adapted from the pack's sfx.js. Fetch only the groups on these shelves. */
export const roomSounds = (signal: AbortSignal, shelf: Shelf) => {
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
    shelf.flatMap(({ id }) =>
      layersFor(id).flatMap(({ group }) => groups[group] ?? [])
    )
  );

  const clips = new Map(
    [...needed].map((file) => [file, decode(file).catch(() => null)])
  );

  const last = new Map<string, string>();
  const playing = new Set<AudioBufferSourceNode>();
  let round = 0;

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

  const smash = async (id: CatalogueId, pan: number) => {
    // Unlock on the first gesture, even if a sample is still decoding.
    const current = round;
    const layers = layersFor(id);
    const buffers = layers.map(({ group }) => pick(group));
    await context.resume();
    const ready = await Promise.all(buffers);

    if (round !== current) {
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

  return { silence, smash };
};
