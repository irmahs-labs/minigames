// @vitest-environment node
import { BoxGeometry, Group, Mesh, Scene, Vector3 } from "three";
import { expect, it } from "vitest";

import { openHeat } from "./heat";

const setup = () => {
  const scene = new Scene();
  const target = new Group();

  for (const x of [-0.25, 0.25, 1]) {
    const panel = new Mesh(new BoxGeometry(0.5, 0.4, 0.1));
    panel.position.x = x;
    target.add(panel);
  }

  target.position.y = 1;
  scene.add(target);
  scene.updateMatrixWorld();
  const heat = openHeat(scene);

  const strike = (moving: boolean) =>
    heat.scorch(target, new Vector3(0, 1, 0.05), new Vector3(0, 1, 3), moving);

  return { scene, heat, target, strike };
};

it("wraps a single mark over both sides of a seam and follows the object", () => {
  const { target, heat, strike, scene } = setup();
  strike(false);
  expect(scene.children).toHaveLength(1);
  const stain = target.children.at(-1);
  expect(stain?.children).toHaveLength(2);
  target.position.x = 2;
  expect(stain?.getWorldPosition(new Vector3()).x).toBeCloseTo(2);
  heat.clear();
  expect(target.children).toHaveLength(3);
  heat.dispose();
});

it("fades the smoke independently of the scorch and clears both on reset", () => {
  const { target, heat, strike, scene } = setup();
  strike(true);
  expect(heat.advance(0.05)).toBe(true);
  expect(scene.children).toHaveLength(2);
  expect(heat.advance(1.3)).toBe(false);
  expect(scene.children).toHaveLength(1);
  expect(target.children).toHaveLength(4);
  strike(true);
  heat.clear();
  expect(heat.advance(0)).toBe(false);
  expect(target.children).toHaveLength(3);
  expect(scene.children).toHaveLength(1);
  heat.dispose();
});

it("only ignites sustained contact and lets flames die after release", () => {
  const { scene, heat, target } = setup();

  const hold = () =>
    heat.hold(target, new Vector3(0, 1, 0.05), new Vector3(0, 1, 3), false);

  hold();
  heat.advance(1);
  heat.release();
  expect(heat.advance(1)).toBe(false);
  hold();
  heat.advance(1.7);
  expect(scene.children).toHaveLength(2);
  heat.release();
  expect(heat.advance(0.5)).toBe(true);
  expect(heat.advance(4)).toBe(false);
  expect(scene.children).toHaveLength(1);
  hold();
  heat.advance(2);
  heat.clear();
  expect(heat.advance(0)).toBe(false);
  expect(scene.children).toHaveLength(1);
  heat.dispose();
});
