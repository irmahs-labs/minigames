import { POWERS, POWER_PROMPTS } from "./draconoid-powers";
import type { Power } from "./draconoid-powers";
import type { Answer, Question, Quiz, QuizResult, Words } from "./quiz";

/**
 * What draconoid are you? The four parts of a draconoid in the Court of
 * Draconia, the dragon realm on Realms (irmahs-labs/realms,
 * src/realms/court-of-draconia/magic.ts, whose words these follow): an
 * element, an affinity, a role and a power.
 *
 * The twelve questions are everyday office life, six answers each, and every
 * answer gives weighted points to every element, affinity and role: 3 to
 * what it is most about, 0 to what it has nothing to do with, and between
 * for the rest. Over them every element is worth 79 points, light and dark
 * 93 each and every role 53, and any element, affinity and role can come
 * out together. Once the element and the affinity are known
 * (after their tiebreaks, if they tie, behind "… one more question"), six
 * more questions choose between that path's three powers (`draconoid-powers.ts`),
 * and a role or a power still tied gets its tiebreak after "… one last
 * question". The answers come in a new order each time. A draconoid reads as
 * "Poison · Artificer · Dark earth".
 */

const words = (en: string, fr: string): Words => ({ en, fr });

type Pair = readonly [en: string, fr: string];

/**
 * A tiebreak: each answer gives 1 point to the result of `ids` in its place.
 * The answers are shuffled when shown, and only the tied results' asked.
 */
const tiebreak = (
  ids: readonly string[],
  [en, fr]: Pair,
  answers: readonly Pair[]
): Question => ({
  answers: answers.map(([answerEn, answerFr], i): Answer => ({
    points: { [ids[i] ?? ""]: 1 },
    text: words(answerEn, answerFr),
  })),
  prompt: words(en, fr),
});

/**
 * The order of an answer's weights: the elements, then light and dark, then
 * the roles.
 */
const WEIGHED = [
  "earth",
  "water",
  "fire",
  "air",
  "light",
  "dark",
  "wayfarer",
  "guardian",
  "artificer",
  "seer",
  "illusionist",
  "summoner",
] as const;

/**
 * An answer's points for every element, affinity and role, 0 to 3 each, as
 * twelve digits in `WEIGHED`'s order, spaced for reading: "3110 02 012000" (the to-do list) is
 * earth 3, water 1, fire 1, air 0, light 0, dark 2, wayfarer 0 and so on.
 */
const weigh = (digits: string) =>
  Object.fromEntries(
    [...digits.replaceAll(" ", "")].map((digit, i) => [
      WEIGHED[i] ?? "",
      Number(digit),
    ])
  );

/**
 * The main questions, from a block of lines split by " | ": a question's
 * prompt in English then French, then each of its answers, its weights (as
 * `weigh` reads them), then its words in English then French; a blank line
 * between questions.
 */
const questionsOf = (text: string): Question[] =>
  text
    .trim()
    .split(/\n\s*\n/u)
    .map((block) => {
      const [prompt = "", ...answers] = block.trim().split("\n");
      const [en = "", fr = ""] = prompt.split(" | ");

      return {
        answers: answers.map((line) => {
          const [weights = "", answerEn = "", answerFr = ""] =
            line.split(" | ");

          return {
            points: weigh(weights),
            text: words(answerEn, answerFr),
          };
        }),
        prompt: words(en, fr),
      };
    });

