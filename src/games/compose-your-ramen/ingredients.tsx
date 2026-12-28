import type { Broth, Noodles, Topping } from "./ramen";
import { FOOD } from "./toppings";

export const SOUP: Record<Broth, string> = {
  miso: "#e99136",
  shoyu: "#b65422",
  spicy: "#dc3922",
  tonkotsu: "#ffe6b1",
};

export const INK = "#512e28";

const Swatch = ({ broth }: { broth: Broth }) => (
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

const STRANDS = {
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

export const Strands = ({ noodles }: { noodles: Noodles }) => {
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
            <path d={d} stroke="#ffd26b" strokeWidth={width - 1} />
            <path
              d={d}
              stroke="#fff2a1"
              strokeWidth={width * 0.3}
              transform={`translate(0 ${-width * 0.2})`}
            />
          </g>
        );
      })}
    </g>
  );
};

type Portion = { broth: Broth } | { noodles: Noodles } | { topping: Topping };

const Sample = (portion: Portion) => {
  if ("broth" in portion) {
    return <Swatch broth={portion.broth} />;
  }

  if ("noodles" in portion) {
    return (
      <g transform="rotate(-9) scale(.41 .49)">
        <Strands noodles={portion.noodles} />
      </g>
    );
  }

  const Item = FOOD[portion.topping];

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
