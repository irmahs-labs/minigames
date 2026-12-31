import { expect, it } from "vitest";

import { hitsWindow, windowsFor } from "./windows";

it("keeps ordinary walls and the space below the sill intact", () => {
  const pane = { x: -1.6, y: 1.75, z: -2.1 };
  expect(hitsWindow("kitchen", "back", pane)).toBe(true);
  expect(hitsWindow("kitchen", "front", pane)).toBe(false);
  expect(hitsWindow("bedroom", "back", { ...pane, y: 0.9 })).toBe(false);
  expect(hitsWindow("living", "back", { ...pane, x: 0 })).toBe(false);
});

it("only the dining room has a window on the left", () => {
  const pane = { x: -2.5, y: 1.6, z: 0.4 };
  expect(windowsFor("dining")).toEqual(["back", "left"]);
  expect(hitsWindow("dining", "left", pane)).toBe(true);
  expect(hitsWindow("living", "left", pane)).toBe(false);
  expect(hitsWindow("dining", "left", { ...pane, z: -1.1 })).toBe(false);
});
