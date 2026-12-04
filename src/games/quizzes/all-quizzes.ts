import { BARBIE_QUIZ } from "./barbie";
import { DRACONOID_QUIZ } from "./draconoid";
import { LIFE_PARTNER_QUIZ } from "./life-partner";
import type { Quiz } from "./quiz";
import { WITCH_QUIZ } from "./witch";

/** Every quiz, in the order the Quizzes page lists them; each lives at /quizzes/<slug>. */
export const QUIZZES: readonly Quiz[] = [
  WITCH_QUIZ,
  LIFE_PARTNER_QUIZ,
  BARBIE_QUIZ,
  DRACONOID_QUIZ,
];
