import type { Answer, Question, Quiz, QuizResult, Words } from "./quiz";

/**
 * What draconoid are you? The three parts of a draconoid in the Court of
 * Draconia, the dragon realm on Realms (irmahs-labs/realms,
 * src/realms/court-of-draconia/magic.ts, whose words these follow): an
 * element, an affinity and a role.
 *
 * The questions are everyday office life, each read as one part. An element
 * question gives 2 points to the element an answer describes and 1 to
 * another, a different one each time, so every element is worth 15 points
 * over its five questions. An affinity question gives 1 point, light or dark,
 * five times: an odd number, so they never tie. A role question gives 2
 * points and 1, every role worth 18 over its six. Every result can come out
 * on top. The answers come in a new order each time, and a part still tied at
 * the end gets its tiebreak, after "… one last question".
 */

const words = (en: string, fr: string): Words => ({ en, fr });

type Pair = readonly [en: string, fr: string];

/**
 * A question about one part, its answers in the order of the part's `ids`
 * (light, dark, light, dark for the affinity). With a `shift`, each answer
 * gives 2 points to its own result and 1 to the result `shift` places on, so
 * every result takes one 2 and one 1 in every question; without, 1 point to
 * its own. The answers are shuffled when shown.
 */
const ask = (
  ids: readonly string[],
  shift: number,
  [en, fr]: Pair,
  answers: readonly Pair[]
): Question => ({
  answers: answers.map(([answerEn, answerFr], i): Answer => {
    const own = ids[i % ids.length] ?? "";
    const next = ids[(i + shift) % ids.length] ?? "";

    return {
      points: Object.fromEntries(
        shift === 0
          ? [[own, 1]]
          : [
              [own, 2],
              [next, 1],
            ]
      ),
      text: { en: answerEn, fr: answerFr },
    };
  }),
  prompt: words(en, fr),
});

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
    "Everyday office life, read as the Court of Draconia on Realms: your element, your affinity and your role.",
    "La vie de bureau de tous les jours, lue comme la Cour de Draconia de Realms : votre élément, votre affinité et votre rôle."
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
    {
      id: "element",
      name: words("Element", "Élément"),
      results: ELEMENTS,
      tiebreak: ask(
        ELEMENTS,
        0,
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
    },
    {
      id: "role",
      name: words("Role", "Rôle"),
      results: ROLES,
      tiebreak: ask(
        ROLES,
        0,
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
  ],
  questions: [
    ask(
      ELEMENTS,
      1,
      [
        "Monday morning. First thing at your desk?",
        "Lundi matin. La première chose à votre bureau ?",
      ],
      [
        [
          "Go through your to-do list, top to bottom",
          "Reprendre votre liste de tâches, de haut en bas",
        ],
        [
          "Catch up with your colleagues over coffee",
          "Prendre des nouvelles des collègues autour d’un café",
        ],
        [
          "Tackle the hardest task while you’re fresh",
          "Attaquer la tâche la plus dure tant que vous êtes en forme",
        ],
        [
          "Skim the news and jot down new ideas",
          "Parcourir l’actualité et noter de nouvelles idées",
        ],
      ]
    ),
    ask(
      AFFINITIES,
      0,
      ["You finish a big project. You…", "Vous terminez un gros projet. Vous…"],
      [
        [
          "Send a thank-you email to the whole team",
          "Envoyez un mail de remerciement à toute l’équipe",
        ],
        ["Quietly start on the next one", "Attaquez discrètement le suivant"],
        [
          "Present it at the all-hands meeting",
          "Le présentez à la réunion générale",
        ],
        [
          "Write down what you learned, for yourself",
          "Notez ce que vous avez appris, pour vous",
        ],
      ]
    ),
    ask(
      ROLES,
      1,
      ["Your dream role at work?", "Votre rôle rêvé au travail ?"],
      [
        [
          "The one sent to every office around the world",
          "Celui ou celle qu’on envoie dans tous les bureaux du monde",
        ],
        ["Head of health and safety", "Responsable santé et sécurité"],
        [
          "The engineer who builds the tools everyone uses",
          "L’ingénieur·e qui fabrique les outils de tout le monde",
        ],
        [
          "The analyst who sees the trends coming",
          "L’analyste qui voit venir les tendances",
        ],
        [
          "The marketer who could sell anything",
          "Le ou la pro du marketing qui pourrait tout vendre",
        ],
        [
          "The recruiter who always finds the right person",
          "Le ou la pro du recrutement qui trouve toujours la perle rare",
        ],
      ]
    ),
    ask(
      ELEMENTS,
      2,
      ["Your desk looks like…", "Votre bureau ressemble à…"],
      [
        [
          "A tidy desk, everything in its place",
          "Un bureau rangé, chaque chose à sa place",
        ],
        [
          "Plants, photos and a mug someone gave you",
          "Des plantes, des photos et une tasse offerte par quelqu’un",
        ],
        [
          "Sticky notes everywhere, deadlines in red",
          "Des post-it partout, les échéances en rouge",
        ],
        [
          "Nothing at all: you work from anywhere",
          "Rien du tout : vous travaillez de n’importe où",
        ],
      ]
    ),
    ask(
      AFFINITIES,
      0,
      ["Your camera in video calls?", "Votre caméra en visio ?"],
      [
        ["Always on, with a smile", "Toujours allumée, avec le sourire"],
        ["Off, unless someone asks", "Éteinte, sauf si on vous le demande"],
        [
          "On, and you wave goodbye at the end",
          "Allumée, et vous faites coucou à la fin",
        ],
        ["On, with the background blurred", "Allumée, l’arrière-plan flouté"],
      ]
    ),
    ask(
      ROLES,
      2,
      ["Your superpower at work?", "Votre super-pouvoir au travail ?"],
      [
        [
          "Being in three meetings in three buildings, on time",
          "Être à trois réunions dans trois bâtiments, à l’heure",
        ],
        [
          "Taking the heat so your team doesn’t",
          "Prendre les coups à la place de votre équipe",
        ],
        [
          "Fixing the printer when no one else can",
          "Réparer l’imprimante quand personne d’autre n’y arrive",
        ],
        [
          "Knowing what the boss will ask before they do",
          "Savoir ce que la direction va demander avant elle",
        ],
        [
          "Looking calm and busy, whatever happens",
          "Avoir l’air calme et occupé·e, quoi qu’il arrive",
        ],
        [
          "Getting a whole team together within the hour",
          "Réunir toute une équipe dans l’heure",
        ],
      ]
    ),
    ask(
      ELEMENTS,
      3,
      [
        "In a meeting, you’re the one who…",
        "En réunion, vous êtes celui ou celle qui…",
      ],
      [
        [
          "Brings the figures and keeps it on track",
          "Apporte les chiffres et garde le cap",
        ],
        ["Notices who hasn’t spoken yet", "Remarque qui n’a pas encore parlé"],
        [
          "Pushes for a decision before the end",
          "Pousse pour qu’on décide avant la fin",
        ],
        [
          "Throws out ten ideas in five minutes",
          "Lance dix idées en cinq minutes",
        ],
      ]
    ),
    ask(
      AFFINITIES,
      0,
      [
        "You overhear some office gossip. You…",
        "Vous surprenez un potin au bureau. Vous…",
      ],
      [
        [
          "Clear the air by asking the person directly",
          "Crevez l’abcès en demandant directement à la personne",
        ],
        [
          "Keep it to yourself: it may come in handy",
          "Le gardez pour vous : ça peut servir",
        ],
        [
          "Steer the talk to something kinder",
          "Orientez la conversation vers quelque chose de plus gentil",
        ],
        [
          "Listen closely and say nothing",
          "Écoutez attentivement sans rien dire",
        ],
      ]
    ),
    ask(
      ROLES,
      3,
      [
        "Someone new joins the team. You…",
        "Une nouvelle recrue arrive dans l’équipe. Vous…",
      ],
      [
        ["Show them round every floor", "Lui faites visiter tous les étages"],
        [
          "Make sure they have everything they need",
          "Vous assurez qu’il ne lui manque rien",
        ],
        [
          "Set up their laptop and their accounts",
          "Installez son ordinateur et ses comptes",
        ],
        [
          "Read them like a book within five minutes",
          "Cernez sa personnalité en cinq minutes",
        ],
        [
          "Tell them which smile works on which manager",
          "Lui apprenez quel sourire marche sur quel manager",
        ],
        [
          "Introduce them to everyone you know",
          "Lui présentez tous les gens que vous connaissez",
        ],
      ]
    ),
    ask(
      ELEMENTS,
      1,
      [
        "The project changes course at the last minute. You…",
        "Le projet change de cap à la dernière minute. Vous…",
      ],
      [
        ["Redo the plan, step by step", "Refaites le plan, étape par étape"],
        [
          "Adapt, and help the team adapt",
          "Vous adaptez, et aidez l’équipe à s’adapter",
        ],
        [
          "Roll up your sleeves and go even faster",
          "Retroussez vos manches et accélérez encore",
        ],
        [
          "See a chance to try something new",
          "Y voyez l’occasion d’essayer du neuf",
        ],
      ]
    ),
    ask(
      AFFINITIES,
      0,
      ["You work best…", "Vous travaillez le mieux…"],
      [
        ["Early, as the sun comes up", "Tôt, au lever du soleil"],
        ["Late, when the office is empty", "Tard, quand le bureau est vide"],
        [
          "Surrounded by people, ideas flying",
          "Entouré·e de monde, quand les idées fusent",
        ],
        ["Headphones on, door closed", "Casque sur les oreilles, porte fermée"],
      ]
    ),
    ask(
      ROLES,
      4,
      [
        "Your favourite part of the job?",
        "Ce que vous préférez dans votre travail ?",
      ],
      [
        ["Business trips", "Les déplacements"],
        [
          "Looking after the people on your team",
          "Prendre soin des gens de votre équipe",
        ],
        [
          "Building something from scratch",
          "Construire quelque chose à partir de rien",
        ],
        ["Digging into the data", "Fouiller dans les données"],
        [
          "Pitching: the slides, the story, the show",
          "Les présentations : les slides, l’histoire, le spectacle",
        ],
        ["Networking events", "Les soirées de networking"],
      ]
    ),
    ask(
      ELEMENTS,
      2,
      ["Your ideal office?", "Votre bureau idéal ?"],
      [
        [
          "A corner office with solid oak shelves",
          "Un bureau d’angle aux étagères en chêne massif",
        ],
        [
          "A quiet room looking out to sea",
          "Une pièce calme avec vue sur la mer",
        ],
        [
          "The buzzing open space where it all happens",
          "L’open space bourdonnant où tout se passe",
        ],
        [
          "A roof terrace, laptop in the breeze",
          "Un toit-terrasse, l’ordinateur dans la brise",
        ],
      ]
    ),
    ask(
      AFFINITIES,
      0,
      [
        "The best thing you could hear at your yearly review?",
        "Le plus beau compliment à votre entretien annuel ?",
      ],
      [
        [
          "“You lift the whole team up”",
          "« Vous tirez toute l’équipe vers le haut »",
        ],
        [
          "“You see what others miss”",
          "« Vous voyez ce qui échappe aux autres »",
        ],
        [
          "“Everyone feels welcome around you”",
          "« Avec vous, tout le monde se sent bienvenu »",
        ],
        ["“You always have a plan B”", "« Vous avez toujours un plan B »"],
      ]
    ),
    ask(
      ROLES,
      5,
      [
        "The server goes down an hour before the deadline. You…",
        "Le serveur tombe une heure avant l’échéance. Vous…",
      ],
      [
        [
          "Run to the other building, where it still works",
          "Courez à l’autre bâtiment, où ça marche encore",
        ],
        [
          "Keep everyone calm and save what can be saved",
          "Gardez tout le monde calme et sauvez ce qui peut l’être",
        ],
        [
          "Open the machine up and fix it yourself",
          "Ouvrez la machine et la réparez vous-même",
        ],
        [
          "Saw it coming and kept a backup",
          "L’aviez vu venir et gardé une sauvegarde",
        ],
        [
          "Run the demo as if nothing had happened",
          "Faites la démo comme si de rien n’était",
        ],
        [
          "Call the one person who can fix it",
          "Appelez la seule personne capable de réparer",
        ],
      ]
    ),
    ask(
      ROLES,
      1,
      ["Which perk would you pick?", "Quel avantage choisiriez-vous ?"],
      [
        ["An unlimited travel budget", "Un budget voyage illimité"],
        ["The best health cover there is", "La meilleure mutuelle qui soit"],
        ["A fully equipped workshop", "Un atelier tout équipé"],
        [
          "Access to every report in the company",
          "L’accès à tous les rapports de l’entreprise",
        ],
        ["A wardrobe allowance", "Un budget garde-robe"],
        [
          "Bringing your pet to the office",
          "Venir au bureau avec votre animal",
        ],
      ]
    ),
  ],
  results: RESULTS,
  shuffle: true,
  slug: "what-draconoid-are-you",
  title: words("What draconoid are you?", "Quel draconoïde êtes-vous ?"),
  verdict: words("Your draconoid:", "Votre draconoïde :"),
};
