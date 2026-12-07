import { describe, expect, it } from "vitest";

import { COMPONENTS } from "./components";
import {
  OPTIONS,
  WHEEL_STEP,
  clampCount,
  newRound,
  shuffled,
  verdictOf,
  wheelStep,
  wrongOptions,
} from "./round";

/** A repeatable stand-in for Math.random, so each test sees the same draws. */
const seeded = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2 ** 31;

    return state / 2 ** 31;
  };
};

describe("shuffled", () => {
  it("keeps every item, once each", () => {
    const items = [1, 2, 3, 4, 5, 6, 7];
    const out = shuffled(items, seeded(1));

    expect(out.toSorted((a, b) => a - b)).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("puts each item first about as often as the others", () => {
    const random = seeded(7);
    const firsts = [0, 0, 0];

    for (let i = 0; i < 3000; i += 1) {
      const [first = 0] = shuffled([0, 1, 2], random);

      firsts[first] = (firsts[first] ?? 0) + 1;
    }

    for (const times of firsts) {
      expect(times).toBeGreaterThan(850);
      expect(times).toBeLessThan(1150);
    }
  });
});

describe("clampCount", () => {
  it("keeps the count between 1 and the most", () => {
    expect(clampCount(0, 35)).toBe(1);
    expect(clampCount(-4, 35)).toBe(1);
    expect(clampCount(12, 35)).toBe(12);
    expect(clampCount(99, 35)).toBe(35);
    expect(clampCount(4.6, 35)).toBe(5);
  });
});

describe("wrongOptions", () => {
  it("gives two others, never the answer, one of them easily mistaken for it", () => {
    for (const [seed, answer] of COMPONENTS.entries()) {
      const wrong = wrongOptions(answer, COMPONENTS, seeded(seed + 1));

      expect(wrong).toHaveLength(OPTIONS - 1);
      expect(new Set(wrong).size).toBe(wrong.length);
      expect(wrong).not.toContain(answer.id);
      expect(answer.near).toContain(wrong[0]);
    }
  });
});

describe("newRound", () => {
  it("asks as many questions as chosen, each component once", () => {
    const round = newRound(COMPONENTS, 12, seeded(3));
    const asked = round.map((question) => question.answer);

    expect(round).toHaveLength(12);
    expect(new Set(asked).size).toBe(12);
  });

  it("asks every component at most, however many are asked for", () => {
    expect(newRound(COMPONENTS, 500, seeded(4))).toHaveLength(
      COMPONENTS.length
    );
    expect(newRound(COMPONENTS, 0, seeded(4))).toHaveLength(1);
  });

  it("shows three different pictures, the answer among them, in no fixed spot", () => {
    const spots = new Set<number>();

    for (const question of newRound(COMPONENTS, COMPONENTS.length, seeded(5))) {
      expect(question.options).toHaveLength(OPTIONS);
      expect(new Set(question.options).size).toBe(OPTIONS);
      expect(question.options).toContain(question.answer);
      spots.add(question.options.indexOf(question.answer));
    }

    expect(spots).toEqual(new Set([0, 1, 2]));
  });
});

describe("wheelStep", () => {
  it("counts up a step for a notch rolled up, down for one rolled down", () => {
    expect(wheelStep(0, -100, 0)).toEqual({ rolled: 0, step: 1 });
    expect(wheelStep(0, 100, 0)).toEqual({ rolled: 0, step: -1 });
  });

  it("counts a wheel that rolls in lines or pages", () => {
    expect(wheelStep(0, -3, 1).step).toBe(1);
    expect(wheelStep(0, 1, 2).step).toBe(-1);
  });

  it("adds up a trackpad's little moves until they make a step", () => {
    let wheel = wheelStep(0, -10, 0);

    expect(wheel.step).toBe(0);

    for (let i = 0; i < 3; i += 1) {
      wheel = wheelStep(wheel.rolled, -10, 0);
      expect(wheel.step).toBe(0);
    }

    wheel = wheelStep(wheel.rolled, -10, 0);
    expect(wheel).toEqual({ rolled: 0, step: 1 });
    expect(WHEEL_STEP).toBe(50);
  });
});

describe("verdictOf", () => {
  it("names the share right", () => {
    expect(verdictOf(10, 10)).toBe("perfect");
    expect(verdictOf(7, 10)).toBe("good");
    expect(verdictOf(4, 10)).toBe("fair");
    expect(verdictOf(3, 10)).toBe("learning");
    expect(verdictOf(0, 0)).toBe("learning");
  });
});