/** The twelve main questions, everyday office life. */
const MAIN = `
Monday morning. First thing at your desk? | Lundi matin. La première chose à votre bureau ?
3110 02 012000 | Go through your to-do list, top to bottom | Reprendre votre liste de tâches, de haut en bas
0111 20 300011 | You’re not at your desk: you’re on the road to a client | Vous n’y êtes pas : vous êtes en route chez un client
2301 02 010311 | Read the room: how is everyone after the weekend? | Sentir l’ambiance : comment va tout le monde après le week-end ?
0013 20 001013 | Get the group chat buzzing with a new idea | Lancer une nouvelle idée dans la discussion de groupe
2111 30 013001 | Set up a handy new tool and share it with the team | Installer un nouvel outil pratique et le partager avec l’équipe
0031 30 200012 | Greet everyone and rally them for the week | Saluer tout le monde et motiver les troupes pour la semaine

A colleague is upset in the kitchen. You… | Quelqu’un est contrarié dans la cuisine du bureau. Vous…
1300 12 020100 | Listen, and let them talk as long as they need | Écoutez, et laissez parler aussi longtemps qu’il le faut
2200 12 031100 | Make them a tea and check they’re really all right | Préparez un thé et vérifiez que tout va vraiment bien
3101 11 110003 | Calmly bring in someone who can help | Faites venir calmement quelqu’un qui peut aider
0131 12 010300 | Guess what happened before they say it, and get angry for them | Devinez ce qui s’est passé avant qu’on vous le dise, et vous fâchez pour cette personne
1112 30 320000 | Take them out for a walk in the sunshine | Emmenez cette personne marcher au soleil
2101 03 000120 | Give them space: some things are private | Laissez de l’espace : certaines choses sont privées

Your team has a deadline tomorrow. You… | Votre équipe a une échéance demain. Vous…
1030 12 012000 | Stay late, fired up, until it’s done | Restez tard, à fond, jusqu’à ce que ce soit fini
2021 12 003000 | Build a script that does half the work | Écrivez un script qui fait la moitié du travail
3100 02 010030 | Stay steady, and no one sees you’re worried | Gardez le cap, et personne ne voit votre inquiétude
0113 20 300010 | Work from café to café, wherever the wifi takes you | Travaillez de café en café, au gré du wifi
2200 03 030120 | Quietly take on someone’s share so they can rest | Prenez discrètement la part de quelqu’un pour qu’il ou elle se repose
0321 30 020003 | Keep the mood up with music and snacks for everyone | Gardez le moral de l’équipe avec de la musique et des en-cas

In a meeting, you’re the one who… | En réunion, c’est vous qui…
0023 20 102001 | Throws out ten ideas in five minutes | Lancez dix idées en cinq minutes
1102 02 000310 | Sees where it’s going before anyone else | Voyez où ça mène avant tout le monde
3010 12 003100 | Draws the plan on the whiteboard, step by step | Dessinez le plan au tableau, étape par étape
0031 20 300001 | Says “let’s go” and is first out the door to make it happen | Dites « on y va » et partez en tête pour le faire
0111 30 000131 | Wins everyone over with a good story | Mettez tout le monde dans votre poche avec une belle histoire
1121 30 010101 | Says out loud what everyone is thinking | Dites tout haut ce que tout le monde pense

Your lunch break? | Votre pause déjeuner ?
3100 02 010000 | The same sandwich on the same bench, every day | Le même sandwich sur le même banc, tous les jours
0101 03 200030 | No one knows where you go | Personne ne sait où vous allez
1013 12 003100 | Tinkering with a side project | Bricoler un projet perso
0130 30 210003 | A big team lunch at the new spicy place, your idea | Un grand repas d’équipe au nouveau resto épicé, votre idée
1102 03 300110 | A long walk alone, somewhere new each time | Une longue balade en solo, un endroit nouveau chaque fois
2300 03 010100 | A quiet lunch by the river, phone off | Un déjeuner au calme au bord de l’eau, téléphone éteint

Someone asks for help with something you know nothing about. You… | On vous demande de l’aide sur un sujet que vous ne connaissez pas. Vous…
0302 20 210001 | Go with the flow and work it out together | Suivez le courant et trouvez ensemble
1101 12 000103 | Know exactly who to call | Savez exactement qui appeler
1003 02 002300 | Step back and spot what’s really wrong | Prenez du recul et repérez ce qui cloche vraiment
0031 12 202030 | Look sure of yourself and work it out as you go | Prenez un air assuré et trouvez en chemin
1220 30 030001 | Say yes at once, so they’re not alone with it | Dites oui tout de suite, pour ne pas laisser cette personne seule face au problème
3100 03 002200 | Dig into it alone, deep, until you understand | Creusez dans votre coin, en profondeur, jusqu’à comprendre

Your favourite part of the job? | Ce que vous préférez au travail ?
0032 30 102011 | The rush of a launch day | L’adrénaline d’un jour de lancement
0013 20 300011 | The business trips | Les déplacements
1301 21 210003 | Bringing together people who’d never have met | Réunir des gens qui ne se seraient jamais rencontrés
0113 12 000130 | Changing how people see things | Changer le regard des gens
1111 30 010301 | Telling the team what you see coming | Partager avec l’équipe ce que vous voyez venir
3110 30 012000 | Watching a project grow from the ground up | Voir un projet grandir depuis ses racines

The fire alarm goes off. You… | L’alarme incendie sonne. Vous…
0113 20 200010 | Are already outside, breathing the fresh air | Êtes déjà dehors, à respirer l’air frais
2120 21 130102 | Make sure everyone gets out | Veillez à ce que tout le monde sorte
1301 02 200030 | Slip calmly through the crowd, unnoticed | Traversez calmement la foule, sans vous faire remarquer
1030 02 113200 | Go and see what set it off, and how to fix it | Allez voir ce qui l’a déclenchée, et comment réparer
2100 03 020023 | Quietly gather your team at the meeting point | Rassemblez discrètement votre équipe au point de ralliement
3200 03 000120 | Stay calm, and keep your thoughts to yourself | Restez calme, et gardez vos pensées pour vous

Your laptop dies just before a presentation. You… | Votre ordinateur lâche juste avant une présentation. Vous…
3100 11 002100 | Calmly give it from your paper notes | La faites calmement avec vos notes papier
2020 12 003000 | Open it up and fix it in ten minutes | L’ouvrez et le réparez en dix minutes
0311 20 301001 | Run to another floor, borrow one, and adapt | Courez à un autre étage en emprunter un, et vous adaptez
0123 20 030111 | Improvise, and make sure the team doesn’t panic | Improvisez, et veillez à ce que l’équipe ne panique pas
1201 03 000130 | Smile as if it were planned all along | Souriez comme si c’était prévu depuis le début
1030 03 012010 | Fume inside, then nail it anyway | Bouillez intérieurement, puis assurez quand même

Someone new joins the team. You… | Quelqu’un rejoint l’équipe. Vous…
2300 12 020100 | Help them settle in at their own pace | L’aidez à s’installer à son rythme
0112 02 000310 | Know within a minute what they’ll be like | Savez en une minute comment cette personne sera
1030 20 030001 | Stand up for them if anyone gives them a hard time | Prenez sa défense si quelqu’un lui mène la vie dure
3001 20 301001 | Give them the full tour, floor by floor | Lui faites visiter tout le bâtiment, étage par étage
0121 30 010013 | Introduce them to everyone at a welcome drink | Lui présentez tout le monde autour d’un pot d’accueil
0103 03 100220 | Keep your distance: curious, but quiet | Gardez vos distances : de la curiosité, mais en silence

Your idea of a team day out? | Votre journée d’équipe idéale ?
1030 20 002001 | A cooking contest, flames and all | Un concours de cuisine, flambage compris
0121 02 000231 | A murder mystery game | Une murder party
3101 02 200300 | A wine tasting where you guess every vineyard | Une dégustation où vous devinez chaque vignoble
0302 20 231000 | Sailing, with you in charge of the life jackets | De la voile, et c’est vous qui gérez les gilets de sauvetage
1021 03 003110 | An escape room, picking every lock | Un escape game, à crocheter chaque serrure
0023 30 200001 | Paragliding, all together in the open sky | Du parapente, toute l’équipe en plein ciel

Your end-of-year review says you… | Votre entretien annuel dit que vous…
0123 20 002100 | Always have a new idea | Avez toujours une nouvelle idée
0121 20 100013 | Can get anyone to turn up to anything | Arrivez à faire venir n’importe qui à n’importe quoi
2300 02 003100 | Rework every process until it flows | Retravaillez chaque process jusqu’à ce qu’il coule de source
3100 12 030001 | Are the team’s rock | Êtes le roc de l’équipe
0101 03 000320 | See right through people, which is a bit unsettling | Lisez dans les gens, ce qui est un peu troublant
0122 30 010012 | Light up every room | Illuminez chaque pièce
`;

