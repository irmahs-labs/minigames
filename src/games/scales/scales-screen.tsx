import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { LOCALES, useCopy, useLanguage } from "../../lib/language";
import { COUNTRIES } from "./catalogue";
import type { CountryId, Scale, ScaleId } from "./catalogue";
import {
  NOTES,
  NOTE_NAMES,
  SIZES,
  accidentalOf,
  centsOff,
  differences,
  isWritten,
  namesOf,
  notesOf,
  rowOf,
  scaleOf,
  scalesOf,
  sizeOf,
  stepOf,
} from "./scales";
import type { Note, Place, Size } from "./scales";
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
  evenly,
} from "./tune";
import type { Row, Tune } from "./tune";
import { usePlayer } from "./use-player";

/** The page's words, in each of the site's languages. */
const COPY = {
  en: {
    all: "all",
    both: "Both",
    cents:
      "A number on a key is how far it is from the reference’s note, in cents: a hundred to a semitone, the step between two piano keys.",
    centsOff: (cents: string) => `${cents} cents`,
    clear: "Clear",
    compare: "Play both scales",
    country: { first: "First country", second: "Second country" },
    differ: (notes: string, count: number) =>
      count === 1
        ? `One note differs: ${notes}.`
        : `${count} notes differ: ${notes}.`,
    differs: "differs",
    empty:
      "Play a few notes on either row and they land here. Then hear the same tune on each scale.",
    first: "First scale",
    flat: "flat",
    halfFlat: "half flat",
    halfSharp: "half sharp",
    hearOn: "Hear it on",
    high: "high",
    keyboard:
      "On a keyboard, the numbers play the first scale and the row of letters under them plays the second. No sound on an iPhone? Turn silent mode off.",
    listen: "Listen",
    listenTo: (scale: string) => `Listen to ${scale}`,
    missing: "not in this scale",
    natural: "natural",
    otherNames: "The same notes, under another name.",
    same: "The same scale twice. Pick another one to compare.",
    second: "Second scale",
    sharp: "sharp",
    size: "How many notes",
    sizes: {
      5: { adjective: "Pentatonic", short: "penta" },
      6: { adjective: "Hexatonic", short: "hexa" },
      7: { adjective: "Heptatonic", short: "hepta" },
      8: { adjective: "Octatonic", short: "octa" },
    },
    sub: "do re mi around the world: listen, play and compare",
    title: "Compare two scales",
    tune: "Your tune",
    tuneKept: `The last ${MAX_TUNE} notes are kept, in this browser only. A scale without one of them stays silent there.`,
    twinkle: "Try Twinkle, Twinkle",
  },
  fr: {
    all: "toutes",
    both: "Les deux",
    cents:
      "Le nombre sur une touche dit de combien elle s’écarte de la note de référence, en cents : cent par demi-ton, le pas entre deux touches de piano.",
    centsOff: (cents: string) => `${cents} cents`,
    clear: "Effacer",
    compare: "Jouer les deux gammes",
    country: { first: "Premier pays", second: "Second pays" },
    differ: (notes: string, count: number) =>
      count === 1
        ? `Une note diffère : ${notes}.`
        : `${count} notes diffèrent : ${notes}.`,
    differs: "différent",
    empty:
      "Jouez quelques notes sur l’une ou l’autre rangée, elles s’affichent ici. Écoutez ensuite le même air sur chaque gamme.",
    first: "Première gamme",
    flat: "bémol",
    halfFlat: "demi-bémol",
    halfSharp: "demi-dièse",
    hearOn: "L’écouter sur",
    high: "aigu",
    keyboard:
      "Au clavier, les chiffres jouent la première gamme et la rangée de lettres en dessous joue la seconde. Pas de son sur un iPhone ? Désactivez le mode silencieux.",
    listen: "Écouter",
    listenTo: (scale: string) => `Écouter : ${scale}`,
    missing: "absente de cette gamme",
    natural: "bécarre",
    otherNames: "Les mêmes notes, sous un autre nom.",
    same: "Deux fois la même gamme. Choisissez-en une autre pour comparer.",
    second: "Seconde gamme",
    sharp: "dièse",
    size: "Combien de notes",
    sizes: {
      5: { adjective: "Pentatonique", short: "penta" },
      6: { adjective: "Hexatonique", short: "hexa" },
      7: { adjective: "Heptatonique", short: "hepta" },
      8: { adjective: "Octatonique", short: "octa" },
    },
    sub: "do ré mi autour du monde : écoutez, jouez et comparez",
    title: "Comparez deux gammes",
    tune: "Votre air",
    tuneKept: `Les ${MAX_TUNE} dernières notes sont gardées, dans ce navigateur uniquement. Une gamme à qui il en manque une se tait à cet endroit.`,
    twinkle: "Essayer « Ah ! vous dirai-je, maman »",
  },
};

