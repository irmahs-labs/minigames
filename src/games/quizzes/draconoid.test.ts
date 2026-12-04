import { describe, expect, it } from "vitest";

import { AFFINITIES, DRACONOID_QUIZ, ELEMENTS, ROLES } from "./draconoid";
import { outcome, partOutcomes, tally, tiebreaksFor } from "./quiz";
import type { Scores } from "./quiz";

const quiz = DRACONOID_QUIZ;
const parts = quiz.parts ?? [];
const partOf = (id: string) => parts.find((part) => part.results.includes(id));

/** For each question, the answer worth the most to each of `ids` it asks about. */
const bestPicksFor = (ids: readonly string[]) =>
  quiz.questions.map((question) => {
    const worth = question.answers.map((answer) =>
      ids.reduce((sum, id) => sum + (answer.points[id] ?? 0), 0)
    );

    return worth.indexOf(Math.max(...worth));
  });

describe("what draconoid are you?", () => {
  it("has three parts: an element, an affinity and a role", () => {
    expect(parts.map((part) => part.id)).toEqual([
      "element",
      "affinity",
      "role",
    ]);
    expect(parts.map((part) => part.results)).toEqual([
      ELEMENTS,
      AFFINITIES,
      ROLES,
    ]);
    expect(Object.keys(quiz.results).toSorted()).toEqual(
      [...ELEMENTS, ...AFFINITIES, ...ROLES].toSorted()
    );
  });

  it("asks five element questions, five affinity questions and six role questions", () => {
    const asked = quiz.questions.map((question) => {
      const named = question.answers.flatMap((answer) =>
        Object.keys(answer.points)
      );

      const asks = new Set(named.map((id) => partOf(id)?.id));

      // Every answer of a question speaks to the same part.
      expect(asks.size).toBe(1);

      return [...asks][0];
    });

    expect(asked.filter((id) => id === "element")).toHaveLength(5);
    expect(asked.filter((id) => id === "affinity")).toHaveLength(5);
    expect(asked.filter((id) => id === "role")).toHaveLength(6);
  });

  it("is in English and French", () => {
    for (const question of quiz.questions) {
      expect(question.prompt.fr).not.toBe(question.prompt.en);

      for (const answer of question.answers) {
        expect(answer.text.fr).not.toBe(answer.text.en);
      }
    }
  });

  it("is fair: every result of a part is worth the same over all the answers", () => {
    for (const part of parts) {
      const worth = part.results.map((id) =>
        quiz.questions
          .flatMap((question) => question.answers)
          .reduce((sum, answer) => sum + (answer.points[id] ?? 0), 0)
      );

      expect(new Set(worth).size).toBe(1);
    }
  });

  it("can never tie light and dark", () => {
    const affinity = quiz.questions.filter((question) =>
      question.answers.some((answer) => "light" in answer.points)
    );

    expect(affinity.length % 2).toBe(1);
  });

  it("can make every one of the 48 draconoids", () => {
    for (const element of ELEMENTS) {
      for (const affinity of AFFINITIES) {
        for (const role of ROLES) {
          const scores = tally(quiz, bestPicksFor([element, affinity, role]));

          expect(partOutcomes(quiz, scores).map(({ id }) => id)).toEqual([
            element,
            affinity,
            role,
          ]);
        }
      }
    }
  });

  it("names a draconoid as Realms does: the bent element, then the role", () => {
    const scores = tally(quiz, bestPicksFor(["fire", "dark", "seer"]));

    expect(outcome(quiz, scores)?.name).toEqual({
      en: "Dark fire · Seer",
      fr: "Feu d’ombre · Oracle",
    });

    const other = tally(quiz, bestPicksFor(["water", "light", "summoner"]));

    expect(outcome(quiz, other)?.name).toEqual({
      en: "Light water · Summoner",
      fr: "Eau de lumière · Mage d’invocation",
    });
  });

  it("has no draconoid before every part has a result", () => {
    expect(outcome(quiz, { fire: 2, light: 1 })).toBeUndefined();
    expect(partOutcomes(quiz, { fire: 2, light: 1 })).toHaveLength(2);
  });

  it("shuffles its answers", () => {
    expect(quiz.shuffle).toBe(true);
  });

  it("has a tiebreak for the element and the role, one point an answer", () => {
    for (const part of parts) {
      const answers = part.tiebreak?.answers ?? [];

      expect(
        answers.flatMap((answer) => Object.entries(answer.points))
      ).toEqual(
        part.id === "affinity" ? [] : part.results.map((id) => [id, 1])
      );
    }
  });

  it("breaks every tie it can meet", () => {
    for (const part of parts.filter((one) => one.tiebreak)) {
      for (const [i, first] of part.results.entries()) {
        for (const second of part.results.slice(i + 1)) {
          const scores = { [first]: 5, [second]: 5, dark: 3, light: 2 };

          const asked = tiebreaksFor(quiz, scores).find(
            (question) => question.prompt.en === part.tiebreak?.prompt.en
          );

          // Only the two tied results can be picked, and either one wins.
          expect(
            asked?.answers.flatMap((answer) => Object.keys(answer.points))
          ).toEqual([first, second]);

          for (const pick of [0, 1]) {
            const after = tally(quiz, [pick], asked ? [asked] : []);
            const final: Scores = { ...scores };

            for (const [id, points] of Object.entries(after)) {
              final[id] = (final[id] ?? 0) + points;
            }

            const won = partOutcomes(quiz, final).find(
              (one) => one.part.id === part.id
            );

            expect(won?.id).toBe(pick === 0 ? first : second);
          }
        }
      }
    }
  });

  it("is about office life, in English and French", () => {
    expect(quiz.blurb.en).toMatch(/office/u);
    expect(quiz.blurb.fr).toMatch(/bureau/u);
  });
});
