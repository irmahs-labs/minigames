import type { ReactNode } from "react";

/**
 * Each component drawn on a little screen, 160 × 120, in the theme's role
 * colours: the component in ink, lime and yellow, the page around it in
 * faint lines, so it is clear which part is the one to spot.
 */

const INK = "var(--text)";
const FAINT = "var(--accent-soft)";
const SURFACE = "var(--panel)";
const PAPER = "var(--raised)";
const LIT = "var(--selected)";
const POP = "var(--pop)";

/** Marks drawn on a lime or a yellow fill, dark in both themes. */
const ON_LIT = "var(--on-selected)";
const ON_POP = "var(--on-pop)";

/** The dimming behind a dialog, as the site's own: near-black in both themes. */
const SCRIM = "rgb(15 20 17)";

interface LinesProps {
  x: number;
  y: number;
  width: number;
  count: number;
  gap?: number;
}

/** Faint lines of text, the last one shorter. */
const Lines = ({ x, y, width, count, gap = 9 }: LinesProps) => (
  <g fill={FAINT}>
    {Array.from({ length: count }, (_, i) => (
      <rect
        key={y + i * gap}
        x={x}
        y={y + i * gap}
        width={i === count - 1 ? width * 0.6 : width}
        height={4}
        rx={2}
      />
    ))}
  </g>
);

/** The page behind: a top bar and lines of text. */
const Page = () => (
  <g>
    <rect width={160} height={16} fill={FAINT} opacity={0.6} />
    <Lines x={12} y={28} width={136} count={9} />
  </g>
);

/** The page dimmed behind something on top of it. */
const Dim = () => <rect width={160} height={120} fill={SCRIM} opacity={0.35} />;

interface BoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  fill?: string;
}

/** A surface with an ink outline. */
const Box = ({ x, y, width, height, rx = 6, fill = SURFACE }: BoxProps) => (
  <rect
    x={x}
    y={y}
    width={width}
    height={height}
    rx={rx}
    fill={fill}
    stroke={INK}
    strokeWidth={1.5}
  />
);

/** A short stroke in ink: a tick, a chevron, a cross. */
interface StrokeProps {
  d: string;
  width?: number;
  color?: string;
}

const Stroke = ({ d, width = 1.6, color = INK }: StrokeProps) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** A five-pointed star's corners, from the top, clockwise. */
const starPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 11 }, (_, i) => {
    const angle = ((-90 + 36 * i) * Math.PI) / 180;
    const reach = i % 2 === 0 ? r : r * 0.45;

    return `${(cx + reach * Math.cos(angle)).toFixed(1)},${(cy + reach * Math.sin(angle)).toFixed(1)}`;
  });

const STARS = [32, 56, 80, 104, 128];

const bottomSheet = () => (
  <>
    <Page />
    <Dim />
    <Box x={0} y={60} width={160} height={72} rx={14} />
    <rect x={68} y={67} width={24} height={4} rx={2} fill={INK} />
    <Lines x={16} y={82} width={112} count={3} />
  </>
);

const drawer = () => (
  <>
    <Page />
    <Dim />
    <Box x={-10} y={-2} width={96} height={124} rx={10} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect
        key={i}
        x={10}
        y={16 + i * 16}
        width={56}
        height={6}
        rx={3}
        fill={i === 0 ? LIT : FAINT}
      />
    ))}
  </>
);

const modalDialog = () => (
  <>
    <Page />
    <Dim />
    <Box x={28} y={26} width={104} height={68} rx={8} />
    <rect x={38} y={36} width={56} height={6} rx={3} fill={INK} />
    <Stroke d="M119 35l6 6M125 35l-6 6" />
    <Lines x={38} y={50} width={84} count={2} />
    <Box x={58} y={74} width={30} height={12} rx={6} fill={PAPER} />
    <Box x={94} y={74} width={30} height={12} rx={6} fill={POP} />
  </>
);

