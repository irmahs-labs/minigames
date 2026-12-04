/**
 * The draconoid quiz's powers: what a draconoid of an element and an affinity
 * wields in the Court of Draconia on Realms (irmahs-labs/realms,
 * src/realms/court-of-draconia/magic.ts, `POWERS`, whose names these follow).
 * Each element has three mirrored pairs, a light power and its dark mirror.
 *
 * Every power answers each of `POWER_PROMPTS` twice, its `answers` in the
 * prompts' order, so a path's six questions give each of its three powers the
 * same chance. Its `word` is its answer to the tiebreak.
 */

type Pair = readonly [en: string, fr: string];

export interface Power {
  id: string;
  name: Pair;
  /** What it is, as Realms says it: "Life growing". */
  is: Pair;
  /** One word for it, for the tiebreak: "Bloom". */
  word: Pair;
  /** Two answers for each of `POWER_PROMPTS`, in order. */
  answers: readonly Pair[];
}

const power = (
  id: string,
  name: Pair,
  is: Pair,
  word: Pair,
  answers: readonly Pair[]
): Power => ({ answers, id, is, name, word });

/** The questions every path asks, in the office as the main questions are. */
export const POWER_PROMPTS: readonly Pair[] = [
  ["Pick something for your desk.", "Choisissez un objet pour votre bureau."],
  [
    "How do you get through a long project?",
    "Comment tenez-vous sur un long projet ?",
  ],
  ["Your favourite kind of meeting?", "Votre type de réunion préféré ?"],
  [
    "Someone takes credit for your work. You…",
    "Quelqu’un s’attribue votre travail. Vous…",
  ],
  ["Your coffee break?", "Votre pause café ?"],
  ["Your colleagues say you…", "Vos collègues disent que vous…"],
];