const result = (name: Words, about: Words): QuizResult => ({ about, name });

export const ELEMENTS = ["earth", "water", "fire", "air"] as const;
export const AFFINITIES = ["light", "dark"] as const;

export const ROLES = [
  "wayfarer",
  "guardian",
  "artificer",
  "seer",
  "illusionist",
  "summoner",
] as const;

type Element = (typeof ELEMENTS)[number];

/** Every power, element by element, each light one before its dark mirror. */
export const POWER_IDS = ELEMENTS.flatMap((element) =>
  POWERS[element].flatMap((pair) => pair.map((one) => one.id))
);

/** "Dark fire", "Feu d’ombre": an element as its affinity bends it, as Realms says it. */
const bent = (element: QuizResult, affinity: QuizResult): Words => ({
  en: `${affinity.name.en} ${element.name.en.toLowerCase()}`,
  fr: `${element.name.fr} ${affinity.name.fr === "Ombre" ? "d’ombre" : "de lumière"}`,
});

const BASE_RESULTS = {
  // Elements
  air: result(
    words("Air", "Air"),
    words(
      "Air, wielded in autumn by Ehecatl, Tlatoani of the Court: Wind.",
      "L’air, manié en automne par Ehecatl, Tlatoani de la Cour : le Vent."
    )
  ),
  earth: result(
    words("Earth", "Terre"),
    words(
      "Earth, wielded in spring by Chunlin, Gongzhu of the Court: Ground.",
      "La terre, maniée au printemps par Chunlin, Gongzhu de la Cour : le Sol."
    )
  ),
  fire: result(
    words("Fire", "Feu"),
    words(
      "Fire, wielded in summer by Žarko, Voivode of the Court: Flame.",
      "Le feu, manié en été par Žarko, Voïvode de la Cour : la Flamme."
    )
  ),
  water: result(
    words("Water", "Eau"),
    words(
      "Water, wielded in winter by Himani, Rajkumari of the Court: Wave.",
      "L’eau, maniée en hiver par Himani, Rajkumari de la Cour : la Vague."
    )
  ),

  // Affinities
  dark: result(
    words("Dark", "Ombre"),
    words(
      "Dark, as King Tenebrus wields it, moves inward: depth, density, what is hidden.",
      "L’ombre, telle que la manie le roi Tenebrus, va vers l’intérieur : la profondeur, la densité, ce qui est caché."
    )
  ),
  light: result(
    words("Light", "Lumière"),
    words(
      "Light, as Queen Ljósa wields it, moves outward: growth, release, radiance.",
      "La lumière, telle que la manie la reine Ljósa, va vers l’extérieur : la croissance, la libération, le rayonnement."
    )
  ),

  // Roles
  artificer: result(
    words("Artificer", "Alchimiste"),
    words(
      "Crafting: enchanting objects, runes and potions.",
      "La création : l’enchantement des objets, les runes et les potions."
    )
  ),
  guardian: result(
    words("Guardian", "Sentinelle"),
    words(
      "The body: enhancement, protection and healing.",
      "Le corps : le renforcement, la protection et la guérison."
    )
  ),
  illusionist: result(
    words("Illusionist", "Illusionniste"),
    words(
      "Deception: illusion, invisibility and shapeshifting.",
      "La tromperie : l’illusion, l’invisibilité et la métamorphose."
    )
  ),
  seer: result(
    words("Seer", "Oracle"),
    words(
      "Insight: divination, telepathy and detection.",
      "La clairvoyance : la divination, la télépathie et la détection."
    )
  ),
  summoner: result(
    words("Summoner", "Mage d’invocation"),
    words(
      "Calling: summoning pixies, spirits and the undead, familiars, and conjuration.",
      "L’appel : l’invocation de pixies, d’esprits et de morts-vivants, les familiers et la conjuration."
    )
  ),
  wayfarer: result(
    words("Wayfarer", "Nomade"),
    words(
      "Movement: teleportation, flying, and levitating objects and others.",
      "Le mouvement : la téléportation, le vol, et la lévitation des objets et des autres."
    )
  ),
} satisfies Record<string, QuizResult>;

