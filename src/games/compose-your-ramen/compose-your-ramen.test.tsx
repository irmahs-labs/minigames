import { act } from "react";
import { createRoot } from "react-dom/client";
import { beforeEach, expect, it } from "vitest";

import ComposeYourRamen from "./compose-your-ramen";
import { MENU, recipe } from "./copy";
import { BASE, PLAIN } from "./ramen";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);

beforeEach(() => window.localStorage.clear());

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

    const patterns = page.querySelectorAll<HTMLButtonElement>(
      ".ramen-pattern button"
    );

    expect(patterns).toHaveLength(9);
    expect(pieces).toHaveLength(4);

    const picks = [
      ["Green", "Shippō (interlocking circles)"],
      ["Pink", "Ichimatsu (checks)"],
      ["Black", "Kikkō (tortoise shell)"],
      ["Blue", "Seigaiha (waves)"],
    ] as const;

    for (const [i, piece] of pieces.entries()) {
      act(() => piece.click());

      const choice = page.querySelector<HTMLButtonElement>(
        `.ramen-colors button[aria-label="${picks[i]?.[0]}"]`
      );

      act(() => choice?.click());

      const original = scene?.innerHTML;

      const swatch = [...patterns].find(
        (button) => button.title === picks[i]?.[1]
      );

      act(() => swatch?.click());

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
      expect(
        page
          .querySelector('.ramen-pattern [aria-pressed="true"]')
          ?.getAttribute("aria-label")
      ).toBe(picks[i]?.[1]);
      expect(scene?.querySelector(`[fill="${color}"]`)).toBeTruthy();
    }

    expect(scene?.getAttribute("aria-label")).toBe(before);
  } finally {
    act(() => root.unmount());
  }
});

const open = () => {
  const page = document.createElement("div");
  document.body.append(page);
  const root = createRoot(page);
  act(() => root.render(<ComposeYourRamen />));

  return {
    page,
    close: () => {
      act(() => root.unmount());
      page.remove();
    },
  };
};

it("sets the same table again on the next visit", () => {
  const pressed = '.ramen-pattern [aria-pressed="true"]';
  const first = open();
  const plain = first.page.querySelector<HTMLButtonElement>('[title="Plain"]');
  act(() => plain?.click());
  expect(first.page.querySelector(pressed)).toBe(plain);
  first.close();

  const second = open();
  expect(second.page.querySelector(pressed)?.getAttribute("title")).toBe(
    "Plain"
  );
  second.close();
});

it("keeps the keyboard's place while toppings are removed", () => {
  const { page, close } = open();

  const tab = [...page.querySelectorAll("button")].find((button) =>
    button.textContent.includes("Toppings")
  );

  act(() => tab?.click());

  const pills = () => [
    ...page.querySelectorAll<HTMLButtonElement>(".ramen-picked button"),
  ];

  const last = pills().length - 1;
  act(() => pills()[last]?.click());
  expect(pills()).toHaveLength(last);
  expect(document.activeElement).toBe(pills()[last - 1]);

  act(() => pills()[0]?.click());
  expect(document.activeElement).toBe(pills()[0]);

  while (pills().length) {
    act(() => pills()[0]?.click());
  }

  expect(document.activeElement).toBe(page.querySelector("select"));
  close();
});
