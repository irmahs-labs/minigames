// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { planFor } from "./homes";
import type { ObjectId } from "./objects";
import { ROOM } from "./room";
import { motionFor, aimAt, fling, GRAVITY, sizeInRoom, wear } from "./rules";
import { openSimulation } from "./simulation";
import type { Simulation } from "./simulation";
import { WEAPON_IDS, WEAPONS } from "./weapons";

const cube = (side: number) => ({ x: side, y: side, z: side });

const FORWARD = { x: 0, z: -1 };

/** A room with only these in it, each a 20 cm cube that breaks into eight. */
const roomWith = (
  ...things: [id: ObjectId, at: [x: number, y: number, z: number]][]
) => {
  const heard = {
    bounced: vi.fn(),
    broke: vi.fn(),
    held: vi.fn(),
    marked: vi.fn(),
  };

  const pieces = [-0.05, 0.05].flatMap((x) =>
    [-0.05, 0.05].flatMap((y) =>
      [-0.05, 0.05].map((z) => ({ at: { x, y, z }, size: cube(0.1) }))
    )
  );

  const simulation = openSimulation(
    things.map(([id, [x, y, z]]) => ({
      at: { x, y: y + 0.1, z },
      id,
      pieces,
      size: cube(0.2),
    })),
    heard,
    "dining"
  );

  return { heard, simulation };
};

const FLOOR: [number, number, number] = [0, 0, 1.4];
const TABLE: [number, number, number] = [0, 0.768, 0.35];

const settle = (simulation: Simulation) => {
  let seconds = 0;

  while (simulation.isMoving() && seconds < 12) {
    simulation.advance(0.1);
    seconds += 0.1;
  }

  return seconds;
};

const throwFrom = (
  simulation: Simulation,
  index: number,
  to: { x: number; y: number; z: number }
) => {
  simulation.pickUp(index);
  simulation.advance(0.5);
  const from = simulation.things[index]?.body.position ?? to;
  simulation.throwAt(aimAt(from, to, 11));
};

/** A drag away from the camera, by this much every frame. */
const drag = (step: number) =>
  Array.from({ length: 8 }, (_, index) => ({
    at: index * 16,
    x: 0,
    z: -index * step,
  }));

describe("small breakables", () => {
  it.each(["cup", "plate", "plant_pot", "mug", "wine_glass"] as const)(
    "clinks once, rebounds and breaks on landing: %s",
    (id) => {
      const { simulation, heard } = roomWith([id, FLOOR]);
      simulation.pickUp(0);
      simulation.advance(0.5);
      simulation.drop(1000);
      simulation.advance(0.55);
      expect(heard.bounced).toHaveBeenCalledExactlyOnceWith(
        0,
        expect.any(Number)
      );
      expect(heard.broke).not.toHaveBeenCalled();
      const height = simulation.things[0]?.body.position.y ?? 0;
      expect(height).toBeGreaterThan(0.15);
      expect(height).toBeLessThan(0.27);
      simulation.advance(0.35);
      expect(heard.bounced).toHaveBeenCalledOnce();
      expect(heard.broke).toHaveBeenCalledOnce();
      expect(heard.held).not.toHaveBeenCalled();
    }
  );
  it("cancels the pending break on reset", () => {
    const { simulation, heard } = roomWith(["cup", FLOOR]);
    simulation.pickUp(0);
    simulation.advance(0.5);
    simulation.drop(1000);
    simulation.advance(0.55);
    expect(heard.bounced).toHaveBeenCalledOnce();
    simulation.putBack();
    simulation.advance(1);
    expect(heard.broke).not.toHaveBeenCalled();
    expect(simulation.things[0]?.damage).toBe(0);
  });
  it("uses the size of the object in the room", () => {
    expect(motionFor("tall_vase", cube(0.55)).hops).toHaveLength(0);
    expect(motionFor("radio", cube(0.2)).hops).toHaveLength(1);
  });
});

