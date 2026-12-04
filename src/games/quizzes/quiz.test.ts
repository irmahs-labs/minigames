import { describe, expect, it } from "vitest";

import {
  counts,
  eraScores,
  fullMarks,
  inEras,
  outcome,
  partOutcomes,
  partScores,
  shuffledOrder,
  tiebreaksFor,
  tiedIn,
  percent,
  pieSlices,
  ranked,
  tally,
  winner,
} from "./quiz";
import type { Quiz } from "./quiz";

const words = (en: string) => ({ en, fr: en });

const result = (name: string) => ({ about: words(""), name: words(name) });

const QUIZ: Quiz = {
  blurb: words(""),
  legend: "test.txt",
  questions: [
    {
      answers: [
        { points: { b: 2, c: 1 }, text: words("one") },
        { points: { a: 2 }, text: words("two") },
      ],
      prompt: words("first"),
    },
    {
      answers: [
        { points: { a: 1 }, text: words("one") },
        { points: { b: 1, d: 1 }, text: words("two") },
      ],
      prompt: words("second"),
    },
  ],
  results: {
    a: result("Apple"),
    b: result("Banana"),
    c: result("Cherry"),
    d: result("Date"),
    e: result("Elderberry"),
    f: result("Fig"),
    g: result("Grape"),
    h: result("Honeydew"),
    i: result("Kiwi"),
  },
  slug: "test",
  title: words("Test"),
};

describe("tally", () => {
  it("adds up the points of each picked answer", () => {
    expect(tally(QUIZ, [0, 1])).toEqual({ b: 3, c: 1, d: 1 });
    expect(tally(QUIZ, [1, 0])).toEqual({ a: 3 });
  });
});

describe("ranked", () => {
  it("puts the most points first", () => {
    expect(ranked(QUIZ, { a: 1, b: 3, c: 2 }).map((entry) => entry.id)).toEqual(
      ["b", "c", "a"]
    );
  });

  it("breaks a tie by the English name, alphabetically", () => {
    expect(ranked(QUIZ, { a: 2, b: 2, c: 2 }).map((entry) => entry.id)).toEqual(
      ["a", "b", "c"]
    );
    expect(ranked(QUIZ, { a: 2, c: 2, d: 1 }).map((entry) => entry.id)).toEqual(
      ["a", "c", "d"]
    );
  });

  it("leaves out results with no points and ids the quiz does not have", () => {
    expect(ranked(QUIZ, { a: 0, b: 1, zz: 5 })).toEqual([
      { id: "b", points: 1 },
    ]);
  });
});

describe("winner", () => {
  it("is the top result, the first alphabetically on a tie", () => {
    expect(winner(QUIZ, { a: 1, b: 3 })).toBe("b");
    expect(winner(QUIZ, { b: 3, c: 3 })).toBe("b");
  });

  it("is null before any points", () => {
    expect(winner(QUIZ, {})).toBeNull();
  });
});

describe("pieSlices", () => {
  it("gives each result its share of the points", () => {
    expect(pieSlices(QUIZ, { a: 1, b: 3 })).toEqual([
      { id: "b", points: 3, share: 0.75 },
      { id: "a", points: 1, share: 0.25 },
    ]);
  });

  it("keeps eight results as eight slices", () => {
    const slices = pieSlices(QUIZ, {
      a: 8,
      b: 7,
      c: 6,
      d: 5,
      e: 4,
      f: 3,
      g: 2,
      h: 1,
    });

    expect(slices.map((slice) => slice.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
      "f",
      "g",
      "h",
    ]);
  });

  it("folds everything past the biggest seven into one other slice", () => {
    const slices = pieSlices(QUIZ, {
      a: 9,
      b: 8,
      c: 7,
      d: 6,
      e: 5,
      f: 4,
      g: 3,
      h: 2,
      i: 1,
    });

    expect(slices.map((slice) => slice.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
      "e",
      "f",
      "g",
      "other",
    ]);
    expect(slices.at(-1)?.points).toBe(3);
    expect(slices.reduce((sum, slice) => sum + slice.share, 0)).toBeCloseTo(1);
  });
});

describe("percent", () => {
  it("rounds a share to a whole percentage", () => {
    expect(percent(0.316)).toBe(32);
    expect(percent(1)).toBe(100);
  });
});

