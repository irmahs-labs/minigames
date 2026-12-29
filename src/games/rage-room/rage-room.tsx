import { useEffect, useMemo, useState } from "react";

import { Icon } from "../../lib/icon";
import { useCopy, useLanguage } from "../../lib/language";
import type { Language } from "../../lib/language";
import { CATEGORIES, deliveriesFor, PALETTES } from "./objects";
import type { Category, Palette, Stock } from "./objects";
import { WALL_IDS } from "./room";
import type { WallId } from "./room";
import type { Room, Target } from "./scene";
import { roomSounds } from "./sound";
import bank from "./sounds.json";
import { hands, WEAPON_IDS, WEAPONS } from "./weapons";
import type { Tool } from "./weapons";

import "./rage-room.css";

const COPY = {
  en: {
    armory: "Armory",
    carrying: "Now tap a wall, or something else to break.",
    category: "Category",
    clear: "Nothing left to break!",
    closer: "Zoom in",
    colon: ": ",
    delivery: "New delivery",
    failed: "Couldn’t open the room. Check your connection and WebGL support.",
    farther: "Zoom out",
    hands: "Bare hands",
    hint: "Grab something and fling it at a wall.",
    hintMore:
      "Or tap it, then tap where to throw it. Drag the room to look around, scroll or pinch to zoom.",
    hit: "Hit with",
    loading: "Setting up the room…",
    objects: "Objects in the room",
    palette: "Colors",
    pickUp: "Pick up",
    putDown: "Put down",
    reset: "Reset room",
    resetView: "Reset view",
    retry: "Try again",
    rotate: "Rotate",
    smashed: "Smashed",
    sound: "Sound",
    survived: "still in one piece. Go again!",
    throwAt: "Throw at",
    view: "View",
    walls: {
      back: "the back wall",
      front: "the front wall",
      left: "the left wall",
      right: "the right wall",
    },
    weapon: "Tap anything to hit it with",
    weaponMore: "Pick the glove to go back to throwing things.",
  },
  fr: {
    armory: "Armurerie",
    carrying: "Touchez un mur, ou autre chose à casser.",
    category: "Catégorie",
    clear: "Plus rien à casser !",
    closer: "Zoomer",
    colon: " : ",
    delivery: "Nouvel arrivage",
    failed:
      "Impossible d’ouvrir la salle. Vérifiez votre connexion et la prise en charge de WebGL.",
    farther: "Dézoomer",
    hands: "À mains nues",
    hint: "Attrapez un objet et lancez-le contre un mur.",
    hintMore:
      "Ou touchez-le, puis touchez l’endroit à viser. Faites glisser la pièce pour regarder autour, défilez ou pincez pour zoomer.",
    hit: "Frapper avec",
    loading: "Préparation de la salle…",
    objects: "Objets de la salle",
    palette: "Couleurs",
    pickUp: "Prendre",
    putDown: "Reposer",
    reset: "Tout remettre",
    resetView: "Recentrer",
    retry: "Réessayer",
    rotate: "Tourner",
    smashed: "Objets cassés",
    sound: "Son",
    survived: "toujours en un seul morceau. Encore !",
    throwAt: "Lancer sur",
    view: "Vue",
    walls: {
      back: "le mur du fond",
      front: "le mur de devant",
      left: "le mur de gauche",
      right: "le mur de droite",
    },
    weapon: "Touchez ce que vous voulez frapper avec",
    weaponMore: "Reprenez le gant pour lancer des objets.",
  },
};

const loadScene = () => import("./scene");

const nameOf = (item: Stock[number] | undefined, language: Language) => {
  const name =
    item && (language === "fr" ? item.fr : bank.objects[item.id].label);

  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
};

interface ArmoryProps {
  tool: Tool;
  onPick: (tool: Tool) => void;
}

const Armory = ({ tool, onPick }: ArmoryProps) => {
  const language = useLanguage();
  const t = useCopy(COPY);

  const tools: { id: Tool; art: string; name: string }[] = [
    { art: hands, id: "hands", name: t.hands },
    ...WEAPON_IDS.map((id) => ({
      art: WEAPONS[id].art,
      id,
      name: WEAPONS[id].name[language],
    })),
  ];

  return (
    <fieldset className="rage__armory" aria-label={t.armory}>
      {tools.map(({ art, id, name }) => (
        <button
          type="button"
          key={id}
          aria-pressed={tool === id}
          aria-label={name}
          title={name}
          onClick={() => onPick(id)}
        >
          <img src={art} alt="" width={160} height={240} />
        </button>
      ))}
    </fieldset>
  );
};

interface ViewProps {
  room: Room;
}

