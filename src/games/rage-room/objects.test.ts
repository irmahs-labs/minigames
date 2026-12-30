// @vitest-environment node
import { readdir, readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

import { Box3, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { afterAll, describe, expect, it, vi } from "vitest";

import { GAMES } from "../../games";
import { deal } from "./homes";
import { measure, mould } from "./models";
import { modelPath, OBJECTS } from "./objects";
import { ROOM } from "./room";
import { standUp } from "./scene";
import { openSimulation } from "./simulation";
import { contactLayer, layersFor } from "./sound";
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

describe("Rage Room's objects", () => {
  it("stay out of the hub and other games’ background preloads", () => {
    const room = GAMES.find((game) => game.slug === "rage-room");
    expect(room).toBeDefined();
    expect(room?.preload).toBeUndefined();
  });

  it("layer the material, fragments and accents on impact", () => {
    expect(layersFor("crt_television")).toEqual([
      { group: "electronics", gain: 1, pitch: 0.84 },
    ]);
    expect(layersFor("piggy_bank").map((layer) => layer.group)).toEqual([
      "ceramic",
      "glass",
      "coins",
    ]);
    expect(layersFor("vase")).toEqual([
      { group: "ceramic", gain: 1, pitch: 1 },
      expect.objectContaining({ group: "glass", gain: 0.42 }),
    ]);
  });

  it.each(["cup", "mug"] as const)(
    "keeps every %s impact light, including quiet taps",
    (id) => {
      for (const kind of ["knock", "bounce", "break"] as const) {
        const layer = contactLayer(id, kind, 3);
        expect(layer.highpass).toBeGreaterThanOrEqual(850);
        expect(layer.pitch).toBeGreaterThan(1.4);
        expect(layer.gain).toBeLessThan(1);
      }
    }
  );

  it("keeps plate hits brighter than heavy ceramics", () => {
    for (const kind of ["knock", "bounce", "break"] as const) {
      const plate = contactLayer("plate", kind, 5);
      expect(plate.group).toBe("ceramic");
      expect(plate.pitch).toBeGreaterThan(contactLayer("vase", kind, 5).pitch);
      expect(plate.highpass).toBeGreaterThan(700);
    }
  });

  it("uses only the isolated ceramic tap until a plate breaks", () => {
    for (const kind of ["bounce", "knock"] as const) {
      const layers = layersFor("plate", kind, 5);
      expect(layers).toHaveLength(1);
      const clip = layers[0]?.clip;
      expect(bank.groups.ceramic).toContain(clip?.file);
      expect(clip?.offset).toBeCloseTo(0.647, 3);
      expect(clip?.duration).toBeLessThan(0.038);
    }

    expect(layersFor("plate")[0]?.clip).toBeUndefined();
  });

  it("plays the cover thump before the pages on every book impact", () => {
    for (const { id, category } of OBJECTS) {
      if (category !== "books" && id !== "sketchbook") {
        continue;
      }

      for (const kind of ["knock", "bounce", "break"] as const) {
        const [cover, pages] = layersFor(id, kind, 5);
        expect(cover?.group).toBe("soft");
        expect(cover?.clip).toEqual({
          file: "audio/soft_03.mp3",
          offset: 0,
          duration: 0.1,
        });
        expect(cover?.delay ?? 0).toBe(0);
        expect(pages?.group).toBe("paper");
        expect(pages?.clip?.file).toBe("audio/paper_01.mp3");
        expect(pages?.delay).toBeCloseTo(0.09);
      }
    }
  });

  it("uses the recorded squish only when the watermelon splits", () => {
    for (const kind of ["bounce", "knock", "break"] as const) {
      const layers = layersFor("watermelon", kind, 5);
      expect(layers[0]?.clip).toEqual({
        file: "audio/soft_03.mp3",
        offset: 0,
        duration: 0.1,
      });
      expect(layers).toHaveLength(kind === "break" ? 2 : 1);
    }

    expect(layersFor("watermelon").map((layer) => layer.group)).toEqual([
      "soft",
      "squish",
    ]);
  });

  it("keeps impacts tied to the catalogue material without cartoon effects", () => {
    for (const { id, category } of OBJECTS) {
      const { material, accent, pitch } = bank.objects[id];

      const groups =
        category === "books" || id === "sketchbook"
          ? ["soft", material]
          : [material];

      if (material === "ceramic") {
        groups.push("glass");

        for (const kind of ["bounce", "knock"] as const) {
          const contacts = layersFor(id, kind, 5);
          expect(contacts, id).toHaveLength(1);
          expect(contacts[0]?.clip, id).toBeDefined();
        }
      }

      if (accent && accent !== "zap" && accent !== "spring") {
        groups.push(accent);
      }

      expect(
        layersFor(id).map((layer) => layer.group),
        id
      ).toEqual(groups);

      for (const kind of ["knock", "bounce"] as const) {
        const hit = contactLayer(id, kind, 5);
        expect(hit.group, id).toBe(material);

        if (id !== "cup" && id !== "mug" && id !== "plate") {
          expect(Math.abs(hit.pitch / pitch - 1), id).toBeLessThan(0.05);
        }
      }
    }
  });

  it("ships every MP3 in the sound pack", async () => {
    const used = new Set([
      ...bank.actions,
      ...OBJECTS.flatMap(({ id }) => layersFor(id).map(({ group }) => group)),
    ]);

    expect(new Set(Object.keys(bank.groups))).toEqual(
      new Set([...used, "zap", "spring"])
    );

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

  it("pairs every model with one sound entry", () => {
    expect(OBJECTS.map(({ id }) => id).toSorted()).toEqual(
      Object.keys(bank.objects).toSorted()
    );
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
    (
      [
        "grocery",
        "kitchen",
        "bedroom",
        "living",
        "dining",
        "office",
        "computer",
        "museum",
        "pottery",
      ] as const
    ).flatMap((layout) => [0, 0.5, 0.999].map((draw) => ({ layout, draw })))
  )(
    "stand still in $layout with room-specific draw $draw",
    async ({ layout, draw }) => {
      const stock = deal(layout, () => draw);

      const things = standUp(
        stock,
        await Promise.all(
          stock.map((object) => load(modelPath(object, "classic")))
        ),
        layout
      );

      expect(things).toHaveLength(stock.length);
      const broken: string[] = [];

      const simulation = openSimulation(
        things,
        {
          bounced: vi.fn(),
          broke: (index) => broken.push(things[index]?.id ?? ""),
          held: vi.fn(),
          marked: vi.fn(),
        },
        layout
      );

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
