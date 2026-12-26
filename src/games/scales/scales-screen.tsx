import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { LOCALES, useCopy, useLanguage } from "../../lib/language";
import { COUNTRIES } from "./catalogue";
import type { CountryId, Scale, ScaleId } from "./catalogue";
import { SAMPLES, sampleOf } from "./samples";
import type { SampleId } from "./samples";
import {
  NOTES,
  NOTE_NAMES,
  SIZES,
  accidentalOf,
  centsOff,
  chordOf,
  differs,
  isWritten,
  keysOf,
  namesOf,
  scaleOf,
  scalesOf,
  sizeOf,
} from "./scales";
import type { Key, Place, Size } from "./scales";
import { isAwake } from "./sound";
import { Staff, StaffNote } from "./staff";
import type { Motion } from "./staff";
import { loadScales, saveScales } from "./state";
import { MAX_GAP, MAX_TUNE, addNote, cuesFor, cuesUp } from "./tune";
import type { Tune } from "./tune";
import { usePlayer } from "./use-player";
import type { Floated } from "./use-player";

/** The page's words, in each of the site's languages. */
const COPY = {
  en: {
    add: "Add a scale to compare",
    all: "all",
    cents:
      "A number is how far a note is from the piano’s, in cents: a hundred to a semitone, the step between two piano keys.",
    clear: "Clear",
    country: { first: "Country", second: "Second country" },
    differ: (notes: string, count: number) =>
      count === 1
        ? `One note differs: ${notes}.`
        : `${count} notes differ: ${notes}.`,
    empty: "Turn on Record and play the piano, or pick a tune above.",
    first: "Scale",
    high: "high",
    keyboard:
      "On a computer, the number keys play the piano too. No sound on an iPhone? Turn silent mode off.",
    missing: "not in this scale",
    otherNames: "The same notes, under another name.",
    piano: "Piano",
    play: "Play the scale",
    playBoth: "Play both together",
    own: "My recording",
    ownScale: (scale: string) => `Use its own scale: ${scale}`,
    playTune: "Play this tune",
    record: "Record",
    recorded: (count: number) => `Recording: note ${count} of ${MAX_TUNE}.`,
    ready: `Recording. Your first note starts a new tune, of up to ${MAX_TUNE} notes.`,
    remove: (scale: string) => `Remove ${scale}`,
    same: "The same scale twice. Pick another one to compare.",
    second: "Second scale",
    size: "How many notes",
    sub: "do re mi around the world: listen, play and compare",
    title: "Pick a scale",
    tonic: "tonic",
    tune: "Your tune",
    tuneKept: "Change the scale and hear it again.",
    tunes: "Tune",
  },
  fr: {
    add: "Ajouter une gamme à comparer",
    all: "toutes",
    cents:
      "Un nombre dit de combien une note s’écarte de celle du piano, en cents : cent par demi-ton, le pas entre deux touches de piano.",
    clear: "Effacer",
    country: { first: "Pays", second: "Second pays" },
    differ: (notes: string, count: number) =>
      count === 1
        ? `Une note diffère : ${notes}.`
        : `${count} notes diffèrent : ${notes}.`,
    empty:
      "Activez Enregistrer et jouez du piano, ou choisissez un air ci-dessus.",
    first: "Gamme",
    high: "aigu",
    keyboard:
      "Sur un ordinateur, les touches des chiffres jouent aussi du piano. Pas de son sur un iPhone ? Désactivez le mode silencieux.",
    missing: "absente de cette gamme",
    otherNames: "Les mêmes notes, sous un autre nom.",
    piano: "Piano",
    play: "Jouer la gamme",
    playBoth: "Jouer les deux ensemble",
    own: "Mon enregistrement",
    ownScale: (scale: string) => `Utiliser sa gamme : ${scale}`,
    playTune: "Jouer cet air",
    record: "Enregistrer",
    recorded: (count: number) =>
      `Enregistrement : note ${count} sur ${MAX_TUNE}.`,
    ready: `Enregistrement en cours. Votre première note commence un nouvel air, de ${MAX_TUNE} notes au plus.`,
    remove: (scale: string) => `Retirer ${scale}`,
    same: "Deux fois la même gamme. Choisissez-en une autre pour comparer.",
    second: "Seconde gamme",
    size: "Combien de notes",
    sub: "do ré mi autour du monde : écoutez, jouez et comparez",
    title: "Choisissez une gamme",
    tonic: "tonique",
    tune: "Votre air",
    tuneKept: "Changez de gamme et réécoutez-le.",
    tunes: "Air",
  },
};

/** Each size's name, short of "tonic". */
const SIZE_NAMES = { 5: "Penta", 6: "Hexa", 7: "Hepta", 8: "Octa" } as const;

