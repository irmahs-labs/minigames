import type { Theme } from "../../lib/theme";
import type { Layout } from "./homes";

export const tones = {
  rose: "#D6A0AD",
  salmon: "#E5A18B",
  butter: "#EED18A",
  sage: "#A3B18A",
  sky: "#8FB4CC",
  lilac: "#B9A2C9",
  burgundy: "#70263D",
  terracotta: "#A44C32",
  mustard: "#B18B2C",
  olive: "#525D36",
  navy: "#293D60",
  aubergine: "#47263F",
  ivory: "#F3E9D7",
  taupe: "#A79B8E",
  black: "#222225",
  walnut: "#644333",
} as const;

const families = {
  light: ["rose", "salmon", "butter", "sage", "sky", "lilac"],
  dark: ["burgundy", "terracotta", "mustard", "olive", "navy", "aubergine"],
  shared: ["ivory", "taupe", "black", "walnut"],
} as const;

export const swatchesFor = (theme: Theme) =>
  [families[theme], families.shared] as const;

export type Tone = (typeof tones)[keyof typeof tones];

export interface Colors {
  theme: Theme;
  primary: Tone;
  secondary: Tone;
}

const roomPair = (theme: Theme, primary: Tone, secondary: Tone): Colors => ({
  theme,
  primary,
  secondary,
});

export const defaults: Record<Theme, Record<Layout, Colors>> = {
  light: {
    grocery: roomPair("light", tones.sage, tones.butter),
    kitchen: roomPair("light", tones.sage, tones.ivory),
    living: roomPair("light", tones.sky, tones.salmon),
    bedroom: roomPair("light", tones.lilac, tones.rose),
    dining: roomPair("light", tones.rose, tones.walnut),
    office: roomPair("light", tones.sky, tones.taupe),
    museum: roomPair("light", tones.sage, tones.butter),
    computer: roomPair("light", tones.lilac, tones.sky),
    pottery: roomPair("light", tones.salmon, tones.butter),
  },
  dark: {
    grocery: roomPair("dark", tones.olive, tones.terracotta),
    kitchen: roomPair("dark", tones.olive, tones.walnut),
    living: roomPair("dark", tones.navy, tones.terracotta),
    bedroom: roomPair("dark", tones.aubergine, tones.taupe),
    dining: roomPair("dark", tones.burgundy, tones.black),
    office: roomPair("dark", tones.navy, tones.walnut),
    museum: roomPair("dark", tones.olive, tones.mustard),
    computer: roomPair("dark", tones.black, tones.navy),
    pottery: roomPair("dark", tones.terracotta, tones.mustard),
  },
};

export const nextColors = (current: Colors) => {
  const choices = defaults[current.theme];
  const pairs = Object.values(choices);

  const index = pairs.findIndex(
    (pair) =>
      pair.primary === current.primary && pair.secondary === current.secondary
  );

  return pairs[(index + 1) % pairs.length] ?? choices.kitchen;
};
