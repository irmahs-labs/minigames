import { describe, expect, it } from "vitest";

import {
  BROTHS,
  NOODLES,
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
    expect(bowl.broth).toBe("spicy");
    expect(bowl.noodles).toBe("thick");
    expect(bowl.toppings).toEqual(TOPPINGS.toReversed());
  });

  it("tastes the broth on its own and recognises the house combinations", () => {
    for (const broth of BROTHS) {
      expect(specialty({ ...PLAIN, broth })).toBe(broth);
    }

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
      expect(BROTHS).toContain(order.broth);
      expect(NOODLES).toContain(order.noodles);
      expect(order.toppings).toHaveLength(i + 1);
      expect(new Set(order.toppings).size).toBe(i + 1);
    }
  });

  it("counts a miss, lists what to fix and keeps the bowl for a retry", () => {
    const shift = startShift(() => 0);
    const bowl = { ...STARTER, broth: "miso", toppings: ["corn"] } as const;
    const miss = serve({ ...shift, bowl });
    expect(miss).toMatchObject({
      add: ["shoyu", "thin", "egg"],
      remove: ["corn"],
      correct: false,
      done: false,
      next: { ...shift, bowl, served: 1 },
    });
    const retry = serve({ ...miss.next, bowl: toggleTopping(PLAIN, "egg") });
    expect(retry.next).toMatchObject({ served: 2, index: 1, bowl: PLAIN });
  });

  it("rejects an extra topping even when nothing is missing", () => {
    const shift = startShift(() => 0);
    const bowl = { ...PLAIN, toppings: ["egg", "corn"] } as const;
    expect(serve({ ...shift, bowl })).toMatchObject({
      add: [],
      remove: ["corn"],
      correct: false,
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
