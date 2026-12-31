import { Body, Box, Material, Plane, Sphere, Vec3, World } from "cannon-es";
import type { ContactEquation } from "cannon-es";

import { furniturePhysics } from "./breakage";
import { blastRadius } from "./fuel";
import type { part } from "./furniture";
import { planFor, storage, insideStorage } from "./homes";
import type { Layout } from "./homes";
import type { ObjectId } from "./objects";
import { carryHeight, insideRoom, WALL_IDS, WALLS } from "./room";
import type { WallId } from "./room";
import { motionFor, fling, GRAVITY, isRubber, shatters, wear } from "./rules";
import type { Point, Sample } from "./rules";
import { WEAPONS } from "./weapons";
import type { WeaponId } from "./weapons";

interface Solid {
  at: Point;
  size: Point;
}

/** An object as the simulation sees it: a solid standing at `at`, and the boxes
 * it breaks into, placed from its middle. */
export interface Model extends Solid {
  id: ObjectId;
  pieces: Solid[];
}

export interface Heard {
  /** It broke, at this speed. */
  broke: (index: number, speed: number) => void;
  bounced: (index: number, speed: number) => void;
  /** It took a knock and is still in one piece. */
  held: (index: number, speed: number) => void;
  /** It hit a wall hard enough to leave a mark. */
  marked: (wall: WallId, at: Point) => void;
}

const STEP = 1 / 180;

/** Shards have come to rest by now, in seconds. A few go on trembling on a
 * corner for good, which would keep the page drawing: they are stopped. */
const SETTLED = 4.5;

/** What is left of `flying` after each step: gone in about a tenth of a second,
 * well before a thing that bounced comes down again. */
const FLYING_FADES = 0.95;

// Groups for what can touch what: shards fall on the room and pass through
// each other and the objects, which keeps hundreds of them cheap.
const IN_ROOM = 1;
const WHOLE = 2;
const SHARD = 4;
const WHOLE_MEETS = IN_ROOM + WHOLE;

const HARD = new Material({ friction: 0.6, restitution: 0.3 });
const RUBBER = new Material({ friction: 0.6, restitution: 0.95 });
const SURFACE = new Material({ friction: 0.75, restitution: 0.85 });

const boxOf = ({ x, y, z }: Point) =>
  new Box(
    new Vec3(
      Math.max(0.006, x / 2),
      Math.max(0.006, y / 2),
      Math.max(0.006, z / 2)
    )
  );

const spread = (size: number) => (Math.random() - 0.5) * 2 * size;

export interface Thing extends Model {
  body: Body;
  motion: ReturnType<typeof motionFor>;
  hops: number;
  rolled: number | null;
  /** How fast it is flying, or was a moment ago: a hard throw that clips a
   * shelf on its way is still a hard throw when it reaches the wall. */
  flying: number;
  /** At 1 it breaks, or is due to shatter on landing after a bounce. */
  damage: number;
  /** The bodies of its pieces, in the same order, once it is broken. */
  shards: Body[];
  brokenFor: number;
  state: "whole" | "held" | "broken";
}

const makeThing = (model: Model): Thing => {
  const { x, y, z } = model.size;

  const motion = motionFor(model.id, model.size);

  const body = new Body({
    mass: Math.min(20, Math.max(0.3, x * y * z * 260)),
    material: isRubber(model.id) ? RUBBER : HARD,
    collisionFilterGroup: WHOLE,
    collisionFilterMask: WHOLE_MEETS,
    angularDamping: motion.round ? 0.7 : 0.25,
    linearDamping: 0,
    sleepSpeedLimit: 0.3,
    sleepTimeLimit: 0.35,
  });

  body.addShape(motion.round ? new Sphere(y / 2) : boxOf(model.size));

  return {
    ...model,
    motion,
    hops: 0,
    rolled: null,
    flying: 0,
    body,
    brokenFor: 0,
    damage: 0,
    shards: [],
    state: "whole",
  };
};

