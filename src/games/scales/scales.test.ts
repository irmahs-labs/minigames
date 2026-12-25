import { describe, expect, it } from "vitest";

import {
  NOTES,
  NOTE_NAMES,
  SCALES,
  accidentalOf,
  differences,
  frequencyOf,
  scaleOf,
} from "./scales";

describe("the scales", () => {
  it("each climb eight notes, from do to the do an octave up", () => {
    for (const { steps } of SCALES) {
      expect(steps).toHaveLength(NOTES);
      expect(steps[0]).toBe(0);
      expect(steps.at(-1)).toBe(12);
      expect([...new Set(steps)].toSorted((a, b) => a - b)).toEqual(steps);
    }
  });

  it("are all different", () => {
    expect(new Set(SCALES.map(({ steps }) => steps.join(" "))).size).toBe(
      SCALES.length
    );
  });

  it("name their eight notes in both languages", () => {
    expect(NOTE_NAMES.en.join(" ")).toBe("do re mi fa sol la ti do");
    expect(NOTE_NAMES.fr.join(" ")).toBe("do ré mi fa sol la si do");
  });
});

describe("a note", () => {
  it("doubles its pitch from one do to the next", () => {
    const major = scaleOf("major");

    expect(frequencyOf(major, 0)).toBeCloseTo(261.63, 1);
    // La is concert A
    expect(frequencyOf(major, 5)).toBeCloseTo(440, 1);
    expect(frequencyOf(major, 7)).toBeCloseTo(523.25, 1);
  });

  it("is flat or sharp against major's", () => {
    expect(accidentalOf(scaleOf("natural-minor"), 2)).toBe("flat");
    expect(accidentalOf(scaleOf("lydian"), 3)).toBe("sharp");
    expect(accidentalOf(scaleOf("natural-minor"), 4)).toBeNull();
  });
});

describe("two scales", () => {
  it("differ on the notes they don't share", () => {
    // Mi, la and ti
    expect(differences(scaleOf("major"), scaleOf("natural-minor"))).toEqual([
      2, 5, 6,
    ]);
    expect(differences(scaleOf("major"), scaleOf("lydian"))).toEqual([3]);
    expect(differences(scaleOf("dorian"), scaleOf("dorian"))).toEqual([]);
  });
});