describe("eras", () => {
  const ERAS: Quiz = {
    ...QUIZ,
    eras: [
      { about: words(""), id: "old", name: words("Old") },
      { about: words(""), id: "new", name: words("New") },
    ],
    results: {
      a: { ...result("Apple"), era: "old" },
      b: { ...result("Banana"), era: "old" },
      c: { ...result("Cherry"), era: "new" },
      d: { ...result("Date"), era: "new" },
    },
  };

  it("keeps only the results of the chosen eras", () => {
    expect(inEras(ERAS, "a", ["old"])).toBe(true);
    expect(inEras(ERAS, "c", ["old"])).toBe(false);
    expect(inEras(QUIZ, "c", [])).toBe(true);
  });

  it("shows an answer only when it gives a chosen era points", () => {
    const [first, second] = ERAS.questions[1]?.answers ?? [];

    expect(first && counts(ERAS, first, ["new"])).toBe(false);
    expect(second && counts(ERAS, second, ["new"])).toBe(true);
  });

  it("counts the most points each result can score", () => {
    expect(fullMarks(ERAS, "a")).toBe(3);
    expect(fullMarks(ERAS, "c")).toBe(1);
    expect(fullMarks(ERAS, "e")).toBe(0);
  });

  it("scores each chosen result as its share of its full marks", () => {
    expect(eraScores(ERAS, [0, 1], ["old", "new"])).toEqual({
      b: 100,
      c: 100,
      d: 100,
    });
    expect(eraScores(ERAS, [1, 0], ["old"])).toEqual({ a: 100 });
  });
});

describe("parts", () => {
  const PARTS: Quiz = {
    ...QUIZ,
    combine: (ids) => words(ids.join("+")),
    parts: [
      { id: "first", name: words("First"), results: ["a", "b"] },
      { id: "second", name: words("Second"), results: ["c", "d"] },
    ],
  };

  it("keeps only a part's own scores", () => {
    expect(
      partScores(PARTS.parts?.[1] ?? { id: "", name: words(""), results: [] }, {
        a: 3,
        d: 1,
      })
    ).toEqual({ d: 1 });
  });

  it("gives each part its own winner, and names them together", () => {
    const scores = { a: 1, b: 3, c: 2, d: 2 };

    expect(partOutcomes(PARTS, scores).map(({ id }) => id)).toEqual(["b", "c"]);
    expect(outcome(PARTS, scores)?.name.en).toBe("b+c");
  });

  it("is nothing for a quiz without parts", () => {
    expect(partOutcomes(QUIZ, { a: 1 })).toEqual([]);
    expect(outcome(QUIZ, { a: 1 })?.name.en).toBe("Apple");
  });
});

describe("tiebreaks", () => {
  const tiebreak = {
    answers: ["a", "b", "c"].map((id) => ({
      points: { [id]: 1 },
      text: words(id),
    })),
    prompt: words("tiebreak"),
  };

  const TIED: Quiz = {
    ...QUIZ,
    parts: [
      { id: "only", name: words("Only"), results: ["a", "b", "c"], tiebreak },
    ],
  };

  const only = TIED.parts?.[0] ?? { id: "", name: words(""), results: [] };

  it("finds the results tied at the top of a part", () => {
    expect(tiedIn(TIED, only, { a: 2, b: 2, c: 1 })).toEqual(["a", "b"]);
    expect(tiedIn(TIED, only, { a: 3, b: 2 })).toEqual([]);
  });

  it("asks a tied part's tiebreak with only the tied results' answers", () => {
    const [asked] = tiebreaksFor(TIED, { a: 2, b: 2, c: 1 });

    expect(asked?.answers.map((answer) => answer.text.en)).toEqual(["a", "b"]);
  });

  it("asks nothing when no part ties", () => {
    expect(tiebreaksFor(TIED, { a: 3, b: 2 })).toEqual([]);
    expect(tiebreaksFor(QUIZ, { a: 2, b: 2 })).toEqual([]);
  });
});

describe("shuffledOrder", () => {
  it("puts every answer in once", () => {
    for (let i = 0; i < 20; i += 1) {
      expect(shuffledOrder(6, Math.random).toSorted()).toEqual([
        0, 1, 2, 3, 4, 5,
      ]);
    }
  });

  it("moves the answers around", () => {
    expect(shuffledOrder(4, () => 0)).toEqual([1, 2, 3, 0]);
    expect(shuffledOrder(4, () => 0.99)).toEqual([0, 1, 2, 3]);
  });
});
