import { useEffect, useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { useCopy, useLanguage } from "../../lib/language";
import { OBJECTS } from "./objects";
import type { openRoom } from "./scene";
import { roomSounds } from "./sound";

import "./rage-room.css";

const COPY = {
  en: {
    clear: "Room cleared!",
    failed: "Couldn’t open the room. Check your connection and WebGL support.",
    hint: "Tap an object to smash it.",
    loading: "Setting up the room…",
    reset: "Reset room",
    retry: "Try again",
    smash: "Smash the",
    smashed: "Smashed",
    sound: "Sound",
  },
  fr: {
    clear: "Tout est cassé !",
    failed:
      "Impossible d’ouvrir la salle. Vérifiez votre connexion et la prise en charge de WebGL.",
    hint: "Touchez un objet pour le casser.",
    loading: "Préparation de la salle…",
    reset: "Tout remettre",
    retry: "Réessayer",
    smash: "Casser",
    smashed: "Objets cassés",
    sound: "Son",
  },
};

type Room = Awaited<ReturnType<typeof openRoom>>;

const loadScene = () => import("./scene");

const RageRoom = () => {
  const language = useLanguage();
  const t = useCopy(COPY);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const room = useRef<Room | null>(null);
  const sounds = useRef<ReturnType<typeof roomSounds>>(null);
  const [sound, setSound] = useState(true);
  const [broken, setBroken] = useState<Set<number>>(new Set());

  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading"
  );

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!canvas) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const load = async () => {
      const { openRoom: open } = await loadScene();

      if (signal.aborted) {
        return;
      }

      try {
        sounds.current = roomSounds(signal);
      } catch {
        // The room still works when the browser denies an audio context.
        sounds.current = null;
      }

      const instance = await open(canvas, signal);

      if (!signal.aborted) {
        room.current = instance;
        setStatus("ready");
      }
    };

    load().catch(() => {
      if (!signal.aborted) {
        controller.abort();
        setStatus("failed");
      }
    });

    return () => {
      controller.abort();
      room.current = null;
      sounds.current = null;
    };
  }, [canvas]);

  const smash = (index: number, target: HTMLButtonElement) => {
    if (!room.current || broken.has(index)) {
      return;
    }

    const item = OBJECTS[index];

    if (sound && item && canvas) {
      const { x, width } = target.getBoundingClientRect();
      const stage = canvas.getBoundingClientRect();
      const pan = (x + width / 2 - stage.x) / stage.width - 0.5;
      sounds.current?.smash(item.id, pan).catch(() => null);
    }

    room.current.smash(index);
    setBroken((previous) => new Set(previous).add(index));
  };

  const clear = broken.size === OBJECTS.length;

  return (
    <main className="page rage">
      <section className="panel rage__panel">
        <span className="legend">rage-room.exe</span>
        <div className="rage__bar">
          <h2 className="display">{clear ? t.clear : t.hint}</h2>
          <button
            type="button"
            className="switch"
            role="switch"
            aria-checked={sound}
            onClick={() => {
              sounds.current?.silence();
              setSound(!sound);
            }}
          >
            {t.sound}
            <span className="switch__track">
              <span className="switch__thumb" />
            </span>
          </button>
        </div>
        <div className="rage__stage" aria-busy={status === "loading"}>
          <canvas key={attempt} ref={setCanvas} aria-hidden="true" />
          {status === "loading" && <output>{t.loading}</output>}
          {status === "failed" && (
            <div role="alert">
              <p>{t.failed}</p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setStatus("loading");
                  setAttempt(attempt + 1);
                }}
              >
                {t.retry}
              </button>
            </div>
          )}
          {status === "ready" &&
            OBJECTS.map((item, index) => (
              <button
                type="button"
                className="rage__target"
                key={item.id}
                onClick={(event) => smash(index, event.currentTarget)}
                disabled={broken.has(index)}
                aria-label={`${t.smash} ${item[language]}`}
              />
            ))}
        </div>
        <div className="rage__bar">
          <output className="display">
            {t.smashed}{" "}
            <span>
              {broken.size} / {OBJECTS.length}
            </span>
          </output>
          <button
            type="button"
            className={clear ? "btn btn--primary" : "btn"}
            disabled={!broken.size}
            onClick={() => {
              sounds.current?.silence();
              room.current?.reset();
              setBroken(new Set());
            }}
          >
            <Icon name="spin" size={18} />
            {t.reset}
          </button>
        </div>
      </section>
    </main>
  );
};

export default RageRoom;
