import { useState } from "react";

import { useCopy } from "../../lib/language";
import { DESIGNS, Washi } from "./pattern";
import type { Finish } from "./pattern";

const PIECES = ["bowl", "spoon", "chopsticks", "placemat"] as const;

type Piece = (typeof PIECES)[number];

export type Tableware = Record<Piece, Finish>;

const COLORS = {
  blue: "#385e89",
  red: "#ec5242",
  green: "#549779",
  pink: "#f499ae",
  black: "#3d343d",
  cream: "#fff2cc",
};

export const DEFAULT_TABLEWARE: Tableware = {
  bowl: { color: COLORS.blue, design: "seigaiha" },
  spoon: { color: COLORS.red, design: "sakura" },
  chopsticks: { color: COLORS.black, design: "yagasuri" },
  placemat: { color: COLORS.green, design: "asanoha" },
};

const COPY = {
  en: {
    tableware: "Tableware",
    bowl: "Bowl",
    spoon: "Spoon",
    chopsticks: "Chopsticks",
    placemat: "Placemat",
    blue: "Blue",
    red: "Red",
    green: "Green",
    pink: "Pink",
    black: "Black",
    cream: "Cream",
    custom: "Custom colour",
    pattern: "Washi pattern",
    plain: "Plain",
    seigaiha: "Seigaiha (waves)",
    asanoha: "Asanoha (hemp leaves)",
    shippo: "Shippō (interlocking circles)",
    sakura: "Sakura (cherry blossoms)",
    yagasuri: "Yagasuri (arrow feathers)",
    ichimatsu: "Ichimatsu (checks)",
    kikko: "Kikkō (tortoise shell)",
    uroko: "Uroko (scales)",
  },
  fr: {
    tableware: "Vaisselle",
    bowl: "Bol",
    spoon: "Cuillère",
    chopsticks: "Baguettes",
    placemat: "Set de table",
    blue: "Bleu",
    red: "Rouge",
    green: "Vert",
    pink: "Rose",
    black: "Noir",
    cream: "Crème",
    custom: "Couleur personnalisée",
    pattern: "Motif washi",
    plain: "Uni",
    seigaiha: "Seigaiha (vagues)",
    asanoha: "Asanoha (feuilles de chanvre)",
    shippo: "Shippō (cercles entrelacés)",
    sakura: "Sakura (fleurs de cerisier)",
    yagasuri: "Yagasuri (plumes de flèches)",
    ichimatsu: "Ichimatsu (damier)",
    kikko: "Kikkō (écaille de tortue)",
    uroko: "Uroko (écailles)",
  },
};

interface PickerProps {
  value: Tableware;
  onChange: (value: Tableware) => void;
}

const palette = ["blue", "red", "green", "pink", "black", "cream"] as const;

export const TablewarePicker = ({ value, onChange }: PickerProps) => {
  const t = useCopy(COPY);
  const [piece, setPiece] = useState<Piece>("bowl");
  const { color, design } = value[piece];

  const recolor = (next: string) =>
    onChange({ ...value, [piece]: { color: next, design } });

  return (
    <div className="ramen-tableware">
      <fieldset className="ramen-pieces" aria-label={t.tableware}>
        {PIECES.map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={piece === item}
            onClick={() => setPiece(item)}
          >
            <span style={{ backgroundColor: value[item].color }} />
            {t[item]}
          </button>
        ))}
      </fieldset>
      <div className="ramen-finish">
        <fieldset className="ramen-colors" aria-label={t[piece]}>
          {palette.map((name) => (
            <button
              key={name}
              type="button"
              aria-label={t[name]}
              title={t[name]}
              aria-pressed={color === COLORS[name]}
              style={{ backgroundColor: COLORS[name] }}
              onClick={() => recolor(COLORS[name])}
            />
          ))}
          <label
            title={t.custom}
            className={
              palette.some((name) => COLORS[name] === color)
                ? undefined
                : "ramen-custom"
            }
            style={{ backgroundColor: color }}
          >
            <input
              type="color"
              aria-label={`${t[piece]} · ${t.custom}`}
              value={color}
              onChange={(event) => recolor(event.currentTarget.value)}
            />
          </label>
        </fieldset>
        <span className="ramen-design-name" aria-live="polite">
          {t[design]}
        </span>
      </div>
      <fieldset
        className="ramen-pattern"
        aria-label={`${t[piece]} · ${t.pattern}`}
      >
        {DESIGNS.map((option) => (
          <button
            type="button"
            key={option}
            title={t[option]}
            aria-label={t[option]}
            aria-pressed={option === design}
            onClick={() =>
              onChange({ ...value, [piece]: { color, design: option } })
            }
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 56 40"
              preserveAspectRatio="xMidYMid slice"
            >
              <Washi design={option} color={color} width={25}>
                <rect width="56" height="40" />
              </Washi>
            </svg>
          </button>
        ))}
      </fieldset>
    </div>
  );
};
