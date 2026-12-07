import { useEffect, useEffectEvent, useRef, useState } from "react";
import * as z from "zod/mini";

import { useCopy, useLanguage } from "../../lib/language";
import { cryptoRandom } from "../../lib/random";
import { readStored, writeStored } from "../../lib/storage";
import { COMPONENTS } from "./components";
import type { UiComponent } from "./components";
import { Preview } from "./previews";
import {
  DEFAULT_COUNT,
  clampCount,
  newRound,
  verdictOf,
  wheelStep,
} from "./round";
import type { Question } from "./round";

/** The page's words, in each of the site's languages. */
const COPY = {
  en: {
    again: "Play again",
    all: "All",
    change: "Change the number",
    colon: ": ",
    count: "How many questions?",
    countHint:
      "Scroll over the box with the mouse wheel, or tap − and +. Each question asks for a different component.",
    fewer: "One fewer",
    how: "How to play",
    missed: "The ones to look at again",
    more: "One more",
    next: "Next question",
    noneMissed: "Not one missed. You know your components.",
    of: (n: number, total: number) => `Question ${n} of ${total}`,
    pick: "Pick the picture that matches",
    quit: "Stop here",
    right: "Right!",
    score: "See my score",
    start: "Start",
    step1: "Choose how many questions you want, from 1 to every component.",
    step2: "Each question names a component and shows three pictures.",
    step3: "Pick the picture that matches the name.",
    step4:
      "You'll see the right one, and what it's for, before the next question.",
    sub: "can you tell a toast from a tooltip?",
    title: "Do You Know Your UI Components?",
    verdicts: {
      fair: "Not bad. A few more rounds and they'll all stick.",
      good: "Nicely done. You know most of them.",
      learning: "A good start. Every round teaches a few.",
      perfect: "Perfect! Every single one.",
    },
    wrong: (name: string) => `Not quite: that one is “${name}”.`,
    yourScore: "Your score",
  },
  fr: {
    again: "Rejouer",
    all: "Tout",
    change: "Changer le nombre",
    colon: " : ",
    count: "Combien de questions ?",
    countHint:
      "Faites tourner la molette de la souris sur la case, ou touchez − et +. Chaque question porte sur un composant différent.",
    fewer: "Une de moins",
    how: "Comment jouer",
    missed: "Ceux à revoir",
    more: "Une de plus",
    next: "Question suivante",
    noneMissed: "Aucune erreur. Vous connaissez vos composants.",
    of: (n: number, total: number) => `Question ${n} sur ${total}`,
    pick: "Choisissez l’image qui correspond",
    quit: "Arrêter là",
    right: "Bonne réponse !",
    score: "Voir mon score",
    start: "Commencer",
    step1:
      "Choisissez combien de questions vous voulez, d’une à tous les composants.",
    step2: "Chaque question nomme un composant et montre trois images.",
    step3: "Choisissez l’image qui correspond au nom.",
    step4:
      "Vous verrez la bonne réponse, et à quoi elle sert, avant la question suivante.",
    sub: "saurez-vous distinguer un toast d’une infobulle ?",
    title: "Connaissez-vous vos composants d’interface ?",
    verdicts: {
      fair: "Pas mal. Encore quelques parties et ils resteront tous en tête.",
      good: "Bien joué. Vous en connaissez la plupart.",
      learning: "Un bon début. Chaque partie en apprend quelques-uns.",
      perfect: "Parfait ! Tous sans exception.",
    },
    wrong: (name: string) => `Pas tout à fait : celui-ci, c’est « ${name} ».`,
    yourScore: "Votre score",
  },
};

type Copy = (typeof COPY)["en"];

const LETTERS = ["A", "B", "C", "D"];

/** Quick picks for the number of questions, beside − and +. */
const PRESETS = [5, 10, 20];

const MOST = COMPONENTS.length;

const BY_ID = new Map(COMPONENTS.map((one) => [one.id, one]));

const STORAGE_KEY = "minigames:ui-components:v1";

const SAVED = z.object({ count: z.number() });

const loadCount = () =>
  clampCount(
    readStored(STORAGE_KEY, SAVED, () => ({ count: DEFAULT_COUNT })).count,
    MOST
  );

const componentOf = (id: string): UiComponent | undefined => BY_ID.get(id);

interface CountBoxProps {
  count: number;
  t: Copy;
  onStep: (step: number) => void;
  onSet: (count: number) => void;
}

/**
 * The number of questions: rolled up or down with the mouse wheel while the
 * pointer is over the box, or tapped with − and +.
 */
