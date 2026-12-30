import { expect, it } from "vitest";

import { homeStock, planFor, deal, storageSpots } from "./homes";

it.each([
  "grocery",
  "kitchen",
  "living",
  "bedroom",
  "dining",
  "office",
  "computer",
  "museum",
  "pottery",
] as const)("supports the entire %s delivery", (layout) => {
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

it("uses the same finish for the island, sink and coffee counters", () => {
  const counters = planFor("kitchen").parts.filter(
    ({ size, at }) =>
      size[1] === 0.06 && size[0] > 0.5 && at[1] > 0.8 && at[1] < 0.9
  );

  expect(counters).toHaveLength(3);
  expect(new Set(counters.map(({ color }) => color)).size).toBe(1);
});
