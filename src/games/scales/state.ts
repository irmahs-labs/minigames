import * as z from "zod/mini";
// zod's catch(): a schema that falls back to a value, named so it does not
// read as a Promise.
import { catch as withFallback } from "zod/mini";

import { readStored, writeStored } from "../../lib/storage";
import { SCALES } from "./catalogue";
import { SAMPLES } from "./samples";
import { NOTES, SIZES } from "./scales";
import { MAX_GAP, MAX_TUNE } from "./tune";

/**
 * What Scales keeps in this browser's localStorage: the scale on the piano,
 * the one it is compared with if any, how many notes the lists are narrowed
 * to, the tune last recorded and the ready-made one picked. Nothing leaves
 * the browser.
 */
export const STORAGE_KEY = "minigames:scales:v1";

const SCALE_IDS = SCALES.map(({ id }) => id);
const SAMPLE_IDS = SAMPLES.map(({ id }) => id);

const savedSchema = z.object({
  first: withFallback(z.enum(SCALE_IDS), "major"),
  /** The ready-made tune picked, or null for the visitor's own. */
  sample: withFallback(z.nullable(z.enum(SAMPLE_IDS)), null),
  /** The scale added to compare, or null for the first by itself. */
  second: withFallback(z.nullable(z.enum(SCALE_IDS)), null),
  /** How many notes the lists are narrowed to, or null for them all. */
  size: withFallback(z.nullable(z.literal(SIZES)), null),
  tune: withFallback(
    z
      .array(
        z.object({
          degree: z.int().check(z.gte(0), z.lt(NOTES)),
          gap: z.int().check(z.gte(0), z.lte(MAX_GAP)),
          twin: z.nullable(z.literal([0, 1])),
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
    sample: null,
    second: null,
    size: null,
    tune: [],
  }));

export const saveScales = (saved: {
  first: Saved["first"];
  sample: Saved["sample"];
  second: Saved["second"];
  size: Saved["size"];
  tune: readonly Saved["tune"][number][];
}) => writeStored(STORAGE_KEY, saved);