const CountBox = ({ count, t, onStep, onSet }: CountBoxProps) => {
  const box = useRef<HTMLDivElement>(null);
  const rolled = useRef(0);

  const onWheel = useEffectEvent((event: WheelEvent) => {
    // The page stays put while the wheel counts.
    event.preventDefault();

    const wheel = wheelStep(rolled.current, event.deltaY, event.deltaMode);

    rolled.current = wheel.rolled;

    if (wheel.step !== 0) {
      onStep(wheel.step);
    }
  });

  useEffect(() => {
    const element = box.current;

    if (!element) {
      return;
    }

    // React's own wheel handler is passive, so it can't keep the page still.
    const listener = (event: WheelEvent) => onWheel(event);

    element.addEventListener("wheel", listener, { passive: false });

    return () => element.removeEventListener("wheel", listener);
  }, []);

  return (
    <div className="ui-count">
      <p className="kicker" id="ui-count-label">
        {t.count}
      </p>
      <div className="ui-count__box" ref={box}>
        <button
          type="button"
          className="ui-count__step"
          aria-label={t.fewer}
          disabled={count <= 1}
          onClick={() => onStep(-1)}
        >
          −
        </button>
        <output
          className="display ui-count__value"
          aria-labelledby="ui-count-label"
          aria-live="polite"
        >
          {count}
        </output>
        <button
          type="button"
          className="ui-count__step"
          aria-label={t.more}
          disabled={count >= MOST}
          onClick={() => onStep(1)}
        >
          +
        </button>
      </div>
      <div className="ui-count__presets">
        {[...PRESETS, MOST].map((preset) => (
          <button
            key={preset}
            type="button"
            className="ui-count__preset"
            aria-pressed={count === preset}
            onClick={() => onSet(preset)}
          >
            {preset === MOST ? `${t.all} (${MOST})` : preset}
          </button>
        ))}
      </div>
      <p className="hint">{t.countHint}</p>
    </div>
  );
};

/** How an option looks once the question is answered. */
const markOf = (id: string, question: Question, picked: string | undefined) => {
  if (picked === undefined) {
    return;
  }

  if (id === question.answer) {
    return "right";
  }

  return id === picked ? "wrong" : "other";
};

interface QuestionViewProps {
  question: Question;
  index: number;
  total: number;
  picked: string | undefined;
  t: Copy;
  onPick: (id: string) => void;
  onNext: () => void;
  onQuit: () => void;
}

const QuestionView = ({
  question,
  index,
  total,
  picked,
  t,
  onPick,
  onNext,
  onQuit,
}: QuestionViewProps) => {
  const language = useLanguage();
  const heading = useRef<HTMLHeadingElement>(null);
  const answer = componentOf(question.answer);

  // A new question: bring the reader to it, as the button pressed is gone.
  useEffect(() => {
    if (index > 0) {
      heading.current?.focus();
    }
  }, [index]);

  if (!answer) {
    return null;
  }

  const last = index === total - 1;

  return (
    <div className="ui-quiz">
      <div className="quiz__head">
        <p className="kicker">{t.of(index + 1, total)}</p>
        <span className="quiz__progress" aria-hidden="true">
          <span style={{ width: `${(index / total) * 100}%` }} />
        </span>
      </div>
      <h3
        ref={heading}
        tabIndex={-1}
        className="display ui-quiz__question"
        id="ui-question"
      >
        {answer.question[language]}
      </h3>
      <p className="hint">{t.pick}</p>
      <ul className="ui-quiz__options" aria-labelledby="ui-question">
        {question.options.map((id, i) => {
          const one = componentOf(id);
          const mark = markOf(id, question, picked);

          return one ? (
            <li key={id}>
              <button
                type="button"
                className="ui-quiz__option"
                data-mark={mark}
                aria-pressed={picked === id}
                disabled={picked !== undefined}
                onClick={() => onPick(id)}
              >
                <span className="quiz__letter">{LETTERS[i]}</span>
                <Preview id={id} looks={one.looks[language]} />
                {mark ? (
                  <span className="display ui-quiz__name">
                    {one.name[language]}
                  </span>
                ) : null}
              </button>
            </li>
          ) : null;
        })}
      </ul>
      <div className="ui-quiz__feedback" aria-live="polite">
        {picked === undefined ? null : (
          <>
            <p
              className="display ui-quiz__verdict"
              data-mark={markOf(picked, question, picked)}
            >
              {picked === question.answer
                ? t.right
                : t.wrong(componentOf(picked)?.name[language] ?? "")}
            </p>
            <p className="ui-quiz__about">
              <strong>{answer.name[language]}</strong>
              {t.colon}
              {answer.about[language]}
            </p>
          </>
        )}
      </div>
      <div className="quiz__actions">
        {picked === undefined ? null : (
          <button type="button" className="btn btn--primary" onClick={onNext}>
            {last ? t.score : t.next}
          </button>
        )}
        <button type="button" className="btn btn--quiet" onClick={onQuit}>
          {t.quit}
        </button>
      </div>
    </div>
  );
};