const ViewControls = ({ room }: ViewProps) => {
  const t = useCopy(COPY);
  const [isTurning, setIsTurning] = useState(false);

  return (
    <fieldset className="rage__view" aria-label={t.view}>
      <button
        type="button"
        aria-label={t.farther}
        title={t.farther}
        onClick={() => room.zoom(false)}
      >
        <Icon name="minus" size={18} />
      </button>
      <button
        type="button"
        aria-label={t.closer}
        title={t.closer}
        onClick={() => room.zoom(true)}
      >
        <Icon name="plus" size={18} />
      </button>
      <button
        type="button"
        aria-pressed={isTurning}
        onClick={() => {
          room.rotate(!isTurning);
          setIsTurning(!isTurning);
        }}
      >
        <Icon name="orbit" size={18} />
        <span>{t.rotate}</span>
      </button>
      <button type="button" onClick={() => room.resetView()}>
        {t.resetView}
      </button>
    </fieldset>
  );
};

interface KeysProps extends ViewProps {
  stock: Stock;
  broken: ReadonlySet<number>;
  carried: number | null;
  tool: Tool;
}

/** Everything a tap in the room does, as buttons: for the keyboard and for
 * screen readers. The object a button is about lights up in the room. */
const RoomKeys = ({ broken, carried, room, stock, tool }: KeysProps) => {
  const language = useLanguage();
  const t = useCopy(COPY);

  const labelFor = (index: number) => {
    const name = nameOf(stock[index], language);

    if (broken.has(index)) {
      return `${t.smashed}${t.colon}${name}`;
    }

    if (tool !== "hands") {
      return `${t.hit} ${WEAPONS[tool].withIt[language]}${t.colon}${name}`;
    }

    if (carried === null) {
      return `${t.pickUp}${t.colon}${name}`;
    }

    return `${carried === index ? t.putDown : t.throwAt}${t.colon}${name}`;
  };

  const use = (target: Target) => room.use(target);

  const walls: readonly WallId[] = carried === null ? [] : WALL_IDS;

  return (
    <fieldset className="rage__keys" aria-label={t.objects}>
      {stock.map((item, index) => (
        <button
          type="button"
          key={`${item.id}-${index}`}
          // Not `disabled`: that would drop the focus as the object breaks.
          aria-disabled={broken.has(index)}
          onFocus={() => room.light(broken.has(index) ? null : index)}
          onBlur={() => room.light(null)}
          onClick={() => {
            if (!broken.has(index)) {
              use({ thing: index });
            }
          }}
        >
          {labelFor(index)}
        </button>
      ))}
      {walls.map((wall) => (
        <button type="button" key={wall} onClick={() => use({ wall })}>
          {t.throwAt} {t.walls[wall]}
        </button>
      ))}
    </fieldset>
  );
};

interface Loaded {
  room: Room;
  /** Null when the browser denies an audio context: the room still works. */
  sounds: ReturnType<typeof roomSounds>;
}

const openSounds = (signal: AbortSignal, stock: Stock) => {
  try {
    return roomSounds(signal, stock);
  } catch {
    return null;
  }
};

interface LoadedRoomProps {
  stock: Stock;
  palette: Palette;
  sound: boolean;
  tool: Tool;
  setTool: (tool: Tool) => void;
  /** Bring other objects, when this category has more. */
  onDelivery: (() => void) | null;
}

