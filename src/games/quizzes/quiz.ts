import type { Language } from "../../lib/language";

/** One line in each of the site's languages. */
export type Words = Record<Language, string>;

/** Something a quiz can tell you that you are: "Moon witch", and what that means. */
export interface QuizResult {
  name: Words;
  about: Words;
  /** The era it belongs to, in a quiz with eras: one of the quiz's `eras`. */
  era?: string;
}

/**
 * A group of results a visitor can choose to play with or without, as the
 * Barbie quiz's three eras of films.
 */
export interface Era {
  id: string;
  name: Words;
  about: Words;
  /**
   * Questions of its own, asked instead of the quiz's when it is the only era
   * chosen: Malibu or Brooklyn, across all their films.
   */
  questions?: readonly Question[];
  /** What you are when its top two results tie, with only it chosen: 50/50. */
  even?: QuizResult;
}

/** An answer, and the points it gives each result it leans towards. */
export interface Answer {
  text: Words;
  points: Readonly<Record<string, number>>;
}

export interface Question {
  prompt: Words;
  answers: readonly Answer[];
}

/**
 * A personality quiz: every answer adds points to one or more results, and the
 * result with the most points at the end is the one you are.
 */
export interface Quiz {
  /** Its address under /quizzes: "what-type-of-witch". */
  slug: string;
  title: Words;
  blurb: Words;
  /** Its card's filename, on its pill: "which-witch.txt". */
  legend: string;
  /** Every result by its id; the ids are the keys of an answer's points. */
  results: Readonly<Record<string, QuizResult>>;
  questions: readonly Question[];
  /**
   * The eras a visitor picks from before the questions, if it has any: only
   * the results of the eras they choose can come out, and an answer that
   * gives none of them points is left out.
   */
  eras?: readonly Era[];
  /**
   * What you are when no result is clearly ahead: the witch quiz's Eclectic
   * witch, a bit of everything. It comes out when the top `top` results are
   * within `within` points of each other. No answer gives it points.
   */
  blend?: {
    id: string;
    result: QuizResult;
    top: number;
    within: number;
  };
  /** The words before its result, if not "You are a": "Verdict:". */
  verdict?: Words;
  /**
   * The parts of what you are, each with a result of its own, if it has
   * them: the draconoid quiz's element, affinity and role. Each part's result
   * is its top one, a tie going alphabetically as ever; `combine` names them
   * together.
   */
  parts?: readonly Part[];
  /** The name of what you are, from each part's result in order: "Poison · Artificer · Dark earth". */
  combine?: (ids: readonly string[]) => Words;
  /**
   * Questions asked once some parts are settled, chosen by their results:
   * the draconoid quiz's powers, by element and affinity.
   */
  branch?: Branch;
  /**
   * Where its result shows on a signed-in visitor's profile elsewhere on
   * irmahs.dev: the witch quiz's on their Book of Shadows on Realms. A quiz
   * without one keeps its result in the browser only.
   */
  profile?: {
    /** "your Book of Shadows on Realms", as a sentence ends with it. */
    name: Words;
    url: string;
  };
}

/** A part of what a quiz says you are, with its own results to choose from. */
export interface Part {
  id: string;
  /** "Element", "Élément". */
  name: Words;
  /** Its results, by id. */
  results: readonly string[];
  /**
   * Asked after the other questions when the part's top results tie, with
   * only the tied results' answers: each answer gives one point to one result.
   */
  tiebreak?: Question;
}

/** Questions asked once some parts are settled, chosen by their results. */
export interface Branch {
  /** The parts whose results choose the questions: "element", "affinity". */
  by: readonly string[];
  /** The questions for each combination of those results, keyed by their ids joined with a dot: "earth.light". */
  questions: Readonly<Record<string, readonly Question[]>>;
  /** What to say before them, from the results that chose them: "Dark earth… now, your power." */
  heading: (ids: readonly string[]) => Words;
}

/** Points per result id, as the answers add them up. */
export type Scores = Record<string, number>;

/** The points from the answer picked for each question, in order. */
export const tally = (
  quiz: Quiz,
  picks: readonly number[],
  questions: readonly Question[] = quiz.questions
) => {
  const scores: Scores = {};

  for (const [i, question] of questions.entries()) {
    const answer = question.answers[picks[i] ?? -1];

    for (const [id, points] of Object.entries(answer?.points ?? {})) {
      scores[id] = (scores[id] ?? 0) + points;
    }
  }

  return scores;
};

export interface Ranked {
  id: string;
  points: number;
}

/**
 * The results that scored, most points first. A tie goes to the result whose
 * English name comes first alphabetically, so the order is the same in every
 * language.
 */
export const ranked = (quiz: Quiz, scores: Scores): Ranked[] =>
  Object.entries(scores)
    .filter(([id, points]) => quiz.results[id] && points > 0)
    .map(([id, points]) => ({ id, points }))
    .toSorted(
      (a, b) =>
        b.points - a.points ||
        (quiz.results[a.id]?.name.en ?? "").localeCompare(
          quiz.results[b.id]?.name.en ?? "",
          "en"
        )
    );