/** Earth: plant and poison, crystal and metal, sand and fossil. */
const EARTH = [
  [
    power(
      "plant",
      ["Plant", "Plante"],
      ["Life growing", "La vie qui pousse"],
      ["Bloom", "Floraison"],
      [
        [
          "A pot of basil you water every morning",
          "Un pot de basilic arrosé chaque matin",
        ],
        [
          "A cutting from the office plant",
          "Une bouture de la plante du bureau",
        ],
        [
          "Little by little, like something growing",
          "Petit à petit, comme une plante qui pousse",
        ],
        [
          "By watching it grow, week after week",
          "En le regardant grandir, semaine après semaine",
        ],
        [
          "A brainstorm where ideas sprout",
          "Un brainstorming où les idées germent",
        ],
        [
          "A mentoring chat with someone new",
          "Un moment de mentorat avec quelqu’un de nouveau",
        ],
        [
          "Let it go: there’s more where that came from",
          "Laissez filer : il y en aura d’autres",
        ],
        [
          "Plant a better idea the next day",
          "Semez une meilleure idée le lendemain",
        ],
        ["Fresh mint tea", "Un thé à la menthe fraîche"],
        ["Watering the office plants", "L’arrosage des plantes du bureau"],
        ["Make everything grow", "Faites tout pousser"],
        [
          "Bring out the best in new people",
          "Faites éclore les nouveaux talents",
        ],
      ]
    ),
    power(
      "poison",
      ["Poison", "Poison"],
      ["Life decaying", "La vie qui se décompose"],
      ["Venom", "Venin"],
      [
        ["A cactus no one dares touch", "Un cactus que personne n’ose toucher"],
        [
          "A dried bouquet you never throw out",
          "Un bouquet séché que vous ne jetez jamais",
        ],
        [
          "By cutting dead weight without mercy",
          "En coupant sans pitié tout ce qui ne sert plus",
        ],
        [
          "By letting bad ideas wither on their own",
          "En laissant les mauvaises idées faner d’elles-mêmes",
        ],
        [
          "The one where a failing project is finally stopped",
          "Celle où l’on arrête enfin un projet qui s’enlise",
        ],
        ["A post-mortem", "Un post-mortem"],
        [
          "Let the truth spread, quietly",
          "Laissez la vérité se répandre, discrètement",
        ],
        ["Smile, and remember", "Souriez, et n’oubliez pas"],
        ["A very bitter espresso", "Un expresso très amer"],
        ["Gossip, in small doses", "Des potins, à petites doses"],
        ["Have a sting in your tail", "Avez du venin au bout de la langue"],
        [
          "Can kill a bad idea in one sentence",
          "Tuez une mauvaise idée en une phrase",
        ],
      ]
    ),
  ],
  [
    power(
      "crystal",
      ["Crystal", "Cristal"],
      ["Clear mineral", "Le minéral clair"],
      ["Clarity", "Clarté"],
      [
        ["An amethyst by your screen", "Une améthyste près de votre écran"],
        [
          "A glass prism that throws rainbows",
          "Un prisme en verre qui fait des arcs-en-ciel",
        ],
        [
          "With a clear plan, every step written out",
          "Avec un plan clair, chaque étape écrite",
        ],
        [
          "By keeping every file spotless",
          "En gardant chaque dossier impeccable",
        ],
        [
          "A short meeting with a clear agenda",
          "Une réunion courte à l’ordre du jour clair",
        ],
        [
          "A review where everything is laid bare",
          "Une revue où tout est mis à plat",
        ],
        [
          "Calmly show who did what, in black and white",
          "Montrez calmement qui a fait quoi, noir sur blanc",
        ],
        [
          "Make your next work so polished it speaks for you",
          "Rendez votre prochain travail si soigné qu’il parle pour vous",
        ],
        [
          "A clear green tea in a glass cup",
          "Un thé vert limpide dans une tasse en verre",
        ],
        [
          "Tidying your desk until it shines",
          "Ranger votre bureau jusqu’à ce qu’il brille",
        ],
        ["Make things crystal clear", "Rendez tout limpide"],
        [
          "See every facet of a problem",
          "Voyez toutes les facettes d’un problème",
        ],
      ]
    ),
    power(
      "metal",
      ["Metal", "Métal"],
      ["Dense ore", "Le minerai dense"],
      ["Strength", "Solidité"],
      [
        ["A heavy steel paperweight", "Un lourd presse-papiers en acier"],
        ["A lamp made of old iron", "Une lampe en vieux fer"],
        [
          "With an iron will, every day the same",
          "Avec une volonté de fer, chaque jour pareil",
        ],
        [
          "By hammering at it until it gives",
          "En martelant jusqu’à ce que ça cède",
        ],
        ["A hard negotiation", "Une négociation serrée"],
        [
          "The budget meeting, line by line",
          "La réunion budget, ligne par ligne",
        ],
        [
          "Stand firm and set the record straight, in front of everyone",
          "Tenez bon et rétablissez la vérité devant tout le monde",
        ],
        [
          "Bring it up again and again, until it’s put right",
          "Remettez-le sur la table, encore et encore, jusqu’à réparation",
        ],
        [
          "Coffee from the same metal flask for ten years",
          "Le café du même thermos en métal depuis dix ans",
        ],
        ["No break: you push through", "Pas de pause : vous tenez bon"],
        ["Never bend", "Ne pliez jamais"],
        [
          "Hold the team together like a frame",
          "Tenez l’équipe comme une armature",
        ],
      ]
    ),
  ],
  [
    power(
      "sand",
      ["Sand", "Sable"],
      ["Loose surface grains", "Les grains libres en surface"],
      ["Shore", "Rivage"],
      [
        ["An hourglass", "Un sablier"],
        ["A zen garden with a tiny rake", "Un jardin zen avec un petit râteau"],
        [
          "By shifting with every change of plan",
          "En suivant chaque changement de plan",
        ],
        [
          "Grain by grain, never in a rush",
          "Grain après grain, sans jamais se presser",
        ],
        [
          "A walking meeting on the beach",
          "Une réunion en marchant sur la plage",
        ],
        [
          "A quick stand-up, then everyone scatters",
          "Un point rapide debout, puis tout le monde s’éparpille",
        ],
        ["Shrug it off: it’ll blow over", "Haussez les épaules : ça passera"],
        [
          "Move on and grab the next project first",
          "Passez à autre chose et prenez le prochain projet en premier",
        ],
        ["Outside, feet in the sun", "Dehors, les pieds au soleil"],
        ["A quick coffee on the go", "Un café vite pris en route"],
        ["Fit in anywhere", "Vous glissez partout"],
        ["Never stay still for long", "Ne tenez jamais en place"],
      ]
    ),
    power(
      "fossil",
      ["Fossil", "Fossile"],
      ["What hardens deep below", "Ce qui durcit en profondeur"],
      ["Memory", "Mémoire"],
      [
        ["An ammonite fossil", "Une ammonite fossile"],
        [
          "A notebook from your very first job",
          "Un carnet de votre tout premier poste",
        ],
        [
          "By going back to what worked before",
          "En revenant à ce qui a déjà marché",
        ],
        ["Layer by layer, slowly", "Couche après couche, lentement"],
        [
          "The one about the company’s history",
          "Celle sur l’histoire de l’entreprise",
        ],
        [
          "A retrospective, digging into the past",
          "Une rétrospective, à creuser le passé",
        ],
        [
          "Dig up the old emails that prove it",
          "Ressortez les vieux mails qui le prouvent",
        ],
        [
          "Wait: the truth always surfaces in the end",
          "Attendez : la vérité finit toujours par remonter",
        ],
        [
          "The same old mug since day one",
          "La même vieille tasse depuis le premier jour",
        ],
        ["Telling how things used to be", "Raconter comment c’était avant"],
        ["Remember everything", "Vous souvenez de tout"],
        ["Have been here forever", "Êtes là depuis toujours"],
      ]
    ),
  ],
] as const;

