/**
 * Cute Matcha's screen icons: a 24 × 24 grid at 2px with round caps, drawn
 * in the surrounding text colour.
 */
const GLYPHS = {
  arrow: ["M5 12h14M13 6l6 6-6 6"],
  back: ["M15 18l-6-6 6-6"],
  calendar: [
    "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
    "M4 10h16M8 3v4M16 3v4",
    "M12 13v5M9.5 15.5h5",
  ],
  check: ["M4 12l5 5L20 6"],
  shuffle: [
    "M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2q3 0 5-3m4-6q2-3 5-3h2m-3-3 3 3-3 3",
  ],
  close: ["M6 6l12 12M18 6L6 18"],
  home: ["M4 11l8-7 8 7", "M6 9.5V20h12V9.5", "M10 20v-5h4v5"],
  menu: ["M4 7h16M4 12h16M4 17h16"],
  leaf: ["M5 19c0-8 5-13 14-14-1 9-6 14-14 14z", "M5 19l7-7"],
  players: [
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
    "M3 20a6 6 0 0 1 12 0",
    "M16 4.5a3.5 3.5 0 0 1 0 6.5",
    "M18 14.5a6 6 0 0 1 3 5.5",
  ],
  minus: ["M5 12h14"],
  moon: ["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
  orbit: [
    "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
    "M7.5 13.8c-3.3 2-5.2 3.9-4.6 5 .9 1.5 5.7.1 10.7-2.8s8.3-6.4 7.5-7.9c-.6-1.1-3.3-.7-6.6.7",
  ],
  play: ["M8 5l11 7-11 7z"],
  plus: ["M12 5v14M5 12h14"],
  spin: ["M21 12a9 9 0 1 1-3-6.7", "M21 4v5h-5"],
  stop: ["M7 7h10v10H7z"],
  sun: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8z",
    "M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  ],
} as const;

interface IconProps {
  name: keyof typeof GLYPHS;
  size?: number;
  weight?: number;
}

export const Icon = ({ name, size = 22, weight = 2 }: IconProps) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={weight}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {GLYPHS[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
);
