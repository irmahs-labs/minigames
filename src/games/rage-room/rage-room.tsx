import { useEffect, useEffectEvent, useState, useRef, useId } from "react";

import { Icon } from "../../lib/icon";
import { useCopy, useLanguage } from "../../lib/language";
import type { Language } from "../../lib/language";
import { useTheme } from "../../lib/theme";
import { defaults, nextColors, swatchesFor, tones } from "./colors";
import type { Colors, Tone } from "./colors";
import { objectFuel } from "./fuel";
import { ROOMS, deal } from "./homes";
import type { Layout } from "./homes";
import type { Stock } from "./objects";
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
    burn: "Hold Space to burn",
    window: "Window",
    leg: "leg",
    furniture: {
      chair: "Chair",
      table: "Table",
      bed: "Bed",
      sofa: "Upholstery",
      shelf: "Shelf",
      counter: "Counter",
      storage: "Storage",
      appliance: "Appliance",
      decoration: "Decoration",
      plinth: "Plinth",
      swivel: "Office chair",
    },
    returning: "The room is changing…",
    armory: "Armory",
    carrying: "Now tap a wall, or something else to break.",
    layout: "Room",
    clear: "Nothing left to break!",
    openCabinet: {
      office: "Open filing cabinet",
      museum: "Open archive cabinet",
      computer: "Open parts cabinet",
      pottery: "Open glaze cupboard",
      grocery: "Open fridge",
      kitchen: "Open fridge",
      living: "Open lamp cabinet",
      bedroom: "Open wardrobe",
      dining: "Open china cabinet",
    },
    closeCabinet: {
      office: "Close filing cabinet",
      museum: "Close archive cabinet",
      computer: "Close parts cabinet",
      pottery: "Close glaze cupboard",
      grocery: "Close fridge",
      kitchen: "Close fridge",
      living: "Close lamp cabinet",
      bedroom: "Close wardrobe",
      dining: "Close china cabinet",
    },
    colon: ": ",
    delivery: "New delivery",
    failed: "Couldn’t open the room. Check your connection and WebGL support.",
    hands: "Bare hands",
    hit: "Hit with",
    loading: "Setting up the room…",
    objects: "Objects in the room",
    primary: "Primary color",
    swatches: {
      rose: "Dusty rose",
      salmon: "Salmon",
      butter: "Butter yellow",
      sage: "Sage",
      sky: "Dusty sky blue",
      lilac: "Dusty lilac",
      burgundy: "Burgundy",
      terracotta: "Burnt terracotta",
      mustard: "Deep mustard",
      olive: "Dark olive",
      navy: "Navy",
      aubergine: "Deep aubergine",
      ivory: "Warm ivory",
      taupe: "Warm taupe-grey",
      black: "Soft black",
      walnut: "Walnut",
    },
    secondary: "Secondary color",
    pickUp: "Pick up",
    putDown: "Put down",
    reset: "Reset room",
    resetView: "Reset view",
    retry: "Try again",
    smashed: "Smashed",
    survived: "still in one piece. Go again!",
    throwAt: "Throw at",
    view: "View",
    walls: {
      back: "the back wall",
      front: "the front wall",
      left: "the left wall",
      right: "the right wall",
    },
  },
  fr: {
    burn: "Maintenir Espace pour brûler",
    window: "Fenêtre",
    leg: "pied",
    furniture: {
      chair: "Chaise",
      table: "Table",
      bed: "Lit",
      sofa: "Coussin",
      shelf: "Étagère",
      counter: "Comptoir",
      storage: "Rangement",
      appliance: "Appareil",
      decoration: "Décoration",
      plinth: "Socle",
      swivel: "Fauteuil de bureau",
    },
    returning: "La pièce se transforme…",
    armory: "Armurerie",
    carrying: "Touchez un mur, ou autre chose à casser.",
    layout: "Pièce",
    clear: "Plus rien à casser !",
    openCabinet: {
      office: "Ouvrir le classeur",
      museum: "Ouvrir le meuble des archives",
      computer: "Ouvrir l’armoire à composants",
      pottery: "Ouvrir le placard à émaux",
      grocery: "Ouvrir le frigo",
      kitchen: "Ouvrir le frigo",
      living: "Ouvrir le meuble sous la lampe",
      bedroom: "Ouvrir l’armoire",
      dining: "Ouvrir le vaisselier",
    },
    closeCabinet: {
      office: "Fermer le classeur",
      museum: "Fermer le meuble des archives",
      computer: "Fermer l’armoire à composants",
      pottery: "Fermer le placard à émaux",
      grocery: "Fermer le frigo",
      kitchen: "Fermer le frigo",
      living: "Fermer le meuble sous la lampe",
      bedroom: "Fermer l’armoire",
      dining: "Fermer le vaisselier",
    },
    colon: " : ",
    delivery: "Nouvel arrivage",
    failed:
      "Impossible d’ouvrir la salle. Vérifiez votre connexion et la prise en charge de WebGL.",
    hands: "À mains nues",
    hit: "Frapper avec",
    loading: "Préparation de la salle…",
    objects: "Objets de la salle",
    primary: "Couleur principale",
    swatches: {
      rose: "Rose poudré",
      salmon: "Saumon",
      butter: "Jaune beurre",
      sage: "Vert sauge",
      sky: "Bleu ciel grisé",
      lilac: "Lilas grisé",
      burgundy: "Bordeaux",
      terracotta: "Terre cuite brûlée",
      mustard: "Moutarde foncée",
      olive: "Olive foncé",
      navy: "Bleu marine",
      aubergine: "Aubergine foncée",
      ivory: "Ivoire chaud",
      taupe: "Gris taupe chaud",
      black: "Noir doux",
      walnut: "Noyer",
    },
    secondary: "Couleur secondaire",
    pickUp: "Prendre",
    putDown: "Reposer",
    reset: "Tout remettre",
    resetView: "Recentrer",
    retry: "Réessayer",
    smashed: "Objets cassés",
    survived: "toujours en un seul morceau. Encore !",
    throwAt: "Lancer sur",
    view: "Vue",
    walls: {
      back: "le mur du fond",
      front: "le mur de devant",
      left: "le mur de gauche",
      right: "le mur de droite",
    },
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

  return (
    <fieldset className="rage__view" aria-label={t.view}>
      <button type="button" onClick={() => room.resetView()}>
        {t.resetView}
      </button>
    </fieldset>
  );
};

