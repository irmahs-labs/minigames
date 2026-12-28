import type { Language } from "../../lib/language";
import type { Bowl, Ingredient, specialty } from "./ramen";

interface Menu {
  food: Record<Ingredient, string>;
  tasting: Record<ReturnType<typeof specialty>, [string, string]>;
}

export const MENU: Record<Language, Menu> = {
  en: {
    food: {
      shoyu: "Shoyu",
      miso: "Miso",
      tonkotsu: "Tonkotsu",
      spicy: "Spicy",
      thin: "Thin",
      curly: "Curly",
      thick: "Thick",
      egg: "Egg",
      chashu: "Chashu",
      nori: "Nori",
      scallions: "Scallions",
      naruto: "Naruto",
      corn: "Corn",
      shiitake: "Shiitake",
      bokChoy: "Bok choy",
    },
    tasting: {
      everything: [
        "The works",
        "I had to dig for the noodles. Good thing I brought both paws!",
      ],
      sunny: [
        "Double sunshine",
        "Golden corn and a jammy yolk. Two little suns in one bowl!",
      ],
      garden: [
        "The secret garden",
        "A crunchy leaf, a juicy mushroom… did you grow these yourself?",
      ],
      sea: [
        "Little whirlpool",
        "A pink swirl in a sea of nori! I could fish in here all day.",
      ],
      shoyu: [
        "Midnight shoyu",
        "That clear soy broth tastes just like the last bowl of the night at my favourite shop.",
      ],
      miso: [
        "Miso’s favourite",
        "Warm, rich miso. I’m saving the last spoonful for a rainy day.",
      ],
      spicy: [
        "Fire whiskers",
        "My whiskers are tingling! Pass the water… and another bowl.",
      ],
      tonkotsu: [
        "Cloud nine",
        "I could curl up and take a nap on that creamy broth.",
      ],
    },
  },
  fr: {
    food: {
      shoyu: "Shoyu",
      miso: "Miso",
      tonkotsu: "Tonkotsu",
      spicy: "Épicé",
      thin: "Fines",
      curly: "Ondulées",
      thick: "Épaisses",
      egg: "Œuf",
      chashu: "Chashu",
      nori: "Nori",
      scallions: "Cébette",
      naruto: "Naruto",
      corn: "Maïs",
      shiitake: "Shiitaké",
      bokChoy: "Pak choï",
    },
    tasting: {
      everything: [
        "La totale",
        "J’ai dû creuser pour trouver les nouilles. Heureusement que j’ai deux pattes !",
      ],
      sunny: [
        "Double soleil",
        "Du maïs doré et un jaune coulant. Deux petits soleils dans un bol !",
      ],
      garden: [
        "Jardin secret",
        "Une feuille croquante, un champignon juteux… ça vient de votre jardin ?",
      ],
      sea: [
        "Petit tourbillon",
        "Une spirale rose dans une mer de nori ! Je pourrais y pêcher toute la journée.",
      ],
      shoyu: [
        "Shoyu de minuit",
        "Ce bouillon clair au soja me rappelle le dernier bol de la soirée dans ma cantine préférée.",
      ],
      miso: [
        "Le préféré de Miso",
        "Un bon miso bien chaud. Je garde la dernière cuillerée pour un jour de pluie.",
      ],
      spicy: [
        "Moustaches en feu",
        "Ça me pique les moustaches ! De l’eau, vite… et un autre bol.",
      ],
      tonkotsu: [
        "Sur un nuage",
        "Ce bouillon est si crémeux que j’y ferais bien une sieste.",
      ],
    },
  },
};

export const recipe = (bowl: Bowl, food: Menu["food"]) =>
  [bowl.broth, bowl.noodles, ...bowl.toppings]
    .map((item) => food[item])
    .join(" · ");

export const COPY = {
  en: {
    free: "Free play",
    orders: "Orders",
    random: "Surprise me",
    chef: "Chef Miso",
    intro: "Build your dream bowl. I’ll be the taste tester!",
    broth: "Broth",
    noodles: "Noodles",
    toppings: "Toppings",
    clear: "Clear",
    serve: "Serve ramen",
    another: "New bowl",
    edit: "Keep cooking",
    ticket: (n: number, total: number) => `Order ${n} of ${total}`,
    tries: (n: number) => `Bowls served: ${n}`,
    change: "Almost there!",
    add: "Use",
    remove: "Remove",
    retry: "Try again",
    perfect: "Just as ordered!",
    done: "Shop closed!",
    next: "Next order",
    replay: "Play again",
    score: (n: number, total: number) =>
      n === total
        ? "A perfect shift! Every order right on the first try."
        : `You filled ${total} orders in ${n} bowls. Can you do it in ${total}?`,
  },
  fr: {
    free: "Jeu libre",
    orders: "Commandes",
    random: "Au hasard",
    chef: "Chef Miso",
    intro: "Composez le bol de vos rêves. Je m’occupe de la dégustation !",
    broth: "Bouillon",
    noodles: "Nouilles",
    toppings: "Garnitures",
    clear: "Retirer tout",
    serve: "Servir le ramen",
    another: "Nouveau bol",
    edit: "Modifier le bol",
    ticket: (n: number, total: number) => `Commande ${n} sur ${total}`,
    tries: (n: number) => `Bols servis : ${n}`,
    change: "Presque !",
    add: "À utiliser",
    remove: "À retirer",
    retry: "Réessayer",
    perfect: "Pile ce que j’ai demandé !",
    done: "Service terminé !",
    next: "Commande suivante",
    replay: "Rejouer",
    score: (n: number, total: number) =>
      n === total
        ? "Service parfait ! Toutes les commandes du premier coup."
        : `Vous avez préparé ${total} commandes en ${n} bols. Et en ${total} ?`,
  },
};