/** Water: snow and ice, bubbles and blood, mist and mire. */
const WATER = [
  [
    power(
      "snow",
      ["Snow", "Neige"],
      ["Soft flakes falling", "Des flocons doux qui tombent"],
      ["Hush", "Silence"],
      [
        ["A snow globe", "Une boule à neige"],
        [
          "A soft white blanket on your chair",
          "Un plaid blanc tout doux sur votre chaise",
        ],
        [
          "Softly, a little every day, until it piles up",
          "Doucement, un peu chaque jour, jusqu’à ce que ça s’accumule",
        ],
        ["By keeping things calm and quiet", "En gardant le calme, en silence"],
        [
          "A gentle one where everyone gets to speak",
          "Une réunion paisible où tout le monde peut parler",
        ],
        [
          "The last one before the winter holidays",
          "La dernière avant les vacances d’hiver",
        ],
        [
          "Let it settle, softly, and say nothing",
          "Laissez retomber doucement, sans rien dire",
        ],
        ["Point it out, kindly", "Le faites remarquer, avec douceur"],
        [
          "A hot chocolate with whipped cream",
          "Un chocolat chaud avec de la chantilly",
        ],
        ["Daydreaming by the window", "Rêver devant la fenêtre"],
        ["Calm everyone down", "Apaisez tout le monde"],
        ["Make everything softer", "Adoucissez tout"],
      ]
    ),
    power(
      "ice",
      ["Ice", "Glace"],
      ["Water frozen hard", "L’eau gelée et dure"],
      ["Frost", "Givre"],
      [
        [
          "A metal bottle, always ice-cold",
          "Une gourde en métal, toujours glacée",
        ],
        ["A photo of a glacier", "Une photo de glacier"],
        [
          "By keeping a cool head, whatever happens",
          "En gardant la tête froide, quoi qu’il arrive",
        ],
        [
          "By freezing the plan and never changing it",
          "En figeant le plan, sans jamais le changer",
        ],
        [
          "A short one, straight to the point, no small talk",
          "Une réunion courte, droit au but, sans bavardage",
        ],
        [
          "The one where you deliver bad news calmly",
          "Celle où vous annoncez une mauvaise nouvelle calmement",
        ],
        [
          "Turn cold and say nothing, for weeks",
          "Devenez de glace et ne dites rien, pendant des semaines",
        ],
        ["Send one icy email", "Envoyez un mail glacial"],
        ["An iced coffee, even in winter", "Un café glacé, même en hiver"],
        ["Away from everyone, in silence", "Loin de tout le monde, en silence"],
        ["Never lose your cool", "Ne perdez jamais votre sang-froid"],
        [
          "Can freeze a room with one look",
          "Glacez une salle d’un seul regard",
        ],
      ]
    ),
  ],
  [
    power(
      "bubbles",
      ["Bubbles", "Bulles"],
      ["Air inside water", "L’air dans l’eau"],
      ["Fizz", "Pétillement"],
      [
        ["A lava lamp", "Une lampe à lave"],
        ["A bottle of soap bubbles", "Un flacon de bulles de savon"],
        ["By keeping the mood light", "En gardant une ambiance légère"],
        [
          "With fizzy drinks and good music",
          "Avec des sodas et de la bonne musique",
        ],
        [
          "A celebration with something bubbly",
          "Une célébration avec des bulles",
        ],
        [
          "A brainstorm full of silly ideas",
          "Un brainstorming plein d’idées farfelues",
        ],
        ["Laugh it off", "En riez"],
        [
          "Slip a joke about it into the next meeting",
          "Glissez une blague à ce sujet à la prochaine réunion",
        ],
        ["A sparkling lemonade", "Une limonade pétillante"],
        ["Bubble tea with the team", "Un bubble tea avec l’équipe"],
        ["Lift everyone’s mood", "Remontez le moral de tout le monde"],
        ["Bubble with ideas", "Pétillez d’idées"],
      ]
    ),
    power(
      "blood",
      ["Blood", "Sang"],
      ["Water inside a body", "L’eau dans un corps"],
      ["Kin", "Famille"],
      [
        ["A photo of your family", "Une photo de votre famille"],
        [
          "A red mug that was your grandmother’s",
          "Une tasse rouge qui vient de votre grand-mère",
        ],
        ["With all your heart", "De tout votre cœur"],
        [
          "By taking the team’s pulse every day",
          "En prenant le pouls de l’équipe chaque jour",
        ],
        [
          "A team meeting that feels like family",
          "Une réunion d’équipe où l’on est comme en famille",
        ],
        ["A one-to-one, heart to heart", "Un tête-à-tête, à cœur ouvert"],
        [
          "Feel your blood boil, and don’t let it go",
          "Sentez votre sang ne faire qu’un tour, et ne lâchez rien",
        ],
        [
          "Have your team close ranks around you",
          "Voyez votre équipe faire bloc autour de vous",
        ],
        ["A blood-orange juice", "Un jus d’orange sanguine"],
        [
          "With the colleagues who are like family",
          "Avec les collègues qui sont comme une famille",
        ],
        [
          "Stand by your people to the end",
          "Défendez les vôtres jusqu’au bout",
        ],
        ["Can feel how everyone is doing", "Sentez comment va tout le monde"],
      ]
    ),
  ],
  [
    power(
      "mist",
      ["Mist", "Brume"],
      ["Light vapor rising", "La vapeur légère qui monte"],
      ["Haze", "Brume"],
      [
        ["An essential-oil diffuser", "Un diffuseur d’huiles essentielles"],
        [
          "A print of a misty landscape",
          "Une affiche de paysage dans la brume",
        ],
        [
          "Step by step through the fog, trusting it will lift",
          "Pas à pas dans le brouillard, en sachant qu’il va se lever",
        ],
        [
          "By rising above the details",
          "En prenant de la hauteur sur les détails",
        ],
        [
          "One where nothing is decided yet",
          "Une réunion où rien n’est encore décidé",
        ],
        [
          "An early one, everyone still half asleep",
          "Une réunion au petit matin, tout le monde encore à moitié endormi",
        ],
        [
          "Vanish for a day and let them wonder",
          "Disparaissez une journée et laissez-les se poser des questions",
        ],
        ["Rise above it", "Passez au-dessus"],
        [
          "A steaming tea you forget to drink",
          "Un thé fumant que vous oubliez de boire",
        ],
        ["Stepping out into the morning haze", "Sortir dans la brume du matin"],
        ["Are hard to pin down", "Êtes insaisissable"],
        [
          "Appear and vanish without a sound",
          "Apparaissez et disparaissez sans bruit",
        ],
      ]
    ),
    power(
      "mire",
      ["Mire", "Fange"],
      ["Heavy mud sinking", "La boue lourde qui s’enfonce"],
      ["Mud", "Boue"],
      [
        [
          "A pot of soggy soil you swear something grows in",
          "Un pot de terre détrempée où quelque chose pousse, promis",
        ],
        [
          "A pile of files no one else dares touch",
          "Une pile de dossiers que personne d’autre n’ose toucher",
        ],
        [
          "Slowly, wading through, never stopping",
          "Lentement, en pataugeant, sans jamais s’arrêter",
        ],
        [
          "By sinking deep into the details",
          "En vous enfonçant dans les détails",
        ],
        [
          "One that drags on, which you win in the end",
          "Une réunion qui s’éternise, que vous gagnez à l’usure",
        ],
        [
          "The swamp of a big reorganisation",
          "Le bourbier d’une grande réorganisation",
        ],
        [
          "Let them sink in their own mess",
          "Les laissez s’enliser dans leur propre pagaille",
        ],
        [
          "Bog them down with questions about it",
          "Les noyez sous les questions à ce sujet",
        ],
        ["A thick, dark coffee", "Un café épais et noir"],
        [
          "A walk in the rain, boots full of mud",
          "Une balade sous la pluie, les bottes pleines de boue",
        ],
        ["Slow everything down, on purpose", "Ralentissez tout, exprès"],
        [
          "Can get anyone stuck in a debate",
          "Embourbez n’importe qui dans un débat",
        ],
      ]
    ),
  ],
] as const;

