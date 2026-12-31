import {
  part,
  assemble,
  poweredAppliance,
  ivory,
  gold,
  walnut,
  steel,
  dark,
  sides,
  place,
  table,
  chair,
  cabinet,
  shelving,
  cupboard,
  storageUnit,
  finishes,
  storageSpots,
} from "./furniture";
import type { Layout } from "./furniture";
import { OBJECTS, shuffled } from "./objects";
import type { ObjectId, Stock } from "./objects";
import { workplaces } from "./workplaces";

export {
  ROOMS,
  finishes,
  storage,
  storageSpots,
  insideStorage,
} from "./furniture";

export type { Layout } from "./furniture";

const sofa = (cloth: string) =>
  assemble("sofa", [
    part(cloth, [2.24, 0.31, 1], [0, 0.195, 0.28], 0.07),
    part(cloth, [2.24, 0.83, 0.21], [0, 0.62, -0.13], 0.09),
    ...[-1, 1].flatMap((side) => [
      part(cloth, [0.21, 0.48, 0.9], [side * 1.015, 0.435, 0.37], 0.09),
      part("#54a69c", [0.91, 0.16, 0.79], [side * 0.455, 0.43, 0.385], 0.065),
      part("#43928e", [0.9, 0.52, 0.19], [side * 0.455, 0.77, 0.07], 0.08),
      part(
        side === 1 ? gold : "#ef926d",
        [0.38, 0.38, 0.16],
        [side * 0.68, 0.7, 0.25],
        0.075
      ),
    ]),
  ]);

const bed = (wood: string, cloth: string) =>
  assemble("bed", [
    part(wood, [1.84, 0.3, 2.1], [0, 0.18, 0.28], 0.045),
    part(wood, [1.88, 1.08, 0.12], [0, 0.54, -0.82], 0.06),
    part("#dbafcb", [1.72, 0.6, 0.08], [0, 0.73, -0.72], 0.04),
    part(ivory, [1.8, 0.26, 2.07], [0, 0.46, 0.28], 0.08),
    ...[-1, 1].map((side) =>
      part(ivory, [0.75, 0.15, 0.41], [side * 0.42, 0.665, -0.45], 0.07)
    ),
    part(cloth, [1.83, 0.08, 1.49], [0, 0.63, 0.61], 0.04),
    part("#e7b6d2", [1.83, 0.06, 0.22], [0, 0.7, -0.04], 0.03),
    ...[-1, 0, 1].map((i) =>
      part("#f2c8ce", [1.82, 0.012, 0.046], [0, 0.676, 1.08 + i * 0.09], 0.005)
    ),
  ]);