/** Each sign, and what a screen reader calls it. */
const SIGNS = {
  flat: { en: "flat", fr: "bémol", symbol: "♭" },
  halfFlat: { en: "half flat", fr: "demi-bémol", symbol: "½♭" },
  halfSharp: { en: "half sharp", fr: "demi-dièse", symbol: "½♯" },
  natural: { en: "natural", fr: "bécarre", symbol: "♮" },
  sharp: { en: "sharp", fr: "dièse", symbol: "♯" },
} as const;

/** "+31", or "−80" with a true minus sign. */
const signed = (cents: number) =>
  cents < 0 ? `−${Math.abs(cents)}` : `+${cents}`;

/**
 * The computer keys that play the piano, by where they sit rather than what
 * is printed on them, so they work on AZERTY too.
 */
const KEY_CODES = [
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
];

/** Which of the two pickers: the scale itself, or the one added to it. */
type Row = "first" | "second";

/** What a play button can be playing. */
type Run = "scale" | "tune";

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

/** How a note is written on its key: a sign, cents, or ✕ for none. */
const Mark = ({ place }: { place: Place }) => {
  const { degree, step } = place;

  if (step === null) {
    return <Icon name="close" size={14} weight={3} />;
  }

  if (!isWritten(step, degree)) {
    return (
      <span className="scales-key__cents">
        {signed(centsOff(step, degree))}
      </span>
    );
  }

  const accidental = accidentalOf(step, place);

  return <span>{SIGNS[accidental ?? "natural"].symbol}</span>;
};

/** Whether a key says anything under its name: plain notes don't. */
const isMarked = (key: Key) =>
  differs(key) ||
  key.places.some(
    ({ degree, step, twin }) =>
      step === null || centsOff(step, degree) !== 0 || twin === 1
  );

/**
 * One key of the piano, and over it its note on each staff. Pressing it plays
 * them together, as it is pressed and not as it is let go.
 */
const PianoKey = ({
  floated,
  lit,
  name,
  note,
  scales,
  onPlay,
}: {
  /** How many times its notes floated up, or null when they just rest. */
  floated: number | null;
  lit: boolean;
  name: string;
  note: Key;
  /** The scales' names, for a screen reader to tell their notes apart. */
  scales: readonly string[];
  /** Called with when it was pressed. */
  onPlay: (time: number) => void;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();
  // Whether this press already played, so its click doesn't play again
  const played = useRef(false);
  const silent = chordOf(note).length === 0;
  const parted = differs(note);

  // Rests at 0, so only a note that floats up is drawn anew
  const times = floated ?? 0;
  const upThere: Motion = times > 0 ? "float" : "hidden";
  const motion = floated === null ? "still" : upThere;

  const spoken = (place: Place) => {
    if (place.step === null) {
      return t.missing;
    }

    if (!isWritten(place.step, place.degree)) {
      return `${signed(centsOff(place.step, place.degree))} cents`;
    }

    const accidental = accidentalOf(place.step, place);

    return accidental ? SIGNS[accidental][language] : null;
  };

  // A spare place says nothing: the other scale just uses the name twice
  const marks = note.places.filter(({ spare }) => !spare);

  const details = parted
    ? marks.map(
        (place) =>
          `${scales[note.places.indexOf(place)] ?? ""}: ${spoken(place) ?? SIGNS.natural[language]}`
      )
    : marks.slice(0, 1).map(spoken);

  const label = [
    note.degree === NOTES - 1 ? `${name} (${t.high})` : name,
    ...details,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      className="scales-key"
      aria-label={label}
      data-lit={lit ? "" : undefined}
      disabled={silent}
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
      {note.places.map((place, i) =>
        place.step === null ? (
          // oxlint-disable-next-line react/no-array-index-key -- a place is its staff's
          <span key={i} className="staff__note" />
        ) : (
          <StaffNote
            key={`${i}-${times}`}
            accidental={accidentalOf(place.step, place)}
            degree={place.degree}
            motion={motion}
          />
        )
      )}
      <span className="scales-key__bar">
        {name}
        {isMarked(note) ? (
          <span className="scales-key__marks">
            {(parted ? marks : marks.slice(0, 1)).map((place, i) => (
              // oxlint-disable-next-line react/no-array-index-key -- a mark is its scale's
              <Mark key={i} place={place} />
            ))}
          </span>
        ) : null}
      </span>
    </button>
  );
};

/** The piano: one, whatever is on it, its notes on the staff above. */
const Piano = ({
  floated,
  keys,
  lit,
  names,
  scales,
  onPlay,
}: {
  floated: Floated | null;
  keys: readonly Key[];
  lit: number | null;
  names: readonly string[];
  scales: readonly string[];
  onPlay: (key: number, time: number) => void;
}) => {
  const t = useCopy(COPY);

  return (
    <fieldset className="scales__keys">
      <legend className="sr-only">{`${t.piano} · ${scales.join(" + ")}`}</legend>
      <Staff
        columns={keys.length}
        names={scales.length > 1 ? scales : undefined}
      >
        {keys.map((key, i) => (
          <PianoKey
            key={`${key.degree}-${key.twin ?? ""}`}
            floated={floated && (floated.get(i) ?? 0)}
            lit={lit === i}
            name={names[key.degree] ?? ""}
            note={key}
            scales={scales}
            onPlay={(time) => onPlay(i, time)}
          />
        ))}
      </Staff>
    </fieldset>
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

/** The visitor's own recording, or a tune ready to play. */
const TunePicker = ({
  picked,
  onPick,
}: {
  picked: SampleId | null;
  onPick: (id: SampleId | null) => void;
}) => {
  const t = useCopy(COPY);
  const language = useLanguage();

  const sorted = SAMPLES.toSorted((a, b) =>
    a.name[language].localeCompare(b.name[language], LOCALES[language])
  );

  return (
    <select
      className="field scales__pick scales__pick--tune"
      aria-label={t.tunes}
      value={picked ?? ""}
      onChange={(event) =>
        onPick(SAMPLES.find(({ id }) => id === event.target.value)?.id ?? null)
      }
    >
      <option value="">{t.own}</option>
      {sorted.map(({ id, name }) => (
        <option key={id} value={id}>
          {name[language]}
        </option>
      ))}
    </select>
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
          <strong>{option}</strong> {SIZE_NAMES[option].toLowerCase()}
        </button>
      ))}
    </fieldset>
  );
};

