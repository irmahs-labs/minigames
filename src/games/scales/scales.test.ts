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
  chordOf,
  differs,
  frequencyOf,
  isWritten,
  keyFor,
  keysOf,
  namesOf,
  scaleOf,
  scalesOf,
  sizeOf,
  stepsOf,
} from "./scales";

/** Every note a scale plays, in semitones, going up. */
const heights = (id: ScaleId) => stepsOf(scaleOf(id));

/** The piano with one scale on it, or two. */
const piano = (first: ScaleId, second?: ScaleId) =>
  keysOf(scaleOf(first), second ? scaleOf(second) : null);

const note = (degree: number, twin: 0 | 1 | null = null) => ({ degree, twin });

/** The names on which two scales differ. */
const differing = (first: ScaleId, second: ScaleId) =>
  piano(first, second)
    .filter(differs)
    .map(({ degree }) => NOTE_NAMES.en[degree]);

/** What Tonal, a music theory library, calls the scales a piano can play. */
const IN_TONAL: Partial<Record<ScaleId, string>> = {
  ambassel: "kumoijoshi",
  "arakk-kar": "major",
  bebop: "bebop",
  bhairav: "double harmonic major",
  bhairavi: "phrygian",
  bilawal: "major",
  blues: "minor blues",
  dorian: "dorian",
  egyptian: "double harmonic major",
  gong: "major pentatonic",
  gyemyeonjo: "minor pentatonic",
  "half-whole": "half-whole diminished",
  "harmonic-minor": "harmonic minor",
  hijaz: "phrygian dominant",
  hirajoshi: "hirajoshi",
  "hungarian-minor": "hungarian minor",
  insen: "in-sen",
  iwato: "iwato",
  jue: "malkos raga",
  "lai-sutsanaen": "ritusen",
  "lai-yai": "minor pentatonic",
  locrian: "locrian",
  lydian: "lydian",
  major: "major",
  "major-blues": "major blues",
  malkauns: "malkos raga",
  "melodic-minor": "melodic minor",
  minyo: "minor pentatonic",
  mixolydian: "mixolydian",
  "miyako-bushi": "kumoijoshi",
  "natural-minor": "minor",
  "pelog-pentatonic": "pelog",
  phrygian: "phrygian",
  pinpeat: "major pentatonic",
  purvi: "purvi raga",
  shang: "egyptian",
  "spanish-eight": "spanish heptatonic",
  "spanish-phrygian": "phrygian dominant",
  tizita: "major pentatonic",
  todi: "todi raga",
  ujo: "ritusen",
  "ukrainian-dorian": "dorian #4",
  "whole-half": "diminished",
  "whole-tone": "whole tone",
  yaman: "lydian",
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
      expect(climbed).toEqual([...new Set(climbed)].toSorted((a, b) => a - b));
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
      "blues",
      "major-blues",
      "whole-tone",
      "ryukyu",
    ]);
  });

  it("make China's five modes of the same notes, begun on each in turn", () => {
    const gong = heights("gong").slice(0, -1);

    for (const [i, id] of (
      ["gong", "shang", "jue", "zhi", "yu"] as const
    ).entries()) {
      const start = gong[i] ?? 0;
      const turned = gong.map((step) => (step - start + 12) % 12);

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
    expect(frequencyOf(0)).toBeCloseTo(261.63, 1);
    // La is concert A
    expect(frequencyOf(9)).toBeCloseTo(440, 1);
    expect(frequencyOf(12)).toBeCloseTo(523.25, 1);
  });

  it("can fall between two piano keys", () => {
    // Bayati's re, halfway from re flat to re
    expect(frequencyOf(1.5)).toBeCloseTo(285.3, 1);
    // Slendro's, 231 cents up
    expect(frequencyOf(2.31)).toBeCloseTo(298.98, 1);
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

describe("the piano", () => {
  it("has a key for each of the eight notes, silent where the scale has none", () => {
    expect(piano("major").map(chordOf)).toEqual(
      heights("major").map((step) => [step])
    );
    expect(piano("gong")).toHaveLength(NOTES);
    expect(piano("gong").map((key) => chordOf(key).length)).toEqual([
      1, 1, 1, 0, 1, 1, 0, 1,
    ]);
  });

  it("plays every note of every scale, alone or with any other", () => {
    for (const { id } of SCALES) {
      expect(piano(id).flatMap(chordOf)).toEqual(heights(id));

      for (const row of [0, 1]) {
        const keys = row === 0 ? piano(id, "bebop") : piano("bebop", id);

        expect(keys.flatMap(({ places }) => places[row]?.step ?? [])).toEqual(
          heights(id)
        );
      }
    }
  });

  it("sounds two scales together, once where they agree", () => {
    const keys = piano("major", "bayati");

    expect(keys.map(chordOf)).toEqual([
      [0],
      [2, 1.5],
      [4, 3],
      [5],
      [7],
      [9, 8],
      [11, 10],
      [12],
    ]);
  });

  it("has two keys for a name used twice, each scale's note on its own", () => {
    // Dorian's mi♭ goes with mi♭, major's mi with mi
    expect(piano("dorian", "half-whole").map(chordOf).slice(2, 4)).toEqual([
      [3],
      [4],
    ]);
    expect(piano("major", "half-whole").map(chordOf).slice(2, 4)).toEqual([
      [3],
      [4],
    ]);
    expect(piano("bebop", "half-whole")).toHaveLength(NOTES + 2);
  });
});

describe("a tune's note", () => {
  it("finds its key on a piano with other scales", () => {
    // One mi, whichever of two it was played on
    expect(keyFor(piano("major"), note(2, 1))).toBe(2);
    // The low or the high of two
    expect(keyFor(piano("bebop"), note(6, 0))).toBe(6);
    expect(keyFor(piano("bebop"), note(6, 1))).toBe(7);
    // Plain ti takes the plain one
    expect(keyFor(piano("bebop"), note(6))).toBe(7);
    // The first scale's own mi, when only the second has two
    expect(keyFor(piano("dorian", "half-whole"), note(2))).toBe(2);
    expect(keyFor(piano("major", "half-whole"), note(2))).toBe(3);
    // A key that stays silent is still a key
    expect(keyFor(piano("gong"), note(3))).toBe(3);
  });
});

describe("two scales", () => {
  it("differ on the notes they don't share", () => {
    expect(differing("major", "natural-minor")).toEqual(["mi", "la", "ti"]);
    expect(differing("major", "lydian")).toEqual(["fa"]);
    // A note only one of them has counts too
    expect(differing("major", "gong")).toEqual(["fa", "ti"]);
    expect(differing("major", "bilawal")).toEqual([]);
    expect(differing("gong", "pinpeat")).toEqual([]);
    expect(differing("major", "bebop")).toEqual(["ti"]);
  });
});
