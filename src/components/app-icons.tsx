/**
 * The 40 × 40 app icons, drawn flat in Cute Matcha's Light Matcha colours,
 * the same in both themes: an icon is also a favicon. Each has a 1.5px
 * `text` rim, which disappears in Light Matcha and turns cream in Dark
 * Matcha, so its edge reads on either header. The Mini Games die is also
 * public/favicon.svg.
 */
export const MiniGamesIcon = ({ size = 40 }: { size?: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <circle cx="12" cy="12" r="3" fill="#2f3b34" />
    <circle cx="28" cy="12" r="3" fill="#2f3b34" />
    <circle cx="20" cy="20" r="3" fill="#2f3b34" />
    <circle cx="12" cy="28" r="3" fill="#2f3b34" />
    <circle cx="28" cy="28" r="3" fill="#2f3b34" />
  </svg>
);

/** As drawn on the design system's Header card. */
export const WheelIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <circle
      cx="20"
      cy="20"
      r="18"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <path
      d="M20 2v36M2 20h36M7.3 7.3l25.4 25.4M32.7 7.3L7.3 32.7"
      stroke="#2f3b34"
      strokeWidth="1.2"
    />
    <circle cx="20" cy="20" r="5" fill="#2f3b34" />
  </svg>
);

/** A tic-tac-toe grid with a ringed planet in the middle square. */
export const SuperTicTacToeIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <path
      d="M14.3 7v26M25.7 7v26M7 14.3h26M7 25.7h26"
      stroke="#2f3b34"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="20" cy="20" r="2.6" fill="#2f3b34" />
    <ellipse
      cx="20"
      cy="20"
      rx="4.4"
      ry="1.5"
      fill="none"
      stroke="#2f3b34"
      strokeWidth="1.1"
      transform="rotate(-20 20 20)"
    />
  </svg>
);

/** A cream Ouk Chaktrang token on the lime tile, a crown on it: the Khun. */
export const OukChaktrangIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <circle
      cx="20"
      cy="20.5"
      r="11.5"
      fill="#fff3cf"
      stroke="#2f3b34"
      strokeWidth="1.5"
    />
    <circle
      cx="20"
      cy="20.5"
      r="9"
      fill="none"
      stroke="#afc584"
      strokeWidth="1"
    />
    <path
      d="M14 24.5 L13.2 16.5 L16.6 20 L18.4 14.6 L20 18.6 L21.6 14.6 L23.4 20 L26.8 16.5 L26 24.5 Z M14.4 26.8 H25.6"
      fill="none"
      stroke="#2f3b34"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** A cream card with a question mark on it. */
export const QuizzesIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <rect
      x="11"
      y="8"
      width="18"
      height="24"
      rx="3"
      fill="#fff3cf"
      stroke="#2f3b34"
      strokeWidth="1.5"
    />
    <path
      d="M16.5 16.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v.5"
      fill="none"
      stroke="#2f3b34"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="20" cy="26.5" r="1.3" fill="#2f3b34" />
  </svg>
);

/** A ring of an arena, with a flame burning in the middle. */
export const ArenaIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <ellipse
      cx="20"
      cy="29"
      rx="12"
      ry="4.5"
      fill="#fff3cf"
      stroke="#2f3b34"
      strokeWidth="1.5"
    />
    <path
      d="M20 8c3.5 4 6.5 7.5 6.5 12.5a6.5 6.5 0 0 1-13 0c0-3 1.5-5 3-6.5 0 2.5 1 4 2.5 4.5-1-4 .5-7.5 1-10.5z"
      fill="#afc584"
      stroke="#2f3b34"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** A Magic 8 Ball: a dark ball, its cream window with an 8 in it. */
export const MagicEightBallIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <circle cx="20" cy="20" r="12" fill="#2f3b34" />
    <circle cx="20" cy="18" r="6" fill="#fff3cf" />
    <circle
      cx="20"
      cy="16.2"
      r="1.7"
      fill="none"
      stroke="#2f3b34"
      strokeWidth="1.3"
    />
    <circle
      cx="20"
      cy="19.8"
      r="2"
      fill="none"
      stroke="#2f3b34"
      strokeWidth="1.3"
    />
    <path
      d="M12.5 23.5a8.5 8.5 0 0 0 5 4.6"
      fill="none"
      stroke="#afc584"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

/** Four bars of a xylophone, each shorter and higher than the last. */
export const ScalesIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <g stroke="#2f3b34" strokeWidth="1.5">
      <rect x="8.5" y="9" width="5" height="22" rx="1.8" fill="#fff3cf" />
      <rect x="14.5" y="11" width="5" height="18" rx="1.8" fill="#afc584" />
      <rect x="20.5" y="13" width="5" height="14" rx="1.8" fill="#fff3cf" />
      <rect x="26.5" y="15" width="5" height="10" rx="1.8" fill="#afc584" />
    </g>
  </svg>
);

/** A mallet landing on the lime tile. */
export const RageRoomIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <g
      stroke="#2f3b34"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-42 20 20)">
        <rect x="18" y="14" width="4" height="20" rx="2" fill="#afc584" />
        <rect x="10" y="9" width="20" height="10" rx="2" fill="#fff3cf" />
        <path d="M14 9v10m12-10v10" />
      </g>
      <path d="m9 29 3-2m4 5 1-3m-8-6 2 .3" />
    </g>
  </svg>
);

/** Ramen with a soft-boiled egg and a pair of chopsticks. */
export const RamenIcon = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40">
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="9"
      fill="#d4dd9c"
      stroke="var(--text)"
      strokeWidth="1.5"
    />
    <g stroke="#2f3b34" strokeWidth="1.6" strokeLinecap="round" fill="none">
      <path d="M19 19 29 8M23 19l9-7M14 30h12" />
      <ellipse
        cx="15"
        cy="17"
        rx="5"
        ry="6"
        fill="#fff3cf"
        transform="rotate(-30 15 17)"
      />
      <circle cx="15" cy="17" r="1.7" fill="#afc584" />
      <path d="M8 19h24c-1 6-5 10-12 10S9 25 8 19Z" fill="#fff3cf" />
      <path d="M10 22h20" />
    </g>
  </svg>
);
