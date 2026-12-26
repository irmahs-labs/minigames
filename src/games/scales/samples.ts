import type { Language } from "../../lib/language";
import type { ScaleId } from "./catalogue";
import { addNote } from "./tune";
import type { Tune } from "./tune";

/** A tune ready to play, on whatever scale is on the piano. */
interface Sample {
  id: string;
  name: Record<Language, string>;
  /** The scale it is sung on, the only one it sounds like itself on. */
  scale: ScaleId;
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
 *
 * Kâtibim and Auld Lang Syne are from flutetunes.com too: Kâtibim's first line
 * and its refrain, without the quick fa sharps under its low do, and one verse
 * and chorus of Auld Lang Syne, sol as the low do and what goes under it an
 * octave higher. Suliram is the refrain on bethsnotesplus.com, re as the low
 * do. Lamma Bada is the first part of Donna Buchanan and Kassab Youssef's
 * transcription (William & Mary's Middle Eastern Music Ensemble), re as the
 * low do, without the high mi flat that leads back to its last line. Trống Cơm
 * is a folk song: its rhythm is from Y Vân's 1973 sheet of it, its notes the
 * same there as in the flute charts at topcamam.net; it has the first half,
 * re as the low do, without a repeat and the two quick dos under it.
 */
export const SAMPLES = [
  {
    id: "arirang",
    name: { en: "Arirang (Korea)", fr: "Arirang (Corée)" },
    scale: "major",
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
    id: "auld-lang-syne",
    name: {
      en: "Auld Lang Syne (Scotland)",
      fr: "Ce n’est qu’un au revoir (Écosse)",
    },
    scale: "major",
    tune: tuneOf(
      500,
      `5 1:1.5 1:.5 1 3 2:1.5 1:.5 2 3 1:1.5 1:.5 3 5 6:3
       6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3 1:1.5 6:.5 6 5 1:3
       6 5:1.5 3:.5 3 1 2:1.5 1:.5 2 6 5:1.5 3:.5 3 5 6:3
       8 5:1.5 3:.5 3 1 2:1.5 1:.5 2 3:.5 2:.5 1:1.5 6:.5 6 5 1:3`
    ),
  },
  {
    id: "edo-lullaby",
    name: { en: "Edo Lullaby (Japan)", fr: "Berceuse d’Edo (Japon)" },
    scale: "major",
    tune: tuneOf(
      560,
      `6:2 6 5:1.5 6:.5 8 6 5:1.5 3:.5 5 8 6 5:4
       1:2 2 1:1.5 2:.5 3 6 5:1.5 1:.5 2 3 1 2`
    ),
  },
  {
    id: "greensleeves",
    name: { en: "Greensleeves", fr: "Greensleeves" },
    scale: "major",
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
    scale: "major",
    tune: tuneOf(
      560,
      `3:.5 3:.5 3 3:.5 3:.5 3 3:.5 5:.5 1:.75 2:.25 3:2
       4:.5 4:.5 4:.75 4:.25 4:.5 3:.5 3:.5 3:.25 3:.25 5:.5 5:.5 4:.5 2:.5 1`
    ),
  },
  {
    id: "joy-to-the-world",
    name: { en: "Joy to the World", fr: "Joy to the World" },
    scale: "major",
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
    id: "katibim",
    name: {
      en: "Üsküdar’a Gider İken (Turkey)",
      fr: "Üsküdar’a Gider İken (Turquie)",
    },
    scale: "natural-minor",
    tune: tuneOf(
      625,
      `1:.75 5:.25 5:.5 5:.5 6:.25 5:.25 6:.25 7:.25 5:.5 5:.5
       4:.75 4:.25 3:.5 4:.5 5:.25 6:.25 5:.25 4:.25 3:.25 2:.25 1:.5
       1:.75 2:.25 3:.5 4:.5 5:.25 6:.25 5:.25 4:.25 3:.25 2:.25 1:.5
       2:.25 4:.25 3:.25 2:.25 2:.25 1:.5 1:.25 2:2
       1:.75 2:.25 3:.5 4:.5 5:.25 6:.25 5:.25 4:.25 3:.25 2:.25 1:.5
       2:.25 4:.25 3:.25 2:.25 2:.25 1:.25 1:.5 1`
    ),
  },
  {
    id: "lamma-bada",
    name: { en: "Lamma Bada (Arab world)", fr: "Lamma Bada (Monde arabe)" },
    scale: "hijaz",
    tune: tuneOf(
      450,
      `1 4:2 5:.5 6:.5 7:.5 6:.5 6:.5 5:.5 5:.5 4:.5 4:.5 3:.5 4:2 1
       4:2 5:.5 6:.5 7:.5 6:.5 6:.5 5:.5 5:.5 4:.5 4:.5 3:.5 4:2 5:.5 6:.5
       7:2 8 6:1.5 5:.5 5:.5 4:.5 4:.5 3:.5 4:2 5
       3:2 4 2:1.5 1:.5 2:.5 1:.5 2:.5 3:.5 1:2 8
       7:2 8 6:1.5 5:.5 5:.5 4:.5 4:.5 3:.5 4:2`
    ),
  },
  {
    id: "mo-li-hua",
    name: { en: "Jasmine Flower (China)", fr: "Fleur de jasmin (Chine)" },
    scale: "major",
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
    scale: "major",
    tune: tuneOf(
      420,
      `3 3 4 5 5 4 3 2 1 1 2 3 3:1.5 2:.5 2:2
       3 3 4 5 5 4 3 2 1 1 2 3 2:1.5 1:.5 1:2`
    ),
  },
  {
    id: "sarika-keo",
    name: { en: "Sarika Keo (Cambodia)", fr: "Sarika Keo (Cambodge)" },
    scale: "major",
    tune: tuneOf(
      600,
      `6:.25 6:.25 1:.5 2:.5 4 5:.5 6:.5 1 6:.5 5:.5 4:.5 2:.5 4:.75 4:.25 4:.5
       6:.25 6:.25 1:.5 2:.5 4 5:.5 6:.5 1 6:.5 5:.5 4:.5 2:.5 4:.75 4:.25 4:.5
       5:.5 5:.5 6:.5 5 6:.5 1:.5 2:.5 5:.5 3:.5 2:.5
       1 4 1 2:.75 4:.25 4 4 1 2:.75 4:.25 4:2.5`
    ),
  },
  {
    id: "suliram",
    name: { en: "Suliram (Indonesia)", fr: "Suliram (Indonésie)" },
    scale: "major",
    tune: tuneOf(
      500,
      `1 2 3:2 4:.5 5:.5 4:.5 3:.5 2 2 2 3:.5 4:.5 5:2 6:.5 4 6:.5 5:3
       6:.5 7:.5 8:1.5 6:.5 5:.5 6:.5 4:.5 5:.5 3:.25 2:.25 1:2
       5:.5 5:.5 5:.5 7:.5 6 5:.5 4:.5 3:.5 4:.5 2:.5 1:2`
    ),
  },
  {
    id: "trong-com",
    name: { en: "Trống Cơm (Vietnam)", fr: "Trống Cơm (Viêt Nam)" },
    scale: "major",
    tune: tuneOf(
      420,
      `1 1 4 4 4:.5 1:.5 1:1.5 1:.5 1 4
       4 4:.5 4:.5 1 1 1 4:.5 4:.5 1 1 1:3 4
       4:1.5 5:.5 4 4:.5 5:.5 6 6:.5 6:.5 1 2
       1 2 1:.5 2:.5 1:.5 2:.5 4 4:.5 4:.5 2:.5 1:.5 2:.5 4:.5
       1 1:.5 2:.5 4 2:.5 1:.5 1:2.5 1 1:.5
       4 4:.5 4:.5 1:.5 2:.5 1:.5 2:.5 4:2`
    ),
  },
  {
    id: "twinkle",
    name: {
      en: "Twinkle, Twinkle, Little Star",
      fr: "Ah ! vous dirai-je, maman",
    },
    scale: "major",
    tune: tuneOf(420, "1 1 5 5 6 6 5:2 4 4 3 3 2 2 1"),
  },
] as const satisfies readonly Sample[];

export type SampleId = (typeof SAMPLES)[number]["id"];

export const sampleOf = (id: SampleId): Sample =>
  SAMPLES.find((sample) => sample.id === id) ?? SAMPLES[0];
