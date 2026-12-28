import type { Design } from "./tableware";

// Use dark decoration on pale glazes, including custom colours.
export const accent = (color: string, light = "#fff3d4") => {
  const channel = (i: number) => Number.parseInt(color.slice(i, i + 2), 16);

  const lightness =
    channel(1) * 0.299 + channel(3) * 0.587 + channel(5) * 0.114;

  return lightness > 170 ? "#713b43" : light;
};

export const Motif = ({
  design,
  color,
  transform,
}: {
  design: Design;
  color: string;
  transform: string;
}) => {
  const ink = accent(color);

  return (
    <g transform={transform} fill={ink} stroke="none">
      {design === "dots" ? <circle r="6" /> : null}
      {design === "stars" ? (
        <path d="M0-11 3-4 11-3 5 2 7 10 0 6-7 10-5 2-11-3-3-4Z" />
      ) : null}
      {design === "blossoms" ? (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <path
              key={angle}
              transform={`rotate(${angle})`}
              d="M0 0C-2-2-7-10-1.6-11L0-9 1.6-11C7-10 2-2 0 0Z"
            />
          ))}
          <circle r="2.5" fill="#ee8855" />
        </>
      ) : null}
    </g>
  );
};