/** Fire: plasma and magma, heat and combustion, lightning and laser. */
const FIRE = [
  [
    power(
      "plasma",
      ["Plasma", "Plasma"],
      ["Glowing superheated matter", "La matière surchauffée et lumineuse"],
      ["Glow", "Éclat"],
      [
        [
          "A plasma ball you touch for luck",
          "Une boule plasma que vous touchez pour la chance",
        ],
        ["A neon sign", "Une enseigne au néon"],
        [
          "Glowing with energy from start to finish",
          "Rayonnant d’énergie du début à la fin",
        ],
        ["By lighting up the whole team", "En électrisant toute l’équipe"],
        [
          "A launch party, lights everywhere",
          "Une fête de lancement, des lumières partout",
        ],
        [
          "A big presentation on the main stage",
          "Une grande présentation sur la scène principale",
        ],
        [
          "Shine so brightly next time that no one can miss you",
          "Brillez tellement la prochaine fois que personne ne pourra vous rater",
        ],
        [
          "Present the next one yourself, in full light",
          "Présentez le suivant vous-même, en pleine lumière",
        ],
        ["An energy drink", "Une boisson énergisante"],
        [
          "Lighting up the break room with stories",
          "Animer la salle de pause de vos histoires",
        ],
        ["Light up every screen", "Illuminez chaque écran"],
        ["Shine brighter than anyone", "Brillez plus que tout le monde"],
      ]
    ),
    power(
      "magma",
      ["Magma", "Magma"],
      ["Molten rock", "La roche en fusion"],
      ["Molten", "Fusion"],
      [
        ["A lava stone", "Une pierre de lave"],
        ["A volcano poster", "Une affiche de volcan"],
        [
          "Slowly, but nothing stops you",
          "Lentement, mais rien ne vous arrête",
        ],
        [
          "Boiling quietly under the surface",
          "En bouillonnant en silence sous la surface",
        ],
        [
          "A tense one where it all finally comes out",
          "Une réunion tendue où tout finit par sortir",
        ],
        [
          "The one where you say what’s been building up",
          "Celle où vous dites enfin ce qui couve depuis longtemps",
        ],
        [
          "Simmer for weeks, then erupt",
          "Bouillez des semaines, puis explosez",
        ],
        [
          "Say nothing, but never forget",
          "Ne dites rien, mais n’oubliez jamais",
        ],
        ["A scalding black coffee", "Un café noir brûlant"],
        ["The spiciest dish on the menu", "Le plat le plus épicé de la carte"],
        [
          "Look calm, but no one wants to see you angry",
          "Avez l’air calme, mais personne ne veut vous voir en colère",
        ],
        [
          "Move slowly and change everything",
          "Avancez lentement et changez tout",
        ],
      ]
    ),
  ],
  [
    power(
      "heat",
      ["Heat", "Chaleur"],
      ["Temperature without flame", "La température sans flamme"],
      ["Warmth", "Chaleur"],
      [
        ["A heated mug", "Une tasse chauffante"],
        [
          "A warm knitted cardigan on your chair",
          "Un gilet en laine sur votre chaise",
        ],
        [
          "Steadily, keeping the warmth up",
          "Avec constance, en gardant la chaleur",
        ],
        [
          "By making sure everyone feels welcome",
          "En veillant à ce que tout le monde se sente bien",
        ],
        [
          "A cosy one with tea and biscuits",
          "Une réunion douillette avec thé et biscuits",
        ],
        ["Welcoming new starters", "L’accueil des nouvelles recrues"],
        [
          "Stay warm, and let them feel how cold that was",
          "Gardez votre chaleur, et laissez-les sentir le froid de leur geste",
        ],
        [
          "Have a warm but firm word with them",
          "Leur parlez, avec chaleur mais fermeté",
        ],
        ["A warm soup", "Une soupe chaude"],
        ["By the radiator, nice and warm", "Près du radiateur, bien au chaud"],
        ["Make everyone feel at home", "Mettez tout le monde à l’aise"],
        ["Warm up the coldest room", "Réchauffez la salle la plus froide"],
      ]
    ),
    power(
      "combustion",
      ["Combustion", "Combustion"],
      ["Flame consuming fuel", "La flamme qui dévore son combustible"],
      ["Blaze", "Brasier"],
      [
        [
          "A scented candle, always lit",
          "Une bougie parfumée, toujours allumée",
        ],
        [
          "A lighter you flick while you think",
          "Un briquet que vous faites claquer en réfléchissant",
        ],
        [
          "Working late into the night",
          "En travaillant jusqu’au bout de la nuit",
        ],
        [
          "On caffeine, deadlines and adrenaline",
          "Au café, aux échéances et à l’adrénaline",
        ],
        ["A heated debate", "Un débat enflammé"],
        ["A crisis meeting", "Une réunion de crise"],
        ["Burn the bridge, no regrets", "Coupez les ponts, sans regret"],
        ["Blow up, there and then", "Explosez, sur-le-champ"],
        ["A double espresso, downed in one", "Un double expresso, d’un trait"],
        [
          "A good rant with your colleagues",
          "Râler un bon coup avec les collègues",
        ],
        ["Go all in, every time", "Vous donnez à fond, à chaque fois"],
        ["Burn through projects", "Dévorez les projets"],
      ]
    ),
  ],
  [
    power(
      "lightning",
      ["Lightning", "Foudre"],
      ["Wild branching energy", "L’énergie sauvage qui se ramifie"],
      ["Spark", "Étincelle"],
      [
        [
          "A photo of a storm, lightning mid-strike",
          "Une photo d’orage, l’éclair en plein vol",
        ],
        ["Three chargers, all plugged in", "Trois chargeurs, tous branchés"],
        [
          "In sudden bursts, all at once",
          "Par éclairs soudains, tout d’un coup",
        ],
        [
          "By jumping between ten tasks at a time",
          "En sautant entre dix tâches à la fois",
        ],
        [
          "A lightning round of five-minute pitches",
          "Une série éclair de pitchs de cinq minutes",
        ],
        [
          "A wild brainstorm, ideas branching everywhere",
          "Un brainstorming débridé, les idées dans tous les sens",
        ],
        [
          "Strike back at once, in front of everyone",
          "Ripostez aussitôt, devant tout le monde",
        ],
        [
          "Have ten new ideas by lunch",
          "Trouvez dix nouvelles idées avant midi",
        ],
        ["Three espressos, quick", "Trois expressos, vite"],
        [
          "There isn’t one: you’re everywhere at once",
          "Il n’y en a pas : vous êtes partout à la fois",
        ],
        ["Think faster than you talk", "Pensez plus vite que vous ne parlez"],
        ["Electrify the room", "Électrisez l’ambiance"],
      ]
    ),
    power(
      "laser",
      ["Laser", "Laser"],
      ["One focused beam", "Un seul rayon concentré"],
      ["Focus", "Précision"],
      [
        ["A laser pointer", "Un pointeur laser"],
        [
          "A single notebook for a single goal",
          "Un seul carnet pour un seul objectif",
        ],
        ["One goal, nothing else", "Un seul objectif, rien d’autre"],
        [
          "Headphones on, notifications off",
          "Casque sur les oreilles, notifications coupées",
        ],
        [
          "A precise one, with exact numbers",
          "Une réunion précise, chiffres à l’appui",
        ],
        [
          "One question, one decision, done",
          "Une question, une décision, terminé",
        ],
        [
          "Point to the exact line you wrote, with the time",
          "Montrez la ligne exacte que vous avez écrite, avec l’heure",
        ],
        [
          "Aim straight at that person, and only them",
          "Visez cette personne, et elle seule",
        ],
        ["A ristretto", "Un ristretto"],
        ["Only once the task is done", "Seulement une fois la tâche finie"],
        ["Never miss a detail", "Ne ratez jamais un détail"],
        ["See only the target", "Ne voyez que la cible"],
      ]
    ),
  ],
] as const;