/**
 * A scale's two lists: the country, then its scales. Both keep to the size
 * picked, and to the scale picked now even when it is of another size.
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
  ).toSorted((a, b) =>
    a.name[language].localeCompare(b.name[language], LOCALES[language])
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

/** What a scale is: how many notes, and a line about it. */
const About = ({ scale }: { scale: Scale }) => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const size = SIZES.find((option) => option === sizeOf(scale));

  return (
    <p className="scales__about">
      {size ? <strong>{`${SIZE_NAMES[size]}${t.tonic}. `}</strong> : null}
      {scale.about[language]}
    </p>
  );
};

/** Scales: one piano, the scale it plays, and another added to compare. */
const Scales = () => {
  const t = useCopy(COPY);
  const language = useLanguage();
  const names = NOTE_NAMES[language];
  const [picked, setPicked] = useState(loadScales);
  const { size } = picked;
  const sample = picked.sample && sampleOf(picked.sample);
  const tune: Tune = sample ? sample.tune : picked.tune;
  const first = scaleOf(picked.first);
  const second = picked.second && scaleOf(picked.second);
  const keys = keysOf(first, second);

  const { floated, lit, playing, stop, strike, toggle } = usePlayer<Run>(keys);
  const lastTap = useRef(-MAX_GAP);
  /** Whether keys are noted down, and whether the next is a tune's first. */
  const [recording, setRecording] = useState<"off" | "ready" | "on">("off");

  useEffect(() => saveScales(picked), [picked]);

  /** Plays a key pressed at `time`, by the page's clock, and records it. */
  const tap = (index: number, time: number) => {
    const key = keys[index];

    if (!key || chordOf(key).length === 0) {
      return;
    }

    const gap = time - lastTap.current;

    lastTap.current = time;
    strike(index);

    if (recording === "off") {
      return;
    }

    const next = addNote(recording === "ready" ? [] : picked.tune, key, gap);

    setPicked((before) => ({ ...before, tune: [...next] }));
    // A full tune ends the recording
    setRecording(next.length < MAX_TUNE ? "on" : "off");
  };

  /** Starts on the visitor's own tune, kept until a first note replaces it. */
  const record = () => {
    if (recording !== "off") {
      setRecording("off");

      return;
    }

    stop();
    setPicked((before) => ({ ...before, sample: null }));
    setRecording("ready");
  };

  /** Another tune in the panel, or none when the visitor's is cleared. */
  const showTune = (next: { sample: SampleId | null } | { tune: [] }) => {
    stop();
    setRecording("off");
    setPicked((before) => ({ ...before, ...next }));
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // A key in the list of scales finds a scale; a shortcut is a shortcut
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

    tap(KEY_CODES.indexOf(event.code), event.timeStamp);
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  /** Puts a scale on the piano, or takes the second one off. */
  const pick = (row: Row, id: ScaleId | null) => {
    stop();
    setPicked((before) =>
      row === "first"
        ? { ...before, first: id ?? before.first }
        : { ...before, second: id }
    );
  };

  /** One to compare: the scale's own country first, of the size picked. */
  const add = () => {
    const others = scalesOf(size).filter(({ id }) => id !== picked.first);

    const next =
      others.find(({ country }) => country === first.country) ?? others[0];

    pick("second", next?.id ?? null);
  };

  /** Narrows the lists, and moves the last scale to one that fits. */
  const narrow = (next: Size | null) => {
    const last = second ?? first;
    const fits = next === null || sizeOf(last) === next;
    const fitting = scalesOf(next).filter(({ id }) => id !== picked.first);

    const move =
      fitting.find(({ country }) => country === last.country) ?? fitting[0];

    setPicked((before) => ({ ...before, size: next }));

    if (!fits && move) {
      pick(second ? "second" : "first", move.id);
    }
  };

  const list = new Intl.ListFormat(LOCALES[language]);

  // By name: mi♭ and mi are one name, told once
  const different = names.filter((_, degree) =>
    keys.some((key) => key.degree === degree && differs(key))
  );

  const alike = picked.first === picked.second ? t.same : t.otherNames;

  const verdict =
    different.length === 0
      ? alike
      : t.differ(list.format(different), different.length);

  const inCents = keys.some(({ places }) =>
    places.some(({ degree, step }) => step !== null && !isWritten(step, degree))
  );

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

          <div className="scales__row">
            <div className="scales__head">
              <ScalePicker
                row="first"
                scale={first}
                size={size}
                onPick={(id) => pick("first", id)}
              />
            </div>
            <About scale={first} />
          </div>

          {second ? (
            <div className="scales__row">
              <div className="scales__head">
                <ScalePicker
                  row="second"
                  scale={second}
                  size={size}
                  onPick={(id) => pick("second", id)}
                />
                <button
                  type="button"
                  className="btn btn--quiet scales__remove"
                  aria-label={t.remove(second.name[language])}
                  onClick={() => pick("second", null)}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
              <About scale={second} />
            </div>
          ) : (
            <div className="scales__actions">
              <button type="button" className="btn" onClick={add}>
                <Icon name="plus" size={18} />
                {t.add}
              </button>
            </div>
          )}

          <Piano
            floated={floated}
            keys={keys}
            lit={lit}
            names={namesOf(first, language)}
            scales={[first, ...(second ? [second] : [])].map(
              ({ name }) => name[language]
            )}
            onPlay={tap}
          />

          {second ? (
            <p className="scales__about" aria-live="polite">
              {verdict}
            </p>
          ) : null}
          <div className="scales__actions">
            <button
              type="button"
              className="btn btn--primary"
              aria-pressed={playing === "scale"}
              onClick={() => toggle("scale", cuesUp(keys))}
            >
              <PlayIcon playing={playing === "scale"} />
              {second ? t.playBoth : t.play}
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

          <div className="scales__actions">
            <TunePicker
              picked={picked.sample}
              onPick={(id) => showTune({ sample: id })}
            />
            <button
              type="button"
              role="switch"
              aria-checked={recording !== "off"}
              className="switch"
              onClick={record}
            >
              <span>{t.record}</span>
              <span aria-hidden="true" className="switch__track">
                <span className="switch__thumb" />
              </span>
            </button>
          </div>
          {recording === "off" ? null : (
            <p className="hint">
              {recording === "ready" ? t.ready : t.recorded(tune.length)}
            </p>
          )}

          {tune.length === 0 && recording === "off" ? (
            <p className="scales__about">{t.empty}</p>
          ) : null}
          {tune.length > 0 ? (
            <>
              <div className="scales__actions">
                <button
                  type="button"
                  className="btn"
                  aria-pressed={playing === "tune"}
                  onClick={() => {
                    setRecording("off");
                    toggle("tune", cuesFor(tune, keys));
                  }}
                >
                  <PlayIcon playing={playing === "tune"} />
                  {t.playTune}
                </button>
                {sample && sample.scale !== picked.first ? (
                  <button
                    type="button"
                    className="btn btn--quiet"
                    onClick={() => pick("first", sample.scale)}
                  >
                    {t.ownScale(scaleOf(sample.scale).name[language])}
                  </button>
                ) : null}
                {sample ? null : (
                  <button
                    type="button"
                    className="btn btn--quiet"
                    onClick={() => showTune({ tune: [] })}
                  >
                    {t.clear}
                  </button>
                )}
              </div>
              <TuneSheet names={names} tune={tune} />
              <p className="hint">{t.tuneKept}</p>
            </>
          ) : null}
        </section>
      </div>
    </main>
  );
};

export default Scales;
