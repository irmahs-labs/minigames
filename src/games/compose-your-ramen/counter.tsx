import { useId } from "react";

import { accent, Motif } from "./pattern";
import type { Finish, Tableware } from "./tableware";

const Spoon = ({ color, design }: Finish) => (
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
      d={
        design === "plain"
          ? "M-4-103v30M-12 30Q-20 18-11 0"
          : "M-12 30Q-20 18-11 0"
      }
      fill="none"
      stroke="#fff6de"
      strokeOpacity=".65"
      strokeWidth="6"
    />
    {design === "stripes" ? (
      <path
        d="M-9-98h18m-18 10h18m-19 10h20M-12-47h24m-24 9h24"
        stroke={accent(color)}
        strokeWidth="5"
      />
    ) : null}
    {design !== "plain" && design !== "stripes" ? (
      <>
        {[-99, -74, -49].map((y) => (
          <Motif
            key={y}
            color={color}
            design={design}
            transform={`translate(0 ${y}) scale(.83)`}
          />
        ))}
        <Motif
          color={color}
          design={design}
          transform="translate(4 13) scale(1.3)"
        />
      </>
    ) : null}
  </g>
);

const Chopsticks = ({ color, design }: Finish) => (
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
    <path d="M-33 68v24m66-24v24" stroke={color} strokeWidth="5" />
    {[-1, 1].map((side) => (
      <g key={side} transform={`scale(${side} 1) rotate(2)`}>
        <path
          d="M-25-158Q-18-164-11-158L-8 157Q-11 164-15 157Z"
          fill={`color-mix(in oklch, ${color}, black 32%)`}
        />
        <path d="M-25-158Q-18-164-11-158L-10-49H-22Z" fill={color} />
        {design === "stripes" ? (
          <path
            d="M-21-146h6m-6 8h6m-6 8h6"
            stroke={accent(color, "#ffdf81")}
            strokeWidth="5"
          />
        ) : null}
        {design === "plain" || design === "stripes" ? (
          <path d="M-18-114v46" stroke="#fff6de" strokeOpacity=".6" />
        ) : (
          [-145, -125, -105, -85, -65].map((y) => (
            <Motif
              key={y}
              color={color}
              design={design}
              transform={`translate(${-16 + (y + 50) * 0.02} ${y}) scale(.52)`}
            />
          ))
        )}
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

const Fabric = ({ color, design }: Tableware["placemat"]) => {
  if (design === "gingham" || design === "stripes") {
    return (
      <>
        <rect width="48" height="48" fill={accent(color, "#ffeacd")} />
        <path
          d={design === "gingham" ? "M0 12h48M12 0v48" : "M12 0v48"}
          stroke={color}
          strokeOpacity=".54"
          strokeWidth="24"
          strokeLinecap="butt"
        />
      </>
    );
  }

  return (
    <>
      <rect width="48" height="48" fill={color} />
      {design === "waves" ? (
        <g fill="none" stroke={accent(color)} strokeWidth="2">
          {[
            "0 0",
            "24 12",
            "0 24",
            "48 24",
            "24 36",
            "0 48",
            "48 48",
            "24 60",
          ].map((position) => (
            <path
              key={position}
              transform={`translate(${position})`}
              fill={color}
              d="M-24 0a24 24 0 0 1 48 0M-18 0a18 18 0 0 1 36 0M-12 0a12 12 0 0 1 24 0M-6 0a6 6 0 0 1 12 0"
            />
          ))}
        </g>
      ) : null}
      {design !== "waves" && design !== "plain" ? (
        <>
          <Motif design={design} color={color} transform="translate(12 12)" />
          <Motif
            design={design}
            color={color}
            transform="translate(36 36) rotate(24) scale(.8)"
          />
        </>
      ) : null}
    </>
  );
};

const Placemat = ({ color, design }: Tableware["placemat"]) => {
  const cloth = useId();

  const seam =
    design === "gingham" || design === "stripes" ? color : accent(color);

  return (
    <g>
      <defs>
        <pattern
          id={cloth}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
          stroke="none"
        >
          <Fabric color={color} design={design} />
        </pattern>
      </defs>
      <g transform="rotate(-17 210 200)">
        <rect
          x="-100"
          y="-58"
          width="333"
          height="640"
          fill={`url(#${cloth})`}
          stroke={seam}
        />
        <path d="M222-60v600" fill="none" stroke={seam} strokeDasharray="7 7" />
      </g>
    </g>
  );
};

export const Counter = ({ tableware }: { tableware: Tableware }) => (
  <g>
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
    <Placemat {...tableware.placemat} />
    <Spoon {...tableware.spoon} />
    <Tea />
    <Chopsticks {...tableware.chopsticks} />
  </g>
);
