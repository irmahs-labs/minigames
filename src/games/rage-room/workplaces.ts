import {
  part,
  assemble,
  poweredAppliance,
  place,
  table,
  chair,
  cabinet,
  cupboard,
  finishes,
  ivory,
  dark,
  gold,
  steel,
  sides,
} from "./furniture";
import type { ObjectId } from "./objects";

const row = (
  ids: ObjectId[],
  x: number,
  y: number,
  z: number,
  step: number,
  size: number
) => ids.map((id, i) => place(id, x + i * step, y, z, size));

const sideRow = (
  ids: ObjectId[],
  x: number,
  y: number,
  z: number,
  step: number,
  size: number
) => ids.map((id, i) => place(id, x, y, z + i * step, size));

const office = () => {
  const { accent, wood } = finishes.office;

  const parts = [
    ...table(wood, 0, 0.03, 2.38, 0.76, 1, [
      part(accent, [2.02, 0.47, 0.055], [0, 0.44, 0.44]),
      ...sides.map((side) =>
        part(accent, [0.06, 0.7, 0.74], [side * 1.08, 0.35, 0.03])
      ),
    ]),
    ...sides.flatMap((side) => chair(side * 0.72, 1.14, 1, accent)),
    // Swivel chair behind the desk.
    ...assemble("swivel", [
      part(dark, [0.54, 0.07, 0.5], [0, 0.06, -0.88]),
      part(steel, [0.076, 0.37, 0.076], [0, 0.26, -0.88]),
      part(accent, [0.59, 0.12, 0.58], [0, 0.47, -0.88], 0.055),
      part(accent, [0.59, 0.82, 0.13], [0, 0.82, -1.13], 0.06),
      ...sides.map((side) =>
        part(dark, [0.06, 0.22, 0.38], [side * 0.28, 0.58, -0.86])
      ),
    ]),
    ...cabinet(-0.54, -1.76, 3.55, 0.79, 0.55, 5, accent, wood),
    ...cupboard("office", wood),
    ...cabinet(-2.2, -0.12, 0.62, 0.86, 2.02, 1, wood, wood),
    ...assemble("shelf", [
      part(wood, [0.39, 0.05, 1.87], [-2.38, 1.49, -0.13]),
      ...sides.map((side) =>
        part(dark, [0.04, 0.24, 0.31], [-2.42, 1.35, -0.13 + side * 0.66])
      ),
    ]),
  ];

  const spots = [
    ...row(
      ["binder", "binder", "binder", "binder", "binder", "binder"],
      1.69,
      1.45,
      -1.69,
      0.118,
      0.374
    ),
    place("laptop", 0, 0.76, 0, 0.56),
    place("rotary_phone", -0.87, 0.76, -0.15, 0.36),
    place("mug", -0.52, 0.76, -0.2, 0.17),
    place("calculator", 0.52, 0.76, 0.16, 0.22),
    place("fountain_pen", 0.03, 0.76, 0.393, 0.23, 0.13),
    place("adjustable_lamp", 0.94, 0.76, -0.19, 0.39),
    place("slim_book", -0.72, 0.76, 0.242, 0.3),
    place("printer", -1.82, 0.79, -1.74, 0.56, 0.47),
    place("thick_novel", -1.23, 0.79, -1.72, 0.31),
    ...row(
      ["alarm_clock", "desktop_globe", "newtons_cradle", "plant_pot"],
      -0.78,
      0.79,
      -1.76,
      0.536,
      0.398
    ),
    ...sideRow(
      ["desk_fan", "encyclopedia", "brush_holder", "ruler"],
      -2.2,
      0.86,
      -0.87,
      0.49,
      0.39
    ),
    ...sideRow(
      ["coloured_pencils", "typewriter", "sketchbook"],
      -2.37,
      1.515,
      -0.73,
      0.6,
      0.35
    ),
  ];

  return { parts, spots };
};

