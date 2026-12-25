import { describe, expect, it } from "vitest";

import type { ScaleId } from "./catalogue";
import { NOTES, keysOf, scaleOf } from "./scales";
import { MAX_GAP, MAX_TUNE, TWINKLE, addNote, cuesFor, cuesUp } from "./tune";
import type { Tune } from "./tune";

const plain = (degree: number) => ({ degree, twin: null });

/** A scale going up on the piano, or two together. */
const up = (first: ScaleId, second?: ScaleId) =>
  cuesUp(keysOf(scaleOf(first), second ? scaleOf(second) : null));

describe("a tune", () => {
  it("keeps each key and the time since the one before, long pauses cut short", () => {
    const tune = addNote(addNote([], plain(0), 200.4), plain(4), 60_000);

    expect(tune).toEqual([
      { degree: 0, gap: 200, twin: null },
      { degree: 4, gap: MAX_GAP, twin: null },
    ]);
  });

  it("drops its oldest note once full", () => {
    let tune: Tune = [{ degree: 7, gap: 0, twin: null }];

    for (let i = 0; i < MAX_TUNE; i += 1) {
      tune = addNote(tune, plain(1), 100);
    }

    expect(tune).toHaveLength(MAX_TUNE);
    expect(tune.some(({ degree }) => degree === 7)).toBe(false);
  });
});

describe("the cues", () => {
  it("start at once, whatever the first note's gap, and keep the rhythm", () => {
    const tune = [
      { degree: 2, gap: 900, twin: null },
      { degree: 3, gap: 100, twin: null },
      { degree: 4, gap: 300, twin: null },
    ];

    expect(cuesFor(tune, keysOf(scaleOf("major"), null))).toEqual([
      { at: 0, key: 2 },
      { at: 100, key: 3 },
      { at: 400, key: 4 },
    ]);
  });

  it("climb the piano evenly, past the keys that stay silent", () => {
    const gaps = up("yu").map(({ at }, i, cues) => at - (cues[i - 1]?.at ?? 0));

    expect(up("yu").map(({ key }) => key)).toEqual([0, 2, 3, 4, 6, 7]);
    expect(new Set(gaps.slice(1)).size).toBe(1);
    // Together, a key sounds when either scale has it
    expect(up("yu", "gong").map(({ key }) => key)).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it("have nothing to play for an empty tune", () => {
    expect(cuesFor([], keysOf(scaleOf("major"), null))).toEqual([]);
  });
});

describe("Twinkle, Twinkle", () => {
  it("fits in a tune, on the eight keys", () => {
    expect(TWINKLE.length).toBeLessThanOrEqual(MAX_TUNE);
    expect(
      TWINKLE.every(({ degree, gap }) => degree < NOTES && gap <= MAX_GAP)
    ).toBe(true);
  });
});
