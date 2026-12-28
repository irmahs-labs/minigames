import type bank from "./sounds.json";

export const CATEGORIES = {
  all: { en: "All objects", fr: "Tous les objets" },
  fragile: { en: "Ceramics and glass", fr: "Céramique et verre" },
  electronics: { en: "Electronics", fr: "Électronique" },
  instruments: { en: "Musical instruments", fr: "Instruments" },
  misc: { en: "Toys and curios", fr: "Jouets et curiosités" },
  pc_parts: { en: "PC parts", fr: "Composants PC" },
  science: { en: "Science", fr: "Sciences" },
  art: { en: "Art supplies", fr: "Beaux-arts" },
  books: { en: "Books", fr: "Livres" },
  lighting: { en: "Lighting", fr: "Lampes" },
  stationery: { en: "Stationery", fr: "Papeterie" },
};

export const PALETTES = {
  classic: { en: "Classic", fr: "Classique" },
  coastal: { en: "Coastal", fr: "Bord de mer" },
  sunset: { en: "Sunset", fr: "Crépuscule" },
  midnight: { en: "Midnight", fr: "Minuit" },
};

export type Category = keyof typeof CATEGORIES;

export type Palette = keyof typeof PALETTES;

export type ObjectId = keyof typeof bank.objects;

const item = (
  id: ObjectId,
  category: Exclude<Category, "all">,
  fr: string,
  hasPalettes: boolean
) => ({ id, category, fr, hasPalettes });

/** The first shelf mixes materials. All IDs match both original manifests and the sound pack. */
export const OBJECTS = [
  item("vase", "fragile", "le vase", true),
  item("crt_television", "electronics", "la télé", false),
  item("alarm_clock", "electronics", "le réveil", true),
  item("ink_bottle", "art", "le flacon d’encre", true),
  item("piggy_bank", "fragile", "la tirelire", true),
  item("radio", "electronics", "la radio", false),
  item("pop_up_book", "books", "le livre animé", true),
  item("thick_novel", "books", "le gros roman", true),
  item("slim_book", "books", "le livre mince", true),
  item("encyclopedia", "books", "l’encyclopédie", true),
  item("globe_lamp", "lighting", "la lampe globe", false),
  item("adjustable_lamp", "lighting", "la lampe articulée", false),
  item("microscope", "science", "le microscope", false),
  item("magnifying_glass", "science", "la loupe", true),
  item("ruler", "stationery", "la règle", true),
  item("wooden_pencil", "stationery", "le crayon", true),
  item("mechanical_pencil", "stationery", "le porte-mine", true),
  item("ballpoint_pen", "stationery", "le stylo à bille", true),
  item("fountain_pen", "stationery", "le stylo-plume", true),
  item("marker", "stationery", "le feutre", true),
  item("painters_palette", "art", "la palette de peintre", true),
  item("watercolour_set", "art", "la boîte d’aquarelles", true),
  item("paint_tube", "art", "le tube de peinture", true),
  item("round_brush", "art", "le pinceau rond", true),
  item("flat_brush", "art", "le pinceau plat", true),
  item("palette_knife", "art", "le couteau à palette", true),
  item("paint_roller", "art", "le rouleau de peinture", true),
  item("easel", "art", "le chevalet", false),
  item("stretched_canvas", "art", "la toile", false),
  item("sketchbook", "art", "le carnet de croquis", true),
  item("paint_can", "art", "le pot de peinture", true),
  item("greek_bust", "art", "le buste grec", false),
  item("artist_mannequin", "art", "le mannequin en bois", true),
  item("brush_holder", "art", "le pot à pinceaux", true),
  item("spray_paint", "art", "la bombe de peinture", true),
  item("box_of_pastels", "art", "la boîte de pastels", true),
  item("glue_bottle", "art", "le flacon de colle", true),
  item("sharpener", "art", "le taille-crayon", true),
  item("scissors", "art", "les ciseaux", true),
  item("mixing_palette", "art", "la palette de mélange", true),
  item("framed_painting", "art", "le tableau", false),
  item("test_tube_rack", "science", "les tubes à essai", true),
  item("erlenmeyer_flask", "science", "la fiole Erlenmeyer", true),
  item("beaker", "science", "le bécher", true),
  item("graduated_cylinder", "science", "l’éprouvette graduée", true),
  item("skull", "science", "le crâne", true),
  item("solar_system", "science", "le système solaire", false),
  item("newtons_cradle", "science", "le pendule de Newton", false),
  item("desktop_globe", "science", "le globe terrestre", false),
  item("coloured_pencils", "art", "les crayons de couleur", true),
  item("plate", "fragile", "l’assiette", true),
  item("mug", "fragile", "le mug", true),
  item("cup", "fragile", "la tasse", true),
  item("tall_vase", "fragile", "le grand vase", false),
  item("snow_globe", "fragile", "la boule à neige", true),
  item("wine_glass", "fragile", "le verre à vin", true),
  item("perfume_bottle", "fragile", "le flacon de parfum", true),
  item("mason_jar", "fragile", "le bocal", true),
  item("teapot_and_saucer", "fragile", "la théière et la soucoupe", true),
  item("porcelain_rabbit", "fragile", "le lapin en porcelaine", true),
  item("crystal_ball", "fragile", "la boule de cristal", true),
  item("plant_pot", "fragile", "le pot de fleurs", true),
  item("hourglass", "fragile", "le sablier", true),
  item("rotary_phone", "electronics", "le téléphone à cadran", true),
  item("typewriter", "electronics", "la machine à écrire", false),
  item("crt_monitor", "electronics", "le moniteur cathodique", false),
  item("keyboard", "electronics", "le clavier", false),
  item("calculator", "electronics", "la calculatrice", true),
  item("instant_camera", "electronics", "l’appareil photo instantané", true),
  item("cassette_player", "electronics", "le lecteur de cassettes", false),
  item("desk_fan", "electronics", "le ventilateur de bureau", false),
  item("rubber_duck", "misc", "le canard en plastique", true),
  item("garden_gnome", "misc", "le nain de jardin", false),
  item("trophy", "misc", "le trophée", true),
  item("music_box", "misc", "la boîte à musique", true),
  item("chess_set", "misc", "le jeu d’échecs", false),
  item("matryoshka_dolls", "misc", "les poupées russes", true),
  item("cuckoo_clock", "misc", "le coucou", false),
  item("lava_lamp", "misc", "la lampe à lave", false),
  item("disco_ball", "misc", "la boule à facettes", false),
  item("watermelon", "misc", "la pastèque", false),
  item("laptop", "electronics", "l’ordinateur portable", false),
  item("motherboard", "pc_parts", "la carte mère", false),
  item("cpu", "pc_parts", "le processeur", true),
  item("gpu", "pc_parts", "la carte graphique", false),
  item("ram", "pc_parts", "la barrette de mémoire", true),
  item("m2_ssd", "pc_parts", "le SSD M.2", true),
  item("hdd", "pc_parts", "le disque dur", true),
  item("psu", "pc_parts", "le bloc d’alimentation", false),
  item("case_fan", "pc_parts", "le ventilateur", true),
  item("cpu_cooler", "pc_parts", "le refroidisseur du processeur", false),
  item("sound_card", "pc_parts", "la carte son", true),
  item("wi_fi_card", "pc_parts", "la carte Wi-Fi", true),
  item("tower_case", "pc_parts", "la tour", false),
  item("floppy_disk", "pc_parts", "la disquette", true),
  item("sata_ssd", "pc_parts", "le SSD SATA", true),
  item("acoustic_guitar", "instruments", "la guitare acoustique", false),
  item("electric_guitar", "instruments", "la guitare électrique", false),
  item("bass_guitar", "instruments", "la basse", false),
  item("violin", "instruments", "le violon", false),
  item("grand_piano", "instruments", "le piano à queue", false),
  item("digital_keyboard", "instruments", "le clavier numérique", false),
  item("drum_kit", "instruments", "la batterie", false),
  item("bongos", "instruments", "les bongos", false),
  item("trumpet", "instruments", "la trompette", false),
  item("saxophone", "instruments", "le saxophone", false),
  item("concert_flute", "instruments", "la flûte traversière", false),
  item("accordion", "instruments", "l’accordéon", false),
  item("ukulele", "instruments", "le ukulélé", false),
  item("tambourine", "instruments", "le tambourin", true),
  item("pan_flute", "instruments", "la flûte de Pan", true),
  item("french_horn", "instruments", "le cor", false),
];

