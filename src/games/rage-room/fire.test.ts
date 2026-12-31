// @vitest-environment node
import { BoxGeometry, Mesh, Scene, Vector3 } from "three";
import { expect, it, vi } from "vitest";

import { openFire } from "./fire";
import { blastRadius, objectFuel, fixtureFuel } from "./fuel";
import type { Fuel } from "./fuel";
import { openHeat } from "./heat";
import { planFor } from "./homes";

it("lights flammable neighbours in stages, then detonates the device once", () => {
  const scene = new Scene();
  const fuel = new Map<Mesh, Fuel>();

  const add = (x: number, material: Fuel) => {
    const mesh = new Mesh(new BoxGeometry(0.2, 0.2, 0.2));
    mesh.position.x = x;
    scene.add(mesh);
    fuel.set(mesh, material);

    return mesh;
  };

  const book = add(0, "combustible");
  add(0.35, "combustible");
  const laptop = add(0.7, "electronic");
  add(2, "electronic");
  scene.updateMatrixWorld();
  const explode = vi.fn();
  const burning = vi.fn();
  const heat = openHeat(scene, { fuel, explode, burning });

  const advance = (steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      heat.advance(0.05);
    }
  };

  heat.hold(book, new Vector3(0, 0, 0.1), new Vector3(0, 0, 2), false);
  advance(36);
  heat.release();
  expect(burning).toHaveBeenCalledExactlyOnceWith(true);
  expect(scene.children).toHaveLength(5);
  advance(37);
  expect(scene.children).toHaveLength(6);
  expect(explode).not.toHaveBeenCalled();
  advance(160);
  expect(explode).toHaveBeenCalledExactlyOnceWith(laptop);
  expect(burning).toHaveBeenLastCalledWith(false);
  heat.dispose();
});

it("distinguishes powered appliances from ordinary metal, glass and ceramic", () => {
  const { parts, doorIndex } = planFor("kitchen");
  expect(parts.map((p) => fixtureFuel(p, "kitchen"))[doorIndex]).toBe(
    "electronic"
  );
  const appliances = parts.filter((p) => p.joint?.frame.kind === "appliance");
  expect(
    appliances.some((p) => fixtureFuel(p, "kitchen") === "electronic")
  ).toBe(true);
  expect(appliances.some((p) => fixtureFuel(p, "kitchen") === null)).toBe(true);

  for (const id of ["plate", "mug", "cup", "soup_can"] as const) {
    expect(objectFuel(id)).toBeNull();
  }

  expect(objectFuel("laptop")).toBe("electronic");
  expect(objectFuel("thick_novel")).toBe("combustible");
  expect(blastRadius({ x: 0.7, y: 0.4, z: 0.25 })).toBeGreaterThan(
    blastRadius({ x: 0.2, y: 0.08, z: 0.14 })
  );
});

it("never displays full-size spheres on the first frame of a spreading flame", () => {
  const scene = new Scene();
  const first = new Mesh(new BoxGeometry(0.2, 0.2, 0.2));
  const next = first.clone();
  next.position.x = 0.25;
  scene.add(first, next);

  const fire = openFire(scene, {
    fuel: new Map([
      [first, "combustible"],
      [next, "combustible"],
    ]),
    burning: vi.fn(),
    explode: vi.fn(),
  });

  fire.ignite(new Vector3(0.1, 0, 0), true, first);
  fire.advance(1.2);
  expect(scene.children).toHaveLength(4);
  const spreading = scene.children.at(-1);
  expect(spreading?.visible).toBe(false);
  fire.advance(0.016);
  expect(spreading?.visible).toBe(true);
  expect(spreading?.scale.x).toBeLessThan(0.1);
  fire.clear();
  fire.dispose();
});

it("carries a burning device's fuse over to its broken pieces", () => {
  const scene = new Scene();
  const phone = new Mesh(new BoxGeometry());
  const debris = phone.clone();
  const explode = vi.fn();
  const remains = new Map<Mesh, Mesh>();

  const fire = openFire(scene, {
    fuel: new Map([
      [phone, "electronic"],
      [debris, "electronic"],
    ]),
    remains,
    assemblies: new Map([[debris, phone]]),
    explode,
    burning: vi.fn(),
  });

  fire.ignite(new Vector3(), false, phone);
  fire.advance(1);
  phone.visible = false;
  remains.set(phone, debris);
  fire.advance(0.9);
  expect(explode).toHaveBeenCalledExactlyOnceWith(debris);
  fire.dispose();
});

it("engulfs distant nonflammable contents after a long hold and cancels pending fires on reset", () => {
  const scene = new Scene();
  const tile = new Mesh(new BoxGeometry());
  const vase = tile.clone();
  vase.position.x = 5;
  scene.add(tile, vase);
  const consume = vi.fn();

  const heat = openHeat(scene, {
    fuel: new Map(),
    room: [tile, vase],
    consume,
    burning: vi.fn(),
    explode: vi.fn(),
  });

  const hold = () =>
    heat.hold(tile, new Vector3(), new Vector3(0, 0, 2), false);

  const advance = (steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      heat.advance(0.1);
    }
  };

  hold();
  advance(55);
  expect(scene.children).toHaveLength(2);
  advance(5);
  heat.clear();
  advance(80);
  expect(consume).not.toHaveBeenCalled();
  hold();
  advance(61);
  heat.release();
  advance(75);
  expect(consume).toHaveBeenCalledWith(tile);
  expect(consume).toHaveBeenCalledWith(vase);
  heat.dispose();
});
