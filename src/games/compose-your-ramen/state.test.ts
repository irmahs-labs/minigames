import { beforeEach, describe, expect, it } from "vitest";

import { loadTableware, saveTableware, STORAGE_KEY } from "./state";
import { DEFAULT_TABLEWARE } from "./tableware";

beforeEach(() => window.localStorage.clear());

describe("saved tableware", () => {
  it("starts with the default table and gives back what was saved", () => {
    expect(loadTableware()).toEqual(DEFAULT_TABLEWARE);

    const mine = {
      ...DEFAULT_TABLEWARE,
      spoon: { color: "#12ab9f", design: "kikko" },
    } as const;

    saveTableware(mine);
    expect(loadTableware()).toEqual(mine);
  });

  it("resets only the damaged pieces", () => {
    const bowl = { color: "#ffffff", design: "uroko" };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bowl,
        chopsticks: { color: "red", design: "plain" },
        placemat: { color: "#ffffff", design: "tartan" },
      })
    );
    expect(loadTableware()).toEqual({ ...DEFAULT_TABLEWARE, bowl });
  });

  it("falls back to the default table when nothing can be read", () => {
    window.localStorage.setItem(STORAGE_KEY, "{oops");
    expect(loadTableware()).toEqual(DEFAULT_TABLEWARE);
  });
});
