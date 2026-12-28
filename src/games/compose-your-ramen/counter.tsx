import { useId } from "react";

import type { Tableware } from "./tableware";

const Spoon = ({ color }: { color: string }) => (
  <g transform="translate(63 265) rotate(-13)" strokeWidth="4">
    <path
      d="M-10-113Q0-126 10-113L17-27C66 35 15 77-20 54Q-52 28-17-27Z"
      fill={`color-mix(in oklch, ${color}, black 32%)`}
    />
    <path
      d="M-10-113Q0-126 10-113L17-27C53 24 24 54 0 54S-54 24-17-27Z"
      fill={color}
    />
    <path
      d="M-20 28Q-27 4 0-23Q22-2 23 23Q17 52-10 42"
      fill={`color-mix(in oklch, ${color}, black 22%)`}
      strokeOpacity=".6"
    />
    <path
      d="M-4-103v30M-12 30Q-20 18-11 0"
      fill="none"
      stroke="#fff6de"
      strokeOpacity=".65"
      strokeWidth="6"
    />
  </g>
);

const Chopsticks = ({ color }: { color: string }) => (
  <g transform="translate(540 231) rotate(13)" strokeWidth="3.5">
    <rect
      x="-47"
      y="71"
      width="94"
      height="39"
      rx="16"
      stroke="none"
      fill="#a05732"
      opacity=".3"
    />
    <rect x="-46" y="62" width="92" height="40" rx="16" fill="#fff8d6" />
    <path d="M-33 68v24m66-24v24" stroke="#416089" strokeWidth="5" />
    {[-1, 1].map((side) => (
      <g key={side} transform={`scale(${side} 1) rotate(2)`}>
        <path
          d="M-25-158Q-18-164-11-158L-8 157Q-11 164-15 157Z"
          fill={`color-mix(in oklch, ${color}, black 32%)`}
        />
        <path d="M-25-158Q-18-164-11-158L-10-49H-22Z" fill={color} />
        <path d="M-21-146h6m-6 8h6m-6 8h6" stroke="#ffdf81" strokeWidth="5" />
        <path d="M-18-114v46" stroke="#fff6de" strokeOpacity=".6" />
      </g>
    ))}
  </g>
);

const Tea = () => (
  <g transform="translate(65 41) rotate(-15)" strokeWidth="4">
    <ellipse
      rx="60"
      ry="53"
      cy="20"
      stroke="none"
      fill="#a05732"
      opacity=".3"
    />
    <path d="M-54-9Q-57 60 0 60T54-9" fill="#689598" />
    <ellipse rx="54" ry="46" cy="-9" fill="#fff1cd" />
    <ellipse rx="45" ry="37" cy="-9" fill="#819743" />
    <ellipse rx="39" ry="30" cy="-4" fill="#bcd45a" stroke="none" />
    <path
      d="M-29 1q2 12 21 15m10 0 3-1"
      fill="none"
      stroke="#fff8b6"
      strokeWidth="5"
    />
  </g>
);

/** A wooden counter with a gingham cloth and two lacquered chopsticks. */
export const Counter = ({ tableware }: { tableware: Tableware }) => {
  const cloth = useId();

  return (
    <g>
      <defs>
        <pattern
          id={cloth}
          width="46"
          height="46"
          patternUnits="userSpaceOnUse"
        >
          <rect width="46" height="46" fill="#ffeacd" stroke="none" />
          <path
            d="M0 12h46M12 0v46"
            stroke="#ed7461"
            opacity=".55"
            strokeWidth="23"
            strokeLinecap="butt"
          />
        </pattern>
      </defs>
      <rect width="600" height="430" stroke="none" fill="#ffca88" />
      <path d="M0 87h600M0 201h600M0 322h600" stroke="#e9a162" />
      <path
        d="M40 11q98 25 183 10t143 4 205-7M488 71q44-16 120-7M451 132q57 12 152-1M465 182q80-18 159 3M480 223q49 16 132-2M420 305q60-23 180-9M389 395q105 17 146-3t80-1M252 419h151M538 376l32-2M527 36l46-3"
        stroke="#efac6b"
        fill="none"
        strokeWidth="5"
      />
      <path
        d="M359 54q85-14 145 0M520 112l50-5M488 269l92-6M362 406l86 5M552 344h74"
        stroke="#ffdf9f"
        fill="none"
        strokeWidth="6"
      />
      <g transform="rotate(-17 210 200)">
        <rect
          x="-100"
          y="-58"
          width="333"
          height="640"
          fill={`url(#${cloth})`}
          stroke="#b66448"
        />
        <path
          d="M222-60v600"
          fill="none"
          stroke="#cf5741"
          strokeDasharray="7 7"
        />
      </g>
      <Spoon color={tableware.spoon} />
      <Tea />
      <Chopsticks color={tableware.chopsticks} />
    </g>
  );
};
