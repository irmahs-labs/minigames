import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";

import ComposeYourRamen from "./compose-your-ramen";
import { MENU, recipe } from "./copy";
import { BASE, PLAIN } from "./ramen";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

it("uses the same Japanese broth names with local descriptions on every recipe", () => {
  for (const broth of BASE.broth) {
    const en = MENU.en.food[broth];
    const fr = MENU.fr.food[broth];
    expect(en.split(" (")[0]).toBe(fr.split(" (")[0]);

    for (const { food } of Object.values(MENU)) {
      expect(food[broth]).toMatch(/^.+ \(.+\)$/u);
      expect(recipe({ ...PLAIN, broth }, food)).toContain(food[broth]);
    }
  }
});

it("colours each piece separately without changing the recipe", () => {
  const page = document.createElement("div");
  const root = createRoot(page);
  act(() => root.render(<ComposeYourRamen />));

  try {
    const bowl = page.querySelector(".ramen-scene");
    const before = bowl?.getAttribute("aria-label");
    const pieces = page.querySelectorAll("fieldset");
    expect(pieces).toHaveLength(3);
    const picks = ["Green", "Pink", "Black"];

    for (const [i, piece] of pieces.entries()) {
      const choice = piece.querySelector<HTMLButtonElement>(
        `button[aria-label="${picks[i]}"]`
      );

      act(() => choice?.click());
      expect(choice?.getAttribute("aria-pressed")).toBe("true");
    }

    const colors = [
      ...page.querySelectorAll<HTMLInputElement>('input[type="color"]'),
    ].map((input) => input.value);

    expect(new Set(colors).size).toBe(3);

    for (const color of colors) {
      expect(bowl?.querySelector(`[fill="${color}"]`)).toBeTruthy();
    }

    expect(bowl?.getAttribute("aria-label")).toBe(before);
  } finally {
    act(() => root.unmount());
  }
});