const toast = () => (
  <>
    <Page />
    <rect x={34} y={92} width={92} height={18} rx={9} fill={INK} />
    <circle cx={46} cy={101} r={4} fill={LIT} />
    <rect x={56} y={99} width={56} height={4} rx={2} fill={PAPER} />
  </>
);

const megaMenu = () => (
  <>
    <rect width={160} height={18} fill={FAINT} opacity={0.6} />
    <rect x={12} y={7} width={20} height={4} rx={2} fill={INK} />
    <rect x={40} y={7} width={20} height={4} rx={2} fill={INK} />
    <rect x={38} y={14} width={24} height={3} rx={1.5} fill={LIT} />
    <rect x={68} y={7} width={20} height={4} rx={2} fill={INK} />
    <Lines x={12} y={98} width={136} count={2} />
    <Box x={6} y={20} width={148} height={72} rx={6} />
    {[16, 64, 112].map((x) => (
      <g key={x}>
        <rect x={x} y={30} width={30} height={5} rx={2.5} fill={INK} />
        <Lines x={x} y={42} width={34} count={4} gap={10} />
      </g>
    ))}
  </>
);

const popover = () => (
  <>
    <Page />
    <Box x={22} y={84} width={40} height={14} rx={7} fill={LIT} />
    <Box x={30} y={30} width={92} height={44} rx={6} />
    <path
      d="M38 73L44 80L50 73"
      fill={SURFACE}
      stroke={INK}
      strokeWidth={1.5}
    />
    <rect x={38.8} y={71} width={10.4} height={2.6} fill={SURFACE} />
    <Lines x={40} y={40} width={70} count={2} />
    <Box x={92} y={58} width={22} height={9} rx={4.5} fill={POP} />
  </>
);

const tooltip = () => (
  <>
    <Page />
    <circle cx={80} cy={88} r={8} fill={PAPER} stroke={INK} strokeWidth={1.5} />
    <rect x={79} y={86} width={2} height={6} fill={INK} />
    <circle cx={80} cy={83.5} r={1.2} fill={INK} />
    <rect x={52} y={56} width={56} height={16} rx={4} fill={INK} />
    <path d="M76 71.5L80 77L84 71.5Z" fill={INK} />
    <rect x={60} y={62} width={40} height={4} rx={2} fill={PAPER} />
  </>
);

const hamburgerMenu = () => (
  <>
    <rect width={160} height={26} fill={SURFACE} />
    <Stroke d="M0 26H160" width={1.5} />
    <Box x={6} y={4} width={22} height={18} rx={5} fill={LIT} />
    <Stroke d="M11 9H23M11 13H23M11 17H23" width={2} color={ON_LIT} />
    <rect x={36} y={11} width={30} height={4} rx={2} fill={INK} />
    <Lines x={12} y={40} width={136} count={8} />
  </>
);

const kebabMenu = () => (
  <>
    <Page />
    <Box x={18} y={30} width={124} height={64} rx={8} />
    <rect x={28} y={40} width={60} height={5} rx={2.5} fill={INK} />
    <Lines x={28} y={54} width={84} count={3} />
    <circle cx={128} cy={44} r={8} fill={LIT} stroke={INK} strokeWidth={1.2} />
    {[39.5, 44, 48.5].map((cy) => (
      <circle key={cy} cx={128} cy={cy} r={1.6} fill={ON_LIT} />
    ))}
  </>
);

const accordion = () => (
  <>
    <Box x={16} y={12} width={128} height={18} rx={5} />
    <rect x={24} y={19} width={50} height={4} rx={2} fill={INK} />
    <Stroke d="M128 19l4 4l4-4" />
    <Box x={16} y={34} width={128} height={52} rx={5} />
    <rect x={24} y={41} width={60} height={4} rx={2} fill={INK} />
    <Stroke d="M128 45l4-4l4 4" />
    <Stroke d="M16 52H144" width={1} />
    <Lines x={24} y={59} width={100} count={3} />
    <Box x={16} y={90} width={128} height={18} rx={5} />
    <rect x={24} y={97} width={44} height={4} rx={2} fill={INK} />
    <Stroke d="M128 97l4 4l4-4" />
  </>
);

