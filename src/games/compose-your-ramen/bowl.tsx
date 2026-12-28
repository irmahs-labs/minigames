import { useId } from "react";

import { Counter } from "./counter";
import { INK, OIL, SOUP, Strands, TARE } from "./ingredients";
import type { Bowl, Topping } from "./ramen";
import { FOOD } from "./toppings";

const Porcelain = () => (
  <g strokeWidth="5">
    <ellipse
      cx="300"
      cy="298"
      rx="202"
      ry="116"
      fill="#8d422f"
      opacity=".27"
      stroke="none"
    />
    <rect x="213" y="338" width="174" height="65" rx="28" fill="#305480" />
    <path d="M92 205C92 462 508 462 508 205Z" fill="#ffefce" />
    <path
      d="M105 266C152 418 448 418 495 266Q301 443 105 266"
      fill="#385e89"
      stroke="none"
    />
    <path
      d="M153 332C222 390 381 390 447 332"
      fill="none"
      stroke="#fff1d2"
      strokeDasharray="2 12"
    />
    <ellipse cx="300" cy="205" rx="208" ry="151" fill="#fffbeb" />
    <ellipse
      cx="300"
      cy="205"
      rx="198"
      ry="141"
      fill="#ffe4c1"
      stroke="#416089"
      strokeWidth="4"
    />
    <ellipse
      cx="300"
      cy="207"
      rx="189"
      ry="133"
      fill="#ebbe92"
      strokeWidth="3"
    />
  </g>
);

const PLACES: [Topping, string][] = [
  ["nori", "translate(231 94) rotate(-23) scale(1.38)"],
  ["shiitake", "translate(339 121) rotate(-25) scale(1.08)"],
  ["chashu", "translate(211 170) rotate(-6) scale(1.28)"],
  ["bokChoy", "translate(165 231) rotate(-20) scale(1.02)"],
  ["egg", "translate(407 176) rotate(-8) scale(1.36)"],
  ["corn", "translate(356 281) scale(.99)"],
  ["naruto", "translate(241 275) scale(1.06)"],
  ["scallions", "translate(293 202) scale(.91)"],
];

/** Keep the starter garnishes in their original places. For larger orders,
 * lay the food out on concentric rings, leaving the edge of the soup visible. */
const arrange = (items: readonly Topping[]): [Topping, string][] => {
  if (items.length <= PLACES.length) {
    const rest = items.filter(
      (item) => !PLACES.some(([name]) => name === item)
    );

    const empty = PLACES.filter(([name]) => !items.includes(name)).toReversed();
    const placed = PLACES.filter(([name]) => items.includes(name));

    for (const [i, item] of rest.entries()) {
      const slot = empty[i];

      if (slot) {
        const [name, place] = slot;
        placed.push([
          item,
          name === "nori" ? "translate(240 118) scale(.9)" : place,
        ]);
      }
    }

    return placed;
  }

  const scale = 2.45 / Math.sqrt(items.length);
  const rings = Math.ceil(Math.sqrt(items.length / 4));
  const places: [Topping, string][] = [];
  let start = 0;

  for (let ring = 1; ring <= rings; ring += 1) {
    const end = Math.round(items.length * (ring / rings) ** 2);
    const radius = (ring - 0.5) / rings;

    for (const [i, item] of items.slice(start, end).entries()) {
      const angle = (2 * Math.PI * i) / (end - start) + ring;
      const x = 300 + 174 * radius * Math.cos(angle);
      const y = 212 + 119 * radius * Math.sin(angle);
      places.push([item, `translate(${x} ${y}) scale(${scale})`]);
    }

    start = end;
  }

  return places;
};

const Garnish = ({
  item,
  place,
  double,
}: {
  item: Topping;
  place: string;
  double: boolean;
}) => {
  const Drawing = FOOD[item];

  return (
    <g transform={place}>
      <g className="ramen-drop">
        {double && item === "egg" ? (
          <g transform="translate(-30 44) rotate(30)">
            <Drawing />
          </g>
        ) : null}
        {double && item === "chashu" ? (
          <g transform="translate(-10 28) rotate(18)">
            <Drawing />
          </g>
        ) : null}
        <Drawing />
      </g>
    </g>
  );
};

