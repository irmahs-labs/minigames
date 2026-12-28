import { useCopy } from "../../lib/language";

const PIECES = ["bowl", "spoon", "chopsticks"] as const;

export type Tableware = Record<(typeof PIECES)[number], string>;

const COLORS = {
  blue: "#385e89",
  red: "#ec5242",
  green: "#549779",
  pink: "#f499ae",
  black: "#3d343d",
};

export const DEFAULT_TABLEWARE: Tableware = {
  bowl: COLORS.blue,
  spoon: COLORS.red,
  chopsticks: COLORS.red,
};

const COPY = {
  en: {
    bowl: "Bowl",
    spoon: "Spoon",
    chopsticks: "Chopsticks",
    blue: "Blue",
    red: "Red",
    green: "Green",
    pink: "Pink",
    black: "Black",
    custom: "Custom colour",
  },
  fr: {
    bowl: "Bol",
    spoon: "Cuillère",
    chopsticks: "Baguettes",
    blue: "Bleu",
    red: "Rouge",
    green: "Vert",
    pink: "Rose",
    black: "Noir",
    custom: "Couleur personnalisée",
  },
};

interface PickerProps {
  value: Tableware;
  onChange: (value: Tableware) => void;
}

const palette = ["blue", "red", "green", "pink", "black"] as const;

export const TablewarePicker = ({ value, onChange }: PickerProps) => {
  const t = useCopy(COPY);

  return (
    <div className="ramen-colors">
      {PIECES.map((piece) => (
        <fieldset key={piece}>
          <legend>{t[piece]}</legend>
          <div>
            {palette.map((name) => (
              <button
                key={name}
                type="button"
                aria-label={t[name]}
                title={t[name]}
                aria-pressed={value[piece] === COLORS[name]}
                style={{ backgroundColor: COLORS[name] }}
                onClick={() => onChange({ ...value, [piece]: COLORS[name] })}
              />
            ))}
            <label
              title={t.custom}
              className={
                palette.some((name) => COLORS[name] === value[piece])
                  ? undefined
                  : "ramen-custom"
              }
              style={{ backgroundColor: value[piece] }}
            >
              <input
                type="color"
                aria-label={`${t[piece]} · ${t.custom}`}
                value={value[piece]}
                onChange={(event) =>
                  onChange({ ...value, [piece]: event.currentTarget.value })
                }
              />
            </label>
          </div>
        </fieldset>
      ))}
    </div>
  );
};