const stepper = () => (
  <>
    <rect x={24} y={32.5} width={112} height={3} fill={FAINT} />
    <rect x={24} y={32.5} width={74} height={3} fill={LIT} />
    {[24, 61].map((cx) => (
      <g key={cx}>
        <circle
          cx={cx}
          cy={34}
          r={9}
          fill={LIT}
          stroke={INK}
          strokeWidth={1.5}
        />
        <Stroke d={`M${cx - 4} 34l3 3l5-6`} width={1.8} color={ON_LIT} />
      </g>
    ))}
    <circle cx={98} cy={34} r={9} fill={PAPER} stroke={INK} strokeWidth={2.2} />
    <text x={98} y={37} textAnchor="middle" fill={INK}>
      3
    </text>
    <circle
      cx={135}
      cy={34}
      r={9}
      fill={PAPER}
      stroke={FAINT}
      strokeWidth={1.5}
    />
    {[24, 61, 98, 135].map((cx) => (
      <rect
        key={cx}
        x={cx - 12}
        y={50}
        width={24}
        height={4}
        rx={2}
        fill={FAINT}
      />
    ))}
    <Box x={20} y={64} width={120} height={14} rx={4} fill={PAPER} />
    <Box x={20} y={84} width={120} height={14} rx={4} fill={PAPER} />
    <Box x={104} y={104} width={36} height={11} rx={5.5} fill={POP} />
  </>
);

const segmentedControl = () => (
  <>
    <rect x={16} y={22} width={64} height={6} rx={3} fill={INK} />
    <rect
      x={16}
      y={46}
      width={128}
      height={24}
      rx={12}
      fill={PAPER}
      stroke={INK}
      strokeWidth={1.5}
    />
    <rect
      x={18.5}
      y={48.5}
      width={41}
      height={19}
      rx={9.5}
      fill={LIT}
      stroke={INK}
      strokeWidth={1}
    />
    <Stroke d="M102 50V66" width={1} />
    <rect x={28} y={56} width={22} height={4} rx={2} fill={ON_LIT} />
    <rect x={70} y={56} width={22} height={4} rx={2} fill={FAINT} />
    <rect x={112} y={56} width={22} height={4} rx={2} fill={FAINT} />
    <Lines x={16} y={86} width={128} count={3} />
  </>
);

const toggleSwitch = () => (
  <>
    {[24, 56, 88].map((y, i) => (
      <g key={y}>
        <rect
          x={16}
          y={y + 2}
          width={70}
          height={4}
          rx={2}
          fill={i === 0 ? INK : FAINT}
        />
        <rect
          x={110}
          y={y - 4}
          width={32}
          height={16}
          rx={8}
          fill={i === 1 ? PAPER : LIT}
          stroke={INK}
          strokeWidth={1.5}
        />
        <circle
          cx={i === 1 ? 118 : 134}
          cy={y + 4}
          r={6}
          fill={PAPER}
          stroke={INK}
          strokeWidth={1.5}
        />
        {i < 2 ? (
          <rect x={16} y={y + 18} width={128} height={1} fill={FAINT} />
        ) : null}
      </g>
    ))}
  </>
);

const carousel = () => (
  <>
    <rect
      x={-30}
      y={24}
      width={44}
      height={60}
      rx={6}
      fill={FAINT}
      opacity={0.6}
    />
    <rect
      x={146}
      y={24}
      width={44}
      height={60}
      rx={6}
      fill={FAINT}
      opacity={0.6}
    />
    <Box x={26} y={16} width={108} height={72} rx={8} />
    <path d="M34 82L60 54L78 72L90 62L126 82Z" fill={FAINT} />
    <circle cx={112} cy={34} r={7} fill={POP} />
    <circle cx={26} cy={52} r={8} fill={PAPER} stroke={INK} strokeWidth={1.5} />
    <Stroke d="M28 48l-4 4l4 4" />
    <circle
      cx={134}
      cy={52}
      r={8}
      fill={PAPER}
      stroke={INK}
      strokeWidth={1.5}
    />
    <Stroke d="M132 48l4 4l-4 4" />
    {[68, 80, 92].map((cx) => (
      <circle key={cx} cx={cx} cy={102} r={3} fill={cx === 80 ? INK : FAINT} />
    ))}
  </>
);

