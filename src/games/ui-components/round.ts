import type { UiComponent } from "./components";

/** How many pictures each question shows: the right one and two others. */
export const OPTIONS = 3;

/** How many questions a round has until the visitor picks another number. */
export const DEFAULT_COUNT = 10;

/** One question: the component asked for, and the pictures to pick from, in the order shown. */
export interface Question {
  answer: string;
  options: readonly string[];
}

/** `items` in a random order (Fisher–Yates), `random` giving 0 ≤ n < 1. */
export const shuffled = <T>(items: readonly T[], random: () => number): T[] => {
  const out = [...items];

  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const here = out[i];
    const there = out[j];

    if (here !== undefined && there !== undefined) {
      out[i] = there;
      out[j] = here;
    }
  }

  return out;
};

/** The number of questions, kept between 1 and how many components there are. */
export const clampCount = (count: number, most: number) =>
  Math.min(Math.max(1, Math.round(count)), most);

/**
 * The wrong pictures for `answer`: one it is easily mistaken for, when it
 * has any, so a question is never given away, and the rest from anywhere.
 */
export const wrongOptions = (
  answer: UiComponent,
  all: readonly UiComponent[],
  random: () => number
): string[] => {
  const ids = new Set(all.map((one) => one.id));

  const near = shuffled(
    answer.near.filter((id) => ids.has(id) && id !== answer.id),
    random
  ).slice(0, 1);

  const rest = shuffled(
    all.flatMap((one) =>
      one.id === answer.id || near.includes(one.id) ? [] : [one.id]
    ),
    random
  );

  return [...near, ...rest].slice(0, OPTIONS - 1);
};

/** A round of `count` questions, each component asked at most once, the pictures shuffled. */
export const newRound = (
  all: readonly UiComponent[],
  count: number,
  random: () => number
): Question[] =>
  shuffled(all, random)
    .slice(0, clampCount(count, all.length))
    .map((answer) => ({
      answer: answer.id,
      options: shuffled(
        [answer.id, ...wrongOptions(answer, all, random)],
        random
      ),
    }));

/** How far the wheel must roll, in pixels, for the count to go up or down by one. */
export const WHEEL_STEP = 50;

/**
 * Pixels in a line and a page, for a wheel that counts in those, as Firefox
 * does: its notch of three lines makes a step.
 */
const LINE = 40;
const PAGE = 400;

/** Where the wheel's roll stands after an event, and the step it made. */
export interface Wheel {
  rolled: number;
  step: -1 | 0 | 1;
}

/**
 * The wheel's roll so far, `rolled`, after one more event: `step` is +1 when
 * it has rolled up far enough, −1 down, else 0, and `rolled` what is carried
 * over. A mouse's notch is one step; a trackpad's little moves add up to one.
 */
export const wheelStep = (
  rolled: number,
  deltaY: number,
  deltaMode: number
): Wheel => {
  const scale = [1, LINE, PAGE][deltaMode] ?? 1;
  const total = rolled + deltaY * scale;

  if (Math.abs(total) < WHEEL_STEP) {
    return { rolled: total, step: 0 };
  }

  // Rolling up, away from you, counts up.
  return { rolled: 0, step: total < 0 ? 1 : -1 };
};

/** How a finished round went: a few words for the share it got right. */
export const verdictOf = (right: number, asked: number) => {
  const share = asked > 0 ? right / asked : 0;

  if (share === 1) {
    return "perfect";
  }

  if (share >= 0.7) {
    return "good";
  }

  return share >= 0.4 ? "fair" : "learning";
};
