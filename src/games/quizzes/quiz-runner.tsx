import { useEffect, useRef, useState } from "react";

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
  outcome,
  percent,
  pieSlices,
  questionsFor,
  shuffledOrder,
  tally,
  tiebreaksFor,
} from "./quiz";
import type { Question, Quiz } from "./quiz";
import { loadEras, loadSaved, saveEras, saveResult } from "./saved";
import type { Saved } from "./saved";

const COPY = {
  en: {
    allQuizzes: "all quizzes",
    back: "Back",
    eras: "Which eras?",
    lastQuestions: (n: number): string =>
      n === 1 ? "… one last question" : "… two last questions",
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

/** How long "… one last question" holds before the tiebreak: a moment of suspense. */
const SUSPENSE_MS = 2200;

/**
 * The questions being asked: the picks so far, the order each question's
 * answers are shown in, and, once the others are answered, the tiebreaks.
 */
interface Asking {
  picks: number[];
  orders: number[][];
  tiebreaks?: Question[];
}

type Phase =
  | { step: "intro" }
  | ({ step: "asking" } & Asking)
  | ({ step: "suspense"; tiebreaks: Question[] } & Asking)
  | { step: "result"; saved: Saved; fresh: boolean };

/** One question back, to the first page from the first; going back past the tiebreaks drops them. */
const stepBack = (from: Asking, total: number): Phase => {
  if (from.picks.length === 0) {
    return { step: "intro" };
  }

  const picks = from.picks.slice(0, -1);

  return picks.length < total
    ? { orders: from.orders.slice(0, total), picks, step: "asking" }
    : { ...from, picks, step: "asking" };
};

/** A question's answers in the order they are shown, each with its place in the question. */
const inOrder = (question: Question, order: readonly number[] = []) =>
  order.flatMap((i) => {
    const answer = question.answers[i];

    return answer ? [{ answer, i }] : [];
  });

/** The order a question's answers are shown in: shuffled, if the quiz is. */
const orderFor = (quiz: Quiz, question: Question) =>
  quiz.shuffle
    ? shuffledOrder(question.answers.length, Math.random)
    : question.answers.map((_, i) => i);

/** Every question asked: the quiz's, then the tiebreaks once there are any. */
const askedOf = (questions: readonly Question[], from: Asking) => [
  ...questions,
  ...(from.tiebreaks ?? []),
];

/** The tiebreaks due once the quiz's own questions are answered; none twice. */
const newTiebreaks = (
  quiz: Quiz,
  questions: readonly Question[],
  from: Asking,
  picks: readonly number[]
) => (from.tiebreaks ? [] : tiebreaksFor(quiz, tally(quiz, picks, questions)));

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
  const total = questions.length;

  // Each new question, and the result, take the focus, so a keyboard or a
  // screen reader carries on from the top of what changed.
  useEffect(() => {
    if (asked >= 0 || phase.step !== "intro") {
      heading.current?.focus();
    }
  }, [asked, phase.step]);

  const orderOf = (question: Question) => orderFor(quiz, question);

  const start = () =>
    setPhase({ orders: questions.map(orderOf), picks: [], step: "asking" });

  const pick = (from: Asking, answer: number) => {
    const next = [...from.picks, answer];
    const all = askedOf(questions, from);

    if (next.length < all.length) {
      setPhase({ ...from, picks: next, step: "asking" });

      return;
    }

    // A part still tied after every question gets its tiebreak, after a pause.
    const tiebreaks = newTiebreaks(quiz, questions, from, next);

    if (tiebreaks.length > 0) {
      setPhase({
        orders: [...from.orders, ...tiebreaks.map(orderOf)],
        picks: next,
        step: "suspense",
        tiebreaks,
      });

      return;
    }

    setPhase({
      fresh: true,
      saved: quiz.eras
        ? saveResult(quiz, eraScores(quiz, next, eras), new Date(), eras)
        : saveResult(quiz, tally(quiz, next, all)),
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

  // "… one last question", then the tiebreak.
  useEffect(() => {
    if (phase.step !== "suspense") {
      return;
    }

    const timer = window.setTimeout(
      () => setPhase({ ...phase, step: "asking" }),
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
      <section className="panel quiz">
        <span className="legend">{`question-${phase.picks.length + 1}.txt`}</span>
        <h2
          ref={heading}
          tabIndex={-1}
          aria-live="polite"
          className="display quiz__title quiz__suspense"
        >
          {t.lastQuestions(phase.tiebreaks.length)}
        </h2>
      </section>
    );
  }

  if (phase.step === "asking") {
    const { picks, orders } = phase;
    const question = askedOf(questions, phase)[picks.length];
    const tiebreak = picks.length >= total;

    if (!question) {
      return null;
    }

    return (
      <section className="panel quiz">
        <span className="legend">{`question-${picks.length + 1}.txt`}</span>
        <div className="quiz__head">
          <p className="kicker">
            {tiebreak ? t.tiebreak : t.of(picks.length + 1, total)}
          </p>
          <span aria-hidden="true" className="quiz__progress">
            <span
              style={{
                width: `${(Math.min(picks.length, total) / total) * 100}%`,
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
            onClick={() => setPhase(stepBack(phase, total))}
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