const rangeSlider = () => (
  <>
    <rect x={20} y={26} width={60} height={5} rx={2.5} fill={INK} />
    <rect x={20} y={58} width={120} height={4} rx={2} fill={FAINT} />
    <rect
      x={50}
      y={57}
      width={60}
      height={6}
      rx={3}
      fill={LIT}
      stroke={INK}
      strokeWidth={1}
    />
    {[50, 110].map((cx) => (
      <g key={cx}>
        <circle
          cx={cx}
          cy={60}
          r={8}
          fill={PAPER}
          stroke={INK}
          strokeWidth={2}
        />
        <Box x={cx - 11} y={76} width={22} height={11} rx={3} fill={PAPER} />
        <rect x={cx - 6} y={80} width={12} height={3} rx={1.5} fill={INK} />
      </g>
    ))}
  </>
);

const chips = () => (
  <>
    <rect x={16} y={16} width={60} height={6} rx={3} fill={INK} />
    {[
      [16, 34, 40],
      [62, 34, 34],
      [102, 34, 42],
      [74, 58, 36],
    ].map(([x = 0, y = 0, width = 0]) => (
      <g key={`${x}-${y}`}>
        <Box x={x} y={y} width={width} height={16} rx={8} fill={PAPER} />
        <rect
          x={x + 8}
          y={y + 6}
          width={width - 16}
          height={4}
          rx={2}
          fill={INK}
        />
      </g>
    ))}
    <Box x={16} y={58} width={52} height={16} rx={8} fill={LIT} />
    <rect x={24} y={64} width={26} height={4} rx={2} fill={ON_LIT} />
    <Stroke d="M55 63l6 6M61 63l-6 6" width={1.4} color={ON_LIT} />
    <Lines x={16} y={90} width={128} count={3} />
  </>
);

const breadcrumbs = () => (
  <>
    <rect
      x={8}
      y={11}
      width={118}
      height={18}
      rx={5}
      fill={LIT}
      opacity={0.55}
    />
    <rect
      x={14}
      y={18}
      width={20}
      height={5}
      rx={2.5}
      fill={INK}
      opacity={0.6}
    />
    <Stroke d="M39 17.5l3 3l-3 3" width={1.3} />
    <rect
      x={48}
      y={18}
      width={26}
      height={5}
      rx={2.5}
      fill={INK}
      opacity={0.6}
    />
    <Stroke d="M79 17.5l3 3l-3 3" width={1.3} />
    <rect x={88} y={18} width={32} height={5} rx={2.5} fill={INK} />
    <rect x={14} y={40} width={80} height={8} rx={4} fill={INK} />
    <Lines x={14} y={58} width={130} count={6} />
  </>
);

const skeletonScreen = () => (
  <g fill={FAINT} opacity={0.75}>
    <circle cx={26} cy={24} r={10} />
    <rect x={42} y={18} width={70} height={6} rx={3} />
    <rect x={42} y={28} width={46} height={5} rx={2.5} />
    <rect x={16} y={44} width={128} height={36} rx={6} />
    <rect x={16} y={88} width={128} height={5} rx={2.5} />
    <rect x={16} y={98} width={110} height={5} rx={2.5} />
    <rect x={16} y={108} width={80} height={5} rx={2.5} />
  </g>
);

const pagination = () => (
  <>
    <Lines x={16} y={12} width={128} count={6} gap={11} />
    {[
      [34, "1"],
      [52, "2"],
      [70, "3"],
      [106, "9"],
    ].map(([x = 0, label = ""]) => (
      <g key={label}>
        <Box
          x={Number(x)}
          y={88}
          width={14}
          height={14}
          rx={3}
          fill={label === "2" ? LIT : PAPER}
        />
        <text
          x={Number(x) + 7}
          y={98}
          textAnchor="middle"
          fill={label === "2" ? ON_LIT : INK}
        >
          {label}
        </text>
      </g>
    ))}
    <text x={95} y={98} textAnchor="middle" fill={INK}>
      …
    </text>
    <Stroke d="M25 91l-4 4l4 4" />
    <Stroke d="M127 91l4 4l-4 4" />
  </>
);

