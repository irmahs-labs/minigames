/** Small portions that share a shape use the same cuts and different glazes. */
const Slices = ({ meat, edge }: { meat: string; edge: string }) => (
  <g transform="rotate(-16)">
    {[-16, 0, 16].map((y) => (
      <g key={y} transform={`translate(0 ${y})`}>
        <rect x="-39" y="-13" width="78" height="27" rx="14" fill={edge} />
        <rect
          x="-32"
          y="-10"
          width="64"
          height="18"
          rx="10"
          stroke="none"
          fill={meat}
        />
        <path d="M-21-3h14m13 0h5" stroke="#ffe2b8" />
      </g>
    ))}
  </g>
);

const Bits = ({ color }: { color: string }) => (
  <g fill={color}>
    {[
      "-18 -14",
      "4 -22",
      "22 -8",
      "-34 7",
      "-4 0",
      "13 14",
      "-15 21",
      "34 13",
    ].map((pos) => (
      <g key={pos} transform={`translate(${pos})`}>
        <path d="M-14-4Q-4-22 8-11Q19-9 12 4Q13 16-2 12Q-19 10-14-4Z" />
        <path d="M-6-4l4-3" stroke="#ffd28c" />
      </g>
    ))}
  </g>
);

const Belly = () => (
  <g transform="rotate(18)">
    {[-16, 11].map((y) => (
      <g key={y} transform={`translate(0 ${y})`}>
        <path d="M-40-13Q0-3 40-13V15Q0 24-40 15Z" fill="#d37442" />
        <path
          d="M-36 1Q0 9 36 1"
          stroke="#ffdead"
          strokeWidth="9"
          fill="none"
        />
      </g>
    ))}
  </g>
);

const Shrimp = () => (
  <g fill="#ff9772">
    <path d="M39 12Q53-33 0-36C-48-36-53 38-9 35Q6 35 14 22Q-27 4 2-4Q14-5 16 15Z" />
    <path d="M19 11 12 35 31 26 44 38 41 8Z" fill="#ee5631" />
    <path
      d="M28-28 11-2M-3-34 1-7M-30-18-10-5M-36 9-12 5M-18 29-8 15"
      stroke="#fff1cd"
      strokeWidth="7"
    />
  </g>
);

const Crab = () => (
  <g transform="rotate(24)">
    <path
      d="M-24 34V2Q-53-24-14-38L-10-15 15-37Q41-7 11 6L20 34Z"
      fill="#ff6843"
    />
    <path d="M-22 4 12 7 15 23-22 20Z" fill="#fff3cd" />
  </g>
);

const Rings = ({ color }: { color: string }) => (
  <g fill="none">
    {["-17 -12", "20 -7", "-6 15"].map((pos) => (
      <g key={pos} transform={`translate(${pos}) rotate(-25)`}>
        <ellipse rx="25" ry="15" strokeWidth="16" />
        <ellipse rx="25" ry="15" stroke={color} strokeWidth="10" />
      </g>
    ))}
  </g>
);

const Clams = () => (
  <g fill="#bd856b">
    {["translate(-17 -9) rotate(-35)", "translate(15 5) rotate(30)"].map(
      (pos) => (
        <g key={pos} transform={pos}>
          <path d="M0 29Q-49 2-21-23Q2-38 25-16Q43 8 0 29Z" />
          <path d="M0 23-18-7M0 23 0-18M0 23 19-9" stroke="#ffe1ba" />
        </g>
      )
    )}
  </g>
);

const Scallops = () => (
  <g fill="#fff3c9">
    {["-17 -12", "17 11"].map((pos) => (
      <g key={pos} transform={`translate(${pos})`}>
        <rect x="-27" y="-14" width="54" height="37" rx="18" />
        <ellipse rx="27" ry="16" cy="-6" fill="#efb356" />
        <path d="m-15-3 9-10m4 10 9-10m2 12 9-10" stroke="#be723d" />
      </g>
    ))}
  </g>
);

const Kamaboko = () => (
  <g transform="rotate(13)">
    {[-4, 24].map((y) => (
      <g key={y} transform={`translate(0 ${y})`}>
        <path d="M-39 6A39 37 0 0 1 39 6Z" fill="#ff8aa3" />
        <path d="M-29 4A29 26 0 0 1 29 4" fill="#fff9df" stroke="none" />
      </g>
    ))}
  </g>
);

const Yolk = () => (
  <g>
    <circle r="30" fill="#ff881b" />
    <circle cy="-4" r="24" fill="#ffb02d" stroke="none" />
    <path d="M-19-9q4-8 12-10" stroke="#fff8b6" strokeWidth="7" fill="none" />
  </g>
);

const Poached = () => (
  <g>
    <path
      d="M-41 0Q-48-28-17-26Q15-46 31-20Q52-13 40 14Q39 35 6 31Q-42 45-41 0Z"
      fill="#ffffec"
    />
    <g transform="scale(.68)">
      <Yolk />
    </g>
  </g>
);

const Quail = () => (
  <g fill="#fff6d8">
    {["-24 6", "6 -14", "25 13"].map((pos) => (
      <g key={pos} transform={`translate(${pos}) rotate(19)`}>
        <ellipse rx="18" ry="23" />
        <path
          d="M-10 5q0 11 10 11"
          fill="none"
          stroke="#ebc192"
          strokeWidth="5"
        />
      </g>
    ))}
  </g>
);

export const PROTEINS = {
  chickenChashu: () => <Slices meat="#fff2cf" edge="#dca06d" />,
  belly: Belly,
  mince: () => <Bits color="#bc6a45" />,
  beef: () => <Slices meat="#d87463" edge="#853f31" />,
  duckBreast: () => <Slices meat="#ff9b88" edge="#aa5727" />,
  karaage: () => <Bits color="#e59325" />,
  shrimp: Shrimp,
  crab: Crab,
  squid: () => <Rings color="#fff4e6" />,
  clams: Clams,
  scallops: Scallops,
  kamaboko: Kamaboko,
  yolk: Yolk,
  poached: Poached,
  quail: Quail,
};

export const Onion = () => <Rings color="#e2bbf6" />;
