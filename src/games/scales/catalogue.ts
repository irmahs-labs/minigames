import type { Language } from "../../lib/language";

type Label = Record<Language, string>;

/** Where a scale comes from: a country, or a region that shares its music. */
export const COUNTRIES = [
  { id: "western", name: { en: "Western", fr: "Occident" } },
  { id: "china", name: { en: "China", fr: "Chine" } },
  { id: "japan", name: { en: "Japan", fr: "Japon" } },
  { id: "korea", name: { en: "Korea", fr: "Corée" } },
  { id: "cambodia", name: { en: "Cambodia", fr: "Cambodge" } },
  { id: "thailand", name: { en: "Thailand", fr: "Thaïlande" } },
  { id: "laos", name: { en: "Laos", fr: "Laos" } },
  { id: "vietnam", name: { en: "Vietnam", fr: "Viêt Nam" } },
  { id: "myanmar", name: { en: "Myanmar", fr: "Birmanie" } },
  { id: "indonesia", name: { en: "Indonesia", fr: "Indonésie" } },
  { id: "india", name: { en: "India", fr: "Inde" } },
  { id: "iran", name: { en: "Iran", fr: "Iran" } },
  { id: "turkey", name: { en: "Turkey", fr: "Turquie" } },
  { id: "arab", name: { en: "Arab world", fr: "Monde arabe" } },
  { id: "egypt", name: { en: "Egypt", fr: "Égypte" } },
  { id: "ethiopia", name: { en: "Ethiopia", fr: "Éthiopie" } },
  { id: "uganda", name: { en: "Uganda", fr: "Ouganda" } },
  { id: "greece", name: { en: "Greece", fr: "Grèce" } },
  { id: "ukraine", name: { en: "Ukraine", fr: "Ukraine" } },
  { id: "hungary", name: { en: "Hungary", fr: "Hongrie" } },
  { id: "spain", name: { en: "Spain", fr: "Espagne" } },
  { id: "scotland", name: { en: "Scotland", fr: "Écosse" } },
] as const satisfies readonly { id: string; name: Label }[];

export type CountryId = (typeof COUNTRIES)[number]["id"];

/**
 * How high a scale sits one of the eight notes, in semitones above the low
 * do: 2.31 is 231 cents. Null for a note it leaves out, and two heights for
 * a name it uses twice (mi♭ and mi), low then high.
 */
export type Step = number | null | readonly [number, number];

export interface Scale {
  id: string;
  country: CountryId;
  name: Label;
  /** What it is, in a line. */
  about: Label;
  /** Its own names for the notes, when it doesn't say do re mi. */
  names?: readonly string[];
  /** Its do, re, mi, fa, sol, la, ti and high do. */
  steps: readonly Step[];
}

/** India's names for the eight notes. */
const SARGAM = ["sa", "re", "ga", "ma", "pa", "dha", "ni", "sa"] as const;

/** Seven steps of the same size to the octave, 171 cents each. */
const SEVEN_EQUAL = [
  0,
  12 / 7,
  24 / 7,
  36 / 7,
  48 / 7,
  60 / 7,
  72 / 7,
  12,
] as const;

/**
 * Every scale, by country, the first of each the one it opens on.
 *
 * Scales played in piano tuning are checked against Tonal's dictionary in
 * the tests. The rest, by where their numbers come from:
 * - Cambodia, the two scales Sam-Ang Sam gives in "Musical Instruments of
 *   Cambodia" (National Museum of Ethnology, Osaka, 2002, pp. 6-11), who
 *   doubts the seven equal steps of the UNESCO recordings' notes;
 * - Thailand, Ellis's and Morton's seven equal steps, as doubted (Garzoli,
 *   2015); most pieces on 1 2 3 5 6 (seasite.niu.edu);
 * - Laos, the khaen's modes (Terry Miller), A C D E G and G A C D E;
 * - the maqamat, in quarter tones, as maqamworld.com builds them;
 * - the makamlar, in commas, 53 to the octave: Rast 9 8 5 9 9 8 5, Uşşak
 *   8 5 9 9 4 9 9, Hicaz 5 12 5 9 8 5 9 (Arel, Ezgi and Uzdilek);
 * - limo salabuan, the c d e f a that Adam (1986) gives as an approximation;
 * - and measured or notated tunings from the Scala archive
 *   (huygens-fokker.org/scala), by their names there: slendro_av, the average
 *   of 30 gamelans (Surjodiningrat, 1993), pelog_av, the average of 39
 *   (Kunst, 1949), bem and barang being its notes 1 2 3 5 6 and 2 3 5 6 7,
 *   sur_degung, selisir3, tranh, ho_mai_nhi, vong, burma3, chahargah2,
 *   segah2, xylophone3, savas_diat, savas_chrom and scotbag4.
 */