const bedroom = () => {
  const { wood, accent } = finishes.bedroom;

  const parts = [
    ...bed(wood, accent).map((piece): ReturnType<typeof part> => ({
      ...piece,
      at: [piece.at[0], piece.at[1], piece.at[2] - 1.16],
    })),
    ...cabinet(1.235, -1.75, 0.54, 0.59, 0.56, 1, wood, ivory),
    ...cupboard("bedroom", wood),
    ...table(wood, -1.78, -1.68, 1.46, 0.76, 0.72),
    ...chair(-1.78, -0.99, 1, "#e495a7"),
    // Dresser below the display shelves on the left wall.
    ...assemble("counter", [
      part(wood, [0.48, 0.81, 1.65], [-2.31, 0.405, 0.58]),
      part(ivory, [0.53, 0.05, 1.69], [-2.31, 0.835, 0.58]),
      ...[0.17, 0.43, 0.69].flatMap((y) => [
        part("#f2cdb2", [0.04, 0.235, 1.59], [-2.06, y, 0.58]),
        ...sides.map((side) =>
          part(gold, [0.045, 0.04, 0.16], [-2.02, y, 0.58 + side * 0.42])
        ),
      ]),
    ]),
    ...assemble(
      "shelf",
      [1.34, 1.81].map((y) =>
        part(wood, [0.33, 0.04, 1.64], [-2.41, y - 0.02, 0.58])
      )
    ),
    // Low book bench beside the wardrobe.
    ...assemble("counter", [
      part(wood, [0.46, 0.46, 1.42], [2.31, 0.23, -0.24]),
      part("#e7adbf", [0.47, 0.08, 1.44], [2.31, 0.5, -0.24], 0.035),
    ]),
    ...assemble(
      "shelf",
      [0.99, 1.49].map((y) =>
        part(wood, [0.36, 0.04, 1.42], [2.39, y - 0.02, -0.24])
      )
    ),
  ];

  const spots = [
    place("alarm_clock", 1.24, 0.59, -1.68, 0.22),
    place("adjustable_lamp", -2.27, 0.76, -1.84, 0.39),
    place("laptop", -1.77, 0.76, -1.67, 0.43),
    place("mug", -1.28, 0.76, -1.66, 0.15),
    place("sketchbook", 2.3, 0.54, -0.66, 0.32),
    place("thick_novel", 2.3, 0.54, -0.23, 0.27),
    place("slim_book", 2.3, 0.54, 0.19, 0.26),
    ...(
      [
        "perfume_bottle",
        "music_box",
        "instant_camera",
        "piggy_bank",
        "lava_lamp",
      ] as const
    ).map((id, i) => place(id, -2.27, 0.86, -0.05 + i * 0.315, 0.245)),
    ...(
      [
        "snow_globe",
        "porcelain_rabbit",
        "matryoshka_dolls",
        "pop_up_book",
      ] as const
    ).map((id, i) =>
      place(id, -2.4, i < 2 ? 1.34 : 1.81, 0.27 + (i % 2) * 0.64, 0.255)
    ),
    ...(["encyclopedia", "desktop_globe", "trophy", "hourglass"] as const).map(
      (id, i) =>
        place(id, 2.38, i < 2 ? 0.99 : 1.49, -0.56 + (i % 2) * 0.64, 0.27)
    ),
  ];

  return { parts, spots };
};

const living = () => {
  const { accent, wood } = finishes.living;

  const parts = [
    ...sofa(accent).map((piece): ReturnType<typeof part> => ({
      ...piece,
      at: [piece.at[0], piece.at[1], 1.28 - piece.at[2]],
    })),
    ...cabinet(0, -1.73, 2.32, 0.52, 0.65, 4, wood, walnut),
    ...table(wood, 0, -0.34, 1.37, 0.43, 0.63),
    ...cabinet(-1.56, 1, 0.57, 0.57, 0.57, 1, wood, walnut),
    ...shelving(1.91, 1.07, [0.16, 0.65, 1.14, 1.63, 2.12], wood),
    ...cupboard("living", walnut),
    // Reading chair facing the coffee table.
    ...assemble("sofa", [
      part("#e49746", [0.8, 0.4, 0.95], [1.94, 0.25, -0.25], 0.09),
      part("#ffc76f", [0.75, 0.14, 0.8], [1.88, 0.52, -0.25], 0.06),
      part("#e49746", [0.18, 0.92, 0.94], [2.29, 0.55, -0.25], 0.08),
      ...sides.map((side) =>
        part(
          "#eba04c",
          [0.82, 0.31, 0.16],
          [1.92, 0.56, -0.25 + side * 0.43],
          0.07
        )
      ),
      part(ivory, [0.18, 0.36, 0.38], [2.11, 0.75, -0.26], 0.08),
    ]),
  ];

  const spots = [
    place("crt_television", 0, 0.52, -1.72, 0.84, 0.61),
    place("radio", -0.82, 0.52, -1.7, 0.32),
    place("cassette_player", 0.82, 0.52, -1.7, 0.32),
    place("chess_set", 0, 0.43, -0.34, 0.45),
    place("mug", 0.49, 0.43, -0.35, 0.17),
    place("slim_book", -0.49, 0.43, -0.32, 0.29),
    place("rotary_phone", -1.56, 0.57, 1, 0.32),
    place("globe_lamp", -2.11, 0.71, -1.61, 0.37),
    place("thick_novel", -1.68, 0.71, -1.61, 0.28),
    place("tall_vase", -1.32, 0, -0.72, 0.67),
    ...(
      [
        "encyclopedia",
        "sketchbook",
        "instant_camera",
        "hourglass",
        "matryoshka_dolls",
        "porcelain_rabbit",
        "trophy",
        "snow_globe",
        "vase",
        "music_box",
      ] as const
    ).map((id, i) =>
      place(
        id,
        1.66 + (i % 2) * 0.49,
        0.16 + Math.floor(i / 2) * 0.49,
        -1.91,
        0.29
      )
    ),
  ];

  return { parts, spots };
};

