import { expect, it } from "vitest";

import { homeStock, planFor, deal, storageSpots } from "./homes";

const LAYOUTS = [
  "grocery",
  "kitchen",
  "living",
  "bedroom",
  "dining",
  "office",
  "computer",
  "museum",
  "pottery",
] as const;

/** The same draws every run, so a delivery that fails can be looked at. */
const seeded = (seed: number) => {
  let state = seed;

  return () => {
    state = (state * 16_807) % 2_147_483_647;

    return state / 2_147_483_647;
  };
};

const SEEDS = Array.from({ length: 60 }, (_, index) => index * 7919 + 1);

/** Every room it is ever delivered to. */
const found = (id: string) =>
  LAYOUTS.filter((layout) =>
    SEEDS.some((seed) =>
      deal(layout, seeded(seed)).some((item) => item.id === id)
    )
  ).toSorted();

it.each(LAYOUTS)("supports the entire %s delivery", (layout) => {
  const { spots, furniture } = planFor(layout);
  const first = homeStock(layout, () => 0);
  const last = homeStock(layout, () => 0.999);
  expect(first).toHaveLength(spots.length);
  expect(first).not.toEqual(last);
  const stocked = deal(layout, () => 0);

  expect(stocked.filter((item) => item.shelf !== undefined)).toHaveLength(
    storageSpots(layout).length
  );
  expect(stocked.filter((item) => item.stackedOn !== undefined)).toHaveLength(
    layout === "kitchen" || layout === "dining" || layout === "pottery" ? 3 : 0
  );

  for (const delivery of [stocked, deal(layout, () => 0.999)]) {
    const singles = delivery
      .map((item) => item.id)
      .filter(
        (id) =>
          ![
            "apple",
            "orange",
            "soup_can",
            "cereal_box",
            "mug",
            "cup",
            "plate",
            "wine_glass",
            "mason_jar",
            "milk_carton",
            "binder",
            "glaze_jar",
            "yoghurt",
          ].includes(id)
      );

    expect(new Set(singles).size).toBe(singles.length);
  }

  expect(spots.length).toBeGreaterThanOrEqual(20);

  for (const { x, y, z } of [...spots, ...storageSpots(layout)]) {
    expect(
      y === 0 ||
        furniture.some(
          ({ at, size }) =>
            Math.abs(at[1] + size[1] / 2 - y) < 0.001 &&
            Math.abs(at[0] - x) <= size[0] / 2 &&
            Math.abs(at[2] - z) <= size[2] / 2
        )
    ).toBe(true);
  }
});

it.each(LAYOUTS)("changes most of the %s with every delivery", (layout) => {
  const deliveries = SEEDS.map((seed) => homeStock(layout, seeded(seed)));
  let same = 0;
  let spots = 0;

  for (const [index, delivery] of deliveries.entries()) {
    const before = deliveries[index - 1] ?? [];

    for (const [spot, { id }] of before.entries()) {
      same += delivery[spot]?.id === id ? 1 : 0;
      spots += 1;
    }
  }

  expect(same / spots).toBeLessThan(0.5);
});

it.each(LAYOUTS)("fills the %s and its cupboard without repeats", (layout) => {
  const { spots } = planFor(layout);

  // Tableware, groceries and rows of the same thing come in several.
  const several = new Set<string>([
    "apple",
    "cereal_box",
    "cup",
    "mason_jar",
    "milk_carton",
    "mug",
    "orange",
    "plate",
    "soup_can",
    "wine_glass",
    "yoghurt",
  ]);

  for (const [index, { id }] of spots.entries()) {
    if (spots.findIndex((spot) => spot.id === id) !== index) {
      several.add(id);
    }
  }

  for (const seed of SEEDS) {
    const stock = deal(layout, seeded(seed));
    const singles = stock.map(({ id }) => id).filter((id) => !several.has(id));
    expect(new Set(singles).size).toBe(singles.length);
    expect(stock.filter(({ shelf }) => shelf !== undefined)).toHaveLength(
      storageSpots(layout).length
    );
  }
});

it("keeps what belongs in one room out of the others", () => {
  expect(found("glazed_bowl")).toEqual([
    "dining",
    "kitchen",
    "museum",
    "pottery",
  ]);
  expect(found("motherboard")).toEqual(["computer"]);
  expect(found("skull")).toEqual(["museum"]);
  expect(found("watermelon")).toEqual(["dining", "grocery", "kitchen"]);
});

it("fills a grocery crate with one kind of fruit", () => {
  const { spots } = planFor("grocery");

  for (const seed of SEEDS) {
    const stock = homeStock("grocery", seeded(seed));

    for (const [index, { id }] of spots.entries()) {
      if (index && spots[index - 1]?.id === id) {
        expect(stock[index]?.id).toBe(stock[index - 1]?.id);
      }
    }
  }
});

it("changes the fruit on the kitchen's cutting board between deliveries", () => {
  const board = planFor("kitchen").spots.findIndex(
    ({ id }) => id === "watermelon"
  );

  const fruit = [0, 0.5, 0.999].map(
    (draw) => homeStock("kitchen", () => draw)[board]?.id
  );

  expect(fruit).toEqual(["watermelon", "apple", "orange"]);
});

it("uses the same finish for the island, sink and coffee counters", () => {
  const counters = planFor("kitchen").parts.filter(
    ({ size, at }) =>
      size[1] === 0.06 && size[0] > 0.5 && at[1] > 0.8 && at[1] < 0.9
  );

  expect(counters).toHaveLength(3);
  expect(new Set(counters.map(({ color }) => color)).size).toBe(1);
});