const museum = () => {
  const { accent, wood } = finishes.museum;

  const exhibits = [
    ["greek_bust", 0, -0.17, 1.02, 0.779],
    ["amphora", -1.22, 0.39, 0.78, 0.62],
    ["skull", 1.24, 0.39, 0.8, 0.42],
    ["violin", -1.43, -0.77, 0.67, 0.67],
    ["crystal_ball", 0.89, -0.91, 0.73, 0.38],
  ] as const;

  const parts = [
    ...exhibits.flatMap(([, x, z, h, w]) =>
      assemble("plinth", [
        part(ivory, [w - 0.08, h - 0.12, w - 0.08], [x, h / 2, z]),
        part(accent, [w, 0.06, w], [x, 0.03, z]),
        part(wood, [w, 0.06, w], [x, h - 0.03, z]),
        part(gold, [0.2, 0.075, 0.014], [x, h - 0.18, z + w / 2 - 0.034]),
      ])
    ),
    ...cabinet(-0.52, -1.82, 3.62, 0.76, 0.46, 4, accent, wood),
    ...cupboard("museum", wood),
    ...assemble("shelf", [
      ...[0.71, 1.34].map((y) =>
        part(ivory, [0.44, 0.05, 2.02], [-2.34, y - 0.025, 0.01])
      ),
      ...sides.map((side) =>
        part(wood, [0.42, 1.36, 0.046], [-2.34, 0.68, 0.01 + side * 1.02])
      ),
    ]),
    ...cabinet(2.22, 0.49, 0.56, 0.84, 2.03, 1, accent, ivory),
  ];

  const spots = [
    ...exhibits.map(([id, x, z, h, w]) => place(id, x, h, z, w - 0.025)),
    ...row(
      ["hourglass", "trophy", "solar_system", "microscope", "vase"],
      -1.97,
      0.76,
      -1.82,
      0.72,
      0.44
    ),
    ...sideRow(
      ["ink_bottle", "perfume_bottle", "porcelain_rabbit"],
      -2.34,
      0.71,
      -0.63,
      0.65,
      0.34
    ),
    ...sideRow(
      ["chess_set", "artist_mannequin", "music_box"],
      -2.34,
      1.34,
      -0.63,
      0.65,
      0.398
    ),
    ...sideRow(
      ["tall_vase", "cuckoo_clock", "instant_camera", "accordion"],
      2.22,
      0.84,
      -0.25,
      0.49,
      0.409
    ),
  ];

  return { parts, spots };
};

const computer = () => {
  const { accent, wood } = finishes.computer;

  const parts = [
    // Demo island with a recessed illuminated strip.
    ...assemble("counter", [
      part(accent, [2.23, 0.81, 0.94], [0, 0.405, 0.41]),
      part(wood, [2.36, 0.064, 1.04], [0, 0.842, 0.41]),
      part("#c5f6ef", [2.17, 0.029, 0.018], [0, 0.725, 0.887]),
    ]),
    ...cabinet(-0.5, -1.735, 3.64, 0.86, 0.625, 4, accent, wood),
    ...cupboard("computer", wood),
    ...assemble("shelf", [
      ...[0.66, 1.22, 1.78].flatMap((y) => [
        part(wood, [0.46, 0.052, 2.24], [-2.32, y - 0.026, -0.036]),
        part("#c5f6ef", [0.02, 0.026, 2.21], [-2.086, y - 0.028, -0.036]),
      ]),
      ...sides.map((side) =>
        part(accent, [0.46, 1.84, 0.05], [-2.32, 0.92, -0.036 + side * 1.12])
      ),
    ]),
    ...cabinet(2.2, 0.45, 0.65, 0.96, 2.05, 1, accent, wood),
  ];

  const spots = [
    place("crt_monitor", -0.55, 0.874, 0.24, 0.565),
    place("keyboard", -0.53, 0.874, 0.731, 0.53, 0.224),
    place("computer_mouse", -0.082, 0.874, 0.73, 0.15),
    place("tower_case", 0.67, 0.874, 0.32, 0.72, 0.65),
    place("calculator", 0.21, 0.874, 0.74, 0.18),
    place("printer", -1.87, 0.86, -1.725, 0.6, 0.51),
    place("laptop", -0.99, 0.86, -1.72, 0.57, 0.53),
    place("motherboard", -0.15, 0.86, -1.734, 0.505),
    place("gpu", 0.731, 0.86, -1.73, 0.47),
    ...sideRow(["psu", "hdd", "sound_card"], -2.32, 0.66, -0.731, 0.69, 0.38),
    ...sideRow(["case_fan", "ram", "m2_ssd"], -2.32, 1.22, -0.731, 0.69, 0.37),
    ...sideRow(
      ["instant_camera", "cpu", "sata_ssd"],
      -2.32,
      1.78,
      -0.731,
      0.69,
      0.352
    ),
    ...sideRow(["desk_fan", "radio"], 2.2, 0.96, 0.04, 0.86, 0.49),
  ];

  return { parts, spots };
};

