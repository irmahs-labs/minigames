import { describe, expect, it } from "vitest";

import {
  AFFINITIES,
  DRACONOID_QUIZ,
  ELEMENTS,
  POWER_IDS,
  ROLES,
} from "./draconoid";
import { POWERS } from "./draconoid-powers";
import { nextStep, outcome, partOutcomes, tally, tiebreaksFor } from "./quiz";
import type { Question, Scores } from "./quiz";

const quiz = DRACONOID_QUIZ;
const parts = quiz.parts ?? [];
const partOf = (id: string) => parts.find((part) => part.results.includes(id));
const paths = quiz.branch?.questions ?? {};

/** The answer worth the most to `wanted`, the first of them on a tie. */
const bestFor = (question: Question, wanted: readonly string[]) => {
  const worth = question.answers.map((answer) =>
    wanted.reduce((sum, id) => sum + (answer.points[id] ?? 0), 0)
  );

  return worth.indexOf(Math.max(...worth));
};

const add = (scores: Scores, more: Scores): Scores => {
  const sum: Scores = { ...scores };

  for (const [id, points] of Object.entries(more)) {
    sum[id] = (sum[id] ?? 0) + points;
  }

  return sum;
};

/** How far each of `wanted` leads the rest of its part: the smallest lead. */
const lead = (scores: Scores, wanted: readonly string[]) =>
  Math.min(
    ...wanted.map((id) => {
      const others = (partOf(id)?.results ?? []).filter((one) => one !== id);

      return (
        (scores[id] ?? 0) - Math.max(...others.map((one) => scores[one] ?? 0))
      );
    })
  );

/**
 * Answers to `questions` that make each of `wanted` lead its part: the best
 * for them all together, then one answer changed at a time while that helps.
 */
const picksFor = (
  questions: readonly Question[],
  wanted: readonly string[]
) => {
  const picks = questions.map((question) => bestFor(question, wanted));

  const leadOf = (tried: readonly number[]) =>
    lead(tally(quiz, tried, questions), wanted);

  let best = leadOf(picks);
  let better = true;

  while (better && best <= 0) {
    better = false;

    for (const [i, question] of questions.entries()) {
      for (const k of question.answers.keys()) {
        const now = leadOf(picks.with(i, k));

        if (now > best) {
          picks[i] = k;
          best = now;
          better = true;
        }
      }
    }
  }

  return picks;
};

/** The whole quiz, every answer picked for `wanted`: the questions, the tiebreaks, the branch. */
const play = (wanted: readonly string[]) => {
  const main = wanted.filter((id) => partOf(id)?.id !== "power");

  let scores = tally(quiz, picksFor(quiz.questions, main));
  let step = nextStep(quiz, scores, 0);

  while (step) {
    const { questions } = step;

    scores = add(
      scores,
      tally(
        quiz,
        questions.map((question) => bestFor(question, wanted)),
        questions
      )
    );
    step = nextStep(quiz, scores, step.stage);
  }

  return scores;
};

