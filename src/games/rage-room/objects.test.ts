// @vitest-environment node
import { readFile } from "node:fs/promises";

import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it } from "vitest";

import { GAMES } from "../../games";
import { shatter } from "./fragments";
import { flight, OBJECTS } from "./objects";
import { layersFor } from "./sound";
import bank from "./sounds.json";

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

  it("resolves every catalogue entry to groups of playable WAV files", async () => {
    for (const entry of Object.values(bank.objects)) {
      expect(bank.groups).toHaveProperty(entry.material);

      if (entry.accent) {
        expect(bank.groups).toHaveProperty(entry.accent);
      }
    }

    const files = Object.values(bank.groups).flat();
    await Promise.all(
      files.map(async (file) => {
        const wav = await readFile(`public/rage-room/${file}`);
        expect(wav.toString("ascii", 8, 12)).toBe("WAVE");
        expect(wav.length).toBeGreaterThan(44);
      })
    );
  });

  it.each(OBJECTS)(
    "pairs $id with a sound and splits its model into falling pieces",
    async ({ id }) => {
      const base = `public/rage-room/${id}`;
      expect(bank.objects).toHaveProperty(id);

      const bytes = await readFile(`${base}.glb`);

      const { scene } = await new GLTFLoader().parseAsync(
        new Uint8Array(bytes).buffer,
        ""
      );

      const { debris, advance } = shatter(scene);
      expect(debris.children.length).toBeGreaterThan(1);
      expect(advance(0)).toBe(true);
      expect(advance(Infinity)).toBe(false);

      for (const shard of debris.children) {
        expect(shard.position.y).toBeGreaterThanOrEqual(0);
        expect(Math.abs(shard.position.x)).toBeLessThan(1.6);
      }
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