const dining = () => {
  const { wood, accent } = finishes.dining;

  const settings = [
    part("#e9ad79", [0.34, 0.008, 1.16], [0, 0.764, 0.24], 0.002),
  ];

  const parts = [
    ...cabinet(0.17, -1.8, 2.06, 0.84, 0.53, 4, accent, walnut),
    ...shelving(1.94, 1.02, [1.26, 1.72, 2.18], walnut),
    ...cupboard("dining", walnut),
  ];

  const spots = [place("tall_vase", 0, 0.768, 0.24, 0.41)];

  for (const side of sides) {
    for (const x of [-0.54, 0.54]) {
      const z = 0.24 + side * 0.32;
      parts.push(...chair(x, 0.24 + side * 0.78, side, accent));
      settings.push(
        part(ivory, [0.61, 0.008, 0.42], [x, 0.764, z], 0.003),
        ...sides.map((dx) =>
          part(steel, [0.026, 0.007, 0.21], [x + dx * 0.211, 0.772, z], 0.003)
        )
      );
      spots.push(
        place("plate", x, 0.768, z, 0.325),
        place(
          "wine_glass",
          x + side * 0.24,
          0.768,
          z - side * 0.128,
          0.15,
          0.13
        )
      );
    }
  }

  parts.push(...table(wood, 0, 0.24, 2.06, 0.76, 1.15, settings));

  spots.push(
    place("teapot_and_saucer", 0.17, 0.84, -1.78, 0.41),
    ...sides.flatMap((side) => [
      place("cup", 0.17 + side * 0.41, 0.84, -1.78, 0.16),
      place(
        side === 1 ? "porcelain_rabbit" : "vase",
        0.17 + side * 0.81,
        0.84,
        -1.78,
        0.32
      ),
    ]),
    ...(
      ["plate", "plate", "cup", "cup", "wine_glass", "wine_glass"] as const
    ).map((id, i) =>
      place(
        id,
        1.71 + (i % 2) * 0.46,
        0.8 + Math.floor(i / 2) * 0.46,
        -1.9,
        0.26
      )
    )
  );

  return { parts, spots };
};