const pottery = () => {
  const { accent, wood } = finishes.pottery;

  const parts = [
    ...table(wood, 0.23, 0.584, 1.93, 0.79, 0.88),
    ...cupboard("pottery", wood),
    ...cabinet(-0.502, -1.717, 3.65, 0.85, 0.67, 5, accent, wood),
    ...assemble(
      "shelf",
      [1.36, 1.916].map((y) =>
        part(wood, [1.885, 0.045, 0.36], [0.244, y - 0.0225, -1.89])
      )
    ),
    ...assemble("shelf", [
      ...[0.725, 1.354].map((y) =>
        part(wood, [0.54, 0.05, 1.76], [-2.28, y - 0.025, 0.69])
      ),
      ...sides.map((side) =>
        part(accent, [0.51, 1.445, 0.061], [-2.28, 0.7225, 0.69 + 0.89 * side])
      ),
    ]),
    // Wheel, foot pedal and stool.
    ...poweredAppliance([
      part(accent, [0.62, 0.49, 0.62], [-1.28, 0.245, -0.476], 0.11, true),
      part(ivory, [0.78, 0.114, 0.78], [-1.28, 0.547, -0.476], 0.055, true),
      part(steel, [0.45, 0.036, 0.45], [-1.28, 0.622, -0.476], 0.017, true),
      part(dark, [0.21, 0.055, 0.26], [-1.02, 0.028, 0.052]),
    ]),
    ...table(wood, -1.37, 0.519, 0.45, 0.5, 0.45),
    // Front-loading kiln with an insulated surround and control panel.
    ...poweredAppliance([
      part(steel, [0.86, 1.164, 0.86], [2.012, 0.68, 0.45], 0.065),
      part(dark, [0.79, 0.138, 0.76], [2.012, 0.069, 0.45]),
      part(ivory, [0.74, 0.74, 0.082], [2.012, 0.762, 0.91], 0.04),
      part(dark, [0.48, 0.152, 0.04], [2.012, 0.275, 0.902]),
      part("#ef926d", [0.172, 0.075, 0.026], [1.932, 0.275, 0.934]),
      part(steel, [0.045, 0.34, 0.068], [2.321, 0.762, 0.973]),
    ]),
  ];

  const spots = [
    ...row(
      [
        "glaze_jar",
        "glaze_jar",
        "glaze_jar",
        "glaze_jar",
        "glaze_jar",
        "glaze_jar",
      ],
      -0.55,
      1.916,
      -1.89,
      0.313,
      0.19
    ),
    place("glazed_bowl", -1.28, 0.64, -0.476, 0.38),
    ...row(
      ["mixing_palette", "flat_brush", "paint_tube"],
      -0.353,
      0.79,
      0.805,
      0.57,
      0.328
    ),
    ...row(
      ["brush_holder", "mason_jar", "palette_knife"],
      -0.353,
      0.79,
      0.352,
      0.57,
      0.313
    ),
    ...sideRow(
      ["teapot_and_saucer", "cup", "mug"],
      -2.28,
      0.725,
      0.156,
      0.536,
      0.39
    ),
    ...sideRow(
      ["tall_vase", "porcelain_rabbit", "plant_pot"],
      -2.28,
      1.354,
      0.156,
      0.536,
      0.446
    ),
    ...row(
      ["amphora", "plate", "paint_can", "sketchbook"],
      -1.884,
      0.85,
      -1.742,
      0.876,
      0.452
    ),
    ...row(["cup", "vase", "mason_jar"], -0.295, 1.36, -1.89, 0.564, 0.298),
  ];

  return { parts, spots };
};

