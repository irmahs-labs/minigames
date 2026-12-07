import { describe, expect, it } from "vitest";

import { COMPONENTS } from "./components";
import { PREVIEWS } from "./previews";

const ids = COMPONENTS.map((one) => one.id);

describe("COMPONENTS", () => {
  it("has 35 components, each named once", () => {
    expect(COMPONENTS).toHaveLength(35);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("asks about the twenty first asked for", () => {
    for (const id of [
      "bottom-sheet",
      "drawer",
      "modal-dialog",
      "toast",
      "mega-menu",
      "popover",
      "tooltip",
      "hamburger-menu",
      "accordion",
      "stepper",
      "segmented-control",
      "toggle-switch",
      "carousel",
      "range-slider",
      "chips",
      "breadcrumbs",
      "skeleton-screen",
      "pagination",
      "badge",
      "empty-state",
    ]) {
      expect(ids).toContain(id);
    }
  });

  it("names, for each, three others it is easily mistaken for", () => {
    for (const one of COMPONENTS) {
      expect(one.near).toHaveLength(3);
      expect(one.near).not.toContain(one.id);

      for (const near of one.near) {
        expect(ids).toContain(near);
      }
    }
  });

  it("has every word in English and French, and a question for each", () => {
    for (const one of COMPONENTS) {
      for (const words of [one.name, one.question, one.about, one.looks]) {
        expect(words.en.trim()).not.toBe("");
        expect(words.fr.trim()).not.toBe("");
      }

      expect(one.question.en).toMatch(/\?$/u);
      expect(one.question.fr).toMatch(/ \?$/u);
      expect(one.about.fr).not.toBe(one.about.en);
    }
  });

  it("never names a component in the words that describe its picture", () => {
    for (const one of COMPONENTS) {
      expect(one.looks.en.toLowerCase()).not.toContain(
        one.name.en.toLowerCase()
      );
    }
  });

  it("draws a picture of every component, and none besides", () => {
    expect([...PREVIEWS.keys()].toSorted()).toEqual(ids.toSorted());
  });
});
