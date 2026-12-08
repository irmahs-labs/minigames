import { createElement, lazy } from "react";
import type { ComponentType } from "react";

import {
  ArenaIcon,
  MagicEightBallIcon,
  OukChaktrangIcon,
  QuizzesIcon,
  SuperTicTacToeIcon,
  UiComponentsIcon,
  WheelIcon,
} from "./components/app-icons";
import type { Language } from "./lib/language";

type Label = Record<Language, string>;

/** The kinds of game, so every card names its kind the same way. */
const KIND = {
  party: { en: "Party", fr: "Ambiance" },
  quiz: { en: "Quiz", fr: "Quiz" },
  simulation: { en: "Simulation", fr: "Simulation" },
  strategy: { en: "Strategy", fr: "Stratégie" },
  toy: { en: "Toy", fr: "Jouet" },
} satisfies Record<string, Label>;

/** Who plays, so every card counts its players the same way. */
const PLAYERS = {
  group: { en: "Group", fr: "En groupe" },
  oneOrTwo: { en: "1–2 players", fr: "1 ou 2 joueurs" },
  solo: { en: "Solo", fr: "Solo" },
  two: { en: "2 players", fr: "2 joueurs" },
} satisfies Record<string, Label>;

/** A game's categories: its kind, its theme and who plays. */
export interface Categories {
  kind: Label;
  players: Label;
  theme: Label;
}

/** What every game screen is given: its own entry's name, for its heading. */
export interface GameProps {
  name: string;
}

/**
 * Every game on the site. Adding one is an entry here and a folder under
 * src/games/: the hub lists it and the app routes /<slug> to it, titling the
 * tab with its name. Each game loads only when it is opened.
 */
export interface Game {
  slug: string;
  /** Its name and the card's line, in each of the site's languages. */
  name: Record<Language, string>;
  blurb: Record<Language, string>;
  /** The card's filename, on its pill, with a real extension: "wheel-of-fortune.exe". */
  legend: string;
  /** Its 40-grid icon, on its hub card and in its header. */
  Icon: ComponentType;
  /**
   * Its categories, as three pills under the hub card's line: the kind of
   * game, its theme, and who plays.
   */
  categories: Categories;
  /** Whether the pages under /<slug>/ are its own too, as each quiz is. */
  nested?: boolean;
  /**
   * A nested game's pages, for its tabs and the phone's menu: "" is the game
   * itself. Named here, so the header needn't load the pages to list them.
   */
  pages?: readonly { slug: string; name: Record<Language, string> }[];
  /** The game itself: drawn at once when its code is in, loaded on demand when not. */
  Screen: ComponentType<GameProps>;
  /** Loads its code ahead of time, so opening it later is instant. */
  preload: () => Promise<void>;
}

/**
 * A game's screen and its preload, from the import of its code. Once the
 * code is in, the game is drawn at once, without the moment of waiting a
 * lazy component always takes, even for code already loaded.
 */
const screenOf = (
  load: () => Promise<{ default: ComponentType<GameProps> }>
): Pick<Game, "Screen" | "preload"> => {
  let ready: ComponentType<GameProps> | null = null;

  const loadAndKeep = async () => {
    const loaded = await load();

    ready = loaded.default;

    return loaded;
  };

  const Lazy = lazy(loadAndKeep);

  return {
    Screen: (props: GameProps) => createElement(ready ?? Lazy, props),
    preload: async () => {
      await loadAndKeep();
    },
  };
};