const kitchen = () => {
  const { accent, wood } = finishes.kitchen;

  const parts = [
    ...cabinet(-0.46, -1.74, 4.14, 0.91, 0.68, 6, accent, wood),
    ...assemble("counter", [
      ...cabinet(0, 0.27, 2.08, 0.89, 0.84, 3, accent, wood),
      part("#f3c27b", [0.61, 0.03, 0.45], [-0.51, 0.905, 0.27]),
    ]),
    // The fridge door moves independently of its insulated shell.
    ...storageUnit("kitchen", [
      part("#c6e1d8", [0.89, 2.05, 0.08], [2.07, 1.025, -2.015]),
      ...sides.map((side) =>
        part(
          "#d3e6dc",
          [0.065, 2.05, 0.72],
          [2.07 + 0.412 * side, 1.025, -1.62],
          0.026
        )
      ),
      part("#d3e6dc", [0.87, 0.08, 0.75], [2.07, 2.01, -1.62]),
      part("#c6e1d8", [0.85, 0.43, 0.73], [2.07, 0.215, -1.62]),
      ...[0.48, 1, 1.52].map((y) =>
        part("#def7fc", [0.77, 0.045, 0.71], [2.07, y - 0.0225, -1.62])
      ),
    ]),
    // Sink, spout and cooktop.
    ...assemble("appliance", [
      part(steel, [0.83, 0.02, 0.47], [-1.66, 0.92, -1.7]),
      part("#607c82", [0.73, 0.02, 0.37], [-1.66, 0.931, -1.7]),
      part(steel, [0.044, 0.32, 0.045], [-1.66, 1.07, -1.98]),
      part(steel, [0.045, 0.044, 0.23], [-1.66, 1.22, -1.89]),
      part(steel, [0.045, 0.096, 0.045], [-1.66, 1.19, -1.79]),
    ]),
    ...poweredAppliance([
      part(dark, [0.87, 0.024, 0.52], [0.26, 0.922, -1.73]),
      part(dark, [0.74, 0.65, 0.075], [0.26, 0.46, -1.35]),
      part("#526272", [0.62, 0.39, 0.02], [0.26, 0.41, -1.302]),
      part(steel, [0.57, 0.04, 0.06], [0.26, 0.626, -1.27]),
      ...[-0.24, -0.08, 0.08, 0.24].map((dx) =>
        part(ivory, [0.066, 0.066, 0.045], [0.26 + dx, 0.72, -1.29], 0.02)
      ),
    ]),
    ...poweredAppliance([
      part(steel, [0.4, 0.74, 0.34], [0.26, 2.27, -1.91]),
      part("#60747a", [0.96, 0.14, 0.53], [0.26, 1.86, -1.82]),
    ]),
    ...assemble(
      "shelf",
      [1.39, 1.89].map((y) =>
        part(wood, [0.72, 0.045, 0.36], [1.16, y - 0.0225, -1.91])
      )
    ),
    // Coffee station along the left wall.
    ...assemble("counter", [
      part(accent, [0.54, 0.85, 1.88], [-2.29, 0.425, -0.405]),
      part(wood, [0.61, 0.06, 1.91], [-2.28, 0.88, -0.405]),
      ...[-1.02, -0.405, 0.21].flatMap((z) => [
        part(accent, [0.035, 0.74, 0.58], [-2.01, 0.425, z]),
        part(gold, [0.043, 0.03, 0.17], [-1.98, 0.73, z]),
      ]),
    ]),
    ...assemble("shelf", [part(wood, [0.35, 0.04, 1.37], [-2.4, 1.62, -0.1])]),
    ...poweredAppliance([
      part(dark, [0.19, 0.41, 0.42], [-2.42, 1.115, -0.68], 0.035),
      part(steel, [0.38, 0.14, 0.42], [-2.32, 1.29, -0.68], 0.035),
      part(dark, [0.39, 0.035, 0.42], [-2.32, 0.928, -0.68]),
      part(steel, [0.05, 0.08, 0.092], [-2.21, 1.18, -0.68]),
      ...sides.map((side) =>
        part(
          dark,
          [0.025, 0.054, 0.054],
          [-2.121, 1.29, -0.68 + side * 0.11],
          0.012
        )
      ),
    ]),
    // Breakfast stools tucked under the front overhang.
    ...sides.flatMap((side) =>
      table(walnut, side * 0.57, 1.04, 0.4, 0.57, 0.4)
    ),
  ];

  const spots = [
    place("watermelon", -0.51, 0.92, 0.27, 0.39),
    place("plate", 0.02, 0.89, 0.26, 0.31),
    place("mug", 0.51, 0.89, 0.46, 0.17),
    place("mug", 0.81, 0.89, 0.43, 0.17),
    place("apple", 0.35, 0.89, 0.16, 0.2),
    place("orange", 0.66, 0.89, 0.16, 0.2),
    place("teapot_and_saucer", 1.13, 0.91, -1.67, 0.39),
    place("radio", -2.29, 0.91, -1.69, 0.29),
    place("mason_jar", -0.89, 0.91, -1.67, 0.23),
    place("mason_jar", -0.55, 0.91, -1.67, 0.22),
    place("mug", -2.21, 0.945, -0.68, 0.145),
    place("mason_jar", -2.24, 0.91, -1.09, 0.22),
    place("plate", -2.23, 0.91, -0.21, 0.27),
    place("thick_novel", -2.27, 0.91, 0.26, 0.29),
    place("vase", -2.39, 1.64, 0.26, 0.3),
    place("cup", -2.39, 1.64, -0.18, 0.16),
    place("cup", -2.39, 1.64, -0.5, 0.16),
    place("plate", 1.01, 1.39, -1.89, 0.245),
    place("plate", 1.34, 1.39, -1.89, 0.245),
    ...[-1, 0, 1].map((i) =>
      place("mason_jar", 1.16 + i * 0.23, 1.89, -1.89, 0.18)
    ),
  ];

  return { parts, spots };
};