describe("material and shape", () => {
  it.each(["watermelon", "crystal_ball", "disco_ball"] as const)(
    "rolls a %s across the floor before it breaks",
    (id) => {
      const { simulation, heard } = roomWith([id, FLOOR]);
      simulation.pickUp(0);
      simulation.advance(0.5);
      simulation.drop(1000);
      simulation.advance(0.68);
      const [thing] = simulation.things;
      expect(heard.bounced).toHaveBeenCalledOnce();
      expect(heard.broke).not.toHaveBeenCalled();
      expect(thing?.body.position.x).toBeGreaterThan(0.15);
      expect(Math.abs(thing?.body.angularVelocity.z ?? 0)).toBeGreaterThan(1);
      simulation.advance(0.7);
      expect(heard.broke).toHaveBeenCalledOnce();
      expect(thing?.body.position.x).toBeGreaterThan(0.5);
      simulation.putBack();
      expect(thing?.rolled).toBeNull();
    }
  );
  it("lets a metal clock survive a normal drop with a softer second bounce", () => {
    const { simulation, heard } = roomWith(["alarm_clock", FLOOR]);
    simulation.pickUp(0);
    simulation.advance(0.5);
    simulation.drop(1000);
    settle(simulation);
    expect(heard.bounced).toHaveBeenCalledTimes(2);
    expect(heard.bounced.mock.calls[1]?.[1]).toBeLessThan(
      heard.bounced.mock.calls[0]?.[1]
    );
    expect(heard.broke).not.toHaveBeenCalled();
  });
  it.each(["calculator", "music_box", "radio", "skull"] as const)(
    "rebounds a small %s before it breaks when it lands softly",
    (id) => {
      const { simulation, heard } = roomWith([id, FLOOR]);
      simulation.pickUp(0);
      simulation.advance(0.5);
      simulation.drop(1000);
      simulation.things[0]?.body.velocity.set(0, -4, 0);
      simulation.advance(0.3);
      expect(heard.bounced).toHaveBeenCalledOnce();
      expect(heard.broke).not.toHaveBeenCalled();
      simulation.advance(0.7);
      expect(heard.broke).toHaveBeenCalledOnce();
    }
  );
  it.each([
    "alarm_clock",
    "calculator",
    "crystal_ball",
    "music_box",
    "plate",
    "radio",
    "skull",
    "slim_book",
    "watermelon",
  ] as const)("smashes a %s on the spot when it hits hard", (id) => {
    const { simulation, heard } = roomWith([id, FLOOR]);
    simulation.pickUp(0);
    simulation.advance(0.5);
    simulation.drop(1000);
    simulation.things[0]?.body.velocity.set(0, -10, 0);
    settle(simulation);
    expect(heard.broke).toHaveBeenCalledOnce();
    expect(heard.bounced).not.toHaveBeenCalled();
  });
});