export const SCALES = [
  {
    about: {
      en: "The do re mi everyone knows, and the one to compare with.",
      fr: "Le do ré mi que tout le monde connaît, et la référence pour comparer.",
    },
    country: "western",
    id: "major",
    name: { en: "Major", fr: "Majeure" },
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Darker and sadder than major.",
      fr: "Plus sombre et plus triste que la majeure.",
    },
    country: "western",
    id: "natural-minor",
    name: { en: "Natural minor", fr: "Mineure naturelle" },
    steps: [0, 2, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Natural minor, with a high seventh note that pulls hard to the last do.",
      fr: "La mineure naturelle, avec une septième note haute qui tire vers le dernier do.",
    },
    country: "western",
    id: "harmonic-minor",
    name: { en: "Harmonic minor", fr: "Mineure harmonique" },
    steps: [0, 2, 3, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "Starts out minor, ends like major.",
      fr: "Commence en mineur, finit comme la majeure.",
    },
    country: "western",
    id: "melodic-minor",
    name: { en: "Melodic minor", fr: "Mineure mélodique" },
    steps: [0, 2, 3, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Natural minor without its la, so it fits minor and Dorian alike.",
      fr: "La mineure naturelle sans son la : elle va aussi bien avec le mineur qu’avec le dorien.",
    },
    country: "western",
    id: "minor-hexatonic",
    name: { en: "Minor hexatonic", fr: "Hexatonique mineure" },
    steps: [0, 2, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "Minor with a lighter step in it, heard in folk songs and jazz.",
      fr: "Du mineur en plus léger, courant dans le folk et le jazz.",
    },
    country: "western",
    id: "dorian",
    name: { en: "Dorian", fr: "Dorien" },
    steps: [0, 2, 3, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "Minor, and tense from its second note.",
      fr: "Du mineur, tendu dès la deuxième note.",
    },
    country: "western",
    id: "phrygian",
    name: { en: "Phrygian", fr: "Phrygien" },
    steps: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Major with one raised note: dreamy, floating.",
      fr: "La majeure avec une note plus haute : rêveur, flottant.",
    },
    country: "western",
    id: "lydian",
    name: { en: "Lydian", fr: "Lydien" },
    steps: [0, 2, 4, 6, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Major with one lowered note: relaxed, at home in blues and rock.",
      fr: "La majeure avec une note plus basse : détendu, chez lui dans le blues et le rock.",
    },
    country: "western",
    id: "mixolydian",
    name: { en: "Mixolydian", fr: "Mixolydien" },
    steps: [0, 2, 4, 5, 7, 9, 10, 12],
  },
  {
    about: {
      en: "The most unsettled mode: even its sol is lowered.",
      fr: "Le mode le plus instable : même son sol est abaissé.",
    },
    country: "western",
    id: "locrian",
    name: { en: "Locrian", fr: "Locrien" },
    steps: [0, 1, 3, 5, 6, 8, 10, 12],
  },
  {
    about: {
      en: "Mixolydian with both tis, so jazz players land on the beat.",
      fr: "Le mixolydien avec ses deux si, pour que les jazzmen retombent sur le temps.",
    },
    country: "western",
    id: "bebop",
    name: { en: "Bebop", fr: "Bebop" },
    steps: [0, 2, 4, 5, 7, 9, [10, 11], 12],
  },
  {
    about: {
      en: "A whole step, a half step, and again: it never settles anywhere.",
      fr: "Un ton, un demi-ton, et on recommence : elle ne se pose jamais.",
    },
    country: "western",
    id: "whole-half",
    name: { en: "Whole–half", fr: "Ton–demi-ton" },
    steps: [0, 2, 3, 5, 6, [8, 9], 11, 12],
  },
  {
    about: {
      en: "The same pattern begun on the half step, tenser from the start.",
      fr: "Le même motif, commencé par le demi-ton : plus tendu dès le début.",
    },
    country: "western",
    id: "half-whole",
    name: { en: "Half–whole", fr: "Demi-ton–ton" },
    steps: [0, 1, [3, 4], 6, 7, 9, 10, 12],
  },
  {
    about: {
      en: "Five notes and a sixth, the blue note, squeezed in just before sol.",
      fr: "Cinq notes et une sixième, la blue note, glissée juste avant le sol.",
    },
    country: "western",
    id: "blues",
    name: { en: "Blues", fr: "Blues" },
    steps: [0, null, 3, 5, [6, 7], null, 10, 12],
  },
  {
    about: {
      en: "The sunnier blues: its blue note slides up into mi.",
      fr: "Le blues côté soleil : sa blue note glisse vers le mi.",
    },
    country: "western",
    id: "major-blues",
    name: { en: "Major blues", fr: "Blues majeure" },
    steps: [0, 2, [3, 4], null, 7, 9, null, 12],
  },
  {
    about: {
      en: "Six equal steps, with nowhere to land: the sound of a dream in films.",
      fr: "Six pas égaux, sans point d’arrivée : le son du rêve au cinéma.",
    },
    country: "western",
    id: "whole-tone",
    name: { en: "Whole tone", fr: "Par tons" },
    steps: [0, 2, 4, 6, null, 8, 10, 12],
  },
  {
    about: {
      en: "Do re mi sol la: open, with nothing that clashes. The first of China’s five modes.",
      fr: "Do ré mi sol la : ouvert, sans rien qui frotte. Le premier des cinq modes chinois.",
    },
    country: "china",
    id: "gong",
    name: { en: "Gong diao", fr: "Gong diao" },
    steps: [0, 2, 4, null, 7, 9, null, 12],
  },
  {
    about: {
      en: "Gong’s notes begun on their second, shang.",
      fr: "Les notes du gong, en partant de la deuxième, shang.",
    },
    country: "china",
    id: "shang",
    name: { en: "Shang diao", fr: "Shang diao" },
    steps: [0, 2, null, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "Gong’s notes begun on their third, jue. The rarest: it has no sol.",
      fr: "Les notes du gong, en partant de la troisième, jue. Le plus rare : il n’a pas de sol.",
    },
    country: "china",
    id: "jue",
    name: { en: "Jue diao", fr: "Jue diao" },
    steps: [0, null, 3, 5, null, 8, 10, 12],
  },
  {
    about: {
      en: "Gong’s notes begun on their fourth, zhi. Bright, with no mi.",
      fr: "Les notes du gong, en partant de la quatrième, zhi. Clair, et sans mi.",
    },
    country: "china",
    id: "zhi",
    name: { en: "Zhi diao", fr: "Zhi diao" },
    steps: [0, 2, null, 5, 7, 9, null, 12],
  },
  {
    about: {
      en: "Gong’s notes begun on their fifth, yu. The most minor of the five.",
      fr: "Les notes du gong, en partant de la cinquième, yu. Le plus mineur des cinq.",
    },
    country: "china",
    id: "yu",
    name: { en: "Yu diao", fr: "Yu diao" },
    steps: [0, null, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "The scale of koto and shamisen music from the cities.",
      fr: "La gamme du koto et du shamisen, la musique des villes.",
    },
    country: "japan",
    id: "miyako-bushi",
    name: { en: "Miyako-bushi", fr: "Miyako-bushi" },
    steps: [0, 1, null, 5, 7, 8, null, 12],
  },
  {
    about: {
      en: "Miyako-bushi with its fifth note raised to a ti♭.",
      fr: "Le miyako-bushi, sa cinquième note montée au si♭.",
    },
    country: "japan",
    id: "insen",
    name: { en: "Insen", fr: "Insen" },
    steps: [0, 1, null, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "A tuning of the koto’s strings, played as a scale.",
      fr: "Un accord des cordes du koto, joué comme une gamme.",
    },
    country: "japan",
    id: "hirajoshi",
    name: { en: "Hirajōshi", fr: "Hirajōshi" },
    steps: [0, 2, 3, null, 7, 8, null, 12],
  },
  {
    about: {
      en: "The scale of folk songs, min’yō in Japanese.",
      fr: "La gamme des chants populaires, min’yō en japonais.",
    },
    country: "japan",
    id: "minyo",
    name: { en: "Min’yō", fr: "Min’yō" },
    steps: [0, null, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "Okinawa’s islands: a sunny major without its la.",
      fr: "Les îles d’Okinawa : une majeure ensoleillée, sans son la.",
    },
    country: "japan",
    id: "ryukyu",
    name: { en: "Ryukyu hexatonic", fr: "Ryukyu hexatonique" },
    steps: [0, 2, 4, 5, 7, null, 11, 12],
  },
  {
    about: {
      en: "The darkest of the koto’s tunings: even its sol is lowered.",
      fr: "Le plus sombre des accords du koto : même son sol est abaissé.",
    },
    country: "japan",
    id: "iwato",
    name: { en: "Iwato", fr: "Iwato" },
    steps: [0, 1, null, 5, 6, null, 10, 12],
  },
  {
    about: {
      en: "The sorrowful mode, for laments. Singers bend its notes as much as they sing them.",
      fr: "Le mode triste, celui des lamentations. On y plie les notes autant qu’on les chante.",
    },
    country: "korea",
    id: "gyemyeonjo",
    name: { en: "Gyemyeonjo", fr: "Gyemyeonjo" },
    steps: [0, null, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "The vigorous one, bold where gyemyeonjo weeps.",
      fr: "Le mode vigoureux, fier là où le gyemyeonjo pleure.",
    },
    country: "korea",
    id: "ujo",
    name: { en: "Ujo", fr: "Ujo" },
    steps: [0, 2, null, 5, 7, 9, null, 12],
  },
  {
    about: {
      en: "The five notes of the pinpeat, the orchestra of the royal ballet and the temples, and of mohori. Every orchestra has a tuning of its own.",
      fr: "Les cinq notes du pinpeat, l’orchestre du ballet royal et des temples, et du mohori. Chaque orchestre a son propre accord.",
    },
    country: "cambodia",
    id: "pinpeat",
    name: { en: "Pinpeat", fr: "Pinpeat" },
    steps: [0, 2, 4, null, 7, 9, null, 12],
  },
  {
    about: {
      en: "The seven notes of arakk, music for the spirits, and of kar, for weddings. Sung more freely than a piano can play.",
      fr: "Les sept notes de l’arakk, la musique des esprits, et du kar, celle des mariages. Chantées plus librement qu’un piano ne peut les jouer.",
    },
    country: "cambodia",
    id: "arakk-kar",
    name: { en: "Arakk and kar", fr: "Arakk et kar" },
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "How books often describe Khmer tuning. A fretted instrument measured there matches it, but the Khmer musician Sam-Ang Sam says nobody sings this way.",
      fr: "Ce que les livres disent souvent de l’accord khmer. Un instrument à frettes mesuré là-bas le confirme, mais le musicien khmer Sam-Ang Sam assure que personne ne chante ainsi.",
    },
    country: "cambodia",
    id: "khmer-equal",
    name: { en: "Seven equal steps", fr: "Sept pas égaux" },
    steps: SEVEN_EQUAL,
  },
  {
    about: {
      en: "The theory of Thai classical tuning: seven steps, all the same size. Real instruments only come near it.",
      fr: "La théorie de l’accord classique thaï : sept pas, tous de la même taille. Les vrais instruments ne font que s’en approcher.",
    },
    country: "thailand",
    id: "thai-equal",
    name: { en: "Seven equal steps", fr: "Sept pas égaux" },
    steps: SEVEN_EQUAL,
  },
  {
    about: {
      en: "Notes 1 2 3 5 6 of the seven, which most Thai pieces are built on.",
      fr: "Les notes 1 2 3 5 6 parmi les sept, la base de la plupart des morceaux thaïs.",
    },
    country: "thailand",
    id: "thai-pentatonic",
    name: { en: "Thai pentatonic", fr: "Pentatonique thaïe" },
    steps: [0, 12 / 7, 24 / 7, null, 48 / 7, 60 / 7, null, 12],
  },
  {
    about: {
      en: "A mode of the khaen, the bamboo mouth organ that is the sound of Laos.",
      fr: "Un mode du khène, l’orgue à bouche en bambou, le son même du Laos.",
    },
    country: "laos",
    id: "lai-yai",
    name: { en: "Lai yai", fr: "Lai yai" },
    steps: [0, null, 3, 5, 7, null, 10, 12],
  },
  {
    about: {
      en: "The brighter khaen mode, called the father of them all.",
      fr: "Le mode plus lumineux du khène, dit le père de tous les autres.",
    },
    country: "laos",
    id: "lai-sutsanaen",
    name: { en: "Lai sutsanaen", fr: "Lai sutsanaen" },
    steps: [0, 2, null, 5, 7, 9, null, 12],
  },
  {
    about: {
      en: "The cheerful mode, as tuned on the đàn tranh, the sixteen-string zither.",
      fr: "Le mode joyeux, tel qu’on l’accorde sur le đàn tranh, la cithare à seize cordes.",
    },
    country: "vietnam",
    id: "bac",
    name: { en: "Bắc", fr: "Bắc" },
    steps: [0, 1.82, null, 4.98, 7.02, 8.84, null, 12],
  },
  {
    about: {
      en: "The wistful mode of Huế, the old capital: two of Bắc’s notes, a little lower.",
      fr: "Le mode mélancolique de Huế, l’ancienne capitale : deux notes du Bắc, un peu plus basses.",
    },
    country: "vietnam",
    id: "nam-hue",
    name: { en: "Nam (Huế)", fr: "Nam (Huế)" },
    steps: [0, 1.65, null, 4.98, 7.02, 8.67, null, 12],
  },
  {
    about: {
      en: "A song of longing from the south, the heart of its theatre, cải lương.",
      fr: "Un chant de nostalgie du sud, au cœur de son théâtre, le cải lương.",
    },
    country: "vietnam",
    id: "vong-co",
    name: { en: "Vọng cổ", fr: "Vọng cổ" },
    steps: [0, 1.65, 3.74, 5.2, 7.02, 8.67, 10.38, 12],
  },
  {
    about: {
      en: "Seven notes nearly evenly spaced, as Erich von Hornbostel measured them.",
      fr: "Sept notes presque à égale distance, telles qu’Erich von Hornbostel les a mesurées.",
    },
    country: "myanmar",
    id: "burmese",
    name: { en: "Burmese", fr: "Birmane" },
    steps: [0, 1.65, 3.36, 5.06, 6.88, 8.59, 10.37, 12],
  },
  {
    about: {
      en: "Java and Bali: five notes almost evenly spaced, which no piano can play. This is the average of 30 Javanese gamelans.",
      fr: "Java et Bali : cinq notes presque à égale distance, qu’aucun piano ne peut jouer. Voici la moyenne de 30 gamelans javanais.",
    },
    country: "indonesia",
    id: "slendro",
    name: { en: "Slendro", fr: "Slendro" },
    steps: [0, 2.31, null, 4.74, 7.17, 9.55, null, 12],
  },
  {
    about: {
      en: "The gamelan’s other tuning, with all its seven notes, small steps and wide. This is the average of 39 Javanese gamelans.",
      fr: "L’autre accord du gamelan, avec ses sept notes, petits pas et grands sauts. Voici la moyenne de 39 gamelans javanais.",
    },
    country: "indonesia",
    id: "pelog",
    name: { en: "Pelog", fr: "Pelog" },
    steps: [0, 1.2, 2.7, 5.4, 6.7, 7.85, 9.5, 12],
  },
  {
    about: {
      en: "Pelog’s notes 1 2 3 5 6, the five that many Javanese pieces keep to.",
      fr: "Les notes 1 2 3 5 6 du pelog, celles de bien des pièces javanaises.",
    },
    country: "indonesia",
    id: "pelog-bem",
    name: { en: "Pelog bem", fr: "Pelog bem" },
    steps: [0, 1.2, 2.7, null, 6.7, 7.85, null, 12],
  },
  {
    about: {
      en: "Pelog’s notes 2 3 5 6 7, begun on 2.",
      fr: "Les notes 2 3 5 6 7 du pelog, en partant du 2.",
    },
    country: "indonesia",
    id: "pelog-barang",
    name: { en: "Pelog barang", fr: "Pelog barang" },
    steps: [0, 1.5, null, 5.5, 6.65, 8.3, null, 12],
  },
  {
    about: {
      en: "Pelog bem moved to the nearest piano keys. Compare the two to hear what is lost.",
      fr: "Le pelog bem ramené aux touches du piano. Comparez les deux pour entendre ce qui se perd.",
    },
    country: "indonesia",
    id: "pelog-pentatonic",
    name: { en: "Pelog pentatonic", fr: "Pelog pentatonique" },
    steps: [0, 1, 3, null, 7, 8, null, 12],
  },
  {
    about: {
      en: "West Java’s own pelog, played by the gamelan degung of the Sundanese.",
      fr: "Le pelog de l’ouest de Java, joué par le gamelan degung des Sundanais.",
    },
    country: "indonesia",
    id: "degung",
    name: { en: "Degung", fr: "Degung" },
    steps: [0, null, 3.6, 4.8, 7.2, null, 10.8, 12],
  },
  {
    about: {
      en: "The five-note voice of the Minangkabau’s talempong gongs, in West Sumatra. Tuned by ear, each village its own way, so this is only close.",
      fr: "La voix à cinq notes des gongs talempong des Minangkabau, à l’ouest de Sumatra. Accordés à l’oreille, chaque village à sa façon : ce n’est qu’approchant.",
    },
    country: "indonesia",
    id: "limo-salabuan",
    name: { en: "Limo salabuan", fr: "Limo salabuan" },
    steps: [0, 2, 4, 5, null, 9, null, 12],
  },
  {
    about: {
      en: "Bali’s bright bronze: the gong orchestra of Peliatan, measured by Colin McPhee.",
      fr: "Le bronze éclatant de Bali : l’orchestre de gongs de Peliatan, mesuré par Colin McPhee.",
    },
    country: "indonesia",
    id: "selisir",
    name: { en: "Pelog selisir (Bali)", fr: "Pelog selisir (Bali)" },
    steps: [0, 1.48, 2.69, null, 6.39, 7.63, null, 12],
  },
  {
    about: {
      en: "The same notes as Western major, under their Indian names.",
      fr: "Les mêmes notes que la majeure occidentale, sous leurs noms indiens.",
    },
    country: "india",
    id: "bilawal",
    name: { en: "Bilawal", fr: "Bilawal" },
    names: SARGAM,
    steps: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    about: {
      en: "Four of its notes lowered. Often the last raag of a concert.",
      fr: "Quatre de ses notes abaissées. Souvent le dernier raga d’un concert.",
    },
    country: "india",
    id: "bhairavi",
    name: { en: "Raag Bhairavi", fr: "Raga Bhairavi" },
    names: SARGAM,
    steps: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "A raag of the early morning, solemn. Not Bhairavi, for all its name.",
      fr: "Un raga du petit matin, solennel. À ne pas confondre avec Bhairavi.",
    },
    country: "india",
    id: "bhairav",
    name: { en: "Raag Bhairav", fr: "Raga Bhairav" },
    names: SARGAM,
    steps: [0, 1, 4, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "A morning raga of the south: Bhairav without its ma and ni.",
      fr: "Un raga du matin, du sud : Bhairav sans son ma ni son ni.",
    },
    country: "india",
    id: "revagupti",
    name: { en: "Revagupti", fr: "Revagupti" },
    names: SARGAM,
    steps: [0, 1, 4, null, 7, 8, null, 12],
  },
  {
    about: {
      en: "An evening raag, often the first one learnt: its ma is raised.",
      fr: "Un raga du soir, souvent le premier qu’on apprend : son ma est haussé.",
    },
    country: "india",
    id: "yaman",
    name: { en: "Raag Yaman", fr: "Raga Yaman" },
    names: SARGAM,
    steps: [0, 2, 4, 6, 7, 9, 11, 12],
  },
  {
    about: {
      en: "A late-morning raag, full of longing.",
      fr: "Un raga de fin de matinée, plein de langueur.",
    },
    country: "india",
    id: "todi",
    name: { en: "Raag Todi", fr: "Raga Todi" },
    names: SARGAM,
    steps: [0, 1, 3, 6, 7, 8, 11, 12],
  },
  {
    about: {
      en: "A raag for past midnight, with no re and no pa.",
      fr: "Un raga d’après minuit, sans ré ni pa.",
    },
    country: "india",
    id: "malkauns",
    name: { en: "Raag Malkauns", fr: "Raga Malkauns" },
    names: SARGAM,
    steps: [0, null, 3, 5, null, 8, 10, 12],
  },
  {
    about: {
      en: "A raag of sunset, with both its mas.",
      fr: "Un raga du coucher du soleil, avec ses deux ma.",
    },
    country: "india",
    id: "purvi",
    name: { en: "Raag Purvi", fr: "Raga Purvi" },
    names: SARGAM,
    steps: [0, 1, 4, [5, 6], 7, 8, 11, 12],
  },
  {
    about: {
      en: "Heroic, and played at weddings: wide leaps between notes no piano has.",
      fr: "Héroïque, et joué aux mariages : de grands sauts entre des notes qu’aucun piano n’a.",
    },
    country: "iran",
    id: "chahargah",
    name: { en: "Dastgah Chahargah", fr: "Dastgah Tchahargah" },
    steps: [0, 1.4, 3.9, 4.98, 7.02, 8.4, 11, 12],
  },
  {
    about: {
      en: "Tender, its mi and la between major and minor.",
      fr: "Tendre, le mi et le la entre majeur et mineur.",
    },
    country: "iran",
    id: "segah",
    name: { en: "Dastgah Segah", fr: "Dastgah Segah" },
    steps: [0, 2, 3.4, 5, 7, 8.4, 10, 12],
  },
  {
    about: {
      en: "Turkey’s Rast: its mi sits higher than the Arab one’s, almost major.",
      fr: "Le Rast turc : son mi est plus haut que celui des Arabes, presque majeur.",
    },
    country: "turkey",
    id: "turkish-rast",
    name: { en: "Rast makam", fr: "Makam Rast" },
    steps: [0, 2.04, 3.85, 4.98, 7.02, 9.06, 10.87, 12],
  },
  {
    about: {
      en: "The lovers’ makam. In theory; players bend its re lower.",
      fr: "Le makam des amoureux. En théorie : les musiciens jouent son ré plus bas.",
    },
    country: "turkey",
    id: "ussak",
    name: { en: "Uşşak makam", fr: "Makam Uşşak" },
    steps: [0, 1.81, 2.94, 4.98, 7.02, 7.92, 9.96, 12],
  },
  {
    about: {
      en: "Hijaz the Turkish way, its leap a little narrower and its la high.",
      fr: "Le Hijaz à la turque, au saut un peu plus étroit et au la haut.",
    },
    country: "turkey",
    id: "turkish-hicaz",
    name: { en: "Hicaz makam", fr: "Makam Hicaz" },
    steps: [0, 1.13, 3.85, 4.98, 7.02, 8.83, 9.96, 12],
  },
  {
    about: {
      en: "Its re is only half lowered: a quarter tone, between two piano keys.",
      fr: "Son ré n’est abaissé qu’à moitié : un quart de ton, entre deux touches de piano.",
    },
    country: "arab",
    id: "bayati",
    name: { en: "Maqam Bayati", fr: "Maqam Bayati" },
    steps: [0, 1.5, 3, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Bayati begun from the high do, its la half lowered on the way up.",
      fr: "Bayati, commencé par le do aigu, son la à demi abaissé en montant.",
    },
    country: "arab",
    id: "muhayyar",
    name: { en: "Maqam Muhayyar", fr: "Maqam Muhayyar" },
    steps: [0, 1.5, 3, 5, 7, 8.5, 10, 12],
  },
  {
    about: {
      en: "Major with its mi and ti half lowered, neither major nor minor.",
      fr: "La majeure, mi et si à demi abaissés : ni majeur ni mineur.",
    },
    country: "arab",
    id: "rast",
    name: { en: "Maqam Rast", fr: "Maqam Rast" },
    steps: [0, 2, 3.5, 5, 7, 9, 10.5, 12],
  },
  {
    about: {
      en: "A wide leap from re♭ to mi: the sound many people think of as Arabic.",
      fr: "Un grand saut du ré♭ au mi : le son que beaucoup associent à la musique arabe.",
    },
    country: "arab",
    id: "hijaz",
    name: { en: "Maqam Hijaz", fr: "Maqam Hijaz" },
    steps: [0, 1, 4, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "What songs and films play for ancient Egypt. Nobody knows how its real music sounded.",
      fr: "Ce que chansons et films jouent pour l’Égypte antique. Personne ne sait comment sonnait sa vraie musique.",
    },
    country: "egypt",
    id: "egyptian",
    name: { en: "Pharaonic", fr: "Pharaonique" },
    steps: [0, 1, 4, 5, 7, 8, 11, 12],
  },
  {
    about: {
      en: "One of Ethiopia’s four main scales, the qenet.",
      fr: "L’une des quatre grandes gammes éthiopiennes, les qenet.",
    },
    country: "ethiopia",
    id: "ambassel",
    name: { en: "Ambassel", fr: "Ambassel" },
    steps: [0, 1, null, 5, 7, 8, null, 12],
  },
  {
    about: {
      en: "Memory, longing: the name of the scale and of the songs sung in it.",
      fr: "Souvenir, nostalgie : le nom de la gamme, et des chansons qu’on y chante.",
    },
    country: "ethiopia",
    id: "tizita",
    name: { en: "Tizita", fr: "Tizita" },
    steps: [0, 2, 4, null, 7, 9, null, 12],
  },
  {
    about: {
      en: "A log xylophone of the Banyoro, as it was measured.",
      fr: "Un xylophone de rondins des Banyoro, tel qu’il a été mesuré.",
    },
    country: "uganda",
    id: "banyoro",
    name: { en: "Banyoro xylophone", fr: "Xylophone banyoro" },
    steps: [0, 1.93, null, 4.94, 7.02, 9.09, null, 12],
  },
  {
    about: {
      en: "Orthodox church chant, its re and la a shade under the piano’s.",
      fr: "Le chant de l’Église orthodoxe, son ré et son la un rien sous ceux du piano.",
    },
    country: "greece",
    id: "byzantine-diatonic",
    name: { en: "Byzantine diatonic", fr: "Byzantine diatonique" },
    steps: [0, 1.67, 3, 5, 7, 8.67, 10, 12],
  },
  {
    about: {
      en: "The chant’s softer, more eastern colour.",
      fr: "La couleur plus douce, plus orientale, de ce chant.",
    },
    country: "greece",
    id: "byzantine-chromatic",
    name: { en: "Byzantine chromatic", fr: "Byzantine chromatique" },
    steps: [0, 1.33, 3.67, 5, 7, 8.33, 10.67, 12],
  },
  {
    about: {
      en: "Dorian with a raised fa, in Ukrainian ballads, klezmer and Romanian dances.",
      fr: "Le dorien au fa haussé, dans les ballades ukrainiennes, le klezmer et les danses roumaines.",
    },
    country: "ukraine",
    id: "ukrainian-dorian",
    name: { en: "Ukrainian Dorian", fr: "Dorien ukrainien" },
    steps: [0, 2, 3, 6, 7, 9, 10, 12],
  },
  {
    about: {
      en: "Harmonic minor with a raised fa: two wide leaps, and the fire Liszt loved.",
      fr: "La mineure harmonique au fa haussé : deux grands sauts, et le feu qu’aimait Liszt.",
    },
    country: "hungary",
    id: "hungarian-minor",
    name: { en: "Hungarian minor", fr: "Mineure hongroise" },
    steps: [0, 2, 3, 6, 7, 8, 11, 12],
  },
  {
    about: {
      en: "The sound of flamenco: Phrygian with a major mi.",
      fr: "La couleur du flamenco : le phrygien, avec un mi majeur.",
    },
    country: "spain",
    id: "spanish-phrygian",
    name: { en: "Spanish Phrygian", fr: "Phrygien espagnol" },
    steps: [0, 1, 4, 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "Phrygian and its Spanish cousin at once, with both their mis.",
      fr: "Le phrygien et son cousin espagnol à la fois, avec leurs deux mi.",
    },
    country: "spain",
    id: "spanish-eight",
    name: { en: "Spanish octatonic", fr: "Octatonique espagnole" },
    steps: [0, 1, [3, 4], 5, 7, 8, 10, 12],
  },
  {
    about: {
      en: "A Highland bagpipe as measured in Edinburgh: its mi, la and ti fall between piano keys.",
      fr: "Une cornemuse des Highlands mesurée à Édimbourg : son mi, son la et son si tombent entre les touches du piano.",
    },
    country: "scotland",
    id: "bagpipe",
    name: { en: "Highland bagpipe", fr: "Cornemuse des Highlands" },
    steps: [0, 1.97, 3.41, 4.95, 7.03, 8.53, 10.09, 12],
  },
] as const satisfies readonly Scale[];

export type ScaleId = (typeof SCALES)[number]["id"];
