import type { Language } from "../../lib/language";

/**
 * The scales, each set against the same eight notes, do to do: Western's,
 * the reference. A scale can sit some of them higher or lower, even by a
 * quarter tone, and can leave some out; what is left is what you hear when
 * you compare two.
 */

type Label = Record<Language, string>;

/** The eight notes by name, low do to high do. French says "si" for ti. */
export const NOTE_NAMES: Record<Language, readonly string[]> = {
  en: ["do", "re", "mi", "fa", "sol", "la", "ti", "do"],
  fr: ["do", "ré", "mi", "fa", "sol", "la", "si", "do"],
};

/** How many keys a scale is set against, whether or not it has them all. */
export const NOTES = 8;

/** The list's two groups: music of the world, and more of the West's. */
export type Group = "world" | "western";

export interface Scale {
  id: string;
  group: Group;
  name: Label;
  /** What it sounds like, in a line. */
  about: Label;
  /** Its own names for the notes, when it doesn't say do re mi. */
  names?: readonly string[];
  /**
   * How many semitones each of the eight notes is above the low do, a half
   * for a quarter tone, or null for a note it leaves out.
   */
  steps: readonly (number | null)[];
}

export const SCALES = [
  {
    about: {
      en: "The do re mi everyone knows, and the one to compare with.",
      fr: "Le do ré mi que tout le monde connaît, et la référence pour comparer.",
    },
    group: "world",
    id: "major",
    name: { en: "Western (major)", fr: "Occidentale (majeure)" },
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Sa re ga ma: Western’s notes under their Indian names.",
      fr: "Sa re ga ma : les notes de l’occidentale, sous leurs noms indiens.",
    },
    group: "world",
    id: "hindi",
    name: { en: "Hindi (Bilawal)", fr: "Hindi (Bilawal)" },
    names: ["sa", "re", "ga", "ma", "pa", "dha", "ni", "sa"],
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Its re is only half lowered: a quarter tone, between two piano keys.",
      fr: "Son ré n’est abaissé qu’à moitié : un quart de ton, entre deux touches de piano.",
    },
    group: "world",
    id: "arabic",
    name: { en: "Arabic (Bayati)", fr: "Arabe (Bayati)" },
    steps: [0, 1.5, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Five notes, without fa or ti: open, with nothing that clashes.",
      fr: "Cinq notes, sans fa ni si : ouverte, sans rien qui frotte.",
    },
    group: "world",
    id: "chinese",
    name: { en: "Chinese (gong)", fr: "Chinoise (gong)" },
    steps: [0, 2, 4, null, 7, 9, null, 12],
  },
  {
    about: {
      en: "Five notes too, without re or la: darker, for sad songs.",
      fr: "Cinq notes aussi, sans ré ni la : plus sombre, pour les chants tristes.",
    },
    group: "world",
    id: "korean",
    name: { en: "Korean (gyemyeonjo)", fr: "Coréenne (gyemyeonjo)" },
    steps: [0, null, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "What songs and films play for ancient Egypt. Nobody knows how its real music sounded.",
      fr: "Ce que chansons et films jouent pour l’Égypte antique. Personne ne sait comment sonnait sa vraie musique.",
    },
    group: "world",
    id: "egyptian",
    name: {
      en: "Egyptian (double harmonic)",
      fr: "Égyptienne (double harmonique)",
    },
    steps: [0, 1, 4, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "Darker and sadder than major.",
      fr: "Plus sombre et plus triste que la majeure.",
    },
    group: "western",
    id: "natural-minor",
    name: { en: "Natural minor", fr: "Mineure naturelle" },
    steps: [0, 2, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Natural minor, with a high seventh note that pulls hard to the last do.",
      fr: "La mineure naturelle, avec une septième note haute qui tire vers le dernier do.",
    },
    group: "western",
    id: "harmonic-minor",
    name: { en: "Harmonic minor", fr: "Mineure harmonique" },
    steps: [0, 2, 3, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "Starts out minor, ends like major.",
      fr: "Commence en mineur, finit comme la majeure.",
    },
    group: "western",
    id: "melodic-minor",
    name: { en: "Melodic minor", fr: "Mineure mélodique" },
    steps: [0, 2, 3, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Minor with a lighter step in it, heard in folk songs and jazz.",
      fr: "Du mineur en plus léger, courant dans le folk et le jazz.",
    },
    group: "western",
    id: "dorian",
    name: { en: "Dorian", fr: "Dorien" },
    steps: [0, 2, 3, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "Tense from its second note, the sound of flamenco.",
      fr: "Tendu dès la deuxième note, la couleur du flamenco.",
    },
    group: "western",
    id: "phrygian",
    name: { en: "Phrygian", fr: "Phrygien" },
    steps: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Major with one raised note: dreamy, floating.",
      fr: "La majeure avec une note plus haute : rêveur, flottant.",
    },
    group: "western",
    id: "lydian",
    name: { en: "Lydian", fr: "Lydien" },
    steps: [0, 2, 4, 6, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Major with one lowered note: relaxed, at home in blues and rock.",
      fr: "La majeure avec une note plus basse : détendu, chez lui dans le blues et le rock.",
    },
    group: "western",
    id: "mixolydian",
    name: { en: "Mixolydian", fr: "Mixolydien" },
    steps: [0, 2, 4, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "The most unsettled one: even its sol is lowered.",
      fr: "Le plus instable : même son sol est abaissé.",
    },
    group: "western",
    id: "locrian",
    name: { en: "Locrian", fr: "Locrien" },
    steps: [0, 1, 3, 5, 6, 8, 10, 12],
  },
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]["id"];

export const SCALE_IDS: readonly ScaleId[] = SCALES.map(({ id }) => id);

const [MAJOR] = SCALES;

export const scaleOf = (id: ScaleId): Scale =>
  SCALES.find((scale) => scale.id === id) ?? MAJOR;

/** Middle C, the low do of every scale, in hertz. */
const LOW_DO = 261.6256;

const SEMITONES_IN_OCTAVE = 12;

/** The names a scale gives the eight notes. */
export const namesOf = (scale: Scale, language: Language): readonly string[] =>
  scale.names ?? NOTE_NAMES[language];

/** Whether a scale has a note; `degree` counts from 0, the low do. */
export const hasNote = (scale: Scale, degree: number): boolean =>
  (scale.steps[degree] ?? null) !== null;

/** How high a scale's note is, in hertz, or null when it leaves it out. */
export const frequencyOf = (scale: Scale, degree: number): number | null => {
  const step = scale.steps[degree] ?? null;

  return step === null ? null : LOW_DO * 2 ** (step / SEMITONES_IN_OCTAVE);
};

export type Accidental = "flat" | "halfFlat" | "sharp" | null;

/** Whether a note sits lower or higher than the reference's of that name. */
export const accidentalOf = (scale: Scale, degree: number): Accidental => {
  const step = scale.steps[degree] ?? null;
  const shift = step === null ? 0 : step - (MAJOR.steps[degree] ?? 0);

  if (shift === 0) {
    return null;
  }

  if (shift > 0) {
    return "sharp";
  }

  return shift === -0.5 ? "halfFlat" : "flat";
};

/**
 * The notes, counted from 0, that two scales do not share: at another
 * height, or in only one of them.
 */
export const differences = (first: Scale, second: Scale): number[] =>
  first.steps.flatMap((step, degree) =>
    step === second.steps[degree] ? [] : [degree]
  );
