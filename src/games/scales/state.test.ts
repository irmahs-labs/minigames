import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEY, loadScales, saveScales } from "./state";

const DEFAULTS = { first: "major", second: "natural-minor", tune: [] };

const store = (json: string) => window.localStorage.setItem(STORAGE_KEY, json);

describe("what Scales keeps", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts on major and natural minor, with no tune", () => {
    expect(loadScales()).toEqual(DEFAULTS);
  });

  it("comes back as it was saved", () => {
    const saved = {
      first: "dorian",
      second: "lydian",
      tune: [{ degree: 3, gap: 250 }],
    } as const;

    saveScales(saved);
    expect(loadScales()).toEqual(saved);
  });

  it("drops only the part that is damaged", () => {
    store('{"first":"bagpipes","second":"locrian","tune":[{"degree":12}]}');
    expect(loadScales()).toEqual({ ...DEFAULTS, second: "locrian" });

    store("nonsense{");
    expect(loadScales()).toEqual(DEFAULTS);
  });
});
