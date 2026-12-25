import type { ReactNode } from "react";

import type { Accidental } from "./scales";

/**
 * Sheet music, drawn: five lines, a treble clef and quarter notes. One unit
 * is a tenth of the space between two lines, and every drawing is `HEIGHT`
 * tall, so notes, clef and lines line up at any size.
 */
const HEIGHT = 92;

/** The lines, top to bottom: high fa, re, ti, sol, mi. */
const LINES = [22, 32, 42, 52, 62];

/** Where the low do sits, on a short line of its own under the staff. */
const LOW_DO_Y = 72;

/** From one note to the next: half a space. */
const NOTE_STEP = 5;

/** The middle line; from here up, a note's stem hangs down. */
const MIDDLE_Y = 42;

const STEM = 32;

const FLAT = "M-14.5 -13V4.5C-9 1.5 -7.5 -4.5 -14.5 -3";

const SIGN_PATHS = {
  flat: FLAT,
  // A flat with a bar through its stem: half as low, as Arabic music writes it
  halfFlat: `${FLAT}M-18 -6.5L-11 -10.5`,
  halfSharp: "M-12 -8V8M-16 -1L-8 -4M-16 4L-8 1",
  natural: "M-15 -9V4L-9.5 2M-9.5 9V-4L-15 -2",
  sharp: "M-14 -8V8M-10.5 -9V7M-16.5 -2L-8 -4.5M-16.5 4.5L-8 2",
} as const;

/** A note resting on its line, still to be played, or floating up to it. */
export type Motion = "float" | "hidden" | "still";

/** One note on the staff, with its sign before it. */
export const StaffNote = ({
  accidental,
  degree,
  motion = "still",
}: {
  accidental: Accidental;
  degree: number;
  motion?: Motion;
}) => {
  const y = LOW_DO_Y - degree * NOTE_STEP;
  const hangs = y <= MIDDLE_Y;

  return (
    <svg
      aria-hidden="true"
      className="staff__note"
      data-motion={motion}
      viewBox={`-22 0 44 ${HEIGHT}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle className="staff__halo" cy={y} r="12" stroke="none" />
      {degree === 0 ? <path d={`M-11 ${y}H11`} strokeWidth="1.2" /> : null}
      <ellipse
        cy={y}
        rx="6.2"
        ry="4.5"
        fill="currentColor"
        stroke="none"
        transform={`rotate(-20 0 ${y})`}
      />
      <path
        d={hangs ? `M-5.4 ${y + 1.5}v${STEM}` : `M5.4 ${y - 1.5}v-${STEM}`}
        strokeWidth="1.6"
      />
      {accidental ? (
        <path
          d={SIGN_PATHS[accidental]}
          strokeWidth="1.5"
          transform={`translate(0 ${y})`}
        />
      ) : null}
    </svg>
  );
};

/** Five lines and a clef, named when there are two sets of them. */
const Lines = ({ name }: { name: string }) => (
  <div className="staff__stave" aria-hidden="true">
    {name ? <span className="staff__name">{name}</span> : null}
    <svg
      className="staff__lines"
      viewBox={`0 0 100 ${HEIGHT}`}
      preserveAspectRatio="none"
      stroke="currentColor"
    >
      {LINES.map((y) => (
        <path key={y} d={`M0 ${y}H100`} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
    <svg
      className="staff__clef"
      viewBox={`-14 0 28 ${HEIGHT}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M0 56C-6 54 -5 45 2 45C10 45 11 54 8 58C4 64 -7 64 -10 56C-13 47 -5 40 0 34C7 27 8 19 5 13C3 9 -2 13 -2 20C-2 27 2 46 4 70C5 79 -5 81 -7 75" />
      <circle cx="-5" cy="75" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  </div>
);

/** One staff, with no name over it. */
const UNNAMED = [""];

/**
 * Sheet music, with `children` as the columns of notes after the clef: one
 * staff, or one over the other for `names`, whose notes sound together.
 */
export const Staff = ({
  children,
  columns = 8,
  names = UNNAMED,
}: {
  children: ReactNode;
  columns?: number;
  names?: readonly string[];
}) => (
  <div className="staff" data-columns={columns} data-staves={names.length}>
    <div className="staff__staves">
      {names.map((name, i) => (
        // oxlint-disable-next-line react/no-array-index-key -- a staff is its place, and both can have one name
        <Lines key={i} name={name} />
      ))}
    </div>
    {children}
  </div>
);