const homes = {
  ...workplaces,
  bedroom: bedroom(),
  living: living(),
  kitchen: kitchen(),
  dining: dining(),
};

/** What fits each room. A spot whose own object is on its room's list takes
 * any of them, so they change places, and come and go, with every delivery. */
const themes: Partial<Record<Layout, ObjectId[]>> = {
  kitchen: [
    "teapot_and_saucer",
    "radio",
    "thick_novel",
    "vase",
    "glazed_bowl",
    "tall_vase",
    "alarm_clock",
    "cassette_player",
    "slim_book",
    "soup_can",
    "cereal_box",
    "piggy_bank",
    "desk_fan",
  ],
  living: [
    "radio",
    "cassette_player",
    "slim_book",
    "rotary_phone",
    "globe_lamp",
    "thick_novel",
    "encyclopedia",
    "sketchbook",
    "instant_camera",
    "hourglass",
    "matryoshka_dolls",
    "porcelain_rabbit",
    "trophy",
    "snow_globe",
    "vase",
    "music_box",
    "lava_lamp",
    "adjustable_lamp",
    "pop_up_book",
    "crystal_ball",
    "desktop_globe",
    "alarm_clock",
    "piggy_bank",
    "newtons_cradle",
    "disco_ball",
    "tambourine",
    "ukulele",
    "cuckoo_clock",
    "framed_painting",
  ],
  bedroom: [
    "sketchbook",
    "thick_novel",
    "slim_book",
    "perfume_bottle",
    "music_box",
    "instant_camera",
    "piggy_bank",
    "lava_lamp",
    "snow_globe",
    "porcelain_rabbit",
    "matryoshka_dolls",
    "pop_up_book",
    "encyclopedia",
    "desktop_globe",
    "trophy",
    "hourglass",
    "globe_lamp",
    "crystal_ball",
    "vase",
    "radio",
    "disco_ball",
    "chess_set",
    "newtons_cradle",
    "cuckoo_clock",
    "tambourine",
    "rotary_phone",
  ],
  dining: [
    "teapot_and_saucer",
    "vase",
    "porcelain_rabbit",
    "tall_vase",
    "glazed_bowl",
    "amphora",
    "globe_lamp",
    "music_box",
    "trophy",
    "watermelon",
    "milk_jug",
    "hourglass",
    "cuckoo_clock",
    "crystal_ball",
  ],
  office: [
    "rotary_phone",
    "adjustable_lamp",
    "slim_book",
    "thick_novel",
    "alarm_clock",
    "desktop_globe",
    "newtons_cradle",
    "plant_pot",
    "desk_fan",
    "encyclopedia",
    "brush_holder",
    "ruler",
    "coloured_pencils",
    "typewriter",
    "sketchbook",
    "trophy",
    "hourglass",
    "radio",
    "globe_lamp",
    "cassette_player",
    "instant_camera",
    "piggy_bank",
    "magnifying_glass",
    "solar_system",
    "cuckoo_clock",
    "framed_painting",
  ],
  museum: [
    "skull",
    "crystal_ball",
    "hourglass",
    "trophy",
    "solar_system",
    "microscope",
    "vase",
    "ink_bottle",
    "perfume_bottle",
    "porcelain_rabbit",
    "chess_set",
    "artist_mannequin",
    "music_box",
    "tall_vase",
    "cuckoo_clock",
    "instant_camera",
    "accordion",
    "snow_globe",
    "matryoshka_dolls",
    "desktop_globe",
    "trumpet",
    "french_horn",
    "saxophone",
    "pan_flute",
    "typewriter",
    "rotary_phone",
    "glazed_bowl",
    "framed_painting",
    "test_tube_rack",
    "cassette_player",
  ],
  computer: [
    "motherboard",
    "gpu",
    "psu",
    "hdd",
    "sound_card",
    "case_fan",
    "ram",
    "m2_ssd",
    "instant_camera",
    "cpu",
    "sata_ssd",
    "desk_fan",
    "radio",
    "cpu_cooler",
    "wi_fi_card",
    "cassette_player",
    "digital_keyboard",
    "alarm_clock",
    "rotary_phone",
    "crt_television",
  ],
  pottery: [
    "glazed_bowl",
    "mixing_palette",
    "flat_brush",
    "paint_tube",
    "brush_holder",
    "palette_knife",
    "teapot_and_saucer",
    "tall_vase",
    "porcelain_rabbit",
    "plant_pot",
    "amphora",
    "paint_can",
    "sketchbook",
    "vase",
    "round_brush",
    "painters_palette",
    "watercolour_set",
    "paint_roller",
    "greek_bust",
    "piggy_bank",
    "garden_gnome",
    "spray_paint",
    "box_of_pastels",
    "artist_mannequin",
    "ink_bottle",
    "stretched_canvas",
  ],
};

