import type { Answer, Quiz, QuizResult, Words } from "./quiz";

/**
 * What draconoid are you? The three parts of a draconoid in the Court of
 * Draconia, the dragon realm on Realms (irmahs-labs/realms,
 * src/realms/court-of-draconia/magic.ts, whose words these follow): an
 * element, an affinity and a role.
 *
 * Each question asks about one part. An element question gives 2 points to
 * the element an answer describes and 1 to another, a different one each
 * time, so every element is worth 15 points over its five questions. An
 * affinity question gives 1 point, light or dark, five times: an odd number,
 * so they never tie. A role question gives 2 points and 1, every role worth
 * 18 over its six. Every result can come out on top.
 */

const words = (en: string, fr: string): Words => ({ en, fr });

const answer = (
  en: string,
  fr: string,
  points: Record<string, number>
): Answer => ({ points, text: { en, fr } });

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

/** "Dark fire", "Feu d’ombre": an element as its affinity bends it, as Realms says it. */
const bent = (element: QuizResult, affinity: QuizResult): Words => ({
  en: `${affinity.name.en} ${element.name.en.toLowerCase()}`,
  fr: `${element.name.fr} ${affinity.name.fr === "Ombre" ? "d’ombre" : "de lumière"}`,
});

const RESULTS = {
  // Elements
  air: result(
    words("Air", "Air"),
    words(
      "Air, wielded in autumn by Ehecatl, Tlatoani of the Court: Wind at its base, and Gravity or Void, Smoke or Cyclone, Sound or Thunder as your affinity bends it.",
      "L’air, manié en automne par Ehecatl, Tlatoani de la Cour : le Vent à sa base, et Gravité ou Vide, Fumée ou Cyclone, Son ou Tonnerre selon votre affinité."
    )
  ),
  earth: result(
    words("Earth", "Terre"),
    words(
      "Earth, wielded in spring by Chunlin, Gongzhu of the Court: Ground at its base, and Plant or Poison, Crystal or Metal, Sand or Fossil as your affinity bends it.",
      "La terre, maniée au printemps par Chunlin, Gongzhu de la Cour : le Sol à sa base, et Plante ou Poison, Cristal ou Métal, Sable ou Fossile selon votre affinité."
    )
  ),
  fire: result(
    words("Fire", "Feu"),
    words(
      "Fire, wielded in summer by Žarko, Voivode of the Court: Flame at its base, and Plasma or Magma, Heat or Combustion, Lightning or Laser as your affinity bends it.",
      "Le feu, manié en été par Žarko, Voïvode de la Cour : la Flamme à sa base, et Plasma ou Magma, Chaleur ou Combustion, Foudre ou Laser selon votre affinité."
    )
  ),
  water: result(
    words("Water", "Eau"),
    words(
      "Water, wielded in winter by Himani, Rajkumari of the Court: Wave at its base, and Snow or Ice, Bubbles or Blood, Mist or Mire as your affinity bends it.",
      "L’eau, maniée en hiver par Himani, Rajkumari de la Cour : la Vague à sa base, et Neige ou Glace, Bulles ou Sang, Brume ou Fange selon votre affinité."
    )
  ),

  // Affinities
  dark: result(
    words("Dark", "Ombre"),
    words(
      "Dark, as King Tenebrus wields it, moves inward: depth, density, what is hidden. Not evil, just an affinity.",
      "L’ombre, telle que la manie le roi Tenebrus, va vers l’intérieur : la profondeur, la densité, ce qui est caché. Pas le mal, juste une affinité."
    )
  ),
  light: result(
    words("Light", "Lumière"),
    words(
      "Light, as Queen Ljósa wields it, moves outward: growth, release, radiance. Not good, just an affinity.",
      "La lumière, telle que la manie la reine Ljósa, va vers l’extérieur : la croissance, la libération, le rayonnement. Pas le bien, juste une affinité."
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

const nameOf = (id: string): QuizResult | undefined =>
  Object.entries(RESULTS).find(([key]) => key === id)?.[1];

export const DRACONOID_QUIZ: Quiz = {
  blurb: words(
    "Your element, your affinity and your role in the Court of Draconia, the dragon realm on Realms.",
    "Votre élément, votre affinité et votre rôle dans la Cour de Draconia, le royaume des dragons de Realms."
  ),
  combine: ([element, affinity, role]) => {
    const e = nameOf(element ?? "");
    const a = nameOf(affinity ?? "");
    const r = nameOf(role ?? "");

    if (!e || !a || !r) {
      return words("", "");
    }

    const together = bent(e, a);

    return words(
      `${together.en} · ${r.name.en}`,
      `${together.fr} · ${r.name.fr}`
    );
  },
  legend: "draconoid.txt",
  parts: [
    { id: "element", name: words("Element", "Élément"), results: ELEMENTS },
    {
      id: "affinity",
      name: words("Affinity", "Affinité"),
      results: AFFINITIES,
    },
    { id: "role", name: words("Role", "Rôle"), results: ROLES },
  ],
  questions: [
    {
      answers: [
        answer(
          "A forest, hands deep in the soil",
          "Une forêt, les mains dans la terre",
          { earth: 2, water: 1 }
        ),
        answer(
          "A cliff above the sea, spray on your face",
          "Une falaise au-dessus de la mer, les embruns au visage",
          { air: 1, water: 2 }
        ),
        answer("Beside a crackling fire", "Près d’un feu qui crépite", {
          earth: 1,
          fire: 2,
        }),
        answer(
          "A mountain top, wind in your hair",
          "Un sommet, le vent dans les cheveux",
          { air: 2, fire: 1 }
        ),
      ],
      prompt: words(
        "Where do you feel most at home?",
        "Où vous sentez-vous le plus chez vous ?"
      ),
    },
    {
      answers: [
        answer(
          "You light the way for others",
          "Vous éclairez le chemin des autres",
          { light: 1 }
        ),
        answer(
          "You keep your secrets close",
          "Vous gardez vos secrets pour vous",
          { dark: 1 }
        ),
        answer(
          "You say what you feel, out loud",
          "Vous dites ce que vous ressentez, à voix haute",
          { light: 1 }
        ),
        answer("You watch before you act", "Vous observez avant d’agir", {
          dark: 1,
        }),
      ],
      prompt: words(
        "Which sounds more like you?",
        "Qu’est-ce qui vous ressemble le plus ?"
      ),
    },
    {
      answers: [
        answer(
          "Arrive before anyone else, anywhere",
          "Arriver avant tout le monde, n’importe où",
          { illusionist: 1, wayfarer: 2 }
        ),
        answer(
          "Keep everyone you love safe",
          "Protéger tous ceux que vous aimez",
          { guardian: 2, summoner: 1 }
        ),
        answer(
          "Make something no one has made before",
          "Fabriquer ce que personne n’a jamais fait",
          { artificer: 2, seer: 1 }
        ),
        answer("Know what will happen next", "Savoir ce qui va arriver", {
          guardian: 1,
          seer: 2,
        }),
        answer("Be whoever you want to be", "Être qui vous voulez", {
          artificer: 1,
          illusionist: 2,
        }),
        answer("Never be alone again", "Ne plus jamais être seul au monde", {
          summoner: 2,
          wayfarer: 1,
        }),
      ],
      prompt: words(
        "What would you most love to do?",
        "Qu’aimeriez-vous le plus pouvoir faire ?"
      ),
    },
    {
      answers: [
        answer(
          "Steady: you keep your feet on the ground",
          "Stable : vous gardez les pieds sur terre",
          { air: 1, earth: 2 }
        ),
        answer(
          "Fluid: you go with the flow",
          "Fluide : vous suivez le courant",
          { fire: 1, water: 2 }
        ),
        answer(
          "Passionate: you burn bright",
          "Passionné·e : vous brûlez d’un feu vif",
          { fire: 2, water: 1 }
        ),
        answer(
          "Free: you can’t sit still",
          "Libre : vous ne tenez pas en place",
          { air: 2, earth: 1 }
        ),
      ],
      prompt: words(
        "How would your friends describe you?",
        "Comment vos amis vous décriraient-ils ?"
      ),
    },
    {
      answers: [
        answer(
          "Dawn, when everything starts again",
          "L’aube, quand tout recommence",
          { light: 1 }
        ),
        answer(
          "Midnight, when the world is still",
          "Minuit, quand le monde se tait",
          { dark: 1 }
        ),
        answer("Noon, under a bright sky", "Midi, sous un ciel éclatant", {
          light: 1,
        }),
        answer(
          "Dusk, as the shadows grow",
          "Le crépuscule, quand les ombres s’allongent",
          { dark: 1 }
        ),
      ],
      prompt: words(
        "Your favourite time of day?",
        "Votre moment préféré de la journée ?"
      ),
    },
    {
      answers: [
        answer(
          "A map that shows every road",
          "Une carte qui montre toutes les routes",
          { seer: 1, wayfarer: 2 }
        ),
        answer(
          "A shield no blow can break",
          "Un bouclier qu’aucun coup ne brise",
          { guardian: 2, illusionist: 1 }
        ),
        answer(
          "A book of runes and recipes",
          "Un livre de runes et de recettes",
          { artificer: 2, summoner: 1 }
        ),
        answer("A crystal ball", "Une boule de cristal", {
          artificer: 1,
          seer: 2,
        }),
        answer(
          "A cloak that makes you vanish",
          "Une cape qui vous rend invisible",
          { illusionist: 2, wayfarer: 1 }
        ),
        answer(
          "A whistle that calls a loyal creature",
          "Un sifflet qui appelle une créature fidèle",
          { guardian: 1, summoner: 2 }
        ),
      ],
      prompt: words(
        "Which treasure would you keep?",
        "Quel trésor garderiez-vous ?"
      ),
    },
    {
      answers: [
        answer(
          "Hold your ground and stay calm",
          "Tenir bon et garder son calme",
          { earth: 2, fire: 1 }
        ),
        answer(
          "Adapt and find another way",
          "S’adapter et trouver un autre chemin",
          { earth: 1, water: 2 }
        ),
        answer("Charge in head first", "Foncer tête baissée", {
          air: 1,
          fire: 2,
        }),
        answer(
          "Rise above it and see it from afar",
          "Prendre de la hauteur et voir de loin",
          { air: 2, water: 1 }
        ),
      ],
      prompt: words("When things go wrong, you…", "Quand tout va mal, vous…"),
    },
    {
      answers: [
        answer("Bring it out into the open", "Le révéler au grand jour", {
          light: 1,
        }),
        answer(
          "Keep it, until the moment is right",
          "Le garder, jusqu’au bon moment",
          { dark: 1 }
        ),
        answer(
          "Tell the people it concerns",
          "Le dire aux personnes concernées",
          { light: 1 }
        ),
        answer(
          "Dig deeper to learn the rest",
          "Creuser pour apprendre le reste",
          { dark: 1 }
        ),
      ],
      prompt: words(
        "You discover a secret. You…",
        "Vous découvrez un secret. Vous…"
      ),
    },
    {
      answers: [
        answer(
          "The one who goes ahead to scout",
          "Celui ou celle qui part en éclaireur",
          { guardian: 1, wayfarer: 2 }
        ),
        answer(
          "The one who stands in front",
          "Celui ou celle qui se tient devant",
          { guardian: 2, seer: 1 }
        ),
        answer(
          "The one who mends the gear",
          "Celui ou celle qui répare l’équipement",
          { artificer: 2, illusionist: 1 }
        ),
        answer(
          "The one who reads the signs",
          "Celui ou celle qui lit les signes",
          { seer: 2, summoner: 1 }
        ),
        answer(
          "The one who leads the enemy astray",
          "Celui ou celle qui égare l’ennemi",
          { illusionist: 2, wayfarer: 1 }
        ),
        answer(
          "The one who calls for help",
          "Celui ou celle qui appelle des renforts",
          { artificer: 1, summoner: 2 }
        ),
      ],
      prompt: words("On a quest, you’re…", "Dans une quête, vous êtes…"),
    },
    {
      answers: [
        answer("Moss, stone and pine", "Mousse, pierre et pin", {
          earth: 2,
          water: 1,
        }),
        answer("Rain on warm pavement", "La pluie sur le bitume chaud", {
          earth: 1,
          water: 2,
        }),
        answer("Woodsmoke and spice", "Feu de bois et épices", {
          air: 1,
          fire: 2,
        }),
        answer(
          "Cold, clean air after a storm",
          "L’air frais et pur après l’orage",
          { air: 2, fire: 1 }
        ),
      ],
      prompt: words("Your favourite smell?", "Votre odeur préférée ?"),
    },
    {
      answers: [
        answer("To be seen for who you are", "Être vu·e pour qui vous êtes", {
          light: 1,
        }),
        answer(
          "To understand what others miss",
          "Comprendre ce qui échappe aux autres",
          { dark: 1 }
        ),
        answer(
          "To leave the world brighter",
          "Laisser le monde plus lumineux",
          { light: 1 }
        ),
        answer("To master what scares you", "Maîtriser ce qui vous fait peur", {
          dark: 1,
        }),
      ],
      prompt: words(
        "What do you want most deeply?",
        "Que désirez-vous au plus profond ?"
      ),
    },
    {
      answers: [
        answer(
          "Somewhere new every week",
          "Un endroit nouveau chaque semaine",
          { summoner: 1, wayfarer: 2 }
        ),
        answer(
          "A strong house with a garden to tend",
          "Une maison solide avec un jardin à soigner",
          { artificer: 1, guardian: 2 }
        ),
        answer(
          "A workshop full of half-built things",
          "Un atelier plein d’objets à moitié construits",
          { artificer: 2, wayfarer: 1 }
        ),
        answer(
          "A quiet tower with a view of the stars",
          "Une tour calme avec vue sur les étoiles",
          { illusionist: 1, seer: 2 }
        ),
        answer(
          "A house that looks different to every guest",
          "Une maison qui change selon chaque invité",
          { guardian: 1, illusionist: 2 }
        ),
        answer("A cottage full of animals", "Une chaumière pleine d’animaux", {
          seer: 1,
          summoner: 2,
        }),
      ],
      prompt: words("Your ideal home?", "Votre maison idéale ?"),
    },
    {
      answers: [
        answer(
          "A whole day building something by hand",
          "Une journée à construire quelque chose de vos mains",
          { air: 1, earth: 2 }
        ),
        answer(
          "A long swim, then a nap",
          "Une longue baignade, puis une sieste",
          { fire: 1, water: 2 }
        ),
        answer(
          "A party that goes on all night",
          "Une fête qui dure toute la nuit",
          { earth: 1, fire: 2 }
        ),
        answer("A trip with no plan at all", "Un voyage sans aucun plan", {
          air: 2,
          water: 1,
        }),
      ],
      prompt: words("Your perfect day off?", "Votre jour de congé parfait ?"),
    },
    {
      answers: [
        answer(
          "A gift that makes someone smile",
          "Un cadeau qui fait sourire",
          { light: 1 }
        ),
        answer(
          "A riddle no one has solved",
          "Une énigme que personne n’a résolue",
          { dark: 1 }
        ),
        answer(
          "A song everyone sings along to",
          "Une chanson que tout le monde reprend",
          { light: 1 }
        ),
        answer(
          "A story told by candlelight",
          "Une histoire racontée à la bougie",
          { dark: 1 }
        ),
      ],
      prompt: words(
        "Which would you rather give?",
        "Que préféreriez-vous offrir ?"
      ),
    },
    {
      answers: [
        answer(
          "A key that opens any door",
          "Une clé qui ouvre toutes les portes",
          { artificer: 1, wayfarer: 2 }
        ),
        answer(
          "Armour that fits like a second skin",
          "Une armure comme une seconde peau",
          { guardian: 2, wayfarer: 1 }
        ),
        answer("A ring you forged yourself", "Une bague forgée de vos mains", {
          artificer: 2,
          guardian: 1,
        }),
        answer(
          "A mirror that shows the truth",
          "Un miroir qui montre la vérité",
          { seer: 2, summoner: 1 }
        ),
        answer(
          "A mask that changes your face",
          "Un masque qui change votre visage",
          { illusionist: 2, seer: 1 }
        ),
        answer(
          "A lantern that lights the way for spirits",
          "Une lanterne qui guide les esprits",
          { illusionist: 1, summoner: 2 }
        ),
      ],
      prompt: words(
        "Pick an enchanted object.",
        "Choisissez un objet enchanté."
      ),
    },
    {
      answers: [
        answer(
          "You jump on your dragon and go",
          "Vous sautez sur votre dragon et partez",
          { seer: 1, wayfarer: 2 }
        ),
        answer(
          "You make sure everyone gets out safe",
          "Vous veillez à ce que tout le monde sorte sain et sauf",
          { guardian: 2, illusionist: 1 }
        ),
        answer("You build a way out", "Vous construisez une issue", {
          artificer: 2,
          summoner: 1,
        }),
        answer("You already saw it coming", "Vous l’aviez déjà vu venir", {
          artificer: 1,
          seer: 2,
        }),
        answer("You slip away unseen", "Vous filez sans être vu·e", {
          illusionist: 2,
          wayfarer: 1,
        }),
        answer(
          "You call the whole forest to help",
          "Vous appelez toute la forêt à l’aide",
          { guardian: 1, summoner: 2 }
        ),
      ],
      prompt: words(
        "The castle is under siege. You…",
        "Le château est assiégé. Vous…"
      ),
    },
  ],
  results: RESULTS,
  slug: "what-draconoid-are-you",
  title: words("What draconoid are you?", "Quel draconoïde êtes-vous ?"),
  verdict: words("Your draconoid:", "Votre draconoïde :"),
};
