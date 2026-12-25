import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { LOCALES, useCopy, useLanguage } from "../../lib/language";
import {
  NOTES,
  NOTE_NAMES,
  SCALES,
  accidentalOf,
  differences,
  hasNote,
  namesOf,
  scaleOf,
} from "./scales";
import type { Group, Scale, ScaleId } from "./scales";
import { isAwake } from "./sound";
import { Staff, StaffNote } from "./staff";
import { loadScales, saveScales } from "./state";
import {
  MAX_GAP,
  MAX_TUNE,
  TWINKLE,
  addNote,
  cuesFor,
  cuesForBoth,
  scaleUp,
} from "./tune";
import type { Row, Tune } from "./tune";
import { usePlayer } from "./use-player";

/** The page's words, in each of the site's languages. */
const COPY = {
  en: {
    both: "Both",
    clear: "Clear",
    compare: "Play both scales",
    differ: (notes: string, count: number) =>
      count === 1
        ? `One note differs: ${notes}.`
        : `${count} notes differ: ${notes}.`,
    differs: "differs",
    empty:
      "Play a few notes on either row and they land here. Then hear the same tune on each scale.",
    first: "First scale",
    flat: "flat",
    groups: { western: "More Western scales", world: "Around the world" },
    halfFlat: "half flat",
    hearOn: "Hear it on",
    high: "high",
    keyboard:
      "On a keyboard, 1 to 8 play the first scale and the row of letters under them plays the second. No sound on an iPhone? Turn silent mode off.",
    listen: "Listen",
    listenTo: (scale: string) => `Listen to ${scale}`,
    missing: "not in this scale",
    otherNames: "The same notes, under other names.",
    same: "The same scale twice. Pick another one to compare.",
    second: "Second scale",
    sharp: "sharp",
    sub: "do re mi around the world: listen, play and compare",
    title: "Compare two scales",
    tune: "Your tune",
    tuneKept: `The last ${MAX_TUNE} notes are kept, in this browser only. A scale without one of them stays silent there.`,
    twinkle: "Try Twinkle, Twinkle",
  },
  fr: {
    both: "Les deux",
    clear: "Effacer",
    compare: "Jouer les deux gammes",
    differ: (notes: string, count: number) =>
      count === 1
        ? `Une note diffère : ${notes}.`
        : `${count} notes diffèrent : ${notes}.`,
    differs: "différent",
    empty:
      "Jouez quelques notes sur l’une ou l’autre rangée, elles s’affichent ici. Écoutez ensuite le même air sur chaque gamme.",
    first: "Première gamme",
    flat: "bémol",
    groups: {
      western: "Autres gammes occidentales",
      world: "Autour du monde",
    },
    halfFlat: "demi-bémol",
    hearOn: "L’écouter sur",
    high: "aigu",
    keyboard:
      "Au clavier, les touches 1 à 8 jouent la première gamme et la rangée de lettres en dessous joue la seconde. Pas de son sur un iPhone ? Désactivez le mode silencieux.",
    listen: "Écouter",
    listenTo: (scale: string) => `Écouter : ${scale}`,
    missing: "absente de cette gamme",
    otherNames: "Les mêmes notes, sous d’autres noms.",
    same: "Deux fois la même gamme. Choisissez-en une autre pour comparer.",
    second: "Seconde gamme",
    sharp: "dièse",
    sub: "do ré mi autour du monde : écoutez, jouez et comparez",
    title: "Comparez deux gammes",
    tune: "Votre air",
    tuneKept: `Les ${MAX_TUNE} dernières notes sont gardées, dans ce navigateur uniquement. Une gamme à qui il en manque une se tait à cet endroit.`,
    twinkle: "Essayer « Ah ! vous dirai-je, maman »",
  },
};

const SIGNS = { flat: "♭", halfFlat: "½♭", sharp: "♯" } as const;

/**
 * The computer keys that play each row, by where they sit rather than what
 * is printed on them, so they line up on AZERTY too.
 */
const KEY_CODES: Record<Row, readonly string[]> = {
  first: [
    "Digit1",
    "Digit2",
    "Digit3",
    "Digit4",
    "Digit5",
    "Digit6",
    "Digit7",
    "Digit8",
  ],
  second: ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI"],
};

const GROUPS: readonly Group[] = ["world", "western"];

const ROWS: readonly Row[] = ["first", "second"];

const DEGREES = Array.from({ length: NOTES }, (_, degree) => degree);

/** What a play button can be playing: a scale or the tune, on which row. */
type Run = `${"scale" | "tune"}-${Row | "both"}`;

