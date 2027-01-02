import { APP_NAME } from "./lib/brand.ts";
import type { LinkPreview } from "./lib/link-preview";

/**
 * Every game's and quiz's own link preview, in English: its name and its
 * card's line, repeated here because vite.config.ts can't load the games. A
 * test keeps them in step, and fails for a game or quiz with none. Each has a
 * screenshot at public/previews/<path>.jpg.
 */
export const PREVIEWS: readonly LinkPreview[] = [
  {
    alt: "A wheel of eight dinners, from ramen to leftovers, ready to spin",
    description: "Can’t decide? Use the Wheel of Fortune.",
    path: "/wheel-of-fortune",
    title: `Wheel of Fortune · ${APP_NAME}`,
  },
  {
    alt: "Nine boards named after planets, half filled with pink flowers and purple crystal balls",
    description: "The classic tic-tac-toe, with a planetary twist.",
    path: "/super-tic-tac-toe",
    title: `Super Tic-Tac-Toe · ${APP_NAME}`,
  },
  {
    alt: "A Cambodian chess board a few moves in, its pawns drawn as fish",
    description: "You know chess. But do you know Cambodian chess?",
    path: "/ouk-chaktrang",
    title: `Ouk Chaktrang · ${APP_NAME}`,
  },
  {
    alt: "Day 1 in the arena: what happened to each contestant, and who is still standing",
    description:
      "Ever wondered what would happen if your friends played the Hunger Games?",
    path: "/the-arena",
    title: `The Arena · ${APP_NAME}`,
  },
  {
    alt: "The Magic 8 Ball, asked whether it will rain tomorrow, with its answer in the window",
    description:
      "Ask a yes-or-no question and shake: shake your phone, flick the ball, or press the button.",
    path: "/magic-8-ball",
    title: `Magic 8 Ball · ${APP_NAME}`,
  },
  {
    alt: "A major and a minor scale on two staves over one piano",
    description:
      "Do re mi, but not always the same mi. Listen, play and compare.",
    path: "/scales",
    title: `Scales · ${APP_NAME}`,
  },
  {
    alt: "A tidy kitchen in 3D, with a hammer, a bat, a pan and an axe to choose from",
    description: "Pick something to smash. We’ll clean up.",
    path: "/rage-room",
    title: `Rage Room · ${APP_NAME}`,
  },
  {
    alt: "A bowl of ramen with pork, eggs and nori, beside the menu of broths",
    description:
      "Choose your ingredients or take five orders at the ramen shop.",
    path: "/compose-your-ramen",
    title: `Compose Your Ramen · ${APP_NAME}`,
  },
  {
    alt: "The four quizzes: your type of witch, your life partner, your Barbie and your draconoid",
    description: "Better than BuzzFeed.",
    path: "/quizzes",
    title: `Quizzes · ${APP_NAME}`,
  },
  {
    alt: "The first question: your ideal Saturday morning?",
    description:
      "Thirty-two questions, eight kinds of witch. Find out which one you are, and how much of the others.",
    path: "/quizzes/what-type-of-witch",
    title: `What type of witch are you? · ${APP_NAME}`,
  },
  {
    alt: "The first question: would being just like your partner be a compliment?",
    description:
      "Five honest questions about the person you love. Are they your life partner?",
    path: "/quizzes/are-they-your-life-partner",
    title: `Are they your life partner? · ${APP_NAME}`,
  },
  {
    alt: "The first question: your perfect free morning?",
    description:
      "Twenty questions and the Barbies of three eras of films: pick your eras, and find out which one you are.",
    path: "/quizzes/which-barbie-character",
    title: `Which Barbie character are you? · ${APP_NAME}`,
  },
  {
    alt: "The first question: Monday morning, first thing at your desk?",
    description:
      "Ever wondered about your inner power? Discover the draconoid that resides in you.",
    path: "/quizzes/what-draconoid-are-you",
    title: `What draconoid are you? · ${APP_NAME}`,
  },
];