interface ResultViewProps {
  round: readonly Question[];
  picks: readonly string[];
  t: Copy;
  onAgain: () => void;
  onChange: () => void;
}

const ResultView = ({
  round,
  picks,
  t,
  onAgain,
  onChange,
}: ResultViewProps) => {
  const language = useLanguage();

  const missed = round.flatMap((question, i) => {
    const one =
      picks[i] === question.answer ? undefined : componentOf(question.answer);

    return one ? [one] : [];
  });

  const right = round.length - missed.length;

  return (
    <div className="ui-quiz">
      <p className="kicker">{t.yourScore}</p>
      <p className="display ui-quiz__score">
        {right} / {round.length}
      </p>
      <p className="ui-quiz__about">
        {t.verdicts[verdictOf(right, round.length)]}
      </p>
      {missed.length > 0 ? (
        <>
          <h3 className="display ui-quiz__subtitle">{t.missed}</h3>
          <ul className="ui-quiz__missed">
            {missed.map((one) => (
              <li key={one.id} className="ui-quiz__miss">
                <Preview id={one.id} looks={one.looks[language]} />
                <div>
                  <p className="display ui-quiz__name">{one.name[language]}</p>
                  <p className="ui-quiz__about">{one.about[language]}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="hint">{t.noneMissed}</p>
      )}
      <div className="quiz__actions">
        <button type="button" className="btn btn--primary" onClick={onAgain}>
          {t.again}
        </button>
        <button type="button" className="btn btn--quiet" onClick={onChange}>
          {t.change}
        </button>
      </div>
    </div>
  );
};

/** One round being played: its questions and the picture picked for each so far. */
interface Playing {
  round: readonly Question[];
  picks: readonly string[];
  index: number;
}

const UiComponents = () => {
  const t = useCopy(COPY);
  const [count, setCount] = useState(loadCount);
  const [playing, setPlaying] = useState<Playing | null>(null);

  useEffect(() => {
    writeStored(STORAGE_KEY, { count });
  }, [count]);

  const start = () =>
    setPlaying({
      index: 0,
      picks: [],
      round: newRound(COMPONENTS, count, cryptoRandom),
    });

  const pick = (id: string) =>
    setPlaying((now) =>
      now && now.picks.length === now.index
        ? { ...now, picks: [...now.picks, id] }
        : now
    );

  const next = () =>
    setPlaying((now) => (now ? { ...now, index: now.index + 1 } : now));

  const question = playing?.round[playing.index];

  const screen = () => {
    if (!playing) {
      return (
        <>
          <CountBox
            count={count}
            t={t}
            onStep={(step) => setCount((now) => clampCount(now + step, MOST))}
            onSet={(chosen) => setCount(clampCount(chosen, MOST))}
          />
          <div className="quiz__actions">
            <button type="button" className="btn btn--primary" onClick={start}>
              {t.start}
            </button>
          </div>
        </>
      );
    }

    if (question) {
      return (
        <QuestionView
          key={playing.index}
          question={question}
          index={playing.index}
          total={playing.round.length}
          picked={playing.picks[playing.index]}
          t={t}
          onPick={pick}
          onNext={next}
          onQuit={() => setPlaying(null)}
        />
      );
    }

    return (
      <ResultView
        round={playing.round}
        picks={playing.picks}
        t={t}
        onAgain={start}
        onChange={() => setPlaying(null)}
      />
    );
  };

  return (
    <main className="page">
      <p className="page__sub">{t.sub}</p>
      <div className="layout">
        <section
          aria-labelledby="ui-components-title"
          className="panel panel--wide ui-components"
        >
          <span className="legend">ui-components.exe</span>
          <h2 id="ui-components-title" className="display ui-components__title">
            {t.title}
          </h2>
          {screen()}
        </section>

        <section
          aria-labelledby="ui-components-how"
          className="panel panel--narrow ui-components__how"
        >
          <span className="legend">how-to-play.txt</span>
          <h2 id="ui-components-how" className="display ui-components__title">
            {t.how}
          </h2>
          <ol className="how-to">
            <li>{t.step1}</li>
            <li>{t.step2}</li>
            <li>{t.step3}</li>
            <li>{t.step4}</li>
          </ol>
        </section>
      </div>
    </main>
  );
};

export default UiComponents;
