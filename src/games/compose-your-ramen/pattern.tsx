import { useId } from "react";
import type { ReactNode } from "react";

export const DESIGNS = [
  "plain",
  "seigaiha",
  "asanoha",
  "shippo",
  "sakura",
  "yagasuri",
  "ichimatsu",
  "kikko",
  "uroko",
] as const;

export type Design = (typeof DESIGNS)[number];

export interface Finish {
  color: string;
  design: Design;
}

// Switch the printed ink for pale glazes, including custom colours.
export const accent = (color: string, light = "#fff3d4") => {
  const channel = (i: number) => Number.parseInt(color.slice(i, i + 2), 16);

  const lightness =
    channel(1) * 0.299 + channel(3) * 0.587 + channel(5) * 0.114;

  return lightness > 170 ? "#713b43" : light;
};

const Blossom = ({ place, fill }: { place: string; fill: string }) => (
  <g transform={place} fill={fill} stroke="none">
    {[0, 72, 144, 216, 288].map((angle) => (
      <g key={angle} transform={`rotate(${angle})`}>
        <path d="M0 0C-3-2-10-12-2-14L0-11 2-14C10-12 3-2 0 0Z" />
        <path d="M0 0V-6" stroke="#bc5652" strokeWidth="1.25" />
        <circle cy="-6" r="1.1" fill="#bc5652" />
      </g>
    ))}
    <circle r="2.6" fill="#ffc650" />
  </g>
);

// The tile is 48 units wide. The triangular and hexagonal lattices
// repeat after two equilateral triangle heights.
const TILES = {
  seigaiha: ({ color, gold }: Inks) => (
    <>
      {[
        "0 0",
        "48 0",
        "24 12",
        "0 24",
        "48 24",
        "24 36",
        "0 48",
        "48 48",
        "24 60",
      ].map((position) => (
        <g key={position} transform={`translate(${position})`}>
          <path
            fill={color}
            d="M-24 0a24 24 0 0 1 48 0M-17 0a17 17 0 0 1 34 0"
          />
          <path stroke={gold} d="M-10 0a10 10 0 0 1 20 0" />
        </g>
      ))}
    </>
  ),
  asanoha: ({ gold }: Inks) => (
    <>
      <path d="M0 0H48L0 83.14H48ZM0 41.57H48" />
      <path
        stroke={gold}
        d="M0 0L24 13.86 48 0M24 13.86V41.57L0 27.71V0M48 0V27.71L24 41.57M0 83.14L24 69.28 48 83.14M24 69.28V41.57L0 55.43V83.14M48 83.14V55.43L24 41.57"
      />
    </>
  ),
  shippo: ({ gold }: Inks) => (
    <>
      <circle cx="24" cy="24" r="24" />
      <path d="M0 24A24 24 0 0 0 24 0A24 24 0 0 0 48 24A24 24 0 0 0 24 48A24 24 0 0 0 0 24Z" />
      <path
        d="M24 18Q25 23 30 24Q25 25 24 30Q23 25 18 24Q23 23 24 18"
        fill={gold}
        stroke="none"
      />
    </>
  ),
  sakura: ({ ink, gold }: Inks) => (
    <>
      <Blossom place="translate(14 14) rotate(-17)" fill={ink} />
      <Blossom place="translate(36 36) rotate(25) scale(.8)" fill="#ffb5ad" />
      <path
        fill={gold}
        stroke="none"
        d="M32 17Q31 8 40 6Q41 14 32 17M6 39Q11 31 18 38Q12 42 6 39"
      />
      <circle cx="42" cy="18" r="2" fill={ink} stroke="none" />
      <circle cx="19" cy="30" r="1.6" fill={ink} stroke="none" />
    </>
  ),
  yagasuri: ({ ink, gold }: Inks) => (
    <>
      <path
        stroke="none"
        fill={ink}
        d="M1 0L10 7V45L1 38ZM23 0L14 7V45L23 38ZM25 48L34 41V3L25 10ZM47 48L38 41V3L47 10Z"
      />
      <path stroke={gold} strokeWidth="2" d="M12 0V48M36 0V48" />
    </>
  ),
  ichimatsu: ({ ink }: Inks) => (
    <path d="M0 0H24V24H0ZM24 24H48V48H24Z" fill={ink} stroke="none" />
  ),
  kikko: ({ gold }: Inks) => (
    <>
      <path d="M0 0V13.86L24 27.71 48 13.86V0M24 27.71V55.43L0 69.28V83.14M24 55.43L48 69.28V83.14" />
      <path
        stroke={gold}
        d="M6 0V10.39L24 20.78 42 10.39V0M0 20.78L18 31.18V51.96L0 62.35M48 20.78L30 31.18V51.96L48 62.35M6 83.14V72.75L24 62.35 42 72.75V83.14"
      />
    </>
  ),
  uroko: ({ ink, gold }: Inks) => (
    <>
      <path
        stroke="none"
        fill={ink}
        d="M0 41.57L24 0 48 41.57ZM0 41.57L24 83.14H0ZM48 41.57L24 83.14H48Z"
      />
      <path stroke="none" fill={gold} d="M18 27.71L24 17.32 30 27.71Z" />
    </>
  ),
};

interface Inks {
  color: string;
  ink: string;
  gold: string;
}

interface WashiProps extends Finish {
  width: number;
  children: ReactNode;
}

// Centre a repeat on the handle so a narrow chopstick still shows the motif.
export const Washi = ({ color, design, width, children }: WashiProps) => {
  const id = useId();

  if (design === "plain") {
    return <g fill={color}>{children}</g>;
  }

  const Tile = TILES[design];
  const height = ["asanoha", "kikko", "uroko"].includes(design) ? 83.14 : 48;
  const ink = accent(color);
  const gold = ink === "#713b43" ? "#ad571e" : "#f9c966";

  return (
    <g fill={`url(#${id})`}>
      <defs>
        <pattern
          id={id}
          width={width}
          height={(width * height) / 48}
          x={-width / 2}
          patternUnits="userSpaceOnUse"
          viewBox={`0 0 48 ${height}`}
        >
          <rect width="48" height={height} fill={color} stroke="none" />
          <g
            fill="none"
            stroke={ink}
            strokeWidth={width < 26 ? 3.8 : 2.45}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Tile color={color} gold={gold} ink={ink} />
          </g>
        </pattern>
      </defs>
      {children}
    </g>
  );
};