/** A button's ▶, or ■ while what it plays is playing. */
const PlayIcon = ({ playing }: { playing: boolean }) => (
  <span className="icon-swap" aria-hidden="true">
    <span data-off={playing ? "" : undefined}>
      <Icon name="play" size={18} />
    </span>
    <span data-off={playing ? undefined : ""}>
      <Icon name="stop" size={18} />
    </span>
  </span>
);

/**
 * One of the eight notes: on the staff, and its key right under it. Pressing
 * either plays it, as it is pressed and not as it is let go. A note the
 * scale leaves out keeps its place, crossed out.
 */
const Key = ({
  degree,
  differs,
  lit,
  scale,
  onPlay,
}: {
  degree: number;
  differs: boolean;
  lit: boolean;
  scale: Scale;
  onPlay: () => void;
}) => {
  const t = useCopy(COPY);
  const name = namesOf(scale, useLanguage())[degree];
  const accidental = accidentalOf(scale, degree);
  const missing = !hasNote(scale, degree);
  // Whether this press already played, so its click doesn't play again
  const played = useRef(false);

  const label = [
    name,
    accidental && t[accidental],
    degree === NOTES - 1 && t.high,
  ]
    .filter(Boolean)
    .join(" ");

  if (missing) {
    return (
      <button
        type="button"
        className="scales-key"
        aria-label={`${label}, ${t.missing}`}
        disabled
      >
        <span className="staff__note" />
        <span className="scales-key__bar">
          {name}
          <Icon name="close" size={16} weight={3} />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className="scales-key"
      aria-label={differs ? `${label}, ${t.differs}` : label}
      data-lit={lit ? "" : undefined}
      data-differs={differs ? "" : undefined}
      onPointerDown={(event) => {
        played.current = event.button === 0 && isAwake();

        if (played.current) {
          onPlay();
        }
      }}
      onClick={(event) => {
        // detail is 0 when Enter, Space or a screen reader pressed it
        if (event.detail === 0 || !played.current) {
          onPlay();
        }
      }}
    >
      <StaffNote degree={degree} accidental={accidental} />
      <span className="scales-key__bar">
        {name}
        <span className="scales-key__accidental">
          {accidental ? SIGNS[accidental] : null}
        </span>
      </span>
    </button>
  );
};

/** The tune as sheet music: eight notes a line, their names under them. */
const TuneSheet = ({
  names,
  tune,
}: {
  names: readonly string[];
  tune: Tune;
}) => {
  const lines = Array.from(
    { length: Math.ceil(tune.length / NOTES) },
    (_, line) => tune.slice(line * NOTES, (line + 1) * NOTES)
  );

  return (
    <div className="scales__sheet">
      {lines.map((line, i) => (
        // oxlint-disable-next-line react/no-array-index-key -- a line is its place in the tune
        <Staff key={i}>
          {line.map(({ degree }, place) => (
            // oxlint-disable-next-line react/no-array-index-key -- a note is its place in the line
            <span key={place} className="scales__noted">
              <StaffNote degree={degree} accidental={null} />
              {names[degree]}
            </span>
          ))}
        </Staff>
      ))}
    </div>
  );
};

/** Scales: two rows of do re mi, each on a scale of its own, to compare. */
const Scales = () => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const names = NOTE_NAMES[language];
  const [picked, setPicked] = useState(loadScales);
  const { first, second } = picked;
  const tune: Tune = picked.tune;

  const scales: Record<Row, Scale> = {
    first: scaleOf(first),
    second: scaleOf(second),
  };

  const { lit, playing, stop, strike, toggle } = usePlayer<Run>(scales);
  const lastTap = useRef(-MAX_GAP);
  const different = differences(scales.first, scales.second);

  useEffect(() => saveScales(picked), [picked]);

  const setTune = (next: Tune) =>
    setPicked((before) => ({ ...before, tune: [...next] }));

  const tap = (row: Row, degree: number) => {
    const now = performance.now();
    const gap = now - lastTap.current;

    lastTap.current = now;
    strike(row, degree);
    setPicked((before) => ({
      ...before,
      tune: [...addNote(before.tune, degree, gap)],
    }));
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // A letter in the list of scales finds a scale; a shortcut is a shortcut
    if (
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target instanceof HTMLSelectElement ||
      document.querySelector("dialog[open]")
    ) {
      return;
    }

    for (const row of ROWS) {
      const degree = KEY_CODES[row].indexOf(event.code);

      if (degree !== -1 && hasNote(scales[row], degree)) {
        tap(row, degree);
      }
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  const pick = (row: Row, id: ScaleId) => {
    stop();
    setPicked((before) => ({ ...before, [row]: id }));
  };

  const list = new Intl.ListFormat(LOCALES[language]);

  const alike = first === second ? t.same : t.otherNames;

  const verdict =
    different.length === 0
      ? alike
      : t.differ(
          list.format(different.map((degree) => names[degree] ?? "")),
          different.length
        );

  /** The tune's buttons: on one scale, on the other, or on both in turn. */
  const hearOn = [
    { cues: cuesFor(tune, "first"), label: scales.first.name[language] },
    { cues: cuesFor(tune, "second"), label: scales.second.name[language] },
    { cues: cuesForBoth(tune), label: t.both },
  ];

  return (
    <main className="page">
      <p className="page__sub">{t.sub}</p>
      <div className="layout">
        <section
          aria-labelledby="scales-title"
          className="panel panel--wide scales"
        >
          <span className="legend">do-re-mi.mid</span>
          <h2 id="scales-title" className="display scales__title">
            {t.title}
          </h2>

          {ROWS.map((row) => {
            const scale = scales[row];
            const run: Run = `scale-${row}`;

            return (
              <div key={row} className="scales__row">
                <div className="scales__head">
                  <select
                    className="field scales__pick"
                    aria-label={t[row]}
                    value={scale.id}
                    onChange={(event) => {
                      const next = SCALES.find(
                        ({ id }) => id === event.target.value
                      );

                      if (next) {
                        pick(row, next.id);
                      }
                    }}
                  >
                    {GROUPS.map((group) => (
                      <optgroup key={group} label={t.groups[group]}>
                        {SCALES.filter((entry) => entry.group === group).map(
                          ({ id, name }) => (
                            <option key={id} value={id}>
                              {name[language]}
                            </option>
                          )
                        )}
                      </optgroup>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn"
                    aria-label={t.listenTo(scale.name[language])}
                    aria-pressed={playing === run}
                    onClick={() => toggle(run, cuesFor(scaleUp(scale), row))}
                  >
                    <PlayIcon playing={playing === run} />
                    {t.listen}
                  </button>
                </div>
                <p className="scales__about">{scale.about[language]}</p>
                <fieldset className="scales__keys">
                  <legend className="sr-only">
                    {`${t[row]} · ${scale.name[language]}`}
                  </legend>
                  <Staff>
                    {DEGREES.map((degree) => (
                      <Key
                        key={degree}
                        degree={degree}
                        differs={different.includes(degree)}
                        lit={lit?.row === row && lit.degree === degree}
                        scale={scale}
                        onPlay={() => tap(row, degree)}
                      />
                    ))}
                  </Staff>
                </fieldset>
              </div>
            );
          })}

          <p className="scales__about" aria-live="polite">
            {different.length > 0 ? <span className="scales__dot" /> : null}
            {verdict}
          </p>
          <div className="scales__actions">
            <button
              type="button"
              className="btn btn--primary"
              aria-pressed={playing === "scale-both"}
              onClick={() =>
                toggle(
                  "scale-both",
                  cuesForBoth(scaleUp(scales.first), scaleUp(scales.second))
                )
              }
            >
              <PlayIcon playing={playing === "scale-both"} />
              {t.compare}
            </button>
          </div>
          <p className="hint">{t.keyboard}</p>
        </section>

        <section
          aria-labelledby="scales-tune"
          className="panel panel--narrow scales__tune"
        >
          <span className="legend">your-tune.mid</span>
          <h2 id="scales-tune" className="display scales__title">
            {t.tune}
          </h2>

          {tune.length === 0 ? (
            <>
              <p className="scales__about">{t.empty}</p>
              <div className="scales__actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setTune(TWINKLE)}
                >
                  {t.twinkle}
                </button>
              </div>
            </>
          ) : (
            <>
              <TuneSheet names={names} tune={tune} />
              <p className="kicker">{t.hearOn}</p>
              <div className="scales__actions">
                {hearOn.map(({ cues, label }, i) => {
                  const run: Run = `tune-${ROWS[i] ?? "both"}`;

                  return (
                    <button
                      key={run}
                      type="button"
                      className="btn"
                      aria-pressed={playing === run}
                      onClick={() => toggle(run, cues)}
                    >
                      <PlayIcon playing={playing === run} />
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="btn btn--quiet"
                  onClick={() => {
                    stop();
                    setTune([]);
                  }}
                >
                  {t.clear}
                </button>
              </div>
              <p className="hint">{t.tuneKept}</p>
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default Scales;