/** What you are: the result with the most points, or null before any. */
export const winner = (quiz: Quiz, scores: Scores): string | null =>
  ranked(quiz, scores)[0]?.id ?? null;

/** A pie slice: a result, or every result past the biggest few. */
export interface Slice {
  id: string | "other";
  points: number;
  share: number;
}

/** The most slices a pie shows; past that, the smallest fold into "other". */
export const MAX_SLICES = 8;

/**
 * The pie of `scores`, biggest first, each with its share of all the points.
 * More results than fit become the biggest seven and one "other" slice.
 */
export const pieSlices = (quiz: Quiz, scores: Scores): Slice[] => {
  const all = ranked(quiz, scores);
  const total = all.reduce((sum, entry) => sum + entry.points, 0);
  const shown = all.length > MAX_SLICES ? all.slice(0, MAX_SLICES - 1) : all;
  const rest = all.slice(shown.length);

  const slices = shown.map((entry) => ({
    ...entry,
    share: entry.points / total,
  }));

  if (rest.length === 0) {
    return slices;
  }

  const points = rest.reduce((sum, entry) => sum + entry.points, 0);

  return [...slices, { id: "other", points, share: points / total }];
};

/** A share as a whole percentage: 0.316 → 32. */
export const percent = (share: number) => Math.round(share * 100);

/** Every era of `quiz`, in order: what a visitor plays unless they choose. */
export const allEras = (quiz: Quiz): string[] =>
  quiz.eras?.map((era) => era.id) ?? [];

/** Whether result `id` can come out with `eras` chosen; without eras, any can. */
export const inEras = (quiz: Quiz, id: string, eras: readonly string[]) =>
  !quiz.eras || eras.includes(quiz.results[id]?.era ?? "");

/** Whether `answer` gives points to a result of `eras`, so it is shown. */
export const counts = (quiz: Quiz, answer: Answer, eras: readonly string[]) =>
  Object.keys(answer.points).some((id) => inEras(quiz, id, eras));

/** The era chosen on its own, when it has questions of its own. */
export const aloneEra = (quiz: Quiz, eras: readonly string[] = []) =>
  eras.length === 1
    ? quiz.eras?.find((era) => era.id === eras[0] && era.questions)
    : undefined;

/** The questions asked with `eras` chosen. */
export const questionsFor = (quiz: Quiz, eras: readonly string[]) =>
  aloneEra(quiz, eras)?.questions ?? quiz.questions;

/** The most points `id` can score: its best answer in every question. */
export const fullMarks = (
  quiz: Quiz,
  id: string,
  questions: readonly Question[] = quiz.questions
) =>
  questions.reduce(
    (sum, question) =>
      sum +
      Math.max(0, ...question.answers.map((answer) => answer.points[id] ?? 0)),
    0
  );

/**
 * The scores of a quiz with eras: only the results of the chosen `eras`, each
 * as its share of its full marks out of 100. Results from different eras have
 * different full marks, and this puts them on one scale.
 */
export const eraScores = (
  quiz: Quiz,
  picks: readonly number[],
  eras: readonly string[]
): Scores => {
  const questions = questionsFor(quiz, eras);

  return Object.fromEntries(
    Object.entries(tally(quiz, picks, questions))
      .filter(([id]) => inEras(quiz, id, eras))
      .map(([id, points]) => [
        id,
        (points / fullMarks(quiz, id, questions)) * 100,
      ])
  );
};

/** Whether no result is clearly ahead, so the quiz's `blend` result is what you are. */
export const isBlend = (quiz: Quiz, scores: Scores): boolean => {
  if (!quiz.blend) {
    return false;
  }

  const all = ranked(quiz, scores);
  const [first] = all;
  const last = all[quiz.blend.top - 1];

  return Boolean(
    first && last && first.points - last.points <= quiz.blend.within
  );
};

/** The scores of one part: only its own results'. */
export const partScores = (part: Part, scores: Scores): Scores =>
  Object.fromEntries(
    Object.entries(scores).filter(([id]) => part.results.includes(id))
  );

export interface PartOutcome {
  part: Part;
  id: string;
  result: QuizResult;
}

/**
 * The results tied at the top of a part, or none when one leads alone. A part
 * no answer gave a point to has every result tied, at 0.
 */
export const tiedIn = (quiz: Quiz, part: Part, scores: Scores): string[] => {
  const all = ranked(quiz, partScores(part, scores));

  if (all.length === 0) {
    return [...part.results];
  }

  const top = all[0]?.points;
  const tied = all.filter((entry) => entry.points === top);

  return tied.length > 1 ? tied.map((entry) => entry.id) : [];
};

