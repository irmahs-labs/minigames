import { EXTRAS } from "./extras";
import { PROTEINS } from "./proteins";
import type { Topping } from "./ramen";

// Each little drawing is centred on (0, 0), both on the menu and in the soup.
const Egg = ({ marinated = false }: { marinated?: boolean } = {}) => (
  <g transform="rotate(25)">
    <path
      d="M-31 6C-31-16-16-40 0-40S31-16 31 6a31 29 0 0 1-62 0Z"
      fill="#d78a45"
    />
    <path
      d="M-30 8C-30-13-15-35 0-35S30-13 30 8a30 29 0 0 1-60 0Z"
      fill={marinated ? "#ebb378" : "#fffdf0"}
    />
    <circle cy="10" r="20" fill="#ef701e" stroke="#df611c" strokeWidth="2" />
    <circle cy="7" r="17" fill="#ffb32f" stroke="none" />
    <path d="M-11 5q2-6 8-7" fill="none" stroke="#fff4ba" strokeWidth="4" />
    <circle cx="4" cy="-2" r="2" fill="#fff4ba" stroke="none" />
  </g>
);

const Chashu = () => (
  <g transform="rotate(-16)">
    <ellipse rx="46" ry="35" cy="3" fill="#a04d31" />
    <ellipse rx="46" ry="34" cy="-3" fill="#ffd299" />
    <path
      d="M-39-5C-39-33 25-43 38-10 49 17 2 37-27 18-51 2-17-28 15-16 40-6 20 17-4 14-23 12-21-5-3-7 12-9 13 3 2 3"
      fill="none"
      stroke="#ad513b"
      strokeWidth="7"
    />
    <path
      d="M-39-6C-39-34 25-44 38-11 49 16 2 36-27 17-51 1-17-29 15-17 40-7 20 16-4 13-23 11-21-6-3-8 12-10 13 2 2 2"
      fill="none"
      stroke="#e78869"
      strokeWidth="4"
    />
    <path
      d="m-31-28 6 6m5-10 4 5m38 20 6 6m-57 9 6 6m0-7 3 3m40 10 5 5m2-9 6 5"
      stroke="#98452f"
      strokeWidth="3"
    />
  </g>
);

const Nori = () => (
  <g fill="#314c42">
    <rect
      x="-41"
      y="-30"
      width="47"
      height="66"
      rx="3"
      transform="rotate(-21)"
    />
    <rect x="-18" y="-37" width="47" height="70" rx="3" fill="#436253" />
    <rect x="-1" y="-33" width="46" height="66" rx="3" transform="rotate(17)" />
    <path
      d="m-43-10 5 12m-6-23 4 9m26-16v24m7-16v7m24-13-4 16m13-5-5 19m15-21-1 5m-8 27-4 14"
      stroke="#74905e"
    />
  </g>
);

const Scallions = () => (
  <g stroke="#386137">
    {[
      [-25, -15, 28],
      [0, -25, -10],
      [28, -16, 48],
      [-4, -3, 25],
      [28, 8, -20],
      [-32, 10, -30],
      [3, 23, 55],
      [-14, 15, -52],
      [12, 0, -38],
      [31, 22, 10],
    ].map(([x, y, a]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
        <ellipse rx="12" ry="8" cy="3" fill="#4a963f" />
        <ellipse rx="12" ry="8" fill="#ace451" />
        <ellipse rx="6" ry="3" fill="#638e3c" strokeWidth="1.5" />
      </g>
    ))}
  </g>
);

const Naruto = () => (
  <g transform="rotate(-15) scale(1 .82)">
    <path
      d="M-9-35Q0-47 9-35Q24-42 27-28Q42-27 37-12Q51-2 39 7Q46 21 31 24Q30 39 14 35Q5 48-5 37Q-21 45-25 31Q-42 33-37 16Q-52 8-41-4Q-50-17-34-22Q-35-38-20-33Q-16-43-9-35Z"
      fill="#fff9eb"
    />
    <path
      d="M-6 3C-13-12 15-15 14 1 13 21-23 25-25 1-27-28 19-36 27-6Q32 17 13 27"
      fill="none"
      stroke="#ff8098"
      strokeWidth="7"
    />
  </g>
);

const Corn = () => (
  <g fill="#ffca2e" stroke="#aa561a">
    {[
      [-24, -21, -21],
      [2, -26, 20],
      [25, -15, -36],
      [-36, 4, 40],
      [36, 9, 38],
      [-17, 22, 16],
      [11, 24, -15],
      [-12, -1, -17],
      [13, 1, 13],
    ].map(([x, y, a]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M-12-6Q-12-13 7-11Q15-9 10 8Q7 15-7 10Z" />
        <path d="M-6-5l7-1" stroke="#fff391" strokeWidth="5" />
      </g>
    ))}
  </g>
);

const Shiitake = () => (
  <g transform="rotate(18)">
    <path d="M-10 0h18l6 34Q4 40-8 37Z" fill="#ffe1aa" />
    <path d="M-44 4C-44-44 34-56 44-1Q46 22 1 22T-44 4" fill="#a75732" />
    <path d="M-43 4Q-4 24 44-1Q46 22 1 22T-43 4" fill="#ffc375" />
    <path
      d="M-30-24-2-17 14-33 6-14 32-6 3-8-13 6-6-11Z"
      fill="#fff2c2"
      stroke="none"
    />
    <path d="M-35-7q1-6 5-9" fill="none" stroke="#e5955e" strokeWidth="5" />
  </g>
);

const BokChoy = () => (
  <g transform="rotate(-25)" stroke="#365d34">
    <path
      d="M-5 35Q-54 15-43-2Q-53-21-32-24Q-20-45-3-21Q10-42 28-29Q50-27 41-8Q51 16 9 35Z"
      fill="#5fad42"
    />
    <path d="M-37-10q14 1 22 17M28-17 10 1l14-4M-9 13-24-19" fill="none" />
    <path
      d="M-24-15Q0 15-2-12Q-3-27 6-25Q11-18 6 0L27-16Q12 1 11 34Q-3 43-12 34Q-10 8-24-15Z"
      fill="#d9ed86"
    />
    <path d="M-4 31V11" stroke="#fff8bf" strokeWidth="5" />
  </g>
);

export const FOOD = {
  ...PROTEINS,
  ...EXTRAS,
  ajitama: () => <Egg marinated />,
  bokChoy: BokChoy,
  chashu: Chashu,
  corn: Corn,
  egg: Egg,
  naruto: Naruto,
  nori: Nori,
  scallions: Scallions,
  shiitake: Shiitake,
} satisfies Record<Topping, () => React.JSX.Element>;
