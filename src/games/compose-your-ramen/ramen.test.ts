import { describe, expect, it } from "vitest";

import {
  BASE,
  COMPONENTS,
  PLAIN,
  STARTER,
  TOPPINGS,
  randomBowl,
  serve,
  specialty,
  startShift,
  toggleTopping,
} from "./ramen";

describe("Free play", () => {
  it("adds a topping once and takes it off on the second tap", () => {
    const withCorn = toggleTopping(STARTER, "corn");
    expect(withCorn.toppings).toEqual([...STARTER.toppings, "corn"]);
    expect(toggleTopping(withCorn, "corn")).toEqual(STARTER);
  });

  it("can draw the whole menu without repeats, even with a constant roll", () => {
    const bowl = randomBowl(TOPPINGS.length, () => 0.999);
    expect(bowl.broth).toBe("duck");
    expect(bowl.oil).toBe("yuzuOil");
    expect(bowl.tare).toBe("fishSauce");
    expect(bowl.noodles).toBe("wholeWheat");
    expect(bowl.toppings).toEqual(TOPPINGS.toReversed());
  });

  it("groups the 86 ingredients into five components without duplicates", () => {
    expect(COMPONENTS).toEqual(["broth", "tare", "noodles", "oil", "toppings"]);
    const singles = Object.values(BASE);
    expect(singles.map((items) => items.length)).toEqual([10, 10, 10, 10]);
    expect(TOPPINGS).toHaveLength(46);
    expect(new Set([...singles.flat(), ...TOPPINGS]).size).toBe(86);
  });

  it("tastes the tare, aroma oil and house combinations", () => {
    expect(specialty(PLAIN)).toBe("tonkotsu");
    expect(specialty({ ...PLAIN, tare: "whiteMiso" })).toBe("miso");
    expect(specialty({ ...PLAIN, oil: "chiliOil" })).toBe("spicy");
    expect(specialty(STARTER)).toBe("sea");
    expect(specialty({ ...PLAIN, toppings: ["corn", "egg"] })).toBe("sunny");
    expect(specialty({ ...PLAIN, toppings: ["bokChoy", "shiitake"] })).toBe(
      "garden"
    );
    expect(specialty({ ...PLAIN, toppings: TOPPINGS })).toBe("everything");
  });
});

describe("Orders", () => {
  it("asks for one more distinct topping with each order", () => {
    const { tickets } = startShift(() => 0.5);
    expect(tickets).toHaveLength(5);

    for (const [i, order] of tickets.entries()) {
      expect(BASE.broth).toContain(order.broth);
      expect(BASE.noodles).toContain(order.noodles);
      expect(BASE.tare).toContain(order.tare);
      expect(BASE.oil).toContain(order.oil);
      expect(order.toppings).toHaveLength(i + 1);
      expect(new Set(order.toppings).size).toBe(i + 1);
    }
  });

  it("counts a miss, lists what to fix and keeps the bowl for a retry", () => {
    const shift = startShift(() => 0);
    const bowl = { ...STARTER, tare: "redMiso", toppings: ["corn"] } as const;
    const miss = serve({ ...shift, bowl });
    expect(miss).toMatchObject({
      add: ["tonkotsu", "shoyu", "thin", "chiliOil", "chashu"],
      remove: ["corn"],
      correct: false,
      done: false,
      next: { ...shift, bowl, served: 1 },
    });
    const retry = serve({ ...miss.next, bowl: randomBowl(1, () => 0) });
    expect(retry.next).toMatchObject({ served: 2, index: 1, bowl: PLAIN });
  });

  it("rejects an extra topping even when nothing is missing", () => {
    const shift = startShift(() => 0);

    const bowl = toggleTopping(
      randomBowl(1, () => 0),
      "corn"
    );

    expect(serve({ ...shift, bowl })).toMatchObject({
      add: [],
      remove: ["corn"],
      correct: false,
    });
  });

  it("checks seasoning and oil independently even when the rest matches", () => {
    const shift = startShift(() => 0);
    const order = randomBowl(1, () => 0);
    expect(serve({ ...shift, bowl: { ...order, tare: "shio" } })).toMatchObject(
      { correct: false, add: ["shoyu"] }
    );
    expect(serve({ ...shift, bowl: { ...order, oil: "mayu" } })).toMatchObject({
      correct: false,
      add: ["chiliOil"],
    });
  });

  it("accepts toppings in any order and ends only after all five matches", () => {
    let shift = startShift(() => 0.3);

    for (const [i, ticket] of shift.tickets.entries()) {
      const bowl = { ...ticket, toppings: ticket.toppings.toReversed() };
      const { correct, next, done } = serve({ ...shift, bowl });
      expect(correct).toBe(true);
      expect(done).toBe(i === 4);
      expect(next.bowl).toEqual(PLAIN);
      shift = next;
    }

    expect(shift.served).toBe(5);
  });
});
