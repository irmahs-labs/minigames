import { accent, Washi } from "./pattern";
import type { Finish } from "./pattern";
import type { Tableware } from "./tableware";

const SPOON = "M-10-113Q0-126 10-113L17-27C66 35 15 77-20 54Q-52 28-17-27Z";

const Spoon = ({ color, design }: Finish) => (
  <g transform="translate(63 265) rotate(-13)" strokeWidth="4">
    <path
      d={SPOON}
      transform="translate(4 5)"
      fill="#46261f"
      opacity=".37"
      strokeWidth="7"
    />
    <path d={SPOON} fill="none" stroke="#fff1d2" strokeWidth="7" />
    <path d={SPOON} fill={`color-mix(in oklch, ${color}, black 32%)`} />
    <Washi color={color} design={design} width={26}>
      <path d="M-10-113Q0-126 10-113L17-27C53 24 24 54 0 54S-54 24-17-27Z" />
    </Washi>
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
    {design === "plain" ? null : (
      <path
        d="M-12-33L12-33"
        stroke={accent(color, "#ffcf6a")}
        strokeWidth="3"
      />
    )}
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
    <Washi color={color} design={design} width={17}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1) rotate(2) translate(-18 0)`}>
          <path
            d="M-9-158Q0-164 9-158L10 157Q7 164 3 157Z"
            fill={`color-mix(in oklch, ${color}, black 32%)`}
          />
          <path d="M-9-158Q0-164 9-158L8-49H-6Z" />
          {design === "plain" ? (
            <path d="M-4-143L-2-65" stroke="#fff6de" strokeOpacity=".6" />
          ) : (
            <path
              d="M-6-151H6M-4-57H6"
              stroke={accent(color, "#ffcf6a")}
              strokeWidth="3"
            />
          )}
        </g>
      ))}
    </Washi>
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

const Placemat = ({ color, design }: Finish) => (
  <g transform="rotate(-17 210 200)">
    <Washi color={color} design={design} width={52}>
      <rect x="-100" y="-58" width="333" height="640" stroke={color} />
    </Washi>
    <path d="M225-60v600" stroke={color} strokeWidth="15" />
    <path
      d="M225-60v600"
      stroke={accent(color)}
      strokeWidth="2"
      strokeDasharray="7 7"
    />
  </g>
);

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