const grocery = () => {
  const { accent, wood } = finishes.grocery;
  const levels = [0.34, 0.83, 1.32, 1.81];

  const parts = [
    ...cupboard("grocery", ivory),
    // Pantry shelving with contrasting price rails.
    ...assemble("shelf", [
      ...levels.flatMap((y) => [
        part(wood, [2.08, 0.054, 0.47], [0.28, y - 0.027, -1.81]),
        part(accent, [2.1, 0.09, 0.024], [0.28, y - 0.041, -1.568]),
        ...[-0.49, 0.02, 0.53, 1.04].map((x) =>
          part(ivory, [0.14, 0.055, 0.01], [x, y - 0.041, -1.55])
        ),
      ]),
      ...sides.map((side) =>
        part(accent, [0.05, 2.1, 0.47], [0.28 + side * 1.065, 1.05, -1.81])
      ),
    ]),
    ...cabinet(-1.67, -1.74, 1.58, 0.81, 0.65, 3, accent, wood),
    // Fresh produce bins under a striped market awning.
    ...assemble("counter", [
      part(wood, [1.02, 0.58, 2.16], [-1.85, 0.29, 0.12]),
      ...[-0.96, 0.12, 1.2].map((z) =>
        part(wood, [1.05, 0.17, 0.036], [-1.85, 0.64, z])
      ),
      ...sides.flatMap((side) => [
        part(wood, [0.035, 0.16, 2.12], [-1.85 + side * 0.51, 0.64, 0.12]),
        part(accent, [0.06, 1.53, 0.06], [-2.33, 1.33, 0.12 + side * 1.04]),
      ]),
      ...Array.from({ length: 11 }, (_, i) => [
        part(
          i % 2 ? ivory : accent,
          [0.71, 0.072, 0.205],
          [-2.06, 2.1, -0.905 + i * 0.205]
        ),
        part(
          i % 2 ? ivory : accent,
          [0.057, 0.15, 0.205],
          [-1.737, 2, -0.905 + i * 0.205],
          0.022
        ),
      ]).flat(),
    ]),
    // Till, customer display and a rubber conveyor belt.
    ...assemble("counter", [
      ...cabinet(0.69, 0.78, 2.2, 0.82, 0.86, 3, accent, wood),
      part(dark, [1.29, 0.022, 0.67], [1.04, 0.831, 0.78]),
    ]),
    ...poweredAppliance([
      part(steel, [0.53, 0.11, 0.44], [-0.045, 0.875, 0.79]),
      part(dark, [0.082, 0.27, 0.078], [-0.045, 1.04, 0.84]),
      part(dark, [0.48, 0.275, 0.065], [-0.045, 1.21, 0.84], 0.025),
      part("#8bcfcc", [0.424, 0.223, 0.01], [-0.045, 1.21, 0.878]),
      ...[0, 1, 2].map((i) =>
        part(
          ivory,
          [0.24 - i * 0.03, 0.016, 0.009],
          [-0.102, 1.26 - 0.052 * i, 0.886]
        )
      ),
    ]),
  ];

  const spots = [
    ...levels.flatMap((y, i) =>
      row(
        i % 2
          ? ["cereal_box", "cereal_box", "cereal_box", "cereal_box"]
          : ["soup_can", "soup_can", "mason_jar", "mason_jar"],
        -0.49,
        y,
        -1.809,
        0.51,
        0.34
      )
    ),
    ...row(
      ["milk_carton", "milk_carton", "yoghurt", "yoghurt"],
      -2.22,
      0.81,
      -1.74,
      0.36,
      0.29
    ),
    ...[-2.16, -1.85, -1.54].flatMap((x) => [
      ...sideRow(["apple", "apple", "apple"], x, 0.58, -0.775, 0.35, 0.258),
      ...sideRow(["orange", "orange", "orange"], x, 0.58, 0.315, 0.345, 0.258),
    ]),
    ...row(
      ["watermelon", "soup_can", "cereal_box"],
      0.62,
      0.842,
      0.78,
      0.42,
      0.368
    ),
  ];

  return { parts, spots };
};

export const workplaces = {
  grocery: grocery(),
  office: office(),
  museum: museum(),
  computer: computer(),
  pottery: pottery(),
};