const badge = () => (
  <>
    <rect width={160} height={16} fill={FAINT} opacity={0.6} />
    <path
      d="M62 78V62a12 12 0 0 1 24 0V78l5 5H57Z"
      fill={PAPER}
      stroke={INK}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <circle cx={74} cy={88} r={3.5} fill={INK} />
    <circle
      cx={88}
      cy={50}
      r={10}
      fill="var(--danger)"
      stroke={INK}
      strokeWidth={1.5}
    />
    <text x={88} y={53.5} textAnchor="middle" fill={ON_POP}>
      3
    </text>
  </>
);

const emptyState = () => (
  <>
    <rect width={160} height={16} fill={FAINT} opacity={0.6} />
    <Box x={58} y={44} width={44} height={28} rx={3} fill={PAPER} />
    <Stroke d="M58 44l-8-8M102 44l8-8" width={1.5} />
    <rect x={50} y={80} width={60} height={6} rx={3} fill={INK} />
    <rect x={56} y={91} width={48} height={4} rx={2} fill={FAINT} />
    <Box x={60} y={100} width={40} height={12} rx={6} fill={POP} />
  </>
);

const tabs = () => (
  <>
    <rect x={16} y={18} width={30} height={5} rx={2.5} fill={INK} />
    <rect x={58} y={18} width={30} height={5} rx={2.5} fill={FAINT} />
    <rect x={100} y={18} width={30} height={5} rx={2.5} fill={FAINT} />
    <Stroke d="M8 32H152" width={1} />
    <rect
      x={12}
      y={29}
      width={38}
      height={4}
      rx={2}
      fill={LIT}
      stroke={INK}
      strokeWidth={1}
    />
    <Box x={8} y={40} width={144} height={72} rx={6} />
    <Lines x={18} y={52} width={120} count={5} />
  </>
);

const dropdown = () => (
  <>
    <rect x={30} y={10} width={40} height={4} rx={2} fill={FAINT} />
    <Box x={30} y={20} width={100} height={18} rx={5} fill={PAPER} />
    <rect x={38} y={27} width={46} height={4} rx={2} fill={INK} />
    <Stroke d="M114 27l4 4l4-4" />
    <Box x={30} y={42} width={100} height={68} rx={5} />
    <rect x={32} y={60} width={96} height={15} fill={LIT} />
    {[50, 66, 82, 98].map((y) => (
      <rect
        key={y}
        x={38}
        y={y}
        width={50}
        height={4}
        rx={2}
        fill={y === 66 ? ON_LIT : INK}
      />
    ))}
  </>
);

const checkbox = () => (
  <>
    {[24, 46, 68, 90].map((y, i) => (
      <g key={y}>
        <rect
          x={20}
          y={y - 6}
          width={12}
          height={12}
          rx={2.5}
          fill={i % 2 === 0 ? LIT : PAPER}
          stroke={INK}
          strokeWidth={1.5}
        />
        {i % 2 === 0 ? (
          <Stroke d={`M23 ${y}l2.5 2.5l4.5-5`} width={1.8} color={ON_LIT} />
        ) : null}
        <rect x={40} y={y - 2} width={80} height={4} rx={2} fill={FAINT} />
      </g>
    ))}
  </>
);

const radioButtons = () => (
  <>
    {[24, 46, 68, 90].map((y, i) => (
      <g key={y}>
        <circle
          cx={26}
          cy={y}
          r={6}
          fill={i === 1 ? LIT : PAPER}
          stroke={INK}
          strokeWidth={1.5}
        />
        {i === 1 ? <circle cx={26} cy={y} r={2.6} fill={ON_LIT} /> : null}
        <rect x={40} y={y - 2} width={80} height={4} rx={2} fill={FAINT} />
      </g>
    ))}
  </>
);

