export const BASE = {
  broth: [
    "tonkotsu",
    "paitan",
    "chintan",
    "gyokai",
    "niboshi",
    "beefBone",
    "mushroom",
    "vegetable",
    "kombuStock",
    "duck",
  ],
  tare: [
    "shoyu",
    "shio",
    "whiteMiso",
    "redMiso",
    "spicyMiso",
    "sesamePaste",
    "garlicSoy",
    "curry",
    "yuzuShio",
    "fishSauce",
  ],
  noodles: [
    "thin",
    "medium",
    "thick",
    "curly",
    "thickCurly",
    "wavy",
    "flat",
    "extraThick",
    "pulled",
    "wholeWheat",
  ],
  oil: [
    "chiliOil",
    "mayu",
    "garlicOil",
    "sesameOil",
    "scallionOil",
    "chickenFat",
    "backfat",
    "shrimpOil",
    "gingerOil",
    "yuzuOil",
  ],
} as const;

export const GARNISHES = {
  meat: [
    "chashu",
    "chickenChashu",
    "belly",
    "mince",
    "beef",
    "duckBreast",
    "karaage",
  ],
  seafood: [
    "shrimp",
    "crab",
    "squid",
    "clams",
    "scallops",
    "naruto",
    "kamaboko",
  ],
  eggs: ["ajitama", "egg", "yolk", "poached", "quail"],
  vegetables: [
    "scallions",
    "corn",
    "bokChoy",
    "spinach",
    "sprouts",
    "cabbage",
    "leek",
    "onion",
    "bamboo",
  ],
  mushrooms: ["shiitake", "enoki", "woodEar", "shimeji", "oyster"],
  seaweed: ["nori", "wakame", "kombu"],
  extras: [
    "tofu",
    "friedTofu",
    "butter",
    "cheese",
    "gyoza",
    "sesame",
    "friedGarlic",
    "pickledGinger",
    "chiliThreads",
    "kimchi",
  ],
} as const;

export const TOPPINGS = Object.values(GARNISHES).flat();

export const COMPONENTS = [
  "broth",
  "tare",
  "noodles",
  "oil",
  "toppings",
] as const;

export type Component = (typeof COMPONENTS)[number];

export type Topping = (typeof TOPPINGS)[number];

export type Base = { [K in keyof typeof BASE]: (typeof BASE)[K][number] };

export type Ingredient = Base[keyof Base] | Topping;

export interface Bowl extends Base {
  toppings: readonly Topping[];
}

export const STARTER: Bowl = {
  broth: "chintan",
  tare: "shoyu",
  noodles: "curly",
  oil: "sesameOil",
  toppings: ["egg", "chashu", "nori", "scallions", "naruto"],
};

export const PLAIN: Bowl = {
  broth: "tonkotsu",
  tare: "shio",
  noodles: "thin",
  oil: "garlicOil",
  toppings: [],
};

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
    broth: pick(BASE.broth, random),
    tare: pick(BASE.tare, random),
    oil: pick(BASE.oil, random),
    noodles: pick(BASE.noodles, random),
    toppings,
  };
};

/** One more topping on each ticket. No two orders in a shift are alike. */
const orders = (random = Math.random) =>
  [1, 2, 3, 4, 5].map((count) => randomBowl(count, random));

/** What the cook needs to change. The order of toppings doesn't matter. */
const changes = (bowl: Bowl, order: Bowl) => {
  const add: Ingredient[] = [];

  for (const component of COMPONENTS) {
    if (component !== "toppings" && bowl[component] !== order[component]) {
      add.push(order[component]);
    }
  }

  add.push(...order.toppings.filter((item) => !bowl.toppings.includes(item)));
  const remove = bowl.toppings.filter((item) => !order.toppings.includes(item));

  return { add, correct: add.length === 0 && remove.length === 0, remove };
};

/** What catches Chef Miso's eye first. */
export const specialty = ({ broth, tare, oil, toppings }: Bowl) => {
  if (toppings.length >= 8) {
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

  if (oil === "chiliOil" || tare === "spicyMiso") {
    return "spicy";
  }

  if (tare === "redMiso" || tare === "whiteMiso") {
    return "miso";
  }

  if (tare === "shoyu" || tare === "garlicSoy") {
    return "shoyu";
  }

  return broth === "tonkotsu" || broth === "paitan" ? "tonkotsu" : "house";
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
