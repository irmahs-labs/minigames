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

it("keeps each colour and pattern independently without changing the recipe", () => {
  const page = document.createElement("div");
  const root = createRoot(page);
  act(() => root.render(<ComposeYourRamen />));

  try {
    const scene = page.querySelector(".ramen-scene");
    const before = scene?.getAttribute("aria-label");

    const pieces = page.querySelectorAll<HTMLButtonElement>(
      ".ramen-pieces button"
    );

    const select = page.querySelector(".ramen-pattern select");

    if (!(select instanceof HTMLSelectElement)) {
      throw new TypeError("Missing pattern picker");
    }

    expect(pieces).toHaveLength(4);

    const picks = [
      ["Green", "stars"],
      ["Pink", "stripes"],
      ["Black", "blossoms"],
      ["Blue", "waves"],
    ] as const;

    for (const [i, piece] of pieces.entries()) {
      act(() => piece.click());

      const choice = page.querySelector<HTMLButtonElement>(
        `.ramen-colors button[aria-label="${picks[i]?.[0]}"]`
      );

      act(() => choice?.click());

      const original = scene?.innerHTML;

      act(() => {
        select.value = picks[i]?.[1] ?? "";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });

      expect(scene?.innerHTML).not.toBe(original);
    }

    for (const [i, piece] of pieces.entries()) {
      act(() => piece.click());

      const selected = page.querySelector(
        '.ramen-colors [aria-pressed="true"]'
      );

      const color = page.querySelector<HTMLInputElement>(
        'input[type="color"]'
      )?.value;

      expect(selected?.getAttribute("aria-label")).toBe(picks[i]?.[0]);
      expect(select.value).toBe(picks[i]?.[1]);
      expect(scene?.querySelector(`[fill="${color}"]`)).toBeTruthy();
    }

    expect(scene?.getAttribute("aria-label")).toBe(before);
  } finally {
    act(() => root.unmount());
  }
});
