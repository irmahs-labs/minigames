// @vitest-environment node
import { readdir, readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

import { Box3, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { afterAll, describe, expect, it, vi } from "vitest";

import { GAMES } from "../../games";
import { measure, mould } from "./models";
import {
  CATEGORIES,
  deliveriesFor,
  modelPath,
  OBJECTS,
  STOCK_SIZE,
} from "./objects";
import type { Category } from "./objects";
import { ROOM, SPOTS } from "./room";
import { standUp } from "./scene";
import { openSimulation } from "./simulation";
import { layersFor } from "./sound";
import bank from "./sounds.json";

// Node can parse the actual shapes, but has no browser image decoder.
vi.stubGlobal("self", globalThis);

vi.stubGlobal(
  "createImageBitmap",
  vi.fn().mockResolvedValue({ width: 128, height: 64 })
);

afterAll(() => vi.unstubAllGlobals());

const load = async (path: string) => {
  const bytes = gunzipSync(await readFile(`public/rage-room/${path}`));

  const { scenes } = await new GLTFLoader().parseAsync(
    new Uint8Array(bytes).buffer,
    ""
  );

  return scenes;
};

// SAFETY: the keys of a constant object with no others.
const categories = Object.keys(CATEGORIES) as Category[];

describe("Rage Room's objects", () => {
  it("stay out of the hub and other games’ background preloads", () => {
    const room = GAMES.find((game) => game.slug === "rage-room");
    expect(room).toBeDefined();
    expect(room?.preload).toBeUndefined();
  });

  it("use the pack’s material, pitch and delayed accent for each hit", () => {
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

  it("ship exactly the sounds they use, all of them MP3s", async () => {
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

  it("are all delivered sooner or later, and always fill the room", () => {
    expect(SPOTS).toHaveLength(STOCK_SIZE);
    const all = deliveriesFor("all");
    expect(new Set(all.flat().map(({ id }) => id))).toEqual(
      new Set(Object.keys(bank.objects))
    );
    // With enough to choose from, a room never has the same thing twice.
    expect(all.every((stock) => new Set(stock).size === STOCK_SIZE)).toBe(true);

    for (const category of categories) {
      const deliveries = deliveriesFor(category);
      expect(deliveries.every((stock) => stock.length === STOCK_SIZE)).toBe(
        true
      );
      expect(new Set(deliveries.flat())).toEqual(
        new Set(
          OBJECTS.filter(
            (object) => category === "all" || object.category === category
          )
        )
      );
    }
  });

  it.each(OBJECTS)(
    "break $id into pieces that start where they were, in every palette",
    async (object) => {
      const paths = new Set(
        (["classic", "coastal", "sunset", "midnight"] as const).map((palette) =>
          modelPath(object, palette)
        )
      );

      expect(paths.size).toBe(object.hasPalettes ? 4 : 1);
      await Promise.all(
        [...paths].map(async (path) => {
          const scenes = await load(path);
          const [whole, broken] = scenes;

          if (!whole || !broken) {
            throw new Error(path);
          }

          const real = measure(whole);
          const { model, pieces, size } = mould(scenes, 2);
          expect(size.distanceTo(real.multiplyScalar(2))).toBeLessThan(0.001);

          const box = new Box3().setFromObject(model, true);
          expect(box.getCenter(new Vector3()).length()).toBeLessThan(0.001);

          expect(pieces.length).toBe(broken.children.length);
          expect(pieces.length).toBeGreaterThan(1);
          const together = new Box3();

          for (const piece of pieces) {
            piece.model.position.copy(piece.at);
            together.union(new Box3().setFromObject(piece.model, true));
          }

          // Some break into a little more than they were: a splash, a spring.
          const gap = together.getCenter(new Vector3()).length();
          expect(gap).toBeLessThan(size.length() * 0.35);
        })
      );
    }
  );

  it.each(
    categories.flatMap((category) =>
      deliveriesFor(category).map((stock, delivery) => ({
        category,
        delivery,
        stock,
      }))
    )
  )(
    "stand still in the room: $category, delivery $delivery",
    async ({ stock }) => {
      const things = standUp(
        stock,
        await Promise.all(
          stock.map((object) => load(modelPath(object, "classic")))
        )
      );

      expect(things).toHaveLength(STOCK_SIZE);
      const broken: string[] = [];

      const simulation = openSimulation(things, {
        broke: (index) => broken.push(things[index]?.id ?? ""),
        held: vi.fn(),
        marked: vi.fn(),
      });

      for (const { body } of simulation.things) {
        body.wakeUp();
      }

      simulation.advance(1);
      expect(broken).toEqual([]);

      for (const { at, body, size } of simulation.things) {
        expect(
          Math.hypot(body.position.x - at.x, body.position.z - at.z)
        ).toBeLessThan(0.06);
        expect(Math.abs(body.position.y - at.y)).toBeLessThan(0.04);
        expect(Math.abs(at.x) + size.x / 2).toBeLessThan(ROOM.width / 2);
        expect(Math.abs(at.z) + size.z / 2).toBeLessThan(ROOM.depth / 2);
      }
    }
  );
});
