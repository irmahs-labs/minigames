import { describe, expect, it } from "vitest";

import { SAMPLES, tuneOf } from "./samples";
import { NOTES } from "./scales";
import { MAX_GAP } from "./tune";

describe("a ready-made tune", () => {
  it("is read note by note, each held for its beats", () => {
    expect(tuneOf(400, "1 5:.5\n 8")).toEqual([
      { degree: 0, gap: 0, twin: null },
      { degree: 4, gap: 400, twin: null },
      { degree: 7, gap: 200, twin: null },
    ]);
  });

  it.each(SAMPLES)("$id fits the piano, whole", ({ tune }) => {
    expect(
      tune.every(
        ({ degree, gap }) =>
          Number.isInteger(degree) &&
          degree >= 0 &&
          degree < NOTES &&
          gap >= 0 &&
          gap <= MAX_GAP
      )
    ).toBe(true);
    expect(tune.slice(1).every(({ gap }) => gap > 0)).toBe(true);
  });
});
