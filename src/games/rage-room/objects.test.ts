// @vitest-environment node
import { readdir, readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

import { Box3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { afterAll, describe, expect, it, vi } from "vitest";

import { GAMES } from "../../games";
import { shatter } from "./fragments";
import { flight, OBJECTS, modelPath, shelvesFor, SHELF_SIZE } from "./objects";
import { fit } from "./scene";
import { layersFor } from "./sound";
import bank from "./sounds.json";

// Node can parse the actual shapes, but has no browser image decoder.
vi.stubGlobal("self", globalThis);

vi.stubGlobal(
  "createImageBitmap",
  vi.fn().mockResolvedValue({ width: 128, height: 64 })
);

afterAll(() => vi.unstubAllGlobals());

describe("Rage Room", () => {
  it("stays out of the hub and other games’ background preloads", () => {
    const room = GAMES.find((game) => game.slug === "rage-room");
    expect(room).toBeDefined();
    expect(room?.preload).toBeUndefined();
  });

  it("uses the pack’s material, pitch and delayed accent for each hit", () => {
    expect(layersFor("crt_television")).toEqual([
      { group: "electronics", gain: 1, pitch: 0.84, delay: 0 },
      { group: "zap", gain: 0.86, pitch: 0.84, delay: 0.048 },
      { group: "settle", gain: 0.25, pitch: 1, delay: 0.42 },
    ]);
    expect(layersFor("piggy_bank").map((layer) => layer.group)).toEqual([
      "ceramic",
      "coins",
      "settle",
    ]);
    expect(layersFor("vase").map((layer) => layer.group)).toEqual([
      "ceramic",
      "settle",
    ]);
  });

  it("ships exactly the sounds the objects use, all of them MP3s", async () => {
    const used = new Set(
      OBJECTS.flatMap(({ id }) => layersFor(id).map(({ group }) => group))
    );

    expect(new Set(Object.keys(bank.groups))).toEqual(used);

    const files = Object.values(bank.groups).flat();
    const shipped = await readdir("public/rage-room/audio");
    expect(shipped.map((name) => `audio/${name}`).toSorted()).toEqual(
      files.toSorted()
    );
    await Promise.all(
      files.map(async (file) => {
        const mp3 = await readFile(`public/rage-room/${file}`);
        expect(mp3.toString("ascii", 0, 3)).toBe("ID3");
        expect(mp3.length).toBeGreaterThan(1000);
      })
    );
  });

  it("makes every mapped object reachable and keeps short shelves filled", () => {
    const all = shelvesFor("all");
    expect(all.every((shelf) => shelf.length === SHELF_SIZE)).toBe(true);
    expect(new Set(all.flat().map((obj) => obj.id))).toEqual(
      new Set(Object.keys(bank.objects))
    );

    for (const category of new Set(OBJECTS.map((obj) => obj.category))) {
      const objects = shelvesFor(category).flat();
      expect(objects.every((obj) => obj.category === category)).toBe(true);
      expect(new Set(objects)).toEqual(
        new Set(OBJECTS.filter((obj) => obj.category === category))
      );
    }
  });

  it.each(OBJECTS)(
    "fits $id and animates its supplied pieces in every palette",
    async (object) => {
      const paths = new Set(
        (["classic", "coastal", "sunset", "midnight"] as const).map((palette) =>
          modelPath(object, palette)
        )
      );

      expect(paths.size).toBe(object.hasPalettes ? 4 : 1);
      await Promise.all(
        [...paths].map(async (path) => {
          const bytes = gunzipSync(await readFile(`public/rage-room/${path}`));

          const { scenes } = await new GLTFLoader().parseAsync(
            new Uint8Array(bytes).buffer,
            ""
          );

          const [whole, pieces] = scenes;

          if (!whole || !pieces) {
            throw new Error(path);
          }

          fit(whole);
          const count = pieces.children.length;
          expect(count).toBeGreaterThan(1);
          const { debris, advance } = shatter(whole, pieces);
          expect(debris.children.length).toBe(count);
          expect(advance(0)).toBe(true);
          expect(advance(Infinity)).toBe(false);

          for (const shard of debris.children) {
            expect(new Box3().setFromObject(shard, true).min.y).toBeCloseTo(
              0,
              5
            );
            expect(Math.abs(shard.position.x)).toBeLessThan(1.6);
          }
        })
      );
    }
  );

  it("launches, bounces and stops, even when skipping to the end", () => {
    const height = 1.5;
    const speed = 6;
    // At one second: 1.5 + 6 - 15/2 = 0.
    expect(flight(height, speed, 0).y).toBe(height);
    expect(flight(height, speed, 0.4).y).toBeGreaterThan(height);
    expect(flight(height, speed, 1).y).toBeCloseTo(0);
    expect(flight(height, speed, 1.1).y).toBeGreaterThan(0);
    expect(flight(height, speed, 2)).toEqual(flight(height, speed, Infinity));
    expect(flight(height, speed, 2).done).toBe(true);
  });
});
