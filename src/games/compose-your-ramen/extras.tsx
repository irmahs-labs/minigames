import { Onion } from "./proteins";

const Leaves = ({ color, vein }: { color: string; vein: string }) => (
  <g fill={color}>
    {[-50, 43, 0].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 0 16)`}>
        <path d="M0 29Q-33 10-19-9Q-25-29-8-30Q7-44 17-28Q30-19 18-3Q27 11 0 29Z" />
        <path d="M0 25V-20M0 4-11-8M0-3 10-12" stroke={vein} fill="none" />
      </g>
    ))}
  </g>
);

const Shoots = ({
  stem,
  cap,
  width,
}: {
  stem: string;
  cap: string;
  width: number;
}) => (
  <g>
    {[-40, -20, 0, 20, 40].map((angle) => (
      <g key={angle} transform={`rotate(${angle} 0 27)`}>
        <path d="M0 28V-20" strokeWidth={width + 5} />
        <path d="M0 28V-20" stroke={stem} strokeWidth={width} />
        <ellipse
          rx={width + 2}
          ry={width}
          cy="-22"
          fill={cap}
          strokeWidth="2"
        />
      </g>
    ))}
  </g>
);

const Strips = ({ color, edge }: { color: string; edge: string }) => (
  <g fill={color} transform="rotate(-25)">
    {[-23, -8, 7, 22].map((y) => (
      <g key={y} transform={`translate(0 ${y}) rotate(${y / 3})`}>
        <rect x="-35" y="-8" width="70" height="16" rx="4" />
        <path d="M-25-2h31m8 0h8" stroke={edge} />
      </g>
    ))}
  </g>
);

const Cubes = ({ color, shade }: { color: string; shade: string }) => (
  <g>
    {["0 -19", "-22 8", "17 16"].map((pos) => (
      <g key={pos} transform={`translate(${pos})`}>
        <path d="M-21-9 4-15 21-7V13L-4 19-21 10Z" fill={shade} />
        <path d="M-21-9 4-15 21-7-4 0Z" fill={color} />
        <path d="M-4 0V17" />
      </g>
    ))}
  </g>
);

const Seeds = ({ color, size }: { color: string; size: number }) => (
  <g fill={color} strokeWidth="2">
    {[
      "-18 -24",
      "6 -25",
      "29 -16",
      "-29 -2",
      "-4 -5",
      "16 4",
      "-25 21",
      "-5 19",
      "16 26",
      "35 9",
    ].map((pos, i) => (
      <ellipse
        key={pos}
        rx={size}
        ry={size * 1.5}
        transform={`translate(${pos}) rotate(${i * 73})`}
      />
    ))}
  </g>
);

const Butter = () => (
  <g transform="rotate(-16)">
    <path d="M-35-23H35V17L25 29H-41V-14Z" fill="#eea82a" />
    <path d="M-35-23H35L25 14H-41Z" fill="#fff19c" />
    <path d="M-25-13h34" stroke="white" strokeWidth="6" />
  </g>
);

const Cheese = () => (
  <g transform="rotate(15)">
    <path d="M-40-29H28L40-20V32H-40Z" fill="#ffb632" />
    <path d="M-40-29H28V23H-40Z" fill="#ffda50" />
    <g fill="#e58d21" stroke="none">
      <circle cx="-24" cy="-13" r="7" />
      <circle cx="-8" cy="8" r="8" />
      <circle cx="13" cy="-9" r="6" />
    </g>
  </g>
);

const Gyoza = () => (
  <g transform="rotate(-18)">
    <path
      d="M-46 6Q-42-13-31-13Q-31-24-17-23Q-7-37 3-27Q16-33 25-18Q42-19 45 4Q12 49-46 6Z"
      fill="#ffdf92"
    />
    <path d="m-31-13 9 10m5-20 8 12M3-27 4-13M25-18l-7 11" fill="none" />
    <path d="M-31 6Q0 23 30 6" stroke="#cf7430" strokeWidth="7" fill="none" />
  </g>
);

const Threads = () => (
  <g fill="none" stroke="#b42518" strokeWidth="4">
    {[-47, -20, 15, 37, 59, 80].map((angle) => (
      <path
        key={angle}
        transform={`rotate(${angle})`}
        d="M-39-5C-3 27 15-42 44 0M-37 15Q-22-21 36 11"
      />
    ))}
  </g>
);

export const EXTRAS = {
  spinach: () => <Leaves color="#57993a" vein="#c5db63" />,
  sprouts: () => <Shoots stem="#fff9cd" cap="#f2bc46" width={5} />,
  cabbage: () => <Leaves color="#bada70" vein="#fff1bc" />,
  leek: () => <Strips color="#ace265" edge="#fff3cd" />,
  onion: Onion,
  bamboo: () => <Strips color="#d58a48" edge="#ffe2a3" />,
  enoki: () => <Shoots stem="#fff2b7" cap="#fff9df" width={6} />,
  woodEar: () => <Leaves color="#714731" vein="#a5744f" />,
  shimeji: () => <Shoots stem="#ffe6aa" cap="#ac6846" width={9} />,
  oyster: () => <Leaves color="#d6ab81" vein="#fff4c2" />,
  wakame: () => <Leaves color="#27754f" vein="#6db04e" />,
  kombu: () => <Strips color="#2f6048" edge="#729852" />,
  tofu: () => <Cubes color="#fffced" shade="#f4d197" />,
  friedTofu: () => <Cubes color="#ffce6d" shade="#cc7431" />,
  butter: Butter,
  cheese: Cheese,
  gyoza: Gyoza,
  sesame: () => <Seeds color="#fff1b1" size={4} />,
  friedGarlic: () => <Seeds color="#efac49" size={8} />,
  pickledGinger: () => <Strips color="#ff7d96" edge="#ffe2ba" />,
  chiliThreads: Threads,
  kimchi: () => <Leaves color="#f36a30" vein="#ffd17a" />,
};
