import { describe, expect, it } from "vitest";

import { NOTES, notesOf, scaleOf } from "./scales";
import {
  MAX_GAP,
  MAX_TUNE,
  TWINKLE,
  addNote,
  cuesFor,
  cuesForBoth,
  evenly,
} from "./tune";
import type { Tune } from "./tune";

const key = (degree: number) => ({ degree, twin: null });

describe("a tune", () => {
  it("keeps each key and the time since the one before, long pauses cut short", () => {
    const tune = addNote(addNote([], key(0), 200.4), key(4), 60_000);

    expect(tune).toEqual([
      { degree: 0, gap: 200, twin: null },
      { degree: 4, gap: MAX_GAP, twin: null },
    ]);
  });

  it("drops its oldest note once full", () => {
    let tune: Tune = [{ degree: 7, gap: 0, twin: null }];

    for (let i = 0; i < MAX_TUNE; i += 1) {
      tune = addNote(tune, key(1), 100);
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

    expect(cuesFor(tune, "second")).toEqual([
      { at: 0, degree: 2, row: "second", twin: null },
      { at: 100, degree: 3, row: "second", twin: null },
      { at: 400, degree: 4, row: "second", twin: null },
    ]);
  });

  it("play the first scale, then the second, never over each other", () => {
    const cues = cuesForBoth(
      evenly(notesOf(scaleOf("major"))),
      evenly(notesOf(scaleOf("gong")))
    );

    const second = cues.filter(({ row }) => row === "second");

    expect(cues).toHaveLength(14);
    expect(second.map(({ degree }) => degree)).toEqual([0, 1, 2, 4, 5, 7]);
    expect(second[0]?.at).toBeGreaterThan(cues[7]?.at ?? 0);
  });

  it("climb a scale evenly, skipping what it leaves out", () => {
    const at = cuesFor(evenly(notesOf(scaleOf("yu"))), "first").map(
      (cue) => cue.at
    );

    expect(at).toEqual([0, 380, 760, 1140, 1520, 1900]);
  });

  it("have nothing to play for an empty tune", () => {
    expect(cuesForBoth([])).toEqual([]);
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
