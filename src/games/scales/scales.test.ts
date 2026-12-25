import { get as scaleType } from "@tonaljs/scale-type";
import { describe, expect, it } from "vitest";

import { COUNTRIES, SCALES } from "./catalogue";
import type { ScaleId } from "./catalogue";
import {
  NOTES,
  NOTE_NAMES,
  SIZES,
  accidentalOf,
  centsOff,
  differences,
  frequencyOf,
  isWritten,
  namesOf,
  notesOf,
  rowOf,
  scaleOf,
  scalesOf,
  sizeOf,
  stepOf,
} from "./scales";

/** Every note a scale plays, in semitones, going up. */
const heights = (id: ScaleId) =>
  notesOf(scaleOf(id)).map((note) => stepOf(scaleOf(id), note));

const note = (degree: number, twin: 0 | 1 | null = null) => ({ degree, twin });

/** The names on which two scales differ. */
const differing = (first: ScaleId, second: ScaleId) => {
  const places = rowOf(scaleOf(first), scaleOf(second));

  return differences(scaleOf(first), scaleOf(second)).flatMap((differs, i) =>
    differs ? [NOTE_NAMES.en[places[i]?.degree ?? 0]] : []
  );
};

/** What Tonal, a music theory library, calls the scales a piano can play. */
const IN_TONAL: Partial<Record<ScaleId, string>> = {
  ambassel: "kumoijoshi",
  bebop: "bebop",
  bhairav: "double harmonic major",
  bhairavi: "phrygian",
  bilawal: "major",
  dorian: "dorian",
  egyptian: "double harmonic major",
  gong: "major pentatonic",
  gyemyeonjo: "minor pentatonic",
  "half-whole": "half-whole diminished",
  "harmonic-minor": "harmonic minor",
  hijaz: "phrygian dominant",
  hirajoshi: "hirajoshi",
  insen: "in-sen",
  jue: "malkos raga",
  locrian: "locrian",
  lydian: "lydian",
  major: "major",
  "melodic-minor": "melodic minor",
  minyo: "minor pentatonic",
  mixolydian: "mixolydian",
  "miyako-bushi": "kumoijoshi",
  "natural-minor": "minor",
  "pelog-pentatonic": "pelog",
  phrygian: "phrygian",
  shang: "egyptian",
  "spanish-eight": "spanish heptatonic",
  "spanish-phrygian": "phrygian dominant",
  ujo: "ritusen",
  "whole-half": "diminished",
  yu: "minor pentatonic",
  zhi: "ritusen",
};

describe("the scales", () => {
  it("each climb from do to the do an octave up, against the eight notes", () => {
    for (const { id, steps } of SCALES) {
      const climbed = heights(id);

      expect(steps).toHaveLength(NOTES);
      expect(climbed[0]).toBe(0);
      expect(climbed.at(-1)).toBe(12);
      expect(climbed).toEqual(
        [...new Set(climbed)].toSorted((a, b) => (a ?? 0) - (b ?? 0))
      );
    }
  });

  it("have the notes Tonal gives them, those a piano can play", () => {
    for (const { id } of SCALES) {
      const known = IN_TONAL[id];

      if (known) {
        const chroma = [...scaleType(known).chroma];

        expect([id, heights(id).slice(0, -1)]).toEqual([
          id,
          chroma.flatMap((has, semitone) => (has === "1" ? [semitone] : [])),
        ]);
      }
    }
  });

  it("each have an id of their own and a country, and every country a scale", () => {
    expect(new Set(SCALES.map(({ id }) => id)).size).toBe(SCALES.length);

    for (const { id } of COUNTRIES) {
      const its = SCALES.filter(({ country }) => country === id);

      expect(its.length).toBeGreaterThan(0);
      expect(new Set(its.map(({ name }) => name.en)).size).toBe(its.length);
    }
  });

  it("have five, six, seven or eight notes, some of each", () => {
    const sizes = SCALES.map(({ id }) => sizeOf(scaleOf(id)));

    expect([...new Set(sizes)].toSorted()).toEqual([...SIZES]);
    expect(scalesOf(null)).toHaveLength(SCALES.length);
    expect(scalesOf(6).map(({ id }) => id)).toEqual([
      "minor-hexatonic",
      "ryukyu",
    ]);
  });

  it("make China's five modes of the same notes, begun on each in turn", () => {
    const gong = heights("gong").slice(0, -1);

    for (const [i, id] of (
      ["gong", "shang", "jue", "zhi", "yu"] as const
    ).entries()) {
      const start = gong[i] ?? 0;
      const turned = gong.map((step) => ((step ?? 0) - start + 12) % 12);

      expect(heights(id).slice(0, -1)).toEqual(
        turned.toSorted((a, b) => a - b)
      );
    }
  });

  it("name their eight notes in both languages, or in their own", () => {
    expect(NOTE_NAMES.en.join(" ")).toBe("do re mi fa sol la ti do");
    expect(NOTE_NAMES.fr.join(" ")).toBe("do ré mi fa sol la si do");
    expect(namesOf(scaleOf("bilawal"), "en").join(" ")).toBe(
      "sa re ga ma pa dha ni sa"
    );
  });
});

