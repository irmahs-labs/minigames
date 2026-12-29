import { memo, useId } from "react";

import type { Base } from "./ramen";

interface Strand {
  width: number;
  color: string;
  curl: number;
  waves: number;
}

const STYLES = {
  thin: { width: 5.5, color: "#fff1bd", curl: 0, waves: 0 },
  medium: { width: 9, color: "#ffda73", curl: 0, waves: 0 },
  thick: { width: 15, color: "#ffbd45", curl: 0, waves: 0 },
  curly: { width: 7, color: "#ffdc65", curl: 6, waves: 9 },
  thickCurly: { width: 14, color: "#ffb53b", curl: 10, waves: 6 },
  wavy: { width: 10, color: "#ffc353", curl: 9, waves: 3 },
  flat: { width: 21, color: "#ffd584", curl: 12, waves: 2.4 },
  extraThick: { width: 26, color: "#fff1c8", curl: 0, waves: 0 },
  pulled: { width: 13, color: "#ffeac1", curl: 13, waves: 1.6 },
  wholeWheat: { width: 9, color: "#cb884a", curl: 3, waves: 3 },
} satisfies Record<Base["noodles"], Strand>;

type Curve = [number, number, number, number, number, number, number, number];

interface Bundle {
  start: Curve;
  end: Curve;
  depth: number;
}

// Each pair of cubic curves guides a layer of noodles over the previous one.
const BUNDLES: Bundle[] = [
  {
    start: [180, 204, 207, 76, 385, 84, 423, 189],
    end: [163, 243, 246, 187, 360, 175, 443, 235],
    depth: 83,
  },
  {
    start: [157, 213, 203, 241, 349, 83, 439, 216],
    end: [211, 277, 297, 272, 390, 171, 431, 248],
    depth: 61,
  },
  {
    start: [170, 239, 239, 354, 406, 297, 442, 206],
    end: [165, 204, 241, 122, 329, 290, 432, 190],
    depth: 92,
  },
  {
    start: [208, 270, 183, 171, 323, 103, 422, 196],
    end: [249, 288, 246, 229, 316, 152, 403, 260],
    depth: 56,
  },
  {
    start: [157, 229, 175, 125, 351, 101, 371, 278],
    end: [198, 268, 219, 187, 291, 197, 308, 303],
    depth: 66,
  },
];

const cubic = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;

  return u ** 3 * a + 3 * u ** 2 * t * b + 3 * u * t ** 2 * c + t ** 3 * d;
};

const strandPath = (
  { start, end }: Bundle,
  row: number,
  { waves, curl }: Strand
) => {
  const point = (i: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7) =>
    start[i] + (end[i] - start[i]) * row;

  const steps = 30 + Math.ceil(waves * 10);
  const points = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;

    const phase =
      2 * Math.PI * (t * waves + row * 0.42) + Math.sin(12 * t + row * 4);

    const x =
      cubic(point(0), point(2), point(4), point(6), t) +
      curl * Math.cos(phase) * 0.63 +
      4 * Math.sin(row * 17 + 5 * t);

    const y =
      cubic(point(1), point(3), point(5), point(7), t) +
      curl * Math.sin(phase) +
      4 * Math.sin(row * 13 + 7 * t);

    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  return `M${points.join(" ")}`;
};

const Mound = ({ noodles }: { noodles: Base["noodles"] }) => {
  const light = useId();
  const surface = useId();
  const style = STYLES[noodles];
  const edge = noodles === "wholeWheat" ? "#744325" : "#b46824";

  return (
    <g className="ramen-drop" fill="none">
      <defs>
        <radialGradient
          id={light}
          gradientUnits="userSpaceOnUse"
          cx="291"
          cy="178"
          r="152"
          gradientTransform="translate(0 41) scale(1 .77)"
        >
          <stop
            offset="0"
            stopColor={`color-mix(in oklch, ${style.color}, #fffde1 23%)`}
          />
          <stop offset=".46" stopColor={style.color} />
          <stop
            offset=".85"
            stopColor={`color-mix(in oklch, ${style.color}, #9b3b0c 14%)`}
          />
          <stop
            offset="1"
            stopColor={`color-mix(in oklch, ${style.color}, #983605 36%)`}
          />
        </radialGradient>
        <clipPath id={surface}>
          <path d="M142 160Q300 18 452 160C454 224 438 239 420 252S406 251 395 267Q373 293 353 291C335 291 333 303 304 299Q260 293 250 288C226 282 215 287 203 270C194 258 174 262 172 242Q148 230 142 160Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${surface})`}>
        <ellipse cx="300" cy="221" rx="137" ry="80" fill={edge} stroke="none" />
        {BUNDLES.map((bundle) => {
          const count = Math.ceil(bundle.depth / style.width);

          return Array.from({ length: count + 1 }, (_, i) => {
            const d = strandPath(bundle, i / count, style);

            const width =
              noodles === "pulled"
                ? style.width + 4 * Math.sin(i * 7)
                : style.width;

            return (
              <g key={d} strokeLinecap={noodles === "flat" ? "butt" : "round"}>
                <path d={d} stroke={edge} strokeWidth={width + 3.2} />
                <path d={d} stroke={`url(#${light})`} strokeWidth={width} />
                <path
                  d={d}
                  transform={`translate(0 ${-width * 0.22})`}
                  stroke="#fffde1"
                  opacity={noodles === "wholeWheat" ? ".36" : ".72"}
                  strokeWidth={width * (noodles === "flat" ? 0.1 : 0.23)}
                  strokeDasharray={
                    noodles === "flat" ? undefined : "38 14 9 23"
                  }
                />
              </g>
            );
          });
        })}
      </g>
      <path
        d="M167 242q6 10 16 10m35 30 12 3m39 12q26 6 47 5m10-1 6-2m49-17 11-8m26-17q9-4 14-13"
        stroke="#fff1a7"
        strokeWidth="3"
      />
    </g>
  );
};

export const NoodleMound = memo(Mound);