interface KeysProps extends ViewProps {
  layout: Layout;
  cabinet: boolean;
  stock: Stock;
  broken: ReadonlySet<number>;
  carried: number | null;
  tool: Tool;
}

/** Everything a tap in the room does, as buttons: for the keyboard and for
 * screen readers. The object a button is about lights up in the room. */
const RoomKeys = ({
  layout,
  cabinet,
  broken,
  carried,
  room,
  stock,
  tool,
}: KeysProps) => {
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

  const panKeys = (target: Target) =>
    tool === "pan"
      ? {
          title: t.burn,
          onKeyDown: (event: React.KeyboardEvent) => {
            if (event.code === "Space") {
              event.preventDefault();

              if (!event.repeat) {
                room.use(target, true);
              }
            }
          },
          onKeyUp: (event: React.KeyboardEvent) => {
            if (event.code === "Space") {
              event.preventDefault();
              room.releasePan();
            }
          },
        }
      : {};

  const walls: readonly WallId[] = carried === null ? [] : WALL_IDS;

  return (
    <fieldset className="rage__keys" aria-label={t.objects}>
      <button
        type="button"
        hidden={room.doorBroken()}
        aria-expanded={cabinet}
        onClick={() => room.toggleCabinet()}
      >
        {cabinet ? t.closeCabinet[layout] : t.openCabinet[layout]}
      </button>
      {stock.map((item, index) => (
        <button
          type="button"
          key={`${item.id}-${index}`}
          // Not `disabled`: that would drop the focus as the object breaks.
          hidden={!room.available(index)}
          aria-disabled={
            broken.has(index) &&
            !(tool === "pan" && objectFuel(item.id) === "electronic")
          }
          onFocus={() => room.light(broken.has(index) ? null : index)}
          {...panKeys({ thing: index })}
          onBlur={() => {
            room.releasePan();
            room.light(null);
          }}
          onClick={() => {
            if (!broken.has(index)) {
              use({ thing: index });
            }
          }}
        >
          {labelFor(index)}
        </button>
      ))}
      {tool !== "hands" &&
        room.furniture.map(({ index, kind, slot }) => (
          <button
            type="button"
            key={index}
            {...panKeys({ fixture: index })}
            onBlur={() => room.releasePan()}
            onClick={() => use({ fixture: index })}
          >
            {t.hit} {WEAPONS[tool].withIt[language]}
            {t.colon}
            {t.furniture[kind]}{" "}
            {(kind === "chair" && slot >= 3) ||
            (kind === "table" && slot >= 1 && slot <= 4)
              ? t.leg
              : ""}{" "}
            {index + 1}
          </button>
        ))}
      {(carried !== null || tool !== "hands") &&
        room.windows.map((pane) => (
          <button
            type="button"
            key={`${pane}-pane`}
            onClick={() => use({ pane })}
          >
            {tool === "hands"
              ? t.throwAt
              : `${t.hit} ${WEAPONS[tool].withIt[language]}`}
            {t.colon}
            {t.window} ({t.walls[pane]})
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
  layout: Layout;
  stock: Stock;
  colors: Colors;
  onShift: () => void;
  tool: Tool;
  setTool: (tool: Tool) => void;
  onDelivery: () => void;
}

const LoadedRoom = ({
  layout,
  stock,
  colors,
  onShift,
  tool,
  setTool,
  onDelivery,
}: LoadedRoomProps) => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const shift = useEffectEvent(onShift);
  const activeColors = useEffectEvent(() => colors);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const [cabinet, setCabinet] = useState(false);

  const [blackout, setBlackout] = useState(false);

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
        colors: activeColors(),
        events: {
          cabinet: setCabinet,
          burning(active) {
            void sounds?.burning(active);
          },
          explosion(radius, pan) {
            sounds?.explosion(radius, pan).catch(() => null);
          },
          blackout(active, pan) {
            setBlackout(active);

            if (active) {
              sounds?.vortex(pan).catch(() => null);
            } else {
              shift();
              setBroken(new Set());
              setSurvivor(null);
            }
          },
          bounced(index, pan, speed) {
            const item = stock[index];

            if (item) {
              sounds?.clink(item.id, pan, speed).catch(() => null);
            }
          },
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
          furnitureHit(damage, pan) {
            sounds?.furniture(damage, pan).catch(() => null);
          },
        },
        layout,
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
  }, [layout, canvas, stock]);

  useEffect(() => {
    loaded?.room.repaint(colors);
  }, [loaded, colors]);

  useEffect(() => {
    loaded?.room.setTool(tool);
  }, [loaded, tool]);

  const isClear = broken.size === stock.length;

  const status = (() => {
    if (blackout) {
      return t.returning;
    }

    if (isClear) {
      return t.clear;
    }

    if (survivor !== null) {
      return `${nameOf(stock[survivor], language)}${t.colon}${t.survived}`;
    }

    return carried === null ? "" : t.carrying;
  })();

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {status}
      </div>
      <div
        className="rage__stage"
        style={{
          backgroundImage: `radial-gradient(in oklch, color-mix(in oklch, ${colors.secondary} 54%, ${colors.theme === "dark" ? tones.black : tones.ivory}), color-mix(in oklch, ${colors.primary} 64%, ${colors.theme === "dark" ? tones.black : tones.ivory}))`,
        }}
        inert={blackout}
        data-blackout={blackout}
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
              layout={layout}
              cabinet={cabinet}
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
        <button
          type="button"
          className="btn"
          disabled={!loaded || blackout}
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
        <button
          type="button"
          className={isClear ? "btn btn--primary" : "btn"}
          onClick={onDelivery}
        >
          {t.delivery}
        </button>
      </div>
    </>
  );
};

