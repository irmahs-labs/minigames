import { describe, expect, it } from "vitest";

import {
  NOTES,
  NOTE_NAMES,
  SCALES,
  accidentalOf,
  differences,
  frequencyOf,
  hasNote,
  namesOf,
  scaleOf,
} from "./scales";

/** The reference's notes that a scale leaves out. */
const missing = (id: "chinese" | "korean") =>
  NOTE_NAMES.en.filter((_, degree) => !hasNote(scaleOf(id), degree));

describe("the scales", () => {
  it("each climb from do to the do an octave up, against the eight notes", () => {
    for (const { steps } of SCALES) {
      const climbed = steps.filter((step) => step !== null);

      expect(steps).toHaveLength(NOTES);
      expect(steps[0]).toBe(0);
      expect(steps.at(-1)).toBe(12);
      expect([...new Set(climbed)].toSorted((a, b) => a - b)).toEqual(climbed);
    }
  });

  it("are all different, but for Hindi, which is Western by other names", () => {
    const heard = SCALES.filter(({ id }) => id !== "hindi");

    expect(new Set(heard.map(({ steps }) => steps.join(" "))).size).toBe(
      heard.length
    );
    expect(differences(scaleOf("major"), scaleOf("hindi"))).toEqual([]);
    expect(namesOf(scaleOf("hindi"), "en").join(" ")).toBe(
      "sa re ga ma pa dha ni sa"
    );
  });

  it("can leave notes out: fa and ti in Chinese, re and la in Korean", () => {
    expect(missing("chinese")).toEqual(["fa", "ti"]);
    expect(missing("korean")).toEqual(["re", "la"]);
    expect(frequencyOf(scaleOf("chinese"), 3)).toBeNull();
    expect(accidentalOf(scaleOf("chinese"), 3)).toBeNull();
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

  it("is flat, half flat or sharp against the reference", () => {
    expect(accidentalOf(scaleOf("arabic"), 1)).toBe("halfFlat");
    // A quarter tone: halfway between the piano's re and re flat
    expect(frequencyOf(scaleOf("arabic"), 1)).toBeCloseTo(285.3, 1);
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
    // A note only one of them has counts too
    expect(differences(scaleOf("major"), scaleOf("chinese"))).toEqual([3, 6]);
    expect(differences(scaleOf("dorian"), scaleOf("dorian"))).toEqual([]);
  });
});
