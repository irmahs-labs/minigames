import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { Icon } from "../../lib/icon";
import { LOCALES, useCopy, useLanguage } from "../../lib/language";
import { Link } from "../../lib/router";
import { PartResults } from "./part-results";
import { PieChart } from "./pie-chart";
import { ProfileNote } from "./profile-note";
import {
  aloneEra,
  counts,
  eraScores,
  nextStep,
  outcome,
  percent,
  pieSlices,
  questionCount,
  questionsFor,
  shuffledOrder,
  tally,
} from "./quiz";
import type { Question, Quiz, Step } from "./quiz";
import { loadEras, loadSaved, saveEras, saveResult } from "./saved";
import type { Saved } from "./saved";

const COPY = {
  en: {
    allQuizzes: "all quizzes",
    back: "Back",
    eras: "Which eras?",
    lastQuestions: (n: number): string =>
      n === 1 ? "… one last question" : "… two last questions",
    moreQuestions: (n: number): string =>
      n === 1 ? "… one more question" : "… two more questions",
    noEra: "Pick at least one era.",
    of: (n: number, total: number) => `Question ${n} of ${total}`,
    questions: (n: number) => `${n} questions`,
    retake: "retake the quiz",
    start: "start the quiz",
    taken: (date: string) => `Taken on ${date}.`,
    tiebreak: "Tiebreak",
    youAre: "You are a",
  },
  fr: {
    allQuizzes: "tous les quiz",
    back: "Retour",
    eras: "Quelles époques ?",
    lastQuestions: (n: number): string =>
      n === 1 ? "… une dernière question" : "… deux dernières questions",
    moreQuestions: (n: number): string =>
      n === 1 ? "… une question de plus" : "… deux questions de plus",
    noEra: "Choisissez au moins une époque.",
    of: (n: number, total: number) => `Question ${n} sur ${total}`,
    questions: (n: number) => `${n} questions`,
    retake: "refaire le quiz",
    start: "commencer le quiz",
    taken: (date: string) => `Fait le ${date}.`,
    tiebreak: "Départage",
    youAre: "Vous êtes une",
  },
};

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** How long a picked answer stays lit before the next question: long enough to see it. */
const PICKED_MS = 350;

/** How long a pause ("… one last question") holds before the questions it brings in. */
const SUSPENSE_MS = 2200;

/**
 * The questions being asked: the picks so far, the order each question's
 * answers are shown in, and the questions brought in once the quiz's own
 * are answered, in batches (tiebreaks, a branch).
 */
interface Asking {
  picks: number[];
  orders: number[][];
  batches: Step[];
}

type Phase =
  | { step: "intro" }
  | ({ step: "asking" } & Asking)
  | { step: "suspense"; from: Asking; batch: Step }
  | { step: "result"; saved: Saved; fresh: boolean };

/** Every question asked: the quiz's own, then each batch brought in. */
const askedOf = (questions: readonly Question[], from: Asking) => [
  ...questions,
  ...from.batches.flatMap((batch) => batch.questions),
];

/** Whether question `index` is a tiebreak: one of a batch that isn't a branch. */
const isTiebreakAt = (
  questions: readonly Question[],
  from: Asking,
  index: number
) => {
  let start = questions.length;

  for (const batch of from.batches) {
    if (index < start + batch.questions.length) {
      return index >= start && batch.pause !== "branch";
    }

    start += batch.questions.length;
  }

  return false;
};

/** Question `index`'s number, tiebreaks left out of the count. */
const numberAt = (
  questions: readonly Question[],
  from: Asking,
  index: number
) =>
  Array.from({ length: index + 1 }, (_, i) => i).filter(
    (i) => !isTiebreakAt(questions, from, i)
  ).length;

/** One question back, to the first page from the first; going back past a batch drops it. */
const stepBack = (from: Asking, questions: readonly Question[]): Phase => {
  if (from.picks.length === 0) {
    return { step: "intro" };
  }

  const picks = from.picks.slice(0, -1);
  let start = questions.length;

  const batches = from.batches.filter((batch) => {
    const kept = start <= picks.length;

    start += batch.questions.length;

    return kept;
  });

  const asked = askedOf(questions, { batches, orders: [], picks });

  return {
    batches,
    orders: from.orders.slice(0, asked.length),
    picks,
    step: "asking",
  };
};

/** A question's answers in the order they are shown, each with its place in the question. */
const inOrder = (question: Question, order: readonly number[] = []) =>
  order.flatMap((i) => {
    const answer = question.answers[i];

    return answer ? [{ answer, i }] : [];
  });

/**
 * The order a question's answers are shown in: a new one every play, so no
 * answer always sits in the same spot and no one can steer a result by letter.
 */
const orderFor = (question: Question) =>
  shuffledOrder(question.answers.length, Math.random);

