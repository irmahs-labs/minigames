/** Model filenames use the catalogue IDs from the sound pack. */
export const OBJECTS = [
  { id: "vase", en: "vase", fr: "le vase" },
  { id: "crt_television", en: "TV", fr: "la télé" },
  { id: "alarm_clock", en: "alarm clock", fr: "le réveil" },
  { id: "ink_bottle", en: "ink bottle", fr: "le flacon d’encre" },
  { id: "piggy_bank", en: "piggy bank", fr: "la tirelire" },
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
