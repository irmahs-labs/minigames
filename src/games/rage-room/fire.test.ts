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

it("keeps kitchen metal, glass and ceramic out of the fire", () => {
  const { parts, doorIndex } = planFor("kitchen");
  expect(parts.map((p) => fixtureFuel(p, "kitchen"))[doorIndex]).toBeNull();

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