const progressBar = () => (
  <>
    <Box x={20} y={26} width={16} height={20} rx={2} fill={PAPER} />
    <rect x={44} y={30} width={60} height={5} rx={2.5} fill={INK} />
    <text x={140} y={40} textAnchor="end" fill={INK}>
      65%
    </text>
    <Box x={20} y={56} width={120} height={12} rx={6} fill={PAPER} />
    <rect x={22} y={58} width={76} height={8} rx={4} fill={LIT} />
    <Lines x={20} y={86} width={120} count={3} />
  </>
);

const spinner = () => (
  <>
    <g opacity={0.4}>
      <Page />
    </g>
    <circle cx={80} cy={60} r={16} fill="none" stroke={FAINT} strokeWidth={5} />
    <path
      d="M80 44A16 16 0 1 1 64 60"
      fill="none"
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
    />
  </>
);

const avatar = () => (
  <>
    {[58, 80, 102].map((cx) => (
      <g key={cx}>
        <circle
          cx={cx}
          cy={48}
          r={16}
          fill={LIT}
          stroke={INK}
          strokeWidth={1.5}
        />
        <circle cx={cx} cy={44} r={5} fill={PAPER} />
        <path d={`M${cx - 9} 60a9 8 0 0 1 18 0Z`} fill={PAPER} />
      </g>
    ))}
    <rect x={48} y={76} width={64} height={5} rx={2.5} fill={INK} />
    <rect x={56} y={87} width={48} height={4} rx={2} fill={FAINT} />
  </>
);

const card = () => (
  <>
    <Box x={34} y={10} width={92} height={100} rx={8} />
    <rect x={38} y={14} width={84} height={32} rx={5} fill={FAINT} />
    <circle cx={108} cy={24} r={5} fill={POP} />
    <rect x={42} y={54} width={56} height={6} rx={3} fill={INK} />
    <Lines x={42} y={66} width={74} count={2} />
    <Box x={42} y={88} width={36} height={12} rx={6} fill={POP} />
  </>
);

const fab = () => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <circle cx={22} cy={18 + i * 20} r={6} fill={FAINT} />
        <rect
          x={34}
          y={14 + i * 20}
          width={90}
          height={4}
          rx={2}
          fill={FAINT}
        />
        <rect
          x={34}
          y={22 + i * 20}
          width={60}
          height={3}
          rx={1.5}
          fill={FAINT}
        />
      </g>
    ))}
    <circle cx={134} cy={96} r={13} fill={INK} />
    <circle cx={132} cy={94} r={13} fill={POP} stroke={INK} strokeWidth={1.5} />
    <Stroke d="M132 88V100M126 94H138" width={2.2} color={ON_POP} />
  </>
);

const searchBar = () => (
  <>
    <Box x={16} y={14} width={128} height={20} rx={10} fill={PAPER} />
    <circle
      cx={29}
      cy={23}
      r={4.5}
      fill="none"
      stroke={INK}
      strokeWidth={1.8}
    />
    <Stroke d="M32.5 26.5l3.5 3.5" width={1.8} />
    <rect x={42} y={22} width={56} height={4} rx={2} fill={FAINT} />
    <Lines x={16} y={48} width={128} count={6} gap={11} />
  </>
);

const alertBanner = () => (
  <>
    <rect width={160} height={16} fill={FAINT} opacity={0.6} />
    <rect
      x={-2}
      y={16}
      width={164}
      height={22}
      fill={POP}
      stroke={INK}
      strokeWidth={1.5}
    />
    <circle cx={14} cy={27} r={6} fill={ON_POP} />
    <rect x={13.2} y={23} width={1.6} height={5} fill={POP} />
    <circle cx={14} cy={30.5} r={0.9} fill={POP} />
    <rect x={26} y={25} width={90} height={4} rx={2} fill={ON_POP} />
    <Stroke d="M141 24l6 6M147 24l-6 6" color={ON_POP} />
    <Lines x={12} y={50} width={136} count={7} />
  </>
);