const buildRoom = (
  world: World,
  layout: Layout,
  parts: ReturnType<typeof part>[]
) => {
  const walls = new Map<Body, WallId>();
  const solid = { mass: 0, material: SURFACE, collisionFilterGroup: IN_ROOM };
  const floor = new Body(solid).addShape(new Plane());
  floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(floor);

  for (const id of WALL_IDS) {
    const { at, turn } = WALLS[id];
    const wall = new Body(solid).addShape(new Plane());
    wall.position.set(...at);
    wall.quaternion.setFromEuler(0, turn, 0);
    world.addBody(wall);
    walls.set(wall, id);
  }

  const fixtures = parts.map(({ at, size, joint }) => {
    const [x, y, z] = size;
    const block = new Body(solid).addShape(boxOf({ x, y, z }));

    // Tiny decorative meshes should not block throws or toss nearby furniture.
    if (joint?.frame.kind === "decoration") {
      block.collisionFilterGroup = SHARD;
      block.collisionFilterMask = IN_ROOM;
    }

    block.position.set(...at);
    world.addBody(block);

    return block;
  });

  const door = fixtures[planFor(layout).doorIndex];

  if (!door) {
    throw new Error("Missing storage door");
  }

  return { walls, door, fixtures };
};

// Give the piece a small hop without letting fast throws ricochet across the room.
const rebound = (body: Body, normal: Vec3, speed: number, scale: number) => {
  const lift = Math.min(1.7, 1.14 + speed * 0.06) * scale;
  const { velocity } = body;
  velocity.addScaledVector(-velocity.dot(normal), normal, velocity);
  velocity.scale(0.42, velocity);
  velocity.addScaledVector(lift, normal, velocity);

  if (Math.abs(normal.y) < 0.2) {
    velocity.y = Math.max(0.85 * scale, velocity.y);
  }

  body.angularVelocity.scale(0.3, body.angularVelocity);
  body.wakeUp();
};

// Carry the throw's horizontal momentum into a roll without slipping.
// For a vertical drop, tip the ball toward the open centre of the room.
const roll = (thing: Thing, push: Vec3) => {
  const { body, size } = thing;
  const direction = new Vec3(push.x, 0, push.z);
  const speed = direction.normalize();

  if (speed < 0.15) {
    direction.set(body.position.x > 0 ? -1 : 1, 0, 0);
  }

  direction.scale(Math.min(2.6, Math.max(1.35, speed)), body.velocity);
  const radius = size.y / 2;
  body.angularVelocity.set(
    body.velocity.z / radius,
    0,
    -body.velocity.x / radius
  );
  body.wakeUp();
  thing.rolled = 0;
};

const bounce = (thing: Thing, normal: Vec3, speed: number, push: Vec3) => {
  const { body, motion } = thing;

  if (motion.round) {
    if (thing.damage < 1 || thing.rolled !== null) {
      return false;
    }

    if (normal.y > 0.7) {
      roll(thing, push);
    } else {
      rebound(body, normal, speed, 1.1);
    }

    return true;
  }

  const scale = motion.hops[thing.hops];

  if (
    scale === undefined ||
    (thing.damage < 1 && speed < 3 && thing.hops === 0)
  ) {
    return false;
  }

  rebound(body, normal, speed, scale);
  thing.hops += 1;

  return true;
};

const finishedRolling = (thing: Thing, world: World) => {
  const { body } = thing;

  if (thing.rolled === null || thing.state !== "whole") {
    return false;
  }

  const supported = world.contacts.some(
    ({ bi, bj, ni }) =>
      (bi === body && ni.y < -0.7) || (bj === body && ni.y > 0.7)
  );

  if (!supported) {
    return false;
  }

  thing.rolled += Math.hypot(
    body.position.x - body.previousPosition.x,
    body.position.z - body.previousPosition.z
  );

  return (
    thing.rolled >= Math.max(0.55, thing.size.y * 2.5) ||
    body.velocity.length() < 0.22
  );
};

/** The room without its looks: what stands where, what is moving, and what
 * breaks. `scene.ts` draws whatever this says. */