/** "de la terre", for "un pouvoir de la terre de lumière". */
const OF_ELEMENT: Readonly<Record<Element, string>> = {
  air: "de l’air",
  earth: "de la terre",
  fire: "du feu",
  water: "de l’eau",
};

/** "Life growing: a power of light earth. Its mirror is Poison." */
const powerResult = (
  one: Power,
  mirror: Power,
  element: Element,
  light: boolean
): QuizResult =>
  result(words(...one.name), {
    en: `${one.is[0]}: a power of ${light ? "light" : "dark"} ${element}. Its mirror is ${mirror.name[0]}.`,
    fr: `${one.is[1]} : un pouvoir ${OF_ELEMENT[element]} ${light ? "de lumière" : "d’ombre"}. Son reflet : ${mirror.name[1]}.`,
  });

const POWER_RESULTS: Record<string, QuizResult> = Object.fromEntries(
  ELEMENTS.flatMap((element) =>
    POWERS[element].flatMap(([light, dark]) => [
      [light.id, powerResult(light, dark, element, true)],
      [dark.id, powerResult(dark, light, element, false)],
    ])
  )
);

const RESULTS = {
  ...BASE_RESULTS,
  ...POWER_RESULTS,
} satisfies Record<string, QuizResult>;

const ALL_POWERS = ELEMENTS.flatMap((element) => POWERS[element].flat());

/** A path's six questions: each answer 1 point to one of its three powers, two answers each. */
const pathQuestions = (powers: readonly Power[]): Question[] =>
  POWER_PROMPTS.map(([en, fr], i) => ({
    answers: powers.flatMap((one) =>
      one.answers.slice(i * 2, i * 2 + 2).map(([answerEn, answerFr]) => ({
        points: { [one.id]: 1 },
        text: words(answerEn, answerFr),
      }))
    ),
    prompt: words(en, fr),
  }));