const Sparkles = () => (
  <g fill="#fff9ce" stroke="#c97121" strokeWidth="2">
    {["120 101", "443 46", "480 86", "107 335", "424 372"].map((pos, i) => (
      <path
        key={pos}
        transform={`translate(${pos}) scale(${i % 2 ? 1 : 0.65})`}
        d="M0-21Q2-2 15 0Q2 2 0 21Q-2 2-15 0Q-2-2 0-21Z"
      />
    ))}
  </g>
);

export const RamenBowl = ({ bowl, label }: { bowl: Bowl; label: string }) => {
  const soup = useId();

  return (
    <svg
      aria-label={label}
      viewBox="0 0 600 430"
      className="ramen-scene"
      stroke={INK}
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Counter />
      <Porcelain />
      <defs>
        <clipPath id={soup}>
          <ellipse cx="300" cy="214" rx="187" ry="124" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${soup})`}>
        <rect x="110" y="89" width="380" height="250" fill={SOUP[bowl.broth]} />
        <rect
          x="110"
          y="89"
          width="380"
          height="250"
          fill={TARE[bowl.tare]}
          opacity=".42"
        />
        <ellipse
          cx="300"
          cy="219"
          rx="180"
          ry="117"
          stroke={OIL[bowl.oil]}
          strokeWidth="6"
          fill="none"
          opacity=".75"
        />
        <path
          d="M134 207q10-43 50-67M179 283l13 9M449 262q8-11 12-29M315 324l22-3"
          stroke="#fff2a3"
          fill="none"
          strokeWidth="5"
        />
        {[
          "147 189",
          "186 136",
          "213 300",
          "248 315",
          "393 292",
          "453 185",
          "458 201",
          "429 169",
          "326 108",
          "160 260",
          "286 304",
          "373 142",
        ].map((pos, i) => (
          <circle
            key={pos}
            transform={`translate(${pos})`}
            r={3 + (i % 4) * 2}
            fill={OIL[bowl.oil]}
            stroke="#ffde6f"
            strokeWidth="2"
          />
        ))}
        <g key={bowl.noodles} className="ramen-drop">
          {[
            "translate(229 197) rotate(35)",
            "translate(363 222) rotate(-38)",
            "translate(291 259) rotate(10)",
            "translate(284 159) rotate(-12)",
          ].map((transform) => (
            <g key={transform} transform={transform}>
              <Strands noodles={bowl.noodles} />
            </g>
          ))}
        </g>
      </g>
      {arrange(bowl.toppings).map(([item, place]) => (
        <Garnish
          key={item}
          item={item}
          place={place}
          double={bowl.toppings.length <= PLACES.length}
        />
      ))}
      <Sparkles />
      <g fill="none" stroke="#fffdf3" strokeWidth="9">
        {[251, 302, 353].map((x) => (
          <path
            key={x}
            className="ramen-steam"
            d={`M${x} 94c27-33-26-41-3-69`}
          />
        ))}
      </g>
    </svg>
  );
};

export const Chef = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 80 80"
    width="60"
    height="60"
    stroke={INK}
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 74Q12 56 40 56T60 74" fill="#e5543a" />
    <path
      d="M11 33Q4 4 14 8L30 18Q41 15 50 18L66 8Q76 4 69 33C88 75-8 75 11 33Z"
      fill="#fff7e2"
    />
    <path d="M31 19Q20 38 12 33Q6 1 17 11Z" fill="#f3a347" stroke="none" />
    <path d="M53 22l13-8-2 14" fill="#ffa783" stroke="none" />
    <path
      d="M22 39q4-6 8 0m20 0q4-6 8 0M33 46q3 6 7 0 4 6 7 0M39 44h2M4 44l10 1M5 53l10-3m50-5 10-1m-10 6 10 3"
      fill="none"
    />
    <path d="M23 47h3m28 0h3" stroke="#ff9e7d" strokeWidth="6" />
    <circle cx="40" cy="67" r="6" fill="#ffc933" />
  </svg>
);