const SIGNS = {
  flat: "♭",
  halfFlat: "½♭",
  halfSharp: "½♯",
  natural: "♮",
  sharp: "♯",
} as const;

/** "+31", or "−80" with a true minus sign. */
const signed = (cents: number) =>
  cents < 0 ? `−${Math.abs(cents)}` : `+${cents}`;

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
    "Digit9",
    "Digit0",
  ],
  second: [
    "KeyQ",
    "KeyW",
    "KeyE",
    "KeyR",
    "KeyT",
    "KeyY",
    "KeyU",
    "KeyI",
    "KeyO",
    "KeyP",
  ],
};

const ROWS: readonly Row[] = ["first", "second"];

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

/** A place with no key: crossed out for a note the scale leaves out. */
const NoKey = ({ name, spare }: { name: string; spare: boolean }) => {
  const t = useCopy(COPY);

  return spare ? (
    <span />
  ) : (
    <button
      type="button"
      className="scales-key"
      aria-label={`${name}, ${t.missing}`}
      disabled
    >
      <span className="staff__note" />
      <span className="scales-key__bar">
        {name}
        <Icon name="close" size={16} weight={3} />
      </span>
    </button>
  );
};

/**
 * One of a scale's notes: on the staff, and its key right under it. Pressing
 * either plays it, as it is pressed and not as it is let go.
 */
const Key = ({
  differs,
  lit,
  name,
  note,
  step,
  onPlay,
}: {
  differs: boolean;
  lit: boolean;
  name: string;
  note: Note;
  step: number;
  /** Called with when it was pressed. */
  onPlay: (time: number) => void;
}) => {
  const t = useCopy(COPY);
  const accidental = accidentalOf(step, note);
  // Whether this press already played, so its click doesn't play again
  const played = useRef(false);
  const cents = signed(centsOff(step, note.degree));
  const written = isWritten(step, note.degree);
  const sign = accidental ? SIGNS[accidental] : null;
  const spoken = accidental ? t[accidental] : null;

  const label = [
    name,
    written ? spoken : t.centsOff(cents),
    note.degree === NOTES - 1 && t.high,
  ]
    .filter(Boolean)
    .join(" ");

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
          onPlay(event.timeStamp);
        }
      }}
      onClick={(event) => {
        // detail is 0 when Enter, Space or a screen reader pressed it
        if (event.detail === 0 || !played.current) {
          onPlay(event.timeStamp);
        }
      }}
    >
      <StaffNote degree={note.degree} accidental={accidental} />
      <span className="scales-key__bar">
        {name}
        {written ? (
          <span className="scales-key__accidental">{sign}</span>
        ) : (
          <span className="scales-key__cents">{cents}</span>
        )}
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

/** How many notes: penta, hexa, hepta, octa, or all of them. */
const SizePicker = ({
  size,
  onPick,
}: {
  size: Size | null;
  onPick: (size: Size | null) => void;
}) => {
  const t = useCopy(COPY);

  return (
    <fieldset className="picker scales__sizes">
      <legend className="sr-only">{t.size}</legend>
      <button
        type="button"
        className="picker__option"
        aria-pressed={size === null}
        onClick={() => onPick(null)}
      >
        <strong>5–8</strong> {t.all}
      </button>
      {SIZES.map((option) => (
        <button
          key={option}
          type="button"
          className="picker__option"
          aria-pressed={size === option}
          onClick={() => onPick(option)}
        >
          <strong>{option}</strong> {t.sizes[option].short}
        </button>
      ))}
    </fieldset>
  );
};

/**
 * A row's two lists: the country, then its scales. Both keep to the size
 * picked, and to what the row plays now even when it is of another size.
 */
