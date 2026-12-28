export const BROTHS = ["shoyu", "miso", "tonkotsu", "spicy"] as const;
export const NOODLES = ["thin", "curly", "thick"] as const;

export const TOPPINGS = [
  "egg",
  "chashu",
  "nori",
  "scallions",
  "naruto",
  "corn",
  "shiitake",
  "bokChoy",
] as const;

export type Broth = (typeof BROTHS)[number];

export type Noodles = (typeof NOODLES)[number];

export type Topping = (typeof TOPPINGS)[number];

export type Ingredient = Broth | Noodles | Topping;

export interface Bowl {
  broth: Broth;
  noodles: Noodles;
  toppings: readonly Topping[];
}

export const STARTER: Bowl = {
  broth: "shoyu",
  noodles: "curly",
  toppings: ["egg", "chashu", "nori", "scallions", "naruto"],
};

export const PLAIN: Bowl = { broth: "shoyu", noodles: "thin", toppings: [] };

export const toggleTopping = (bowl: Bowl, item: Topping): Bowl => ({
  ...bowl,
  toppings: bowl.toppings.includes(item)
    ? bowl.toppings.filter((other) => other !== item)
    : [...bowl.toppings, item],
});

const pick = <T>(options: readonly T[], random: () => number): T => {
  const item = options[Math.floor(random() * options.length)];

  if (item === undefined) {
    throw new RangeError("No ingredient to pick");
  }

  return item;
};

/** Draw without replacement, so a topping never appears twice. */
export const randomBowl = (count: number, random = Math.random): Bowl => {
  const available: Topping[] = [...TOPPINGS];
  const toppings: Topping[] = [];

  while (toppings.length < count && available.length > 0) {
    const item = pick(available, random);
    available.splice(available.indexOf(item), 1);
    toppings.push(item);
  }

  return {
    broth: pick(BROTHS, random),
    noodles: pick(NOODLES, random),
    toppings,
  };
};

/** One more topping on each ticket. No two orders in a shift are alike. */
const orders = (random = Math.random) =>
  [1, 2, 3, 4, 5].map((count) => randomBowl(count, random));

/** What the cook needs to change. The order of toppings doesn't matter. */
const changes = (bowl: Bowl, order: Bowl) => {
  const add: Ingredient[] = [];

  if (bowl.broth !== order.broth) {
    add.push(order.broth);
  }

  if (bowl.noodles !== order.noodles) {
    add.push(order.noodles);
  }

  add.push(...order.toppings.filter((item) => !bowl.toppings.includes(item)));
  const remove = bowl.toppings.filter((item) => !order.toppings.includes(item));

  return { add, correct: add.length === 0 && remove.length === 0, remove };
};

/** What catches Chef Miso's eye first. */
export const specialty = ({ broth, toppings }: Bowl) => {
  if (toppings.length === TOPPINGS.length) {
    return "everything";
  }

  if (toppings.includes("corn") && toppings.includes("egg")) {
    return "sunny";
  }

  if (toppings.includes("shiitake") && toppings.includes("bokChoy")) {
    return "garden";
  }

  if (toppings.includes("naruto") && toppings.includes("nori")) {
    return "sea";
  }

  return broth;
};

export const startShift = (random = Math.random) => ({
  bowl: PLAIN,
  index: 0,
  served: 0,
  tickets: orders(random),
});

export type Shift = ReturnType<typeof startShift>;

/** A missed order stays on the counter for the cook to fix. */
export const serve = (shift: Shift) => {
  const order = shift.tickets[shift.index];

  if (!order) {
    throw new RangeError("The shift is already over");
  }

  const result = changes(shift.bowl, order);

  const next = {
    ...shift,
    bowl: result.correct ? PLAIN : shift.bowl,
    index: shift.index + Number(result.correct),
    served: shift.served + 1,
  };

  return { ...result, next, done: next.index === next.tickets.length };
};

export type Result = ReturnType<typeof serve>;