/** Every path's questions, keyed "earth.light": its light powers, or its dark ones. */
const PATHS: Record<string, readonly Question[]> = Object.fromEntries(
  ELEMENTS.flatMap((element) =>
    AFFINITIES.map((affinity, side) => [
      `${element}.${affinity}`,
      pathQuestions(POWERS[element].map((pair) => pair[side] ?? pair[0])),
    ])
  )
);

const nameOf = (id: string): QuizResult | undefined =>
  Object.entries(RESULTS).find(([key]) => key === id)?.[1];

/** "Dark earth", "Terre d’ombre", from an element's id and an affinity's. */
const bentOf = (element: string, affinity: string): Words => {
  const e = nameOf(element);
  const a = nameOf(affinity);

  return e && a ? bent(e, a) : words("", "");
};

export const DRACONOID_QUIZ: Quiz = {
  blurb: words(
    "Everyday office life, read as the Court of Draconia on Realms: your element, your affinity, your role and your power.",
    "La vie de bureau de tous les jours, lue comme la Cour de Draconia de Realms : votre élément, votre affinité, votre rôle et votre pouvoir."
  ),
  branch: {
    by: ["element", "affinity"],
    heading: ([element, affinity]) => {
      const together = bentOf(element ?? "", affinity ?? "");

      return words(
        `${together.en}… now, your power.`,
        `${together.fr}… maintenant, votre pouvoir.`
      );
    },
    questions: PATHS,
  },
  combine: ([power, role, element, affinity]) => {
    const p = nameOf(power ?? "");
    const r = nameOf(role ?? "");
    const together = bentOf(element ?? "", affinity ?? "");

    if (!p || !r || !together.en) {
      return words("", "");
    }

    return words(
      `${p.name.en} · ${r.name.en} · ${together.en}`,
      `${p.name.fr} · ${r.name.fr} · ${together.fr}`
    );
  },
  legend: "draconoid.txt",
  parts: [
    {
      id: "power",
      name: words("Power", "Pouvoir"),
      results: POWER_IDS,
      tiebreak: tiebreak(
        POWER_IDS,
        ["Which word speaks to you?", "Quel mot vous parle ?"],
        ALL_POWERS.map((one) => one.word)
      ),
    },
    {
      id: "role",
      name: words("Role", "Rôle"),
      results: ROLES,
      tiebreak: tiebreak(
        ROLES,
        ["Friday, 5 pm. You…", "Vendredi, 17 h. Vous…"],
        [
          [
            "Are already on the train for the weekend",
            "Êtes déjà dans le train pour le week-end",
          ],
          [
            "Check everyone is all right before you leave",
            "Vérifiez que tout le monde va bien avant de partir",
          ],
          [
            "Finish what you were building",
            "Finissez ce que vous étiez en train de construire",
          ],
          [
            "Plan next week in your head",
            "Planifiez la semaine prochaine dans votre tête",
          ],
          [
            "Slip out without anyone noticing",
            "Filez sans que personne ne le remarque",
          ],
          [
            "Gather everyone for a drink",
            "Rassemblez tout le monde pour un verre",
          ],
        ]
      ),
    },
    {
      id: "element",
      name: words("Element", "Élément"),
      results: ELEMENTS,
      tiebreak: tiebreak(
        ELEMENTS,
        ["Pick your office drink.", "Choisissez votre boisson au bureau."],
        [
          ["A black coffee, no fuss", "Un café noir, sans chichis"],
          [
            "A big glass of water, refilled all day",
            "Un grand verre d’eau, rempli toute la journée",
          ],
          ["A spicy chai", "Un chaï bien épicé"],
          ["Sparkling water", "Une eau pétillante"],
        ]
      ),
    },
    {
      id: "affinity",
      name: words("Affinity", "Affinité"),
      results: AFFINITIES,
      tiebreak: tiebreak(
        AFFINITIES,
        ["Pick a time of day.", "Choisissez un moment de la journée."],
        [
          ["Sunrise", "Le lever du soleil"],
          ["Midnight", "Minuit"],
        ]
      ),
    },
  ],
  questions: questionsOf(MAIN),
  results: RESULTS,
  slug: "what-draconoid-are-you",
  title: words("What draconoid are you?", "Quel draconoïde êtes-vous ?"),
  verdict: words("Your draconoid:", "Votre draconoïde :"),
};