const LoadedRoom = ({
  stock,
  palette,
  sound,
  tool,
  setTool,
  onDelivery,
}: LoadedRoomProps) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [broken, setBroken] = useState<ReadonlySet<number>>(new Set());
  const [carried, setCarried] = useState<number | null>(null);
  const [survivor, setSurvivor] = useState<number | null>(null);

  useEffect(() => {
    if (!canvas) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      const { openRoom } = await loadScene();

      if (signal.aborted) {
        return;
      }

      const sounds = openSounds(signal, stock);

      const room = await openRoom(canvas, {
        events: {
          armed: setTool,
          broke(index, pan) {
            const item = stock[index];

            if (item) {
              sounds?.smash(item.id, pan).catch(() => null);
            }

            setSurvivor(null);
            setBroken((previous) => new Set(previous).add(index));
          },
          carrying(index) {
            setSurvivor(null);
            setCarried(index);
          },
          held(index, pan, speed) {
            const item = stock[index];

            if (item) {
              sounds?.knock(item.id, pan, speed).catch(() => null);
            }

            // Only a real blow is worth a word, not a roll off the table.
            if (speed > 4) {
              setSurvivor(index);
            }
          },
          struck(weapon, isRoom, pan) {
            if (weapon === "pan") {
              sounds?.ring(pan).catch(() => null);
            } else if (isRoom) {
              sounds?.thud(pan).catch(() => null);
            }
          },
        },
        palette,
        signal,
        stock,
      });

      if (!signal.aborted) {
        setLoaded({ room, sounds });
      }
    };

    load().catch(() => {
      if (!signal.aborted) {
        controller.abort();
        setHasFailed(true);
      }
    });

    return () => controller.abort();
  }, [canvas, stock, palette, setTool]);

  useEffect(() => {
    loaded?.room.setTool(tool);
  }, [loaded, tool]);

  useEffect(() => {
    loaded?.sounds?.turn(sound);
  }, [loaded, sound]);

  const isClear = broken.size === stock.length;

  const [title, more] = (() => {
    if (isClear) {
      return [t.clear, ""];
    }

    if (survivor !== null) {
      return [
        `${nameOf(stock[survivor], language)}${t.colon}${t.survived}`,
        "",
      ];
    }

    if (carried !== null) {
      return [t.carrying, ""];
    }

    return tool === "hands"
      ? [t.hint, t.hintMore]
      : [`${t.weapon} ${WEAPONS[tool].withIt[language]}.`, t.weaponMore];
  })();

  return (
    <>
      <div className="rage__hint" aria-live="polite">
        <h2 className="display">{title}</h2>
        <p className="hint">{more}</p>
      </div>
      <div
        className="rage__stage"
        aria-busy={!loaded && !hasFailed}
        onPointerDownCapture={() => loaded?.sounds?.wake()}
        onKeyDownCapture={() => loaded?.sounds?.wake()}
      >
        <canvas key={attempt} ref={setCanvas} aria-hidden="true" />
        {!loaded && !hasFailed && (
          <output className="rage__notice">{t.loading}</output>
        )}
        {hasFailed && (
          <div role="alert" className="rage__notice">
            <p>{t.failed}</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setHasFailed(false);
                setAttempt(attempt + 1);
              }}
            >
              {t.retry}
            </button>
          </div>
        )}
        {loaded && (
          <>
            <RoomKeys
              broken={broken}
              carried={carried}
              room={loaded.room}
              stock={stock}
              tool={tool}
            />
            <ViewControls room={loaded.room} />
            <Armory tool={tool} onPick={setTool} />
          </>
        )}
      </div>
      <div className="rage__bar">
        <output className="display">
          {t.smashed}{" "}
          <span>
            {broken.size} / {stock.length}
          </span>
        </output>
        <button
          type="button"
          className={isClear && !onDelivery ? "btn btn--primary" : "btn"}
          disabled={!loaded}
          onClick={() => {
            loaded?.sounds?.silence();
            loaded?.room.putBack();
            setSurvivor(null);
            setBroken(new Set());
          }}
        >
          <Icon name="spin" size={18} />
          {t.reset}
        </button>
        {onDelivery && (
          <button
            type="button"
            className={isClear ? "btn btn--primary" : "btn"}
            onClick={onDelivery}
          >
            {t.delivery}
          </button>
        )}
      </div>
    </>
  );
};

const RageRoom = () => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [category, setCategory] = useState<Category>("all");
  const [palette, setPalette] = useState<Palette>("classic");
  const [sound, setSound] = useState(true);
  const [tool, setTool] = useState<Tool>("hands");
  const [delivery, setDelivery] = useState(0);
  const deliveries = useMemo(() => deliveriesFor(category), [category]);
  const stock = deliveries[delivery];

  if (!stock) {
    return null;
  }

  const hasPalettes = stock.some((item) => item.hasPalettes);

  return (
    <main className="page rage">
      <section className="panel rage__panel">
        <span className="legend">rage-room.exe</span>
        <div className="rage__controls">
          <select
            aria-label={t.category}
            value={category}
            onChange={(event) => {
              // SAFETY: the options below come from CATEGORIES.
              setCategory(event.currentTarget.value as Category);
              setDelivery(0);
            }}
          >
            {Object.entries(CATEGORIES).map(([id, label]) => (
              <option key={id} value={id}>
                {label[language]}
              </option>
            ))}
          </select>
          <select
            aria-label={t.palette}
            disabled={!hasPalettes}
            value={hasPalettes ? palette : "classic"}
            onChange={(event) =>
              // SAFETY: the options below come from PALETTES.
              setPalette(event.currentTarget.value as Palette)
            }
          >
            {Object.entries(PALETTES).map(([id, label]) => (
              <option key={id} value={id}>
                {label[language]}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={sound}
            onClick={() => setSound(!sound)}
          >
            {t.sound}
            <span className="switch__track">
              <span className="switch__thumb" />
            </span>
          </button>
        </div>
        <LoadedRoom
          key={`${category}-${delivery}-${palette}`}
          stock={stock}
          palette={palette}
          sound={sound}
          tool={tool}
          setTool={setTool}
          onDelivery={
            deliveries.length > 1
              ? () => setDelivery((delivery + 1) % deliveries.length)
              : null
          }
        />
      </section>
    </main>
  );
};

export default RageRoom;
