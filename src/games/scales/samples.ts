import type { Language } from "../../lib/language";
import { addNote } from "./tune";
import type { Tune } from "./tune";

/** A tune ready to play, on whatever scale is on the piano. */
interface Sample {
  id: string;
  name: Record<Language, string>;
  tune: Tune;
}

/**
 * Reads a tune off a line of notes: 1 is the low do and 8 the high one, each
 * for one beat, or for as many as it says after a colon.
 */
export const tuneOf = (beat: number, notes: string): Tune => {
  let tune: Tune = [];
  let held = 0;

  for (const note of notes.trim().split(/\s+/u)) {
    const [name, beats = 1] = note.split(":").map(Number);

    tune = addNote(tune, { degree: (name ?? 1) - 1, twin: null }, held);
    held = beats * beat;
  }

  return tune;
};

/**
 * The tunes to choose from: old ones, free for anyone to play, that stay
 * between the piano's two dos. Their notes and rhythm were read from the MIDI
 * files at flutetunes.com, with Arirang moved up a fourth to fit; Twinkle has
 * the first two lines, and Mo Li Hua its first three. Greensleeves has its
 * verse and the last line of its chorus, its sol as the low do: the low mi that
 * ends the verse's first line is an octave higher, sol sharp is sol, and the
 * quick fa sharp between two of them is left out. Sarika Keo, a
 * traditional Khmer song, was read from Sam-Ang Sam and Patricia Shehan
 * Campbell's "Silent Temples, Songful Hearts" (page 77), its re as the low do;
 * the two quick notes that start each "Sarika" go under it there, and are an
 * octave higher here.
 */