export type Shelf = readonly (typeof OBJECTS)[number][];

export const SHELF_SIZE = 6;

/** Wrap short categories and the last page back to the start, keeping every bay playable. */
export const shelvesFor = (category: Category) => {
  const pool = OBJECTS.filter(
    (obj) => category === "all" || obj.category === category
  );

  const pages = Math.ceil(pool.length / SHELF_SIZE);

  const slots = Array.from(
    { length: pages * SHELF_SIZE },
    (_, i) => pool[i % pool.length]
  );

  return Array.from({ length: pages }, (_, i) =>
    slots
      .slice(i * SHELF_SIZE, (i + 1) * SHELF_SIZE)
      .filter((obj) => obj !== undefined)
  );
};

export const modelPath = (object: ReturnType<typeof item>, palette: Palette) =>
  `models/${object.hasPalettes ? palette : "classic"}/${object.id}.glb.gz`;

/** A shard falls under gravity, bounces once and comes to rest on its shelf. */
export const flight = (height: number, speed: number, seconds: number) => {
  const gravity = 15;
  const impact = Math.sqrt(speed ** 2 + 2 * gravity * height);
  const first = (speed + impact) / gravity;
  const rebound = impact * 0.26;
  const end = first + (2 * rebound) / gravity;
  const time = Math.min(end, seconds);
  const bounce = time - first;

  const y =
    bounce < 0
      ? height + speed * time - (gravity * time ** 2) / 2
      : rebound * bounce - (gravity * bounce ** 2) / 2;

  return { done: time >= end, progress: time / end, y: Math.max(0, y) };
};
