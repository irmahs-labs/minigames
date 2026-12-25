import * as z from "zod/mini";
// zod's catch(): a schema that falls back to a value, named so it does not
// read as a Promise.
import { catch as withFallback } from "zod/mini";

import { readStored, writeStored } from "../../lib/storage";
import { NOTES, SCALE_IDS } from "./scales";
import { MAX_GAP, MAX_TUNE } from "./tune";

/**
 * What Scales keeps in this browser's localStorage: the two scales picked
 * and the tune last played. Nothing leaves the browser.
 */
export const STORAGE_KEY = "minigames:scales:v1";

const savedSchema = z.object({
  first: withFallback(z.enum(SCALE_IDS), "major"),
  second: withFallback(z.enum(SCALE_IDS), "natural-minor"),
  tune: withFallback(
    z
      .array(
        z.object({
          degree: z.int().check(z.gte(0), z.lt(NOTES)),
          gap: z.int().check(z.gte(0), z.lte(MAX_GAP)),
        })
      )
      .check(z.maxLength(MAX_TUNE)),
    []
  ),
});

export type Saved = Readonly<z.infer<typeof savedSchema>>;

export const loadScales = (): Saved =>
  readStored(STORAGE_KEY, savedSchema, () => ({
    first: "major",
    second: "natural-minor",
    tune: [],
  }));

export const saveScales = (saved: {
  first: Saved["first"];
  second: Saved["second"];
  tune: readonly Saved["tune"][number][];
}) => writeStored(STORAGE_KEY, saved);
