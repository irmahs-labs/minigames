/** Each id pairs /rage-room/<id>.glb with its own /rage-room/<id>.mp3. */
export const OBJECTS = [
  { id: "vase", en: "vase", fr: "le vase" },
  { id: "tv", en: "TV", fr: "la télé" },
  { id: "clock", en: "alarm clock", fr: "le réveil" },
  { id: "bottle", en: "bottle", fr: "la bouteille" },
  { id: "pig", en: "piggy bank", fr: "la tirelire" },
  { id: "radio", en: "radio", fr: "la radio" },
] as const;

/** A shard falls under gravity, bounces once and comes to rest on its shelf. */
export const flight = (height: number, speed: number, seconds: number) => {
  const gravity = 15;
  const impact = Math.sqrt(speed ** 2 + 2 * gravity * height);
  const first = (speed + impact) / gravity;
  const rebound = impact * 0.26;
  const end = first + (2 * rebound) / gravity;
  const time = Math.min(end, seconds);
  const bounce = time - first;

  const y =
    bounce < 0
      ? height + speed * time - (gravity * time ** 2) / 2
      : rebound * bounce - (gravity * bounce ** 2) / 2;

  return { done: time >= end, progress: time / end, y: Math.max(0, y) };
};