export const openSimulation = (
  models: readonly Model[],
  heard: Heard,
  layout: Layout,
  parts: ReturnType<typeof part>[] = planFor(layout).furniture
) => {
  // The default broadphase checks every pair. With a hundred bodies or so that
  // costs little, and cannon-es' SAPBroadphase let things fall through a crate.
  const world = new World({
    allowSleep: true,
    gravity: new Vec3(0, -GRAVITY, 0),
  });

  const { walls, door, fixtures } = buildRoom(world, layout, parts);

  const surfaces = planFor(layout)
    .furniture.filter(
      ({ size, at }) =>
        size[0] > 0.24 && size[2] > 0.24 && at[1] + size[1] / 2 < 1.2
    )
    .toSorted((a, b) => b.at[1] + b.size[1] / 2 - a.at[1] - a.size[1] / 2);

  const things = models.map(makeThing);

  const furniture = furniturePhysics(parts, fixtures, ({ at, size }) => {
    for (const { body, state } of things) {
      const { x, y, z } = body.position;

      if (
        state === "whole" &&
        y > at[1] &&
        Math.abs(x - at[0]) < size[0] / 2 + 0.08 &&
        Math.abs(z - at[2]) < size[2] / 2 + 0.08
      ) {
        body.wakeUp();
      }
    }
  });

  // Two bodies meet in the middle of a step, when nothing may be removed.
  const impacts = new Map<
    number,
    {
      speed: number;
      push: Vec3;
      wall: WallId | undefined;
      normal: Vec3 | null;
    }
  >();

  for (const [index, { body }] of things.entries()) {
    body.addEventListener(
      "collide",
      (event: { body: Body; contact: ContactEquation }) => {
        const { contact } = event;

        // Several corners can strike at once. Count only the strongest contact
        // per object in a step so a bounce cannot also be its own landing.
        const speed = contact.getImpactVelocityAlongNormal();

        if (speed <= (impacts.get(index)?.speed ?? 0)) {
          return;
        }

        // The solver normal points from bi towards bj. We want away from the surface.
        const normal =
          event.body.mass === 0
            ? contact.ni.scale(contact.bi === body ? -1 : 1)
            : null;

        impacts.set(index, {
          normal,
          speed,
          push: body.velocity
            .scale(0.5)
            .vadd(event.body.velocity.scale(event.body.mass ? 0.4 : 0)),

          wall: walls.get(event.body),
        });
      }
    );
  }

  // Sleeping plates need gravity again when a lower one is pulled free.
  const wakeStack = (support: Thing) => {
    if (support.id !== "plate") {
      return;
    }

    const at = support.body.position;

    for (const { body, state, id } of things) {
      const other = body.position;

      if (
        id === "plate" &&
        state === "whole" &&
        other.y > at.y &&
        Math.hypot(other.x - at.x, other.z - at.z) < support.size.x
      ) {
        body.wakeUp();
      }
    }
  };

  const smash = (thing: Thing, push: Vec3) => {
    wakeStack(thing);
    const { body } = thing;
    thing.state = "broken";
    world.removeBody(body);

    for (const { at, size } of thing.pieces) {
      const away = body.quaternion.vmult(new Vec3(at.x, at.y, at.z));

      const shard = new Body({
        mass: 0.1,
        material: HARD,
        position: body.position.vadd(away),
        quaternion: body.quaternion.clone(),
        collisionFilterGroup: SHARD,
        collisionFilterMask: IN_ROOM,
        angularDamping: 0.35,
        linearDamping: 0.08,
        sleepSpeedLimit: 0.5,
        sleepTimeLimit: 0.15,
      });

      shard.addShape(boxOf(size));
      away.normalize();
      away.scale(0.7 + Math.random() * 1.7, shard.velocity);
      shard.velocity.vadd(push, shard.velocity);
      shard.velocity.y += 0.4 + Math.random() * 1.6;
      shard.angularVelocity.set(spread(14), spread(14), spread(14));
      thing.shards.push(shard);
      world.addBody(shard);
    }
  };

  /** One knock, from a wall, another object or a weapon. */
  const knock = (
    index: number,
    speed: number,
    push: Vec3,
    isSharp = false,
    normal: Vec3 | null = null
  ) => {
    const thing = things[index];

    if (!thing || thing.state === "broken") {
      return;
    }

    if (speed < 0.4) {
      return;
    }

    thing.damage += wear(thing.id, speed, isSharp);

    // Thrown hard, it smashes where it hits. Only a softer hit bounces.
    if (
      normal &&
      !shatters(thing.damage, thing.flying) &&
      bounce(thing, normal, speed, push)
    ) {
      heard.bounced(index, speed);

      return;
    }

    if (thing.damage >= 1) {
      smash(thing, push);
      heard.broke(index, speed);
    } else {
      thing.hops = 0;

      if (speed > 1.2) {
        heard.held(index, speed);
      }
    }
  };

  let carried: {
    thing: Thing;
    to: Pick<Point, "x" | "z">;
    samples: Sample[];
  } | null = null;

  const letGo = (velocity: Point | null) => {
    if (!carried) {
      return;
    }

    const { body } = carried.thing;
    body.type = Body.DYNAMIC;
    body.collisionResponse = true;
    body.collisionFilterMask = WHOLE_MEETS;
    body.updateMassProperties();
    body.wakeUp();
    body.velocity.set(0, 0, 0);
    body.angularVelocity.set(0, 0, 0);

    if (velocity) {
      body.velocity.set(velocity.x, velocity.y, velocity.z);
      body.angularVelocity.set(spread(7), spread(7), spread(7));
    }

    carried.thing.state = "whole";
    carried = null;
  };

  const carry = (dt: number) => {
    if (!carried) {
      return;
    }

    const { thing, to } = carried;
    const { body } = thing;
    const pull = 1 - Math.exp(-dt * 20);

    const goal = new Vec3(
      to.x,
      carryHeight(
        to,
        surfaces.filter(
          (surface) => !furniture.loose.has(parts.indexOf(surface))
        )
      ) +
        thing.size.y / 2,
      to.z
    );

    body.position.lerp(goal, pull, body.position);
    // Picked up off the floor, it is turned the right way up again.
    body.quaternion.slerp(new Body().quaternion, pull, body.quaternion);
  };

  const isMoving = () =>
    world.bodies.some(
      (body) => body.type === Body.DYNAMIC && body.sleepState !== Body.SLEEPING
    );

  const step = () => {
    for (const thing of things) {
      thing.flying = Math.max(
        thing.body.velocity.length(),
        thing.flying * FLYING_FADES
      );
    }

    world.step(STEP);
    furniture.settle(STEP);

    for (const [index, { push, speed, wall, normal }] of impacts) {
      const at = things[index]?.body.position;

      if (at && wall && speed > 4) {
        heard.marked(wall, at);
      }

      knock(index, speed, push, false, normal);
    }

    impacts.clear();

    for (const [index, thing] of things.entries()) {
      if (finishedRolling(thing, world)) {
        const { velocity } = thing.body;
        smash(thing, velocity.scale(0.5));
        heard.broke(index, velocity.length());
      }
    }

    // A shard that has settled is only scenery from then on.
    for (const thing of things) {
      thing.brokenFor += thing.state === "broken" ? STEP : 0;

      for (const shard of thing.shards) {
        const isStill =
          shard.sleepState === Body.SLEEPING || thing.brokenFor > SETTLED;

        if (shard.world && isStill) {
          world.removeBody(shard);
        }
      }
    }
  };

  let owed = 0;

  // A shattered device can still detonate. All panels of an appliance
  // share a single charge, even after they separate.
  const spent = new Set<object>();

  const putBack = () => {
    spent.clear();
    carried = null;
    furniture.reset();
    impacts.clear();

    for (const thing of things) {
      const { at, body, shards } = thing;

      for (const part of [body, ...shards]) {
        if (part.world) {
          world.removeBody(part);
        }
      }

      shards.length = 0;
      thing.brokenFor = 0;
      thing.damage = 0;
      thing.hops = 0;
      thing.rolled = null;
      thing.state = "whole";
      body.type = Body.DYNAMIC;
      body.collisionResponse = true;
      body.collisionFilterMask = WHOLE_MEETS;
      body.updateMassProperties();
      body.position.set(at.x, at.y, at.z);
      body.quaternion.set(0, 0, 0, 1);
      body.velocity.set(0, 0, 0);
      body.angularVelocity.set(0, 0, 0);
      world.addBody(body);
      body.sleep();
    }
  };

  const detonate = (origin: Vec3, radius: number) => {
    for (const [i, thing] of things.entries()) {
      const away = thing.body.position.vsub(origin);
      const distance = away.length();

      if (thing.state === "broken" || distance > radius) {
        continue;
      }

      if (carried?.thing === thing) {
        letGo(null);
      }

      away.normalize();
      away.scale((1 - distance / radius) * 4, away);
      away.y += 1.2;
      smash(thing, away);
      heard.broke(i, 6);
    }

    furniture.blast(origin, radius);

    return radius;
  };

  putBack();

  return {
    things,
    furniture,
    explode(index: number, point?: Point) {
      const device = things[index];

      if (!device || spent.has(device)) {
        return 0;
      }

      spent.add(device);
      const at = point ?? device.shards[0]?.position ?? device.body.position;

      return detonate(new Vec3(at.x, at.y, at.z), blastRadius(device.size));
    },
    explodeFixture(index: number) {
      const frame = parts[index]?.joint?.frame;
      const body = fixtures[index];

      if (!frame?.powered || !body || spent.has(frame)) {
        return 0;
      }

      spent.add(frame);

      const extent = Math.max(
        ...parts.filter((p) => p.joint?.frame === frame).flatMap((p) => p.size)
      );

      return detonate(
        body.position.clone(),
        blastRadius({ x: extent, y: 0, z: 0 })
      );
    },
    consume(index: number) {
      const thing = things[index];

      if (thing && thing.state !== "broken") {
        if (carried?.thing === thing) {
          letGo(null);
        }

        smash(thing, new Vec3(0, 0.35, 0));
        heard.broke(index, 2);
      }
    },
    setDoor(angle: number) {
      if (furniture.loose.has(planFor(layout).doorIndex)) {
        return;
      }

      const { x, z, width } = storage[layout];
      door.position.x = x + (Math.cos(angle) * width) / 2;
      door.position.z = z - (Math.sin(angle) * width) / 2;
      door.quaternion.setFromEuler(0, angle, 0);
      door.aabbNeedsUpdate = true;
    },
    putBack,
    isMoving,

    /** Move everything on by this long. */
    advance(seconds: number) {
      carry(seconds);
      owed += seconds;

      while (owed >= STEP) {
        owed -= STEP;
        step();
      }
    },

    pickUp(index: number) {
      const thing = things[index];

      if (thing?.state !== "whole") {
        return;
      }

      letGo(null);
      const { body } = thing;
      wakeStack(thing);
      thing.state = "held";
      thing.hops = 0;
      thing.rolled = null;
      body.type = Body.KINEMATIC;
      body.collisionResponse = false;
      body.collisionFilterMask = 0;
      body.velocity.set(0, 0, 0);
      body.angularVelocity.set(0, 0, 0);

      // Pull the selected object clear of the shelf before bringing it down.
      if (insideStorage(layout, body.position)) {
        body.position.z = storage[layout].z + 0.39;
      }

      carried = { samples: [], thing, to: insideRoom(body.position) };
    },

    /** Bring what is held over this point of the floor, at this time (ms). A
     * fast drag that runs into a wall throws it at the wall. */
    moveTo(point: Pick<Point, "x" | "z">, at: number) {
      if (!carried) {
        return false;
      }

      const { x, z } = insideRoom(point);
      carried.samples = [
        ...carried.samples.slice(-12),
        { at, x: point.x, z: point.z },
      ];
      carried.to = { x, z };
      const isPastWall = x !== point.x || z !== point.z;
      const thrown = isPastWall ? fling(carried.samples) : null;

      if (thrown && Math.hypot(thrown.x, thrown.z) >= 9) {
        letGo(thrown);

        return true;
      }

      return false;
    },

    /** Let go: a throw if the hand was moving, else it is put down. */
    drop(at: number) {
      const samples = carried?.samples ?? [];
      const last = samples.at(-1);
      // A hand that stopped before letting go isn't throwing.
      const thrown = last && at - last.at < 80 ? fling(samples) : null;
      letGo(thrown);

      return thrown !== null;
    },

    throwAt(velocity: Point) {
      letGo(velocity);
    },

    hit(index: number, weapon: WeaponId, direction: Pick<Point, "x" | "z">) {
      const thing = things[index];

      if (thing?.state !== "whole") {
        return;
      }

      const { body } = thing;
      const { isSharp, shove, speed } = WEAPONS[weapon];
      const push = new Vec3(direction.x, 0.32, direction.z).scale(shove);
      wakeStack(thing);
      knock(index, speed, push, isSharp);

      if (thing.state === "whole") {
        body.wakeUp();
        body.position.y += 0.02;
        body.velocity.vadd(push, body.velocity);
        body.angularVelocity.set(spread(3), spread(3), spread(3));
      }
    },
  };
};

export type Simulation = ReturnType<typeof openSimulation>;