describe("throwing", () => {
  it("breaks a vase on a wall, marks the wall and leaves the bits in the room", () => {
    const { heard, simulation } = roomWith(["vase", FLOOR]);
    throwFrom(simulation, 0, { x: -ROOM.width / 2, y: 1.6, z: 0 });
    expect(settle(simulation)).toBeLessThan(8);

    expect(heard.broke).toHaveBeenCalledOnce();
    expect(heard.marked.mock.calls[0]?.[0]).toBe("left");
    const [vase] = simulation.things;
    expect(vase?.state).toBe("broken");
    expect(vase?.shards).toHaveLength(8);

    for (const { position } of vase?.shards ?? []) {
      expect(position.y).toBeGreaterThan(0.03);
      expect(position.y).toBeLessThan(1);
      expect(Math.abs(position.x)).toBeLessThan(ROOM.width / 2);
      expect(Math.abs(position.z)).toBeLessThan(ROOM.depth / 2);
    }
  });

  it.each(["mug", "vase", "wine_glass", "watermelon", "radio"] as const)(
    "smashes a %s on the wall it is thrown at, but bounces it off when tossed",
    (id) => {
      const wall = -ROOM.width / 2;
      const thrown = roomWith([id, FLOOR]);
      throwFrom(thrown.simulation, 0, { x: wall, y: 1.2, z: 1.2 });
      settle(thrown.simulation);
      expect(thrown.heard.bounced).not.toHaveBeenCalled();
      expect(thrown.heard.broke).toHaveBeenCalledOnce();
      expect(thrown.simulation.things[0]?.body.position.x).toBeLessThan(
        wall + 0.4
      );

      const tossed = roomWith([id, FLOOR]);
      tossed.simulation.pickUp(0);
      tossed.simulation.advance(0.5);
      tossed.simulation.throwAt({ x: -6, y: 1.4, z: 0 });
      tossed.simulation.advance(0.5);
      expect(tossed.heard.bounced).toHaveBeenCalledOnce();
      expect(tossed.heard.broke).not.toHaveBeenCalled();
    }
  );

  it("smashes on the edge of a shelf too, not only flat on a wall", () => {
    const heard = {
      bounced: vi.fn(),
      broke: vi.fn(),
      held: vi.fn(),
      marked: vi.fn(),
    };

    const simulation = openSimulation(
      [
        {
          id: "watermelon",
          at: { x: 0, y: 1.1, z: 1.4 },
          pieces: [],
          size: cube(0.36),
        },
      ],
      heard,
      "kitchen"
    );

    simulation.pickUp(0);
    simulation.moveTo({ x: -0.6, z: 0.3 }, 0);
    simulation.advance(0.5);
    const from = simulation.things[0]?.body.position ?? cube(1);
    simulation.throwAt(aimAt(from, { x: -ROOM.width / 2, y: 1.5, z: 0 }, 11));
    simulation.advance(0.5);
    expect(heard.marked).not.toHaveBeenCalled();
    expect(heard.bounced).not.toHaveBeenCalled();
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("breaks one object on another, and both of them when both are fragile", () => {
    const { heard, simulation } = roomWith(["mug", FLOOR], ["vase", TABLE]);
    throwFrom(simulation, 0, { x: 0, y: 0.868, z: 0.35 });
    settle(simulation);
    expect(new Set(heard.broke.mock.calls.map(([index]) => index))).toEqual(
      new Set([0, 1])
    );
  });

  it("only bounces a rubber duck, however often it is thrown", () => {
    const { heard, simulation } = roomWith(["rubber_duck", FLOOR]);

    for (let go = 0; go < 5; go += 1) {
      throwFrom(simulation, 0, { x: 0, y: 1.2, z: -ROOM.depth / 2 });
      settle(simulation);
    }

    expect(heard.broke).not.toHaveBeenCalled();
    expect(heard.held).toHaveBeenCalled();
    expect(simulation.things[0]?.state).toBe("whole");
  });

  it("lands where it was aimed", () => {
    const from = { x: 1, y: 1.2, z: 1 };
    const to = { x: -1.5, y: 1.9, z: -1.8 };
    const velocity = aimAt(from, to, 11);
    const time = (to.x - from.x) / velocity.x;
    expect(from.z + velocity.z * time).toBeCloseTo(to.z);
    expect(from.y + velocity.y * time - (GRAVITY * time ** 2) / 2).toBeCloseTo(
      to.y
    );
  });
});

describe("the hand", () => {
  it("throws on a flick, and puts down when it has stopped", () => {
    const thrown = fling(drag(0.08));
    expect(thrown?.z).toBeLessThan(-6);
    expect(thrown?.x).toBeCloseTo(0);
    expect(fling(drag(0.004))).toBeNull();
    expect(fling([])).toBeNull();
    expect(fling([{ at: 0, x: 0, z: 0 }])).toBeNull();
    // However wild the drag, a throw stays one the room can take.
    expect(Math.abs(fling(drag(3))?.z ?? 0)).toBeLessThanOrEqual(13);
  });

  it("still throws on a device too slow to see much of the flick", () => {
    const samples = [0, 200, 400].map((at) => ({ at, x: 0, z: at * -0.004 }));
    expect(fling(samples)?.z).toBeLessThan(-5);
  });

  it("puts a vase down on the table unharmed, but drops it on the floor", () => {
    const { heard, simulation } = roomWith(["vase", TABLE]);
    simulation.pickUp(0);
    simulation.moveTo({ x: 0.3, z: 0.35 }, 0);
    simulation.advance(0.6);
    expect(simulation.drop(1000)).toBe(false);
    settle(simulation);
    expect(heard.broke).not.toHaveBeenCalled();
    expect(simulation.things[0]?.body.position.y).toBeCloseTo(0.868, 1);

    simulation.pickUp(0);
    simulation.moveTo({ x: 0.3, z: 1.4 }, 2000);
    simulation.advance(0.6);
    simulation.drop(3000);
    settle(simulation);
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("throws at the wall when a fast drag runs into it", () => {
    const { heard, simulation } = roomWith(["vase", FLOOR]);
    simulation.pickUp(0);
    let isThrown = false;

    for (let step = 0; step < 12 && !isThrown; step += 1) {
      isThrown = simulation.moveTo({ x: step * 0.3, z: 1 }, step * 16);
      simulation.advance(0.016);
    }

    expect(isThrown).toBe(true);
    settle(simulation);
    expect(heard.marked.mock.calls[0]?.[0]).toBe("right");
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("can't pick up what is broken", () => {
    const { simulation } = roomWith(["vase", TABLE]);
    simulation.hit(0, "hammer", FORWARD);
    simulation.pickUp(0);
    expect(simulation.things[0]?.state).toBe("broken");
  });
});

describe("the armory", () => {
  it.each(WEAPON_IDS)("breaks glass in one blow with the %s", (weapon) => {
    const { heard, simulation } = roomWith(["wine_glass", TABLE]);
    simulation.hit(0, weapon, FORWARD);
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("needs a second blow of the hammer for metal", () => {
    const { heard, simulation } = roomWith(["trophy", FLOOR]);
    simulation.hit(0, "hammer", FORWARD);
    expect(heard.held).toHaveBeenCalledOnce();
    expect(heard.broke).not.toHaveBeenCalled();
    simulation.hit(0, "hammer", FORWARD);
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("gets through the rubber duck with the axe alone", () => {
    for (const weapon of WEAPON_IDS) {
      expect(wear("rubber_duck", WEAPONS[weapon].speed)).toBe(0);
      const { heard, simulation } = roomWith(["rubber_duck", TABLE]);
      simulation.hit(0, weapon, FORWARD);
      expect(heard.broke).toHaveBeenCalledTimes(weapon === "axe" ? 1 : 0);
    }
  });

  it("bats a book across the room into the wall", () => {
    const { heard, simulation } = roomWith(["thick_novel", TABLE]);
    simulation.hit(0, "bat", { x: 1, z: 0 });
    expect(heard.broke).not.toHaveBeenCalled();
    settle(simulation);
    expect(heard.marked.mock.calls[0]?.[0]).toBe("right");
    expect(heard.broke).toHaveBeenCalledOnce();
  });

  it("only strikes the selected object", () => {
    const beside: [number, number, number] = [0.5, 0.768, 0.35];

    const hammered = roomWith(["vase", TABLE], ["mug", beside]);
    hammered.simulation.hit(0, "hammer", FORWARD);
    expect(hammered.heard.broke).toHaveBeenCalledOnce();
  });
});

describe("the room", () => {
  it("is put back as it was, with nothing left moving", () => {
    const { heard, simulation } = roomWith(["vase", TABLE], ["mug", FLOOR]);
    simulation.hit(0, "hammer", FORWARD);
    simulation.pickUp(1);
    simulation.advance(0.2);
    simulation.putBack();

    expect(simulation.isMoving()).toBe(false);

    for (const { at, body, damage, shards, state } of simulation.things) {
      expect(state).toBe("whole");
      expect(damage).toBe(0);
      expect(shards).toHaveLength(0);
      expect(body.position.y).toBeCloseTo(at.y);
    }

    simulation.hit(0, "hammer", FORWARD);
    expect(heard.broke).toHaveBeenLastCalledWith(0, WEAPONS.hammer.speed);
  });

  it("shows a pencil bigger and a piano smaller than they are", () => {
    expect(sizeInRoom(0.18)).toBeGreaterThan(0.18);
    expect(sizeInRoom(1.6)).toBeLessThan(1.6);
    expect(sizeInRoom(1.6)).toBeGreaterThan(sizeInRoom(0.18));
  });
});

it("drops the upper plate when the bottom plate is taken", () => {
  const { simulation } = roomWith(["plate", FLOOR], ["plate", [0, 0.2, 1.4]]);
  simulation.pickUp(0);
  simulation.advance(0.3);
  expect(simulation.things[1]?.body.position.y).toBeLessThan(0.25);
});

const emptyRoom = (layout: "living" | "dining") =>
  openSimulation(
    [],
    { bounced: vi.fn(), held: vi.fn(), marked: vi.fn(), broke: vi.fn() },
    layout
  );

describe("Furniture damage", () => {
  const push = { x: 0, y: 0, z: -1 };
  it("detaches one leg, collapses only that chair on a second, then restores it", () => {
    const sim = emptyRoom("dining");
    const { furniture } = sim;
    const { parts } = planFor("dining");

    const frame = parts.find((piece) => piece.joint?.frame.kind === "chair")
      ?.joint?.frame;

    const members = parts.flatMap(({ joint }, index) =>
      joint?.frame === frame ? [index] : []
    );

    const leg = members[3] ?? -1;
    const start = furniture.bodies[leg]?.position.clone();
    expect(furniture.strike(leg, "hammer", push)).toBe("snap");
    expect([...furniture.loose]).toEqual([leg]);
    sim.advance(0.2);
    expect(furniture.bodies[leg]?.position).not.toEqual(start);
    furniture.strike(members[4] ?? -1, "axe", push);
    expect(furniture.loose).toEqual(new Set(members));
    sim.advance(0.5);
    sim.putBack();
    expect(furniture.loose.size).toBe(0);
    expect(furniture.bodies[leg]?.position).toEqual(start);
    expect(sim.isMoving()).toBe(false);
  });
  it("scorches, tears and then dislodges upholstery", () => {
    const sim = emptyRoom("living");
    const { furniture } = sim;
    expect(furniture.strike(3, "pan", push)).toBeNull();
    expect(furniture.strike(3, "axe", push)).toBe("tear");
    expect(furniture.loose.size).toBe(0);
    expect(furniture.strike(3, "axe", push)).toBe("soft");
    expect(furniture.loose.has(3)).toBe(true);
    sim.putBack();
    expect(furniture.torn.size).toBe(0);
  });
});

describe("built-in furniture", () => {
  const away = { x: 0, y: 0, z: 1 };
  it.each([
    "kitchen",
    "living",
    "dining",
    "bedroom",
    "office",
    "computer",
    "pottery",
    "museum",
    "grocery",
  ] as const)("releases and restores the open storage unit in %s", (layout) => {
    const { parts, doorIndex } = planFor(layout);
    expect(parts.every((piece) => piece.joint)).toBe(true);

    const sim = openSimulation(
      [],
      { bounced: vi.fn(), held: vi.fn(), broke: vi.fn(), marked: vi.fn() },
      layout
    );

    const door = sim.furniture.bodies[doorIndex];
    const start = door?.position.clone();
    sim.setDoor(-1.3);
    expect(door?.position).not.toEqual(start);
    sim.furniture.strike(doorIndex, "hammer", away);
    sim.advance(0.2);

    for (const [i, piece] of parts.entries()) {
      expect(sim.furniture.loose.has(i)).toBe(
        piece.joint?.frame.kind === "storage"
      );
    }

    sim.putBack();
    expect(door?.position).toEqual(start);
    expect(sim.furniture.loose.size).toBe(0);
  });

  it("brings down the sink and stove with the countertop but leaves the hood mounted", () => {
    const sim = openSimulation(
      [],
      { bounced: vi.fn(), held: vi.fn(), broke: vi.fn(), marked: vi.fn() },
      "kitchen"
    );

    const { parts } = planFor("kitchen");
    sim.furniture.strike(
      parts.findIndex((p) => p.size[0] > 4 && p.size[1] === 0.06),
      "hammer",
      away
    );

    for (const [i, p] of parts.entries()) {
      if (p.joint?.frame.kind === "appliance" && p.at[0] > -2) {
        expect(sim.furniture.loose.has(i)).toBe(p.at[1] < 1.8);
      }
    }
  });
});

it("breaks objects and detaches furniture within an electronics blast only once", () => {
  const { simulation, heard } = roomWith(
    ["laptop", TABLE],
    ["rubber_duck", [0.32, 0.768, 0.35]],
    ["plate", [2, 0.768, 0.35]]
  );

  const radius = simulation.explode(0);
  expect(radius).toBeGreaterThan(0.32);
  expect(simulation.things.map((item) => item.state)).toEqual([
    "broken",
    "broken",
    "whole",
  ]);
  expect(simulation.furniture.loose.size).toBeGreaterThan(0);
  expect(simulation.explode(0)).toBe(0);
  expect(heard.broke).toHaveBeenCalledTimes(2);
  simulation.putBack();
  expect(simulation.furniture.loose.size).toBe(0);
  expect(simulation.things.every((item) => item.state === "whole")).toBe(true);
});

it("detonates a smashed laptop only once per reset", () => {
  const { simulation } = roomWith(["laptop", TABLE]);
  simulation.hit(0, "hammer", FORWARD);
  expect(simulation.things[0]?.state).toBe("broken");
  expect(simulation.explode(0)).toBeGreaterThan(0);
  expect(simulation.explode(0)).toBe(0);
  simulation.putBack();
  expect(simulation.explode(0)).toBeGreaterThan(0);
});

it("shares one blast across the fridge panels and a separate one for the stove", () => {
  const { parts, doorIndex } = planFor("kitchen");

  const sim = openSimulation(
    [],
    { bounced: vi.fn(), held: vi.fn(), broke: vi.fn(), marked: vi.fn() },
    "kitchen"
  );

  const panel = parts.findIndex(
    (p, i) => i !== doorIndex && p.joint?.frame.kind === "storage"
  );

  const stove = parts.findIndex(
    (p) => p.joint?.frame.kind === "appliance" && p.joint.frame.powered
  );

  sim.furniture.strike(doorIndex, "hammer", { ...FORWARD, y: 0 });
  expect(sim.explodeFixture(doorIndex)).toBeGreaterThan(1);
  expect(sim.explodeFixture(panel)).toBe(0);
  expect(sim.explodeFixture(stove)).toBeGreaterThan(1);
});