/** What comes once every question so far is answered: a batch of questions, or none at the end. */
const batchAfter = (
  quiz: Quiz,
  from: Asking,
  picks: readonly number[],
  asked: readonly Question[]
) =>
  quiz.eras
    ? null
    : nextStep(
        quiz,
        tally(quiz, picks, asked),
        from.batches.at(-1)?.stage ?? 0
      );

/** Saves the finished quiz's result, with the eras it was played with, if any. */
const finish = (
  quiz: Quiz,
  picks: readonly number[],
  asked: readonly Question[],
  eras: readonly string[]
): Saved =>
  quiz.eras
    ? saveResult(quiz, eraScores(quiz, picks, eras), new Date(), eras)
    : saveResult(quiz, tally(quiz, picks, asked));

/**
 * The pause before a batch of questions: "… one more question" before a
 * tiebreak along the way, the branch's heading before a branch, "… one last
 * question" before the last tiebreaks.
 */
const PauseScreen = ({
  batch,
  at,
  headingRef,
}: {
  batch: Step;
  /** How many questions are answered. */
  at: number;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const count = batch.questions.length;

  const words = {
    branch: batch.heading?.[language] ?? "",
    last: t.lastQuestions(count),
    more: t.moreQuestions(count),
  };

  return (
    <section className="panel quiz">
      <span className="legend">{`question-${at + 1}.txt`}</span>
      <h2
        ref={headingRef}
        tabIndex={-1}
        aria-live="polite"
        className="display quiz__title quiz__suspense"
      >
        {words[batch.pause]}
      </h2>
    </section>
  );
};

/** A quiz from its first page to its result: the last result saved, if any. */
export const QuizRunner = ({ quiz }: { quiz: Quiz }) => {
  const [phase, setPhase] = useState<Phase>(() => {
    const saved = loadSaved(quiz);

    return saved ? { fresh: false, saved, step: "result" } : { step: "intro" };
  });

  const [eras, setEras] = useState(() => loadEras(quiz));
  /** The answer just clicked, lit for a moment before the quiz moves on. */
  const [chosen, setChosen] = useState<number | null>(null);
  const language = useLanguage();
  const t = useCopy(COPY);
  const heading = useRef<HTMLHeadingElement>(null);
  const asked = phase.step === "asking" ? phase.picks.length : -1;
  const questions = questionsFor(quiz, eras);
  const total = questionCount(quiz, questions);

  // Each new question, and the result, take the focus, so a keyboard or a
  // screen reader carries on from the top of what changed.
  useEffect(() => {
    if (asked >= 0 || phase.step !== "intro") {
      heading.current?.focus();
    }
  }, [asked, phase.step]);

  const start = () =>
    setPhase({
      batches: [],
      orders: questions.map(orderFor),
      picks: [],
      step: "asking",
    });

  const pick = (from: Asking, answer: number) => {
    const next = [...from.picks, answer];
    const all = askedOf(questions, from);

    if (next.length < all.length) {
      setPhase({ ...from, picks: next, step: "asking" });

      return;
    }

    // What comes next, after a pause: a tiebreak, a branch, or the end.
    const batch = batchAfter(quiz, from, next, all);

    if (batch) {
      setPhase({
        batch,
        from: {
          ...from,
          orders: [...from.orders, ...batch.questions.map(orderFor)],
          picks: next,
        },
        step: "suspense",
      });

      return;
    }

    setPhase({
      fresh: true,
      saved: finish(quiz, next, all, eras),
      step: "result",
    });
  };

  // The picked answer shows as picked, then the quiz goes on
  useEffect(() => {
    if (chosen === null || phase.step !== "asking") {
      return;
    }

    const timer = window.setTimeout(() => {
      setChosen(null);
      pick(phase, chosen);
    }, PICKED_MS);

    return () => window.clearTimeout(timer);
  });

  // "… one last question", then what it brings in.
  useEffect(() => {
    if (phase.step !== "suspense") {
      return;
    }

    const timer = window.setTimeout(
      () =>
        setPhase({
          ...phase.from,
          batches: [...phase.from.batches, phase.batch],
          step: "asking",
        }),
      SUSPENSE_MS
    );

    return () => window.clearTimeout(timer);
  }, [phase]);

  const chooseEra = (id: string, on: boolean) => {
    const next = (quiz.eras ?? [])
      .map((era) => era.id)
      .filter((era) => (era === id ? on : eras.includes(era)));

    setEras(next);

    if (next.length > 0) {
      saveEras(quiz, next);
    }
  };

  if (phase.step === "intro") {
    return (
      <section className="panel quiz">
        <span className="legend">{quiz.legend}</span>
        <p className="kicker">{t.questions(total)}</p>
        <h2 className="display quiz__title">{quiz.title[language]}</h2>
        <p className="quiz__about">{quiz.blurb[language]}</p>
        {quiz.eras ? (
          <fieldset className="quiz__eras">
            <legend className="kicker">{t.eras}</legend>
            {quiz.eras.map((era) => (
              <label key={era.id} className="quiz__era">
                <input
                  type="checkbox"
                  checked={eras.includes(era.id)}
                  onChange={(event) => chooseEra(era.id, event.target.checked)}
                />
                <span>
                  <strong>{era.name[language]}</strong>
                  <span className="quiz__era-about">{era.about[language]}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}
        <div className="quiz__actions">
          <button
            type="button"
            className="btn btn--primary"
            disabled={eras.length === 0 && Boolean(quiz.eras)}
            onClick={start}
          >
            {t.start}
          </button>
        </div>
        {quiz.eras && eras.length === 0 ? (
          <p className="hint" aria-live="polite">
            {t.noEra}
          </p>
        ) : null}
      </section>
    );
  }

  if (phase.step === "suspense") {
    return (
      <PauseScreen
        batch={phase.batch}
        at={phase.from.picks.length}
        headingRef={heading}
      />
    );
  }

  if (phase.step === "asking") {
    const { picks, orders } = phase;
    const question = askedOf(questions, phase)[picks.length];
    const tiebreak = isTiebreakAt(questions, phase, picks.length);
    const number = numberAt(questions, phase, picks.length);

    if (!question) {
      return null;
    }

    return (
      <section className="panel quiz">
        <span className="legend">{`question-${picks.length + 1}.txt`}</span>
        <div className="quiz__head">
          <p className="kicker">
            {tiebreak ? t.tiebreak : t.of(number, total)}
          </p>
          <span aria-hidden="true" className="quiz__progress">
            <span
              style={{
                width: `${(Math.min(number - 1, total) / total) * 100}%`,
              }}
            />
          </span>
        </div>
        <h2
          ref={heading}
          tabIndex={-1}
          className="display quiz__title quiz__prompt"
        >
          {question.prompt[language]}
        </h2>
        <ol className="quiz__answers">
          {inOrder(question, orders[picks.length])
            .filter(({ answer }) => !quiz.eras || counts(quiz, answer, eras))
            .map(({ answer, i }, shown) => (
              <li key={answer.text.en}>
                <button
                  type="button"
                  className="quiz__answer"
                  aria-pressed={chosen === i}
                  disabled={chosen !== null && chosen !== i}
                  onClick={() => setChosen((current) => current ?? i)}
                >
                  <span aria-hidden="true" className="quiz__letter">
                    {LETTERS[shown]}
                  </span>
                  {answer.text[language]}
                </button>
              </li>
            ))}
        </ol>
        <div className="quiz__actions">
          <button
            type="button"
            className="btn btn--quiet"
            disabled={chosen !== null}
            onClick={() => setPhase(stepBack(phase, questions))}
          >
            <Icon name="back" size={16} />
            {t.back}
          </button>
        </div>
      </section>
    );
  }

  const { fresh, saved } = phase;
  const result = outcome(quiz, saved.scores, saved.eras);

  // An era played alone with questions of its own shows its split: 57% / 43%.
  const split = aloneEra(quiz, saved.eras) ? pieSlices(quiz, saved.scores) : [];

  const takenAt = new Date(saved.takenAt);

  return (
    <section className="panel quiz quiz--result">
      <span className="legend">result.log</span>
      <div className="quiz__verdict">
        <p className="kicker">{quiz.verdict?.[language] ?? t.youAre}</p>
        <h2 ref={heading} tabIndex={-1} className="display quiz__title">
          {result?.name[language]}
        </h2>
        {split.length > 0 ? (
          <p className="quiz__split">
            {split
              .map(
                (slice) =>
                  `${percent(slice.share)}% ${quiz.results[slice.id]?.name[language] ?? ""}`
              )
              .join(" · ")}
          </p>
        ) : null}
        {quiz.parts ? null : (
          <p className="quiz__about">{result?.about[language]}</p>
        )}
        <div className="quiz__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => (quiz.eras ? setPhase({ step: "intro" }) : start())}
          >
            <Icon name="spin" size={18} />
            {t.retake}
          </button>
          <Link href="/quizzes" className="btn">
            {t.allQuizzes}
          </Link>
        </div>
        <p className="hint" aria-live="polite">
          {Number.isNaN(takenAt.getTime())
            ? null
            : `${t.taken(
                takenAt.toLocaleDateString(LOCALES[language], {
                  dateStyle: "long",
                })
              )} `}
          <ProfileNote quiz={quiz} saved={saved} fresh={fresh} />
        </p>
      </div>
      {quiz.parts ? (
        <PartResults quiz={quiz} scores={saved.scores} />
      ) : (
        <PieChart quiz={quiz} scores={saved.scores} />
      )}
    </section>
  );
};