export const SAMPLES = [
  {
    id: "arirang",
    name: { en: "Arirang (Korea)", fr: "Arirang (Corée)" },
    tune: tuneOf(
      520,
      `1:1.5 2:.5 1:.5 2:.5 4:1.5 5:.5 4:.5 5:.5 6 5:.5 6:.5 4:.5 2:.5
       1:1.5 2:.5 1:.5 2:.5 4:1.5 5:.5 4:.5 5:.5 6:1.5 5:.5 1:.5 2:.5
       4:1.5 5:.5 4 4:3
       8:2 8 8 6 5 8 6:.5 5:.5 4:.5 2:.5 1:3
       4:1.5 4:.5 4:.5 5:.5 6:1.5 5:.5 1:.5 2:.5 4:1.5 5:.5 4 4`
    ),
  },
  {
    id: "au-clair-de-la-lune",
    name: { en: "Au clair de la lune", fr: "Au clair de la lune" },
    tune: tuneOf(
      360,
      `1 1 1 2 3:2 2:2 1 3 2 2 1:4
       1 1 1 2 3:2 2:2 1 3 2 2 1:4`
    ),
  },
  {
    id: "edo-lullaby",
    name: { en: "Edo Lullaby (Japan)", fr: "Berceuse d’Edo (Japon)" },
    tune: tuneOf(
      560,
      `6:2 6 5:1.5 6:.5 8 6 5:1.5 3:.5 5 8 6 5:4
       1:2 2 1:1.5 2:.5 3 6 5:1.5 1:.5 2 3 1 2`
    ),
  },
  {
    id: "greensleeves",
    name: { en: "Greensleeves", fr: "Greensleeves" },
    tune: tuneOf(
      480,
      `2 4:2 5 6:1.5 7:.5 6 5:2 3 1:1.5 2:.5 3 4:2 2 2:1.5 1:.5 2 3:2 1 6:2
       2 4:2 5 6:1.5 7:.5 6 5:2 3 1:1.5 2:.5 3 4:1.5 3:.5 2 1:2 1 2:3
       8:3 8:1.5 7:.5 6 5:2 3 1:1.5 2:.5 3 4:1.5 3:.5 2 1:2 1 2:3`
    ),
  },
  {
    id: "jingle-bells",
    name: { en: "Jingle Bells", fr: "Jingle Bells" },
    tune: tuneOf(
      560,
      `3:.5 3:.5 3 3:.5 3:.5 3 3:.5 5:.5 1:.75 2:.25 3:2
       4:.5 4:.5 4:.75 4:.25 4:.5 3:.5 3:.5 3:.25 3:.25 5:.5 5:.5 4:.5 2:.5 1`
    ),
  },
  {
    id: "joy-to-the-world",
    name: { en: "Joy to the World", fr: "Joy to the World" },
    tune: tuneOf(
      640,
      `8 7:.75 6:.25 5:1.5 4:.5 3 2 1:1.5 5:.5 6:1.5 6:.5 7:1.5 7:.5 8:1.5
       8:.5 8:.5 7:.5 6:.5 5:.5 5:.75 4:.25 3:.5
       8:.5 8:.5 7:.5 6:.5 5:.5 5:.75 4:.25 3:.5
       3:.5 3:.5 3:.5 3:.5 3:.25 4:.25 5:1.5
       4:.25 3:.25 2:.5 2:.5 2:.5 2:.25 3:.25 4:1.5
       3:.25 2:.25 1:.5 8 6:.5 5:.75 4:.25 3:.5 4:.5 3 2 1`
    ),
  },
  {
    id: "london-bridge",
    name: { en: "London Bridge", fr: "London Bridge" },
    tune: tuneOf(
      560,
      `5:.75 6:.25 5:.5 4:.5 3:.5 4:.5 5 2:.5 3:.5 4 3:.5 4:.5 5
       5:.75 6:.25 5:.5 4:.5 3:.5 4:.5 5 2 5 3:.5 1:1.5`
    ),
  },
  {
    id: "mary-had-a-little-lamb",
    name: { en: "Mary Had a Little Lamb", fr: "Mary Had a Little Lamb" },
    tune: tuneOf(
      600,
      `3:.75 2:.25 1:.5 2:.5 3:.5 3:.5 3 2:.5 2:.5 2 3:.5 5:.5 5
       3:.75 2:.25 1:.5 2:.5 3:.5 3:.5 3:.5 3:.5 2:.5 2:.5 3:.5 2:.5 1:2`
    ),
  },
  {
    id: "mo-li-hua",
    name: { en: "Jasmine Flower (China)", fr: "Fleur de jasmin (Chine)" },
    tune: tuneOf(
      600,
      `3 3:.5 5:.5 6:.5 8:.5 8:.5 6:.5 5 5:.5 6:.5 5:2
       3 3:.5 5:.5 6:.5 8:.5 8:.5 6:.5 5 5:.5 6:.5 5:2
       5 5 5 3:.5 5:.5 6 6 5:2
       3 2:.5 3:.5 5 3:.5 2:.5 1 1:.5 2:.5 1:2`
    ),
  },
  {
    id: "ode-to-joy",
    name: { en: "Ode to Joy", fr: "Ode à la joie" },
    tune: tuneOf(
      420,
      `3 3 4 5 5 4 3 2 1 1 2 3 3:1.5 2:.5 2:2
       3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2`
    ),
  },
  {
    id: "sarika-keo",
    name: { en: "Sarika Keo (Cambodia)", fr: "Sarika Keo (Cambodge)" },
    tune: tuneOf(
      600,
      `6:.25 6:.25 1:.5 2:.5 4 5:.5 6:.5 1 6:.5 5:.5 4:.5 2:.5 4:.75 4:.25 4:.5
       6:.25 6:.25 1:.5 2:.5 4 5:.5 6:.5 1 6:.5 5:.5 4:.5 2:.5 4:.75 4:.25 4:.5
       5:.5 5:.5 6:.5 5 6:.5 1:.5 2:.5 5:.5 3:.5 2:.5
       1 4 1 2:.75 4:.25 4 4 1 2:.75 4:.25 4:2.5`
    ),
  },
  {
    id: "twinkle",
    name: {
      en: "Twinkle, Twinkle, Little Star",
      fr: "Ah ! vous dirai-je, maman",
    },
    tune: tuneOf(420, "1 1 5 5 6 6 5:2 4 4 3 3 2 2 1"),
  },
  {
    id: "when-the-saints",
    name: {
      en: "When the Saints",
      fr: "When the Saints",
    },
    tune: tuneOf(
      300,
      `1 3 4 5:5 1 3 4 5:5 1 3 4 5:2 3:2 1:2 3:2 2:5
       3 3 2 1:3 1 3:2 5:2 5 4:4 4 3 4 5:2 3:2 1:2 2:2 1`
    ),
  },
] as const satisfies readonly Sample[];

export type SampleId = (typeof SAMPLES)[number]["id"];

export const sampleOf = (id: SampleId): Sample =>
  SAMPLES.find((sample) => sample.id === id) ?? SAMPLES[0];