/** What can stand in for the rest: the tableware, and pieces made for their
 * own furniture. */
const alternatives: Record<Layout, Partial<Record<ObjectId, ObjectId[]>>> = {
  grocery: {
    soup_can: ["cereal_box", "mason_jar"],
    cereal_box: ["soup_can", "mason_jar"],
    mason_jar: ["soup_can", "cereal_box"],
    milk_carton: ["yoghurt"],
    yoghurt: ["milk_carton"],
    apple: ["orange"],
    orange: ["apple"],
    watermelon: ["apple", "orange"],
  },
  office: {
    mug: ["cup"],
    laptop: ["crt_monitor"],
    calculator: ["floppy_disk"],
    fountain_pen: ["mechanical_pencil", "ballpoint_pen"],
  },
  museum: {
    violin: ["ukulele", "acoustic_guitar", "electric_guitar"],
  },
  computer: { calculator: ["floppy_disk"] },
  pottery: { cup: ["mug"], mug: ["cup"], mason_jar: ["cup", "mug"] },
  kitchen: {
    watermelon: ["apple", "orange"],
    apple: ["orange"],
    orange: ["apple"],
    mug: ["cup"],
    cup: ["mug", "wine_glass"],
    mason_jar: ["cup", "wine_glass", "soup_can"],
  },
  bedroom: {
    mug: ["cup", "brush_holder"],
    adjustable_lamp: ["globe_lamp", "lava_lamp"],
  },
  living: {
    mug: ["cup", "wine_glass"],
    chess_set: ["laptop", "pop_up_book"],
    tall_vase: ["acoustic_guitar", "electric_guitar"],
  },
  dining: { cup: ["wine_glass", "mug"], wine_glass: ["cup"] },
};

const lookup = (id: ObjectId) => {
  const object = OBJECTS.find((entry) => entry.id === id);

  if (!object) {
    throw new Error(id);
  }

  return object;
};

const smallSets = new Set<ObjectId>([
  "apple",
  "orange",
  "soup_can",
  "cereal_box",
  "plate",
  "cup",
  "mug",
  "wine_glass",
  "mason_jar",
  "milk_carton",
  "yoghurt",
]);

