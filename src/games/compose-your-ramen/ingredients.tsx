import type { Base, Ingredient } from "./ramen";
import { FOOD } from "./toppings";

export const SOUP = {
  tonkotsu: "#ffe6b1",
  paitan: "#ffcd76",
  chintan: "#eda637",
  gyokai: "#cb823f",
  niboshi: "#cda258",
  beefBone: "#aa542e",
  mushroom: "#926249",
  vegetable: "#dfbf52",
  kombuStock: "#abc174",
  duck: "#be6526",
} satisfies Record<Base["broth"], string>;

export const TARE = {
  shoyu: "#702209",
  shio: "#fff4d8",
  whiteMiso: "#e8ba6e",
  redMiso: "#a53e16",
  spicyMiso: "#f33316",
  sesamePaste: "#e4a947",
  garlicSoy: "#883915",
  curry: "#dd7405",
  yuzuShio: "#ffd137",
  fishSauce: "#cc5624",
} satisfies Record<Base["tare"], string>;

export const OIL = {
  chiliOil: "#f12d0c",
  mayu: "#362622",
  garlicOil: "#fbab29",
  sesameOil: "#c7610d",
  scallionOil: "#79b438",
  chickenFat: "#ffe95a",
  backfat: "#fff0d3",
  shrimpOil: "#f65726",
  gingerOil: "#ffbc1c",
  yuzuOil: "#d8da20",
} satisfies Record<Base["oil"], string>;

export const INK = "#512e28";

const Swatch = ({ broth }: { broth: Base["broth"] }) => (
  <g>
    <path d="M-45-7Q-41 34 0 34T45-7" fill="#fff7df" />
    <path d="M-39 11Q1 32 39 11" fill="none" stroke="#31608a" strokeWidth="5" />
    <ellipse rx="45" ry="21" cy="-7" fill="#fff7df" />
    <ellipse rx="38" ry="15" cy="-6" fill={SOUP[broth]} />
    <path d="M-27-7q4-6 15-6" fill="none" stroke="#fff9bb" strokeWidth="4" />
    <g fill="#ffca55" stroke="none">
      <ellipse cx="12" cy="-9" rx="6" ry="4" />
      <circle cx="23" cy="-4" r="2" />
      <circle cx="-11" cy="1" r="3" />
    </g>
  </g>
);

const Sauce = ({ color }: { color: string }) => (
  <g transform="rotate(-10)">
    <path d="M-44-5Q-39 33 0 33T44-5" fill="#6ba6a2" />
    <ellipse rx="44" ry="25" cy="-6" fill="#fff5da" />
    <ellipse rx="35" ry="17" cy="-4" fill={color} />
    <path
      d="M-26-5Q-23-12-10-12M-2-12H0"
      fill="none"
      stroke="#fff9cd"
      strokeWidth="5"
    />
  </g>
);

const Oil = ({ color }: { color: string }) => (
  <g>
    <path
      d="M-12-30H12V-17C46 6 36 37 19 37H-19C-36 37-46 6-12-17Z"
      fill="#fffcee"
    />
    <rect x="-15" y="-39" width="30" height="13" rx="4" fill="#c47b3a" />
    <path
      d="M-21-5Q0 3 21-5Q36 25 17 31H-17Q-36 25-21-5Z"
      fill={color}
      stroke="none"
    />
    <path d="M-12-11Q-24 0-19 18" fill="none" stroke="#fff" strokeWidth="6" />
    <path d="M2 5Q-12 23 2 23T2 5" fill="#fff5cd" strokeWidth="2" />
  </g>
);

const STRANDS = {
  medium: {
    d: "M-99-9C-80-41 0-22 60-27S113 27 52 24C10 22-121 62-99-9Z",
    width: 13,
  },
  thickCurly: {
    d: "M-90-12Q-79-44-50-25T-1-24 47-28 91-11Q112 39 74 31T18 30-27 28-83 22Q-101 18-90-12Z",
    width: 18,
  },
  wavy: {
    d: "M-98 5C-81-81-25-3 19-25S108-32 99 6C95 61 24 6-8 26S-106 46-98 5Z",
    width: 12,
  },
  flat: { d: "M-98-15C-28-56 46-7 95-28L96 19C46 50-32-3-99 31Z", width: 17 },
  extraThick: { d: "M-91 1Q-91-24-9-33T86-3Q98 35 0 40T-91 1Z", width: 26 },
  pulled: { d: "M-94 15C-76-82 109 92 94-4S-102 99-94 15Z", width: 13 },
  wholeWheat: {
    d: "M-102 1Q-67-35 0-26T101-24Q98 17 31 25T-102 1Z",
    width: 11,
  },
  curly: {
    d: "M-101 18q-12-25 10-28c34 3 6-37 47-18s26-23 59-4Q34-13 51-23t32 8q28 34 3 36C57 18 67 52 38 36S12 51-18 28Q-35 16-58 32T-101 18Z",
    width: 12,
  },
  thick: {
    d: "M-96 0C-83-56 14-4 58-26S120 25 64 28C-6 28-110 68-96 0Z",
    width: 20,
  },
  thin: {
    d: "M-98 5C-89-72 7 3 69-30S108 55 42 21C2-2-106 84-98 5Z",
    width: 8,
  },
};

export const Strands = ({ noodles }: { noodles: Base["noodles"] }) => {
  const { d, width } = STRANDS[noodles];

  return (
    <g fill="none">
      {Array.from({ length: Math.round(66 / width) }, (_, index) => {
        const y = index * width - 33 + width / 2;

        return (
          <g
            key={y}
            transform={`rotate(${y * 0.39}) translate(0 ${y * 0.6}) scale(${1 - index * 0.05} 1)`}
          >
            <path d={d} stroke="#a64d1a" strokeWidth={width + 3} />
            <path
              d={d}
              stroke={noodles === "wholeWheat" ? "#b7773a" : "#ffd26b"}
              strokeWidth={width - 1}
            />
            <path
              d={d}
              stroke={noodles === "wholeWheat" ? "#e4ad64" : "#fff2a1"}
              strokeWidth={width * 0.3}
              transform={`translate(0 ${-width * 0.2})`}
            />
          </g>
        );
      })}
    </g>
  );
};

interface Portion {
  item: Ingredient;
}

const contains = <K extends Ingredient, V>(
  palette: Record<K, V>,
  item: Ingredient
): item is K => Object.hasOwn(palette, item);

const Sample = ({ item }: Portion) => {
  if (contains(SOUP, item)) {
    return <Swatch broth={item} />;
  }

  if (contains(TARE, item)) {
    return <Sauce color={TARE[item]} />;
  }

  if (contains(OIL, item)) {
    return <Oil color={OIL[item]} />;
  }

  if (contains(STRANDS, item)) {
    return (
      <g transform="rotate(-9) scale(.41 .49)">
        <Strands noodles={item} />
      </g>
    );
  }

  const Item = FOOD[item];

  return <Item />;
};

export const IngredientIcon = (portion: Portion) => (
  <svg
    aria-hidden="true"
    viewBox="-56 -44 112 88"
    width="60"
    height="48"
    stroke={INK}
    strokeWidth="4"
    strokeLinejoin="round"
    strokeLinecap="round"
  >
    <Sample {...portion} />
  </svg>
);