describe("a note", () => {
  it("doubles its pitch from one do to the next", () => {
    const major = scaleOf("major");

    expect(frequencyOf(major, note(0))).toBeCloseTo(261.63, 1);
    // La is concert A
    expect(frequencyOf(major, note(5))).toBeCloseTo(440, 1);
    expect(frequencyOf(major, note(7))).toBeCloseTo(523.25, 1);
  });

  it("is silent on a scale that leaves it out", () => {
    expect(frequencyOf(scaleOf("gong"), note(3))).toBeNull();
  });

  it("can fall between two piano keys", () => {
    // Bayati's re, halfway from re flat to re
    expect(frequencyOf(scaleOf("bayati"), note(1))).toBeCloseTo(285.3, 1);
    // Slendro's, 231 cents up
    expect(frequencyOf(scaleOf("slendro"), note(1))).toBeCloseTo(298.98, 1);
  });

  it("is one of two where a scale uses its name twice", () => {
    const bebop = scaleOf("bebop");

    expect(stepOf(bebop, note(6, 0))).toBe(10);
    expect(stepOf(bebop, note(6, 1))).toBe(11);
    // Played on another scale first, it takes the one nearer the reference
    expect(stepOf(bebop, note(6))).toBe(11);
    // And the other way round, a second mi is the only mi there is
    expect(stepOf(scaleOf("dorian"), note(2, 1))).toBe(3);
  });

  it("takes the sign nearest to where it sits", () => {
    expect(accidentalOf(1.5, note(1))).toBe("halfFlat");
    expect(accidentalOf(3, note(2))).toBe("flat");
    expect(accidentalOf(6, note(3))).toBe("sharp");
    expect(accidentalOf(7, note(4))).toBeNull();
    expect(accidentalOf(4, note(2, 1))).toBe("natural");
    expect(accidentalOf(2.31, note(1))).toBe("halfSharp");
  });

  it("is told in cents when no sign is exact", () => {
    expect(isWritten(1.5, 1)).toBe(true);
    expect(isWritten(2.31, 1)).toBe(false);
    expect(centsOff(2.31, 1)).toBe(31);
    expect(centsOff(6.7, 4)).toBe(-30);
  });
});

describe("two scales", () => {
  it("differ on the notes they don't share", () => {
    expect(differing("major", "natural-minor")).toEqual(["mi", "la", "ti"]);
    expect(differing("major", "lydian")).toEqual(["fa"]);
    // A note only one of them has counts too
    expect(differing("major", "gong")).toEqual(["fa", "ti"]);
    expect(differing("major", "bilawal")).toEqual([]);
  });

  it("line up name by name when one of them uses a name twice", () => {
    const dorian = rowOf(scaleOf("dorian"), scaleOf("half-whole"));
    const major = rowOf(scaleOf("major"), scaleOf("half-whole"));

    expect(dorian).toHaveLength(9);
    expect(rowOf(scaleOf("half-whole"), scaleOf("dorian"))).toHaveLength(9);
    // Dorian's mi♭ is across from mi♭, major's mi from mi
    expect(dorian.map(({ spare }) => spare).indexOf(true)).toBe(3);
    expect(major.map(({ spare }) => spare).indexOf(true)).toBe(2);
    expect(rowOf(scaleOf("major"), scaleOf("dorian"))).toHaveLength(8);
  });
});