export const GAMES: readonly Game[] = [
  {
    Icon: WheelIcon,
    ...screenOf(() => import("./games/wheel-of-fortune/wheel-of-fortune")),
    blurb: {
      en: "Spin a wheel of names, a wheel of doom, or a wheel of your own.",
      fr: "Faites tourner une roue de prénoms, une roue du destin, ou la vôtre.",
    },
    categories: {
      kind: KIND.party,
      players: PLAYERS.group,
      theme: { en: "Luck", fr: "Hasard" },
    },
    legend: "wheel-of-fortune.exe",
    name: { en: "Wheel of Fortune", fr: "Roue de la fortune" },
    slug: "wheel-of-fortune",
  },
  {
    Icon: SuperTicTacToeIcon,
    ...screenOf(() => import("./games/super-tic-tac-toe/super-tic-tac-toe")),
    blurb: {
      en: "Nine games of tic-tac-toe, one on each planet. Conquer three planets in a row to win.",
      fr: "Neuf parties de morpion, une sur chaque planète. Conquérez trois planètes alignées pour gagner.",
    },
    categories: {
      kind: KIND.strategy,
      players: PLAYERS.two,
      theme: { en: "Tic-tac-toe", fr: "Morpion" },
    },
    legend: "super-tic-tac-toe.exe",
    name: { en: "Super Tic-Tac-Toe", fr: "Super Morpion" },
    slug: "super-tic-tac-toe",
  },
  {
    Icon: OukChaktrangIcon,
    ...screenOf(() => import("./games/ouk-chaktrang/ouk-chaktrang")),
    blurb: {
      en: "Cambodian chess: the Khun, the Neang, boats, horses and fish. Play the bot, a friend on this screen, or someone online.",
      fr: "Les échecs cambodgiens : le Khun, la Neang, des bateaux, des chevaux et des poissons. Jouez contre le bot, un ami sur cet écran, ou quelqu’un en ligne.",
    },
    categories: {
      kind: KIND.strategy,
      players: PLAYERS.oneOrTwo,
      theme: { en: "Chess", fr: "Échecs" },
    },
    legend: "ouk-chaktrang.exe",
    name: { en: "Ouk Chaktrang", fr: "Ouk Chaktrang" },
    slug: "ouk-chaktrang",
  },
  {
    Icon: ArenaIcon,
    ...screenOf(() => import("./games/the-arena/the-arena")),
    blurb: {
      en: "Put your friends in districts, send them into the arena, and follow them day by day until one is left standing.",
      fr: "Répartissez vos amis en districts, envoyez-les dans l’arène, et suivez-les jour après jour jusqu’au dernier debout.",
    },
    categories: {
      kind: KIND.simulation,
      players: PLAYERS.group,
      theme: { en: "Battle royale", fr: "Battle royale" },
    },
    legend: "the-arena.exe",
    name: { en: "The Arena", fr: "L’Arène" },
    slug: "the-arena",
  },
  {
    Icon: MagicEightBallIcon,
    ...screenOf(() => import("./games/magic-8-ball/magic-8-ball")),
    blurb: {
      en: "Ask a yes-or-no question and shake: shake your phone, flick the ball, or press the button.",
      fr: "Posez une question fermée et secouez : votre téléphone, la boule d’un coup de doigt, ou le bouton.",
    },
    categories: {
      kind: KIND.toy,
      players: PLAYERS.solo,
      theme: { en: "Fortune-telling", fr: "Divination" },
    },
    legend: "magic-8-ball.exe",
    name: { en: "Magic 8 Ball", fr: "Boule magique" },
    slug: "magic-8-ball",
  },
  {
    Icon: UiComponentsIcon,
    ...screenOf(() => import("./games/ui-components/ui-components")),
    blurb: {
      en: "Burger menu, bottom sheet, toast: pick the right one from three previews. As many questions as you like.",
      fr: "Menu hamburger, panneau inférieur, toast : choisissez le bon parmi trois aperçus. Autant de questions que vous voulez.",
    },
    categories: {
      kind: KIND.quiz,
      players: PLAYERS.solo,
      theme: { en: "Design", fr: "Design" },
    },
    legend: "ui-components.exe",
    name: {
      en: "Do You Know Your UI Components?",
      fr: "Connaissez-vous vos composants d’interface ?",
    },
    slug: "ui-components",
  },
  {
    Icon: QuizzesIcon,
    ...screenOf(() => import("./games/quizzes/quizzes")),
    blurb: {
      en: "Personality quizzes, starting with the big one: what type of witch are you?",
      fr: "Des quiz de personnalité, à commencer par le grand : quel type de sorcière êtes-vous ?",
    },
    categories: {
      kind: KIND.quiz,
      players: PLAYERS.solo,
      theme: { en: "Personality", fr: "Personnalité" },
    },
    legend: "quizzes.exe",
    name: { en: "Quizzes", fr: "Quiz" },
    nested: true,
    pages: [
      { name: { en: "All quizzes", fr: "Tous les quiz" }, slug: "" },
      {
        name: { en: "What type of witch?", fr: "Quel type de sorcière ?" },
        slug: "what-type-of-witch",
      },
      {
        name: { en: "Life partner?", fr: "Partenaire de vie ?" },
        slug: "are-they-your-life-partner",
      },
      {
        name: { en: "Which Barbie?", fr: "Quelle Barbie ?" },
        slug: "which-barbie-character",
      },
      {
        name: { en: "What draconoid?", fr: "Quel draconoïde ?" },
        slug: "what-draconoid-are-you",
      },
    ],
    slug: "quizzes",
  },
];