/**
 * The tiebreaks to ask: one for each part whose top results tie, with only
 * those results' answers; only the parts `only` names, if it names any.
 * None when nothing ties.
 */
export const tiebreaksFor = (
  quiz: Quiz,
  scores: Scores,
  only?: readonly string[]
): Question[] =>
  (quiz.parts ?? []).flatMap((part) => {
    const tied = tiedIn(quiz, part, scores);

    if (
      !part.tiebreak ||
      tied.length === 0 ||
      (only && !only.includes(part.id))
    ) {
      return [];
    }

    const answers = part.tiebreak.answers.filter((answer) =>
      Object.keys(answer.points).some((id) => tied.includes(id))
    );

    return [{ ...part.tiebreak, answers }];
  });

/** The numbers from 0 to `length`, `length` left out, in a random order. */
export const shuffledOrder = (length: number, random: () => number) => {
  const order = Array.from({ length }, (_, i) => i);

  // Fisher–Yates: each place takes one of those not yet placed.
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));

    [order[i], order[j]] = [order[j] ?? i, order[i] ?? j];
  }

  return order;
};

/** Each part's result, in the quiz's order of parts; none for a quiz without parts. */
export const partOutcomes = (quiz: Quiz, scores: Scores): PartOutcome[] =>
  (quiz.parts ?? []).flatMap((part) => {
    const id = winner(quiz, partScores(part, scores));
    const result = id ? quiz.results[id] : undefined;

    return id && result ? [{ id, part, result }] : [];
  });

/** The top result of the part `id`, if it has one yet. */
const resultOf = (quiz: Quiz, scores: Scores, id: string) => {
  const part = quiz.parts?.find((one) => one.id === id);

  return part ? winner(quiz, partScores(part, scores)) : null;
};

/** How the next questions are brought in: a tiebreak along the way, a branch, or the last tiebreaks. */
export type Pause = "more" | "branch" | "last";

/** The next questions, once every question so far is answered. */
export interface Step {
  questions: Question[];
  pause: Pause;
  /** The branch's heading, for a branch. */
  heading?: Words;
  /** Where the quiz is after them: 1 past the tiebreaks before the branch, 2 past the branch, 3 at the end. */
  stage: number;
}

/**
 * What comes after every question so far, `stage` being where the quiz is:
 * for a quiz with a branch, the tiebreaks of the parts that choose it, then
 * the branch; then the tiebreaks of any part still tied. Null when the quiz
 * is done.
 */
export const nextStep = (
  quiz: Quiz,
  scores: Scores,
  stage: number
): Step | null => {
  const { branch } = quiz;

  if (branch && stage < 1) {
    const questions = tiebreaksFor(quiz, scores, branch.by);

    if (questions.length > 0) {
      return { pause: "more", questions, stage: 1 };
    }
  }

  if (branch && stage < 2) {
    const ids = branch.by.map((id) => resultOf(quiz, scores, id) ?? "");
    const questions = [...(branch.questions[ids.join(".")] ?? [])];

    if (questions.length > 0) {
      return {
        heading: branch.heading(ids),
        pause: "branch",
        questions,
        stage: 2,
      };
    }
  }

  if (stage < 3) {
    const rest = (quiz.parts ?? [])
      .map((part) => part.id)
      .filter((id) => !branch?.by.includes(id));

    const questions = tiebreaksFor(quiz, scores, rest);

    if (questions.length > 0) {
      return { pause: "last", questions, stage: 3 };
    }
  }

  return null;
};

/** How many questions a visitor answers, tiebreaks aside: its own, then a branch's. */
export const questionCount = (
  quiz: Quiz,
  questions: readonly Question[] = quiz.questions
) =>
  questions.length +
  Math.max(
    0,
    ...Object.values(quiz.branch?.questions ?? {}).map((asked) => asked.length)
  );

/**
 * What the scores make you: each part's result together, for a quiz with
 * parts; otherwise the top result, the era's `even` result when an
 * era with questions of its own was played alone and its top two tie, or the
 * quiz's `blend` result when no result is clearly ahead.
 */
export const outcome = (
  quiz: Quiz,
  scores: Scores,
  eras?: readonly string[]
): QuizResult | undefined => {
  if (quiz.parts) {
    const parts = partOutcomes(quiz, scores);

    // A quiz with parts is what its parts make together, once each has one.
    return parts.length === quiz.parts.length && quiz.combine
      ? {
          about: {
            en: parts.map(({ result }) => result.about.en).join(" "),
            fr: parts.map(({ result }) => result.about.fr).join(" "),
          },
          name: quiz.combine(parts.map(({ id }) => id)),
        }
      : undefined;
  }

  const [first, second] = ranked(quiz, scores);
  const even = aloneEra(quiz, eras)?.even;

  if (even && first && second && first.points === second.points) {
    return even;
  }

  if (quiz.blend && isBlend(quiz, scores)) {
    return quiz.blend.result;
  }

  return first ? quiz.results[first.id] : undefined;
};
