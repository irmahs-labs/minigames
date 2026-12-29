import { Body, Box, Material, Plane, Vec3, World } from "cannon-es";
import type { ContactEquation } from "cannon-es";

import type { ObjectId } from "./objects";
import { carryHeight, FURNITURE, insideRoom, WALL_IDS, WALLS } from "./room";
import type { WallId } from "./room";
import { fling, GRAVITY, isRubber, wear } from "./rules";
import type { Point, Sample } from "./rules";
import { WEAPONS } from "./weapons";
import type { WeaponId } from "./weapons";

interface Solid {
  at: Point;
  size: Point;
}

/** An object as the simulation sees it: a box standing at `at`, and the boxes
 * it breaks into, placed from its middle. */
export interface Model extends Solid {
  id: ObjectId;
  pieces: Solid[];
}

export interface Heard {
  /** It broke, at this speed. */
  broke: (index: number, speed: number) => void;
  /** It took a knock and is still in one piece. */
  held: (index: number, speed: number) => void;
  /** It hit a wall hard enough to leave a mark. */
  marked: (wall: WallId, at: Point) => void;
}

const STEP = 1 / 180;

/** Shards have come to rest by now, in seconds. A few go on trembling on a
 * corner for good, which would keep the page drawing: they are stopped. */
const SETTLED = 4.5;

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
  /** How much of it is used up (`wear`): it breaks at 1. */
  damage: number;
  /** The bodies of its pieces, in the same order, once it is broken. */
  shards: Body[];
  brokenFor: number;
  state: "whole" | "held" | "broken";
}

const makeThing = (model: Model): Thing => {
  const { x, y, z } = model.size;

  const body = new Body({
    mass: Math.min(20, Math.max(0.3, x * y * z * 260)),
    material: isRubber(model.id) ? RUBBER : HARD,
    collisionFilterGroup: WHOLE,
    collisionFilterMask: WHOLE_MEETS,
    angularDamping: 0.25,
    linearDamping: 0,
    sleepSpeedLimit: 0.3,
    sleepTimeLimit: 0.35,
  });

  body.addShape(boxOf(model.size));

  return {
    ...model,
    body,
    brokenFor: 0,
    damage: 0,
    shards: [],
    state: "whole",
  };
};

const buildRoom = (world: World) => {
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

  for (const { at, size } of FURNITURE) {
    const [x, y, z] = size;
    const block = new Body(solid).addShape(boxOf({ x, y, z }));
    block.position.set(...at);
    world.addBody(block);
  }

  return walls;
};

/** The room without its looks: what stands where, what is moving, and what
 * breaks. `scene.ts` draws whatever this says. */
export const openSimulation = (models: readonly Model[], heard: Heard) => {
  // The default broadphase checks every pair. With a hundred bodies or so that
  // costs little, and cannon-es' SAPBroadphase let things fall through a crate.
  const world = new World({
    allowSleep: true,
    gravity: new Vec3(0, -GRAVITY, 0),
  });

  const walls = buildRoom(world);
  const things = models.map(makeThing);

  // Two bodies meet in the middle of a step, when nothing may be removed.
  const impacts: {
    index: number;
    speed: number;
    push: Vec3;
    wall: WallId | undefined;
  }[] = [];

  for (const [index, { body }] of things.entries()) {
    body.addEventListener(
      "collide",
      (event: { body: Body; contact: ContactEquation }) => {
        impacts.push({
          index,
          push: body.velocity
            .scale(0.5)
            .vadd(event.body.velocity.scale(event.body.mass ? 0.4 : 0)),
          // Below zero they are parting, as when something is knocked off a
          // table: that is no hit.
          speed: event.contact.getImpactVelocityAlongNormal(),
          wall: walls.get(event.body),
        });
      }
    );
  }

  const smash = (thing: Thing, push: Vec3) => {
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
  const knock = (index: number, speed: number, push: Vec3, isSharp = false) => {
    const thing = things[index];

    if (!thing || thing.state === "broken") {
      return;
    }

    thing.damage += wear(thing.id, speed, isSharp);

    if (thing.damage >= 1) {
      smash(thing, push);
      heard.broke(index, speed);
    } else if (speed > 1.2) {
      heard.held(index, speed);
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
    const goal = new Vec3(to.x, carryHeight(to) + thing.size.y / 2, to.z);
    body.position.lerp(goal, pull, body.position);
    // Picked up off the floor, it is turned the right way up again.
    body.quaternion.slerp(new Body().quaternion, pull, body.quaternion);
  };

  const isMoving = () =>
    world.bodies.some(
      (body) => body.type === Body.DYNAMIC && body.sleepState !== Body.SLEEPING
    );

  const step = () => {
    world.step(STEP);

    for (const { index, push, speed, wall } of impacts.splice(0)) {
      const at = things[index]?.body.position;

      if (at && wall && speed > 4) {
        heard.marked(wall, at);
      }

      knock(index, speed, push);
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

  const putBack = () => {
    carried = null;
    impacts.length = 0;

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

  putBack();

  return {
    things,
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
      thing.state = "held";
      body.type = Body.KINEMATIC;
      body.collisionResponse = false;
      body.collisionFilterMask = 0;
      body.velocity.set(0, 0, 0);
      body.angularVelocity.set(0, 0, 0);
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
      const centre = things[index]?.body.position.clone();
      const { isSharp, reach, shove, speed } = WEAPONS[weapon];

      if (!centre) {
        return;
      }

      for (const [other, { body, state }] of things.entries()) {
        const gap = body.position.distanceTo(centre);
        const force = other === index ? 1 : 1 - gap / Math.max(reach, 0.01);

        if (state !== "whole" || force <= 0) {
          continue;
        }

        const push = new Vec3(direction.x, 0.32, direction.z).scale(
          shove * force
        );

        knock(other, speed * force, push, isSharp);

        if (things[other]?.state === "whole") {
          body.wakeUp();
          // Clear of what it stands on, whose grip would turn the blow into spin.
          body.position.y += 0.02;
          body.velocity.vadd(push, body.velocity);
          body.angularVelocity.set(spread(3), spread(3), spread(3));
        }
      }
    },
  };
};

export type Simulation = ReturnType<typeof openSimulation>;