const datePicker = () => (
  <>
    <Box x={30} y={6} width={100} height={16} rx={4} fill={PAPER} />
    <rect x={36} y={12} width={40} height={4} rx={2} fill={INK} />
    <rect
      x={112}
      y={9.5}
      width={11}
      height={10}
      rx={1.5}
      fill="none"
      stroke={INK}
      strokeWidth={1.3}
    />
    <Stroke d="M112 13H123" width={1.3} />
    <Box x={30} y={26} width={100} height={88} rx={6} />
    <rect x={56} y={33} width={48} height={4} rx={2} fill={INK} />
    <Stroke d="M41 32l-3 3l3 3" width={1.3} />
    <Stroke d="M119 32l3 3l-3 3" width={1.3} />
    {[0, 1, 2, 3, 4].map((row) =>
      [0, 1, 2, 3, 4, 5, 6].map((col) =>
        row === 2 && col === 3 ? (
          <circle
            key={`${row}-${col}`}
            cx={41.5 + col * 13}
            cy={51 + row * 13}
            r={5.5}
            fill={LIT}
            stroke={INK}
            strokeWidth={1.3}
          />
        ) : (
          <rect
            key={`${row}-${col}`}
            x={38 + col * 13}
            y={48 + row * 13}
            width={7}
            height={6}
            rx={1.5}
            fill={FAINT}
          />
        )
      )
    )}
  </>
);

const starRating = () => (
  <>
    {STARS.map((cx, i) => (
      <g key={cx}>
        <polygon
          points={starPoints(cx, 52, 11).join(" ")}
          fill={i < 3 ? POP : PAPER}
          stroke={INK}
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
        {i === 3 ? (
          <polygon
            points={starPoints(cx, 52, 11).slice(5).join(" ")}
            fill={POP}
            stroke={INK}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        ) : null}
      </g>
    ))}
    <rect x={52} y={78} width={56} height={4} rx={2} fill={FAINT} />
  </>
);

const dropzone = () => (
  <>
    <rect
      x={20}
      y={14}
      width={120}
      height={86}
      rx={10}
      fill={PAPER}
      stroke={INK}
      strokeWidth={1.5}
      strokeDasharray="6 4"
    />
    <Stroke d="M80 64V38M70 48l10-10l10 10" width={2.5} />
    <Stroke d="M66 70H94" width={2.5} />
    <rect x={52} y={80} width={56} height={4} rx={2} fill={FAINT} />
  </>
);

const DRAWINGS = {
  accordion,
  "alert-banner": alertBanner,
  avatar,
  badge,
  "bottom-sheet": bottomSheet,
  breadcrumbs,
  card,
  checkbox,
  chips,
  carousel,
  "date-picker": datePicker,
  drawer,
  dropdown,
  dropzone,
  "empty-state": emptyState,
  fab,
  "hamburger-menu": hamburgerMenu,
  "kebab-menu": kebabMenu,
  "mega-menu": megaMenu,
  "modal-dialog": modalDialog,
  pagination,
  popover,
  "progress-bar": progressBar,
  "radio-buttons": radioButtons,
  "range-slider": rangeSlider,
  "search-bar": searchBar,
  "segmented-control": segmentedControl,
  "skeleton-screen": skeletonScreen,
  spinner,
  "star-rating": starRating,
  stepper,
  tabs,
  toast,
  "toggle-switch": toggleSwitch,
  tooltip,
} satisfies Record<string, () => ReactNode>;

/** Each component's drawing, by its id. */
export const PREVIEWS: ReadonlyMap<string, () => ReactNode> = new Map(
  Object.entries(DRAWINGS)
);

/**
 * A component's preview: its little screen, and for a screen reader the
 * words for what it shows, without its name.
 */
export const Preview = ({ id, looks }: { id: string; looks: string }) => (
  <>
    <svg className="ui-mock" viewBox="0 0 160 120" aria-hidden="true">
      {PREVIEWS.get(id)?.()}
    </svg>
    <span className="sr-only">{looks}</span>
  </>
);
