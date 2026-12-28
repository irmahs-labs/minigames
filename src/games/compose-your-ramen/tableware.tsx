import { useState } from "react";

import { useCopy } from "../../lib/language";

const PIECES = ["bowl", "spoon", "chopsticks", "placemat"] as const;

type Piece = (typeof PIECES)[number];

const DESIGNS = ["plain", "stripes", "dots", "blossoms", "stars"] as const;

export type Design = (typeof DESIGNS)[number];

const FABRICS = ["gingham", "waves", ...DESIGNS] as const;

type Fabric = (typeof FABRICS)[number];

export interface Finish<T extends Fabric = Design> {
  color: string;
  design: T;
}

export type Tableware = Record<Exclude<Piece, "placemat">, Finish> & {
  placemat: Finish<Fabric>;
};

const COLORS = {
  blue: "#385e89",
  red: "#ec5242",
  green: "#549779",
  pink: "#f499ae",
  black: "#3d343d",
  cream: "#fff2cc",
};

export const DEFAULT_TABLEWARE: Tableware = {
  bowl: { color: COLORS.blue, design: "dots" },
  spoon: { color: COLORS.red, design: "plain" },
  chopsticks: { color: COLORS.red, design: "stripes" },
  placemat: { color: COLORS.red, design: "gingham" },
};

const COPY = {
  en: {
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
    pattern: "Pattern",
    plain: "Plain",
    stripes: "Stripes",
    dots: "Polka dots",
    blossoms: "Cherry blossoms",
    stars: "Stars",
    gingham: "Gingham",
    waves: "Waves",
  },
  fr: {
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
    pattern: "Motif",
    plain: "Uni",
    stripes: "Rayures",
    dots: "Pois",
    blossoms: "Fleurs de cerisier",
    stars: "Étoiles",
    gingham: "Vichy",
    waves: "Vagues",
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
  const options = piece === "placemat" ? FABRICS : DESIGNS;

  const recolor = (next: string) =>
    onChange({ ...value, [piece]: { color: next, design } });

  const decorate = (next: string) => {
    const pattern = options.find((option) => option === next);

    if (pattern) {
      onChange({ ...value, [piece]: { color, design: pattern } });
    }
  };

  return (
    <div className="ramen-tableware">
      <div className="ramen-pieces">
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
      </div>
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
        <label className="ramen-pattern">
          {t.pattern}
          <select
            aria-label={`${t[piece]} · ${t.pattern}`}
            value={design}
            onChange={(event) => decorate(event.currentTarget.value)}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {t[option]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
};
