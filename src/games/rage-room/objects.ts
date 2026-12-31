import type bank from "./sounds.json";

export type ObjectId = keyof typeof bank.objects;

const item = (
  id: ObjectId,
  category:
    | "art"
    | "books"
    | "dairy"
    | "groceries"
    | "electronics"
    | "fragile"
    | "instruments"
    | "lighting"
    | "misc"
    | "pc_parts"
    | "science"
    | "stationery",
  fr: string
) => ({ id, category, fr });

/** Each ID has a model and a sound entry. */
export const OBJECTS = [
  item("apple", "groceries", "la pomme"),
  item("orange", "groceries", "l’orange"),
  item("soup_can", "groceries", "la boîte de soupe"),
  item("cereal_box", "groceries", "la boîte de céréales"),
  item("binder", "stationery", "le classeur"),
  item("glaze_jar", "art", "le pot d’émail"),
  item("printer", "electronics", "l’imprimante"),
  item("computer_mouse", "pc_parts", "la souris"),
  item("amphora", "fragile", "l’amphore"),
  item("glazed_bowl", "fragile", "le bol émaillé"),

  item("milk_carton", "dairy", "la brique de lait"),
  item("milk_jug", "dairy", "le bidon de lait"),
  item("yoghurt", "dairy", "le yaourt"),
  item("vase", "fragile", "le vase"),
  item("crt_television", "electronics", "la télé"),
  item("alarm_clock", "electronics", "le réveil"),
  item("ink_bottle", "art", "le flacon d’encre"),
  item("piggy_bank", "fragile", "la tirelire"),
  item("radio", "electronics", "la radio"),
  item("pop_up_book", "books", "le livre animé"),
  item("thick_novel", "books", "le gros roman"),
  item("slim_book", "books", "le livre mince"),
  item("encyclopedia", "books", "l’encyclopédie"),
  item("globe_lamp", "lighting", "la lampe globe"),
  item("adjustable_lamp", "lighting", "la lampe articulée"),
  item("microscope", "science", "le microscope"),
  item("magnifying_glass", "science", "la loupe"),
  item("ruler", "stationery", "la règle"),
  item("wooden_pencil", "stationery", "le crayon"),
  item("mechanical_pencil", "stationery", "le porte-mine"),
  item("ballpoint_pen", "stationery", "le stylo à bille"),
  item("fountain_pen", "stationery", "le stylo-plume"),
  item("marker", "stationery", "le feutre"),
  item("painters_palette", "art", "la palette de peintre"),
  item("watercolour_set", "art", "la boîte d’aquarelles"),
  item("paint_tube", "art", "le tube de peinture"),
  item("round_brush", "art", "le pinceau rond"),
  item("flat_brush", "art", "le pinceau plat"),
  item("palette_knife", "art", "le couteau à palette"),
  item("paint_roller", "art", "le rouleau de peinture"),
  item("easel", "art", "le chevalet"),
  item("stretched_canvas", "art", "la toile"),
  item("sketchbook", "art", "le carnet de croquis"),
  item("paint_can", "art", "le pot de peinture"),
  item("greek_bust", "art", "le buste grec"),
  item("artist_mannequin", "art", "le mannequin en bois"),
  item("brush_holder", "art", "le pot à pinceaux"),
  item("spray_paint", "art", "la bombe de peinture"),
  item("box_of_pastels", "art", "la boîte de pastels"),
  item("glue_bottle", "art", "le flacon de colle"),
  item("sharpener", "art", "le taille-crayon"),
  item("scissors", "art", "les ciseaux"),
  item("mixing_palette", "art", "la palette de mélange"),
  item("framed_painting", "art", "le tableau"),
  item("test_tube_rack", "science", "les tubes à essai"),
  item("erlenmeyer_flask", "science", "la fiole Erlenmeyer"),
  item("beaker", "science", "le bécher"),
  item("graduated_cylinder", "science", "l’éprouvette graduée"),
  item("skull", "science", "le crâne"),
  item("solar_system", "science", "le système solaire"),
  item("newtons_cradle", "science", "le pendule de Newton"),
  item("desktop_globe", "science", "le globe terrestre"),
  item("coloured_pencils", "art", "les crayons de couleur"),
  item("plate", "fragile", "l’assiette"),
  item("mug", "fragile", "le mug"),
  item("cup", "fragile", "la tasse"),
  item("tall_vase", "fragile", "le grand vase"),
  item("snow_globe", "fragile", "la boule à neige"),
  item("wine_glass", "fragile", "le verre à vin"),
  item("perfume_bottle", "fragile", "le flacon de parfum"),
  item("mason_jar", "fragile", "le bocal"),
  item("teapot_and_saucer", "fragile", "la théière et la soucoupe"),
  item("porcelain_rabbit", "fragile", "le lapin en porcelaine"),
  item("crystal_ball", "fragile", "la boule de cristal"),
  item("plant_pot", "fragile", "le pot de fleurs"),
  item("hourglass", "fragile", "le sablier"),
  item("rotary_phone", "electronics", "le téléphone à cadran"),
  item("typewriter", "electronics", "la machine à écrire"),
  item("crt_monitor", "electronics", "le moniteur cathodique"),
  item("keyboard", "electronics", "le clavier"),
  item("calculator", "electronics", "la calculatrice"),
  item("instant_camera", "electronics", "l’appareil photo instantané"),
  item("cassette_player", "electronics", "le lecteur de cassettes"),
  item("desk_fan", "electronics", "le ventilateur de bureau"),
  item("rubber_duck", "misc", "le canard en plastique"),
  item("garden_gnome", "misc", "le nain de jardin"),
  item("trophy", "misc", "le trophée"),
  item("music_box", "misc", "la boîte à musique"),
  item("chess_set", "misc", "le jeu d’échecs"),
  item("matryoshka_dolls", "misc", "les poupées russes"),
  item("cuckoo_clock", "misc", "le coucou"),
  item("lava_lamp", "misc", "la lampe à lave"),
  item("disco_ball", "misc", "la boule à facettes"),
  item("watermelon", "misc", "la pastèque"),
  item("laptop", "electronics", "l’ordinateur portable"),
  item("motherboard", "pc_parts", "la carte mère"),
  item("cpu", "pc_parts", "le processeur"),
  item("gpu", "pc_parts", "la carte graphique"),
  item("ram", "pc_parts", "la barrette de mémoire"),
  item("m2_ssd", "pc_parts", "le SSD M.2"),
  item("hdd", "pc_parts", "le disque dur"),
  item("psu", "pc_parts", "le bloc d’alimentation"),
  item("case_fan", "pc_parts", "le ventilateur"),
  item("cpu_cooler", "pc_parts", "le refroidisseur du processeur"),
  item("sound_card", "pc_parts", "la carte son"),
  item("wi_fi_card", "pc_parts", "la carte Wi-Fi"),
  item("tower_case", "pc_parts", "la tour"),
  item("floppy_disk", "pc_parts", "la disquette"),
  item("sata_ssd", "pc_parts", "le SSD SATA"),
  item("acoustic_guitar", "instruments", "la guitare acoustique"),
  item("electric_guitar", "instruments", "la guitare électrique"),
  item("bass_guitar", "instruments", "la basse"),
  item("violin", "instruments", "le violon"),
  item("grand_piano", "instruments", "le piano à queue"),
  item("digital_keyboard", "instruments", "le clavier numérique"),
  item("drum_kit", "instruments", "la batterie"),
  item("bongos", "instruments", "les bongos"),
  item("trumpet", "instruments", "la trompette"),
  item("saxophone", "instruments", "le saxophone"),
  item("concert_flute", "instruments", "la flûte traversière"),
  item("accordion", "instruments", "l’accordéon"),
  item("ukulele", "instruments", "le ukulélé"),
  item("tambourine", "instruments", "le tambourin"),
  item("pan_flute", "instruments", "la flûte de Pan"),
  item("french_horn", "instruments", "le cor"),
];

export type Stock = readonly ((typeof OBJECTS)[number] & {
  shelf?: number;
  stackedOn?: number;
})[];

export const shuffled = <T>(values: readonly T[], random = Math.random) => {
  const copy = [...values];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i];
    const b = copy[j];

    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }

  return copy;
};

export const modelPath = (object: ReturnType<typeof item>) =>
  `models/classic/${object.id}.glb.gz`;