describe("what draconoid are you?", () => {
  it("has four parts: a power, a role, an element and an affinity", () => {
    expect(parts.map((part) => part.id)).toEqual([
      "power",
      "role",
      "element",
      "affinity",
    ]);
    expect(parts.map((part) => part.results)).toEqual([
      POWER_IDS,
      ROLES,
      ELEMENTS,
      AFFINITIES,
    ]);
    expect(POWER_IDS).toHaveLength(24);
    expect(Object.keys(quiz.results).toSorted()).toEqual(
      [...POWER_IDS, ...ROLES, ...ELEMENTS, ...AFFINITIES].toSorted()
    );
  });

  it("weighs every answer on every element, affinity and role, 0 to 3", () => {
    expect(quiz.questions).toHaveLength(12);

    const weighed = parts
      .filter((part) => part.id !== "power")
      .flatMap((part) => part.results)
      .toSorted();

    for (const question of quiz.questions) {
      expect(question.answers).toHaveLength(6);

      for (const { points } of question.answers) {
        expect(Object.keys(points).toSorted()).toEqual(weighed);

        const worth = Object.values(points);

        // What an answer is most about takes 3
        expect(worth.every((one) => one >= 0 && one <= 3)).toBe(true);
        expect(worth).toContain(3);
      }
    }
  });

  it("is fair: every result of a part is worth the same over the questions", () => {
    for (const part of parts.filter((one) => one.id !== "power")) {
      const worth = part.results.map((id) =>
        quiz.questions
          .flatMap((question) => question.answers)
          .reduce((sum, answer) => sum + (answer.points[id] ?? 0), 0)
      );

      expect(new Set(worth).size).toBe(1);
    }
  });

  it("asks each element and affinity its own six power questions", () => {
    expect(Object.keys(paths).toSorted()).toEqual(
      ELEMENTS.flatMap((element) =>
        AFFINITIES.map((affinity) => `${element}.${affinity}`)
      ).toSorted()
    );

    for (const element of ELEMENTS) {
      for (const [side, affinity] of AFFINITIES.entries()) {
        const powers = POWERS[element].map((pair) => pair[side]?.id);

        for (const question of paths[`${element}.${affinity}`] ?? []) {
          // Two answers for each of the path's three powers, a point each
          expect(question.answers.map((answer) => answer.points)).toEqual(
            powers.flatMap((id) => [{ [id ?? ""]: 1 }, { [id ?? ""]: 1 }])
          );
        }

        expect(paths[`${element}.${affinity}`]).toHaveLength(6);
      }
    }
  });

  it("is in English and French, never the same answer twice in a question", () => {
    const every = [
      ...quiz.questions,
      ...Object.values(paths).flat(),
      ...parts.flatMap((part) => (part.tiebreak ? [part.tiebreak] : [])),
    ];

    for (const question of every) {
      expect(question.prompt.fr).not.toBe(question.prompt.en);

      for (const language of ["en", "fr"] as const) {
        const texts = question.answers.map((answer) => answer.text[language]);

        expect(new Set(texts).size).toBe(texts.length);
      }

      for (const answer of question.answers) {
        expect(answer.text.fr).not.toBe(answer.text.en);
      }
    }
  });

  it("can make every draconoid: any element, affinity, role and power of that path", () => {
    for (const element of ELEMENTS) {
      for (const [side, affinity] of AFFINITIES.entries()) {
        for (const role of ROLES) {
          for (const pair of POWERS[element]) {
            const power = pair[side]?.id ?? "";
            const scores = play([power, role, element, affinity]);

            expect(partOutcomes(quiz, scores).map(({ id }) => id)).toEqual([
              power,
              role,
              element,
              affinity,
            ]);
          }
        }
      }
    }
  });

  it("asks the whole tiebreak of a part no answer gave a point to", () => {
    const [asked] = tiebreaksFor(quiz, { earth: 4, light: 2 }, ["role"]);

    expect(asked?.answers).toHaveLength(ROLES.length);
  });

  it("names a draconoid: the power, the role, then the bent element", () => {
    expect(
      outcome(quiz, play(["poison", "artificer", "earth", "dark"]))?.name
    ).toEqual({
      en: "Poison · Artificer · Dark earth",
      fr: "Poison · Alchimiste · Terre d’ombre",
    });

    expect(
      outcome(quiz, play(["snow", "summoner", "water", "light"]))?.name
    ).toEqual({
      en: "Snow · Summoner · Light water",
      fr: "Neige · Mage d’invocation · Eau de lumière",
    });
  });

  it("tells each power's mirror", () => {
    expect(quiz.results.plant?.about).toEqual({
      en: "Life growing: a power of light earth. Its mirror is Poison.",
      fr: "La vie qui pousse : un pouvoir de la terre de lumière. Son reflet : Poison.",
    });
    expect(quiz.results.thunder?.about.en).toBe(
      "Raw shockwave: a power of dark air. Its mirror is Sound."
    );
  });

  it("has no draconoid before every part has a result", () => {
    expect(outcome(quiz, { earth: 2, light: 1, seer: 1 })).toBeUndefined();
  });

  it("breaks the element and affinity first, then asks the path, then the rest", () => {
    const tied = { artificer: 5, earth: 9, fire: 9, light: 7, seer: 5 };
    const first = nextStep(quiz, tied, 0);

    // Only the element: the role waits for the end
    expect(first?.pause).toBe("more");
    expect(first?.questions.map((question) => question.prompt.en)).toEqual([
      "Pick your office drink.",
    ]);

    const settled = { ...tied, earth: 10 };
    const branch = nextStep(quiz, settled, 1);

    expect(branch?.pause).toBe("branch");
    expect(branch?.heading).toEqual({
      en: "Light earth… now, your power.",
      fr: "Terre de lumière… maintenant, votre pouvoir.",
    });
    expect(branch?.questions).toEqual(paths["earth.light"]);

    const last = nextStep(quiz, { ...settled, crystal: 2, plant: 2 }, 2);

    expect(last?.pause).toBe("last");
    expect(last?.questions.map((question) => question.prompt.en)).toEqual([
      "Which word speaks to you?",
      "Friday, 5 pm. You…",
    ]);
    expect(nextStep(quiz, { ...settled, plant: 3, seer: 6 }, 2)).toBeNull();
  });

  it("has a tiebreak for every part, one point an answer", () => {
    for (const part of parts) {
      const answers = part.tiebreak?.answers ?? [];

      expect(
        answers.flatMap((answer) => Object.entries(answer.points))
      ).toEqual(part.results.map((id) => [id, 1]));
    }
  });

  it("breaks every tie it can meet", () => {
    for (const part of parts) {
      for (const [i, first] of part.results.entries()) {
        for (const second of part.results.slice(i + 1)) {
          const scores = { dark: 3, light: 2, [first]: 5, [second]: 5 };

          const [asked] = tiebreaksFor(quiz, scores, [part.id]);

          // Only the two tied results can be picked, and either one wins.
          expect(
            asked?.answers.flatMap((answer) => Object.keys(answer.points))
          ).toEqual([first, second]);

          for (const pick of [0, 1]) {
            const final = add(
              scores,
              tally(quiz, [pick], asked ? [asked] : [])
            );

            const won = partOutcomes(quiz, final).find(
              (one) => one.part.id === part.id
            );

            expect(won?.id).toBe(pick === 0 ? first : second);
          }
        }
      }
    }
  });

  it("invites you to find your inner power, in English and French", () => {
    expect(quiz.blurb.en).toMatch(/inner power/u);
    expect(quiz.blurb.fr).toMatch(/pouvoir intérieur/u);
  });
});
