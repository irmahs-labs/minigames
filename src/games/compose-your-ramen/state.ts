import * as z from "zod/mini";
// zod's catch(): a schema that falls back to a value, named so it does not
// read as a Promise.
import { catch as withFallback } from "zod/mini";

import { readStored, writeStored } from "../../lib/storage";
import { DESIGNS } from "./pattern";
import { DEFAULT_TABLEWARE } from "./tableware";
import type { Tableware } from "./tableware";

/**
 * What Compose Your Ramen keeps in this browser's localStorage: the colour and
 * pattern of each piece on the table. The bowls themselves are not kept.
 * Nothing leaves the browser.
 */
export const STORAGE_KEY = "minigames:compose-your-ramen:v1";

const finish = z.object({
  // The drawings read the colour's channels, so only #rrggbb will do.
  color: z.string().check(z.regex(/^#[0-9a-f]{6}$/iu)),
  design: z.enum(DESIGNS),
});

// A damaged piece goes back to its default without taking the others along.
const tablewareSchema = z.object({
  bowl: withFallback(finish, DEFAULT_TABLEWARE.bowl),
  chopsticks: withFallback(finish, DEFAULT_TABLEWARE.chopsticks),
  placemat: withFallback(finish, DEFAULT_TABLEWARE.placemat),
  spoon: withFallback(finish, DEFAULT_TABLEWARE.spoon),
});

export const loadTableware = (): Tableware =>
  readStored(STORAGE_KEY, tablewareSchema, () => DEFAULT_TABLEWARE);

export const saveTableware = (tableware: Tableware) =>
  writeStored(STORAGE_KEY, tableware);