/** Air: gravity and void, smoke and cyclone, sound and thunder. */
const AIR = [
  [
    power(
      "gravity",
      ["Gravity", "Gravité"],
      ["Weight", "Le poids"],
      ["Pull", "Attraction"],
      [
        ["A Newton’s cradle", "Un pendule de Newton"],
        ["A globe", "Un globe terrestre"],
        [
          "By keeping everyone pulled together",
          "En gardant tout le monde soudé",
        ],
        ["With both feet on the ground", "Les pieds bien sur terre"],
        [
          "One where everyone gathers around you",
          "Une réunion où tout le monde gravite autour de vous",
        ],
        [
          "A serious one that carries weight",
          "Une réunion sérieuse, qui pèse dans les décisions",
        ],
        [
          "Let your reputation do the talking",
          "Laissez parler votre réputation",
        ],
        ["Pull everyone back to the facts", "Ramenez tout le monde aux faits"],
        ["Everyone ends up at your desk", "Tout le monde finit à votre bureau"],
        ["A big mug of tea that grounds you", "Un grand thé qui vous pose"],
        ["Draw people in", "Attirez les gens"],
        [
          "Keep everyone’s feet on the ground",
          "Gardez tout le monde les pieds sur terre",
        ],
      ]
    ),
    power(
      "void",
      ["Void", "Vide"],
      ["Emptiness", "Le vide"],
      ["Stillness", "Néant"],
      [
        ["Nothing: an empty desk", "Rien : un bureau vide"],
        ["A black notebook with empty pages", "Un carnet noir aux pages vides"],
        [
          "By emptying your mind of everything else",
          "En faisant le vide dans votre tête",
        ],
        ["In silence, in the dark", "Dans le silence, dans le noir"],
        ["A cancelled one", "Une réunion annulée"],
        [
          "One where you can stay silent",
          "Une réunion où vous pouvez vous taire",
        ],
        [
          "Say nothing: silence is louder",
          "Ne dites rien : le silence parle plus fort",
        ],
        ["Vanish from their projects", "Disparaissez de leurs projets"],
        ["None: you skip it", "Aucune : vous la sautez"],
        ["Ten minutes staring into space", "Dix minutes à fixer le vide"],
        ["Are a mystery", "Êtes un mystère"],
        ["Can make a room go silent", "Faites taire une salle"],
      ]
    ),
  ],
  [
    power(
      "smoke",
      ["Smoke", "Fumée"],
      ["Drifting outward", "Dériver vers l’extérieur"],
      ["Wisp", "Volute"],
      [
        ["An incense stick", "Un bâton d’encens"],
        ["A lamp with a smoky glass shade", "Une lampe à l’abat-jour fumé"],
        [
          "By drifting from one task to another",
          "En dérivant d’une tâche à l’autre",
        ],
        [
          "Spreading the work out, bit by bit",
          "En étalant le travail, petit à petit",
        ],
        [
          "An open-door one anyone can drift into",
          "Une réunion porte ouverte où l’on passe quand on veut",
        ],
        [
          "A relaxed one that wanders off topic",
          "Une réunion détendue qui part sur d’autres sujets",
        ],
        [
          "Let it drift away: it’s not worth it",
          "Laissez filer : ça n’en vaut pas la peine",
        ],
        ["Drift off to a better team", "Partez vers une meilleure équipe"],
        ["A smoky lapsang tea", "Un thé fumé lapsang"],
        ["Wandering wherever the day takes you", "Flâner au gré de la journée"],
        ["Are there, and then you’re not", "Êtes là, puis plus là"],
        [
          "Spread calm wherever you go",
          "Répandez le calme partout où vous passez",
        ],
      ]
    ),
    power(
      "cyclone",
      ["Cyclone", "Cyclone"],
      ["Spinning inward", "Tourner vers l’intérieur"],
      ["Whirl", "Tourbillon"],
      [
        ["A desk fan on full blast", "Un ventilateur à fond"],
        ["A spinning chair", "Une chaise qui tourne"],
        ["In a whirlwind, everything at once", "En tourbillon, tout à la fois"],
        [
          "By pulling everyone in with you",
          "En entraînant tout le monde avec vous",
        ],
        [
          "A chaotic one that ends with a decision",
          "Une réunion chaotique qui finit par une décision",
        ],
        [
          "A stand-up where you whirl through the list",
          "Un point debout où vous expédiez la liste",
        ],
        ["Storm into their office", "Débarquez en trombe dans leur bureau"],
        [
          "Spin it round until it comes back to you",
          "Retournez la situation jusqu’à ce qu’elle vous revienne",
        ],
        [
          "Going round the floor talking to everyone",
          "Faire le tour de l’étage en parlant à tout le monde",
        ],
        [
          "A coffee, gulped while pacing",
          "Un café avalé en faisant les cent pas",
        ],
        ["Are a force of nature", "Êtes une force de la nature"],
        ["Turn everything upside down", "Mettez tout sens dessus dessous"],
      ]
    ),
  ],
  [
    power(
      "sound",
      ["Sound", "Son"],
      ["Controlled vibration", "La vibration maîtrisée"],
      ["Rhythm", "Rythme"],
      [
        ["Good headphones", "Un bon casque audio"],
        [
          "A small speaker playing jazz",
          "Une petite enceinte qui joue du jazz",
        ],
        ["With the perfect playlist", "Avec la playlist parfaite"],
        ["At a steady rhythm", "À un rythme régulier"],
        ["A podcast recording", "L’enregistrement d’un podcast"],
        ["One where you get to speak", "Une réunion où vous prenez la parole"],
        [
          "Say so, clearly, in the right tone",
          "Le dites, clairement, sur le bon ton",
        ],
        [
          "Tell the story so well that everyone knows",
          "Racontez l’histoire si bien que tout le monde sait",
        ],
        ["Humming at the coffee machine", "Fredonner à la machine à café"],
        ["A music break, eyes closed", "Une pause musique, les yeux fermés"],
        ["Set the tone", "Donnez le ton"],
        ["Always know what to say", "Savez toujours quoi dire"],
      ]
    ),
    power(
      "thunder",
      ["Thunder", "Tonnerre"],
      ["Raw shockwave", "L’onde de choc brute"],
      ["Boom", "Fracas"],
      [
        ["A big brass gong", "Un grand gong en cuivre"],
        [
          "A rubber stamp you slam down",
          "Un tampon que vous abattez d’un coup",
        ],
        [
          "With one huge push at the end",
          "Avec un énorme coup de collier à la fin",
        ],
        [
          "Loudly, so everyone knows",
          "Bruyamment, pour que tout le monde le sache",
        ],
        [
          "One where you bang on the table",
          "Une réunion où vous tapez du poing sur la table",
        ],
        ["A big announcement", "Une grande annonce"],
        [
          "Raise your voice so the whole floor hears",
          "Haussez la voix pour que tout l’étage entende",
        ],
        [
          "Thunder once, and it never happens again",
          "Tonnez une fois, et ça n’arrive plus jamais",
        ],
        [
          "Laughing so loud the floor shakes",
          "Rire si fort que l’étage en tremble",
        ],
        ["A can cracked open with a bang", "Une canette ouverte d’un coup sec"],
        ["Arrive with a bang", "Arrivez avec fracas"],
        [
          "Shake the room when you speak",
          "Faites trembler la salle quand vous parlez",
        ],
      ]
    ),
  ],
] as const;

/** Each element's mirrored pairs: the light power, then its dark mirror. */
export const POWERS = {
  air: AIR,
  earth: EARTH,
  fire: FIRE,
  water: WATER,
} satisfies Record<string, readonly (readonly [Power, Power])[]>;
