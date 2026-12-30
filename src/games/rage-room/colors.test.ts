import { expect, it } from "vitest";

import { defaults, nextColors, swatchesFor, tones } from "./colors";

it.each(["light", "dark"] as const)(
  "keeps every %s room and window reset in its palette",
  (theme) => {
    const [accents, neutrals] = swatchesFor(theme);
    expect(accents).toHaveLength(6);
    expect(neutrals).toHaveLength(4);
    const allowed = new Set([...accents, ...neutrals].map((key) => tones[key]));
    expect(allowed.size).toBe(10);

    for (const colors of Object.values(defaults[theme])) {
      expect(colors.theme).toBe(theme);
      expect(allowed.has(colors.primary)).toBe(true);
      expect(allowed.has(colors.secondary)).toBe(true);
      const next = nextColors(colors);
      expect(next.theme).toBe(theme);
      expect(next).not.toEqual(colors);
    }

    expect(
      nextColors({ theme, primary: tones.black, secondary: tones.ivory }).theme
    ).toBe(theme);
  }
);

it("shares only the four neutrals between modes", () => {
  const dark = swatchesFor("dark").flat();
  const light = swatchesFor("light").flat();
  expect(light.filter((key) => dark.includes(key))).toEqual([
    "ivory",
    "taupe",
    "black",
    "walnut",
  ]);
  expect(new Set([...light, ...dark]).size).toBe(16);
});