const ScalePicker = ({
  row,
  scale,
  size,
  onPick,
}: {
  row: Row;
  scale: Scale;
  size: Size | null;
  onPick: (id: ScaleId) => void;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const fitting = scalesOf(size);
  const all = scalesOf(null);

  const countries = COUNTRIES.filter(
    ({ id }) =>
      id === scale.country || fitting.some(({ country }) => country === id)
  );

  const variations = all.filter(
    (entry) =>
      entry.country === scale.country &&
      (entry.id === scale.id || fitting.includes(entry))
  );

  const goTo = (country: CountryId | undefined) => {
    const next = fitting.find((entry) => entry.country === country);

    if (next) {
      onPick(next.id);
    }
  };

  return (
    <>
      <select
        className="field scales__pick scales__pick--country"
        aria-label={t.country[row]}
        value={scale.country}
        onChange={(event) =>
          goTo(COUNTRIES.find(({ id }) => id === event.target.value)?.id)
        }
      >
        {countries.map(({ id, name }) => (
          <option key={id} value={id}>
            {name[language]}
          </option>
        ))}
      </select>
      <select
        className="field scales__pick"
        aria-label={t[row]}
        value={scale.id}
        onChange={(event) => {
          const next = all.find(({ id }) => id === event.target.value);

          if (next) {
            onPick(next.id);
          }
        }}
      >
        {variations.map(({ id, name }) => (
          <option key={id} value={id}>
            {name[language]}
          </option>
        ))}
      </select>
    </>
  );
};

/** Scales: two rows of do re mi, each on a scale of its own, to compare. */
const Scales = () => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const names = NOTE_NAMES[language];
  const [picked, setPicked] = useState(loadScales);
  const { first, second, size } = picked;
  const tune: Tune = picked.tune;

  const scales: Record<Row, Scale> = {
    first: scaleOf(first),
    second: scaleOf(second),
  };

  const { lit, playing, stop, strike, toggle } = usePlayer<Run>(scales);
  const lastTap = useRef(-MAX_GAP);

  /** Each row's keys, and which of them the other row doesn't share. */
  const rows: Record<Row, { differ: boolean[]; places: Place[] }> = {
    first: {
      differ: differences(scales.first, scales.second),
      places: rowOf(scales.first, scales.second),
    },
    second: {
      differ: differences(scales.second, scales.first),
      places: rowOf(scales.second, scales.first),
    },
  };

  // By name: mi♭ and mi are one name, told once
  const different = NOTE_NAMES.en.flatMap((_, degree) =>
    rows.first.places.some(
      (place, i) => place.degree === degree && rows.first.differ[i]
    )
      ? [degree]
      : []
  );

  useEffect(() => saveScales(picked), [picked]);

  const setTune = (next: Tune) =>
    setPicked((before) => ({ ...before, tune: [...next] }));

  /** Plays a key pressed at `time`, by the page's clock, and notes it down. */
  const tap = (row: Row, note: Note, time: number) => {
    const gap = time - lastTap.current;

    lastTap.current = time;
    strike(row, note);
    setPicked((before) => ({
      ...before,
      tune: [...addNote(before.tune, note, gap)],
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
      const place = rows[row].places[KEY_CODES[row].indexOf(event.code)];

      if (place && place.step !== null) {
        tap(row, place, event.timeStamp);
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

  /** Narrows the lists, and moves the second scale to one that fits. */
  const narrow = (next: Size | null) => {
    const [fit] = scalesOf(next);
    const stays = next === null || sizeOf(scales.second) === next;

    stop();
    setPicked((before) => ({
      ...before,
      second: stays || !fit ? before.second : fit.id,
      size: next,
    }));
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

  const inCents = [...rows.first.places, ...rows.second.places].some(
    ({ degree, step }) => step !== null && !isWritten(step, degree)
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

          <SizePicker size={size} onPick={narrow} />

          {ROWS.map((row) => {
            const scale = scales[row];
            const run: Run = `scale-${row}`;
            const { differ, places } = rows[row];
            const scaleNames = namesOf(scale, language);
            const its = SIZES.find((option) => option === sizeOf(scale));
            const kind = its ? t.sizes[its] : null;

            return (
              <div key={row} className="scales__row">
                <div className="scales__head">
                  <ScalePicker
                    row={row}
                    scale={scale}
                    size={size}
                    onPick={(id) => pick(row, id)}
                  />
                  <button
                    type="button"
                    className="btn"
                    aria-label={t.listenTo(scale.name[language])}
                    aria-pressed={playing === run}
                    onClick={() =>
                      toggle(run, cuesFor(evenly(notesOf(scale)), row))
                    }
                  >
                    <PlayIcon playing={playing === run} />
                    {t.listen}
                  </button>
                </div>
                <p className="scales__about">
                  {kind ? <strong>{`${kind.adjective}. `}</strong> : null}
                  {scale.about[language]}
                </p>
                <fieldset className="scales__keys">
                  <legend className="sr-only">
                    {`${t[row]} · ${scale.name[language]}`}
                  </legend>
                  <Staff columns={places.length}>
                    {places.map((place, i) => {
                      const name = scaleNames[place.degree] ?? "";
                      const key = `${place.degree}-${i}`;

                      return place.step === null ? (
                        <NoKey key={key} name={name} spare={place.spare} />
                      ) : (
                        <Key
                          key={key}
                          differs={differ[i] ?? false}
                          lit={
                            lit?.row === row &&
                            lit.degree === place.degree &&
                            stepOf(scale, lit) === place.step
                          }
                          name={name}
                          note={place}
                          step={place.step}
                          onPlay={(time) => tap(row, place, time)}
                        />
                      );
                    })}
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
                  cuesForBoth(
                    evenly(notesOf(scales.first)),
                    evenly(notesOf(scales.second))
                  )
                )
              }
            >
              <PlayIcon playing={playing === "scale-both"} />
              {t.compare}
            </button>
          </div>
          {inCents ? <p className="hint">{t.cents}</p> : null}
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