interface SwatchProps {
  label: string;
  value: Tone;
  onPick: (color: Tone) => void;
}

const ColorPicker = ({ label, value, onPick }: SwatchProps) => {
  const t = useCopy(COPY);
  const id = useId();
  const theme = useTheme();
  const popup = useRef<HTMLFieldSetElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        type="button"
        className="rage__color"
        ref={trigger}
        popoverTarget={id}
        title={label}
        aria-label={label}
      >
        <span style={{ backgroundColor: value }} />
      </button>
      <fieldset
        popover="auto"
        className="rage__palette"
        ref={popup}
        id={id}
        aria-label={label}
      >
        {swatchesFor(theme).map((family) => (
          <div key={family[0]}>
            {family.map((name) => {
              const color = tones[name];
              const selected = color === value;

              return (
                <button
                  type="button"
                  key={name}
                  title={t.swatches[name]}
                  aria-label={t.swatches[name]}
                  aria-pressed={selected}
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    onPick(color);
                    popup.current?.hidePopover();
                    trigger.current?.focus({ preventScroll: true });
                  }}
                >
                  {selected && <Icon name="check" size={20} />}
                </button>
              );
            })}
          </div>
        ))}
      </fieldset>
    </>
  );
};

const RageRoom = () => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [layout, setLayout] = useState<Layout>("kitchen");
  const theme = useTheme();
  const [palettes, setPalettes] = useState(defaults);
  const colors = palettes[theme][layout];

  const updateColors = (update: (previous: Colors) => Colors) =>
    setPalettes((previous) => ({
      ...previous,
      [theme]: {
        ...previous[theme],
        [layout]: update(previous[theme][layout]),
      },
    }));

  const [tool, setTool] = useState<Tool>("hands");
  const [delivery, setDelivery] = useState(0);

  const [stock, setStock] = useState(() => deal("kitchen"));

  const restock = (room: Layout) => {
    setLayout(room);
    setStock(deal(room));
    setDelivery((n) => n + 1);
  };

  return (
    <main className="page rage">
      <section className="panel rage__panel">
        <span className="legend">rage-room.exe</span>
        <div className="rage__controls">
          <select
            aria-label={t.layout}
            value={layout}
            onChange={(event) => {
              // SAFETY: options are the keys of ROOMS.
              const next = event.currentTarget.value as Layout;
              restock(next);
            }}
          >
            {Object.entries(ROOMS).map(([id, label]) => (
              <option key={id} value={id}>
                {label[language]}
              </option>
            ))}
          </select>
          <div className="rage__colors">
            {(["primary", "secondary"] as const).map((role) => (
              <ColorPicker
                key={role}
                label={t[role]}
                value={colors[role]}
                onPick={(color) => {
                  updateColors((previous) => ({ ...previous, [role]: color }));
                }}
              />
            ))}
          </div>
        </div>
        <LoadedRoom
          layout={layout}
          key={`${layout}-${delivery}`}
          stock={stock}
          colors={colors}
          onShift={() => updateColors(nextColors)}
          tool={tool}
          setTool={setTool}
          onDelivery={() => restock(layout)}
        />
      </section>
    </main>
  );
};

export default RageRoom;
