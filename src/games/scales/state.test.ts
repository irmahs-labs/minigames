import { beforeEach, describe, expect, it } from "vitest";

import { STORAGE_KEY, loadScales, saveScales } from "./state";

const DEFAULTS = { first: "major", second: "bayati", size: null, tune: [] };

const store = (json: string) => window.localStorage.setItem(STORAGE_KEY, json);

describe("what Scales keeps", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts on Western major and Maqam Bayati, with no tune", () => {
    expect(loadScales()).toEqual(DEFAULTS);
  });

  it("comes back as it was saved", () => {
    const saved = {
      first: "dorian",
      second: "bebop",
      size: 8,
      tune: [{ degree: 6, gap: 250, twin: 1 }],
    } as const;

    saveScales(saved);
    expect(loadScales()).toEqual(saved);
  });

  it("drops only the part that is damaged", () => {
    store(
      '{"first":"bagpipes","second":"locrian","size":9,"tune":[{"degree":12}]}'
    );
    expect(loadScales()).toEqual({ ...DEFAULTS, second: "locrian" });

    store("nonsense{");
    expect(loadScales()).toEqual(DEFAULTS);
  });
});