export const homeStock = (layout: Layout, random = Math.random) => {
  const options = alternatives[layout];
  const theme = themes[layout] ?? [];
  const { spots } = homes[layout];
  const drawn = shuffled(theme, random);
  const chosen = new Map<ObjectId, ObjectId>();

  // Pieces with a spot of their own never turn up in another one.
  const taken = new Set<ObjectId>(
    spots.map(({ id }) => id).filter((id) => !theme.includes(id))
  );

  let shelved: ObjectId | undefined;

  return spots.map(({ id }, index) => {
    if (theme.includes(id)) {
      const next = drawn.find((candidate) => !taken.has(candidate)) ?? id;
      taken.add(next);

      return lookup(next);
    }

    const pool = [
      id,
      ...(options[id] ?? []).filter(
        (candidate) => smallSets.has(candidate) || !taken.has(candidate)
      ),
    ];

    // A shop fills a whole shelf or crate with the same product.
    const neighbour =
      layout === "grocery" && spots[index - 1]?.id === id ? shelved : undefined;

    const choice =
      neighbour ??
      chosen.get(id) ??
      pool[Math.floor(random() * pool.length)] ??
      id;

    shelved = choice;
    taken.add(choice);

    if (layout === "dining" && smallSets.has(id)) {
      chosen.set(id, choice);
    }

    return lookup(choice);
  });
};

const contents: Record<Layout, ObjectId[]> = {
  grocery: [
    "milk_jug",
    "milk_carton",
    "milk_carton",
    "yoghurt",
    "yoghurt",
    "yoghurt",
  ],
  office: [
    "scissors",
    "glue_bottle",
    "sharpener",
    "ink_bottle",
    "marker",
    "wooden_pencil",
    "floppy_disk",
    "ballpoint_pen",
  ],
  museum: [
    "music_box",
    "matryoshka_dolls",
    "snow_globe",
    "magnifying_glass",
    "thick_novel",
    "sketchbook",
  ],
  computer: [
    "floppy_disk",
    "wi_fi_card",
    "cpu_cooler",
    "sound_card",
    "case_fan",
    "sata_ssd",
    "cassette_player",
    "radio",
    "calculator",
    "instant_camera",
  ],
  pottery: [
    "paint_tube",
    "watercolour_set",
    "box_of_pastels",
    "round_brush",
    "mason_jar",
    "spray_paint",
  ],
  kitchen: [
    "milk_carton",
    "milk_jug",
    "yoghurt",
    "milk_carton",
    "yoghurt",
    "yoghurt",
  ],
  bedroom: [
    "ukulele",
    "brush_holder",
    "cassette_player",
    "rubber_duck",
    "desk_fan",
    "coloured_pencils",
    "box_of_pastels",
    "calculator",
    "instant_camera",
    "piggy_bank",
    "music_box",
    "perfume_bottle",
  ],
  living: [
    "laptop",
    "pop_up_book",
    "calculator",
    "floppy_disk",
    "instant_camera",
    "cassette_player",
    "rubber_duck",
    "crystal_ball",
  ],
  dining: [
    "teapot_and_saucer",
    "mason_jar",
    "cup",
    "wine_glass",
    "porcelain_rabbit",
    "mug",
  ],
};

export const deal = (layout: Layout, random = Math.random): Stock => {
  const stock = homeStock(layout, random);
  const used = new Set(stock.map(({ id }) => id));

  // The room may have drawn some of what the cupboard holds: what it left
  // aside fills the gaps.
  const spare = (themes[layout] ?? []).filter(
    (id) => !used.has(id) && !contents[layout].includes(id)
  );

  const hidden = [
    ...shuffled(
      contents[layout].filter((id) => smallSets.has(id) || !used.has(id)),
      random
    ),
    ...spare,
  ]
    .slice(0, storageSpots(layout).length)
    .map((id, shelf) => ({ ...lookup(id), shelf }));

  const base = stock.findIndex(({ id }) => id === "plate");

  // Keep table settings single and stack the spare plates in the hutch.
  const stackedOn =
    layout === "dining"
      ? stock.findIndex(({ id }, index) => id === "plate" && index >= 14)
      : base;

  const stack =
    stackedOn < 0
      ? []
      : Array.from({ length: 3 }, () => ({ ...lookup("plate"), stackedOn }));

  return [...stock, ...hidden, ...stack];
};

export const planFor = (layout: Layout) => {
  const plan = homes[layout];

  const doorIndex = plan.parts.findIndex(
    ({ joint }) => joint?.frame.kind === "storage" && joint.slot === 0
  );

  return { ...plan, furniture: plan.parts, doorIndex };
};
