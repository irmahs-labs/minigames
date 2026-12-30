import { Group, Plane, Vector3 } from "three";
import type { Object3D, Ray } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import type { Colors } from "./colors";
import { heldWeapon, loadDrawings } from "./cutouts";
import { buildDecor } from "./decor";
import { openHeat } from "./heat";
import { planFor, storageSpots, insideStorage } from "./homes";
import type { Layout } from "./homes";
import { openMarks } from "./marks";
import { measure, mould } from "./models";
import { modelPath } from "./objects";
import type { Stock } from "./objects";
import { CARRY_HEIGHT } from "./room";
import type { WallId } from "./room";
import { aimAt, sizeInRoom } from "./rules";
import { openSimulation } from "./simulation";
import type { FurnitureSound } from "./sound";
import { openStage } from "./stage";
import { upholstery } from "./upholstery";
import type { Tool, WeaponId } from "./weapons";
import { hitsWindow, windowX, windowsFor, PANE } from "./windows";
import type { WindowWall } from "./windows";

/** What the page hears from the room. `pan` is where on the screen, from -0.5
 * on the left to 0.5 on the right. */
export interface RoomEvents {
  cabinet: (open: boolean) => void;
  bounced: (index: number, pan: number, speed: number) => void;
  blackout: (active: boolean, pan: number) => void;
  broke: (index: number, pan: number) => void;
  /** Took a hit, still in one piece. */
  held: (index: number, pan: number, speed: number) => void;
  /** A weapon came down, on an object or on the room itself. */
  struck: (
    weapon: WeaponId,
    isRoom: boolean,
    pan: number,
    damage?: FurnitureSound | null
  ) => void;
  /** This object is in your hand now, or nothing is. */
  carrying: (index: number | null) => void;
}

export type Target =
  | { fixture: number }
  | { thing: number }
  | { wall: WallId }
  | { pane: WindowWall };

const THROW = 11;

/** A press that moves less than this, in pixels, is a tap. */
const SLOP = 7;

/** Small things can be picked from this close to them, in pixels. */
const REACH = 24;

// Each compressed GLB pairs the whole and broken scenes with one shared texture.
const loadModel = async (path: string, signal: AbortSignal) => {
  const response = await fetch(`/rage-room/${path}`, { signal });

  if (!response.ok || !response.body) {
    throw new Error(`Missing model: ${path}`);
  }

  // Vite sends Content-Encoding: gzip. A plain file server can send the
  // same bytes without that header, leaving decompression to us.
  const data = await response.arrayBuffer();

  const bytes =
    new DataView(data).getUint16(0) === 0x1f_8b
      ? await new Response(
          new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))
        ).arrayBuffer()
      : data;

  signal.throwIfAborted();
  const { scenes } = await new GLTFLoader().parseAsync(bytes, "");

  return scenes;
};

/** Give each object its spot in the room and its size there. */
export const standUp = (
  stock: Stock,
  scenes: readonly Group[][],
  layout: Layout
) => {
  const sizes = scenes.map(([whole]) => measure(whole ?? new Group()));
  const longest = sizes.map(({ x, y, z }) => sizeInRoom(Math.max(x, y, z)));
  const { spots } = planFor(layout);
  const extras = storageSpots(layout);

  const tops = new Map<number, number>();

  return stock.flatMap(({ id, shelf, stackedOn }, index) => {
    const base = stackedOn ?? index;

    const spot = shelf === undefined ? spots[base] : extras[shelf];

    const real = sizes[index];
    const pair = scenes[index];

    if (!spot || !real || !pair) {
      return [];
    }

    const scale = Math.min(
      Math.min(longest[index] ?? 0, spot.longest) /
        Math.max(real.x, real.y, real.z),
      spot.depth / real.z
    );

    const made = mould(pair, scale);
    const floor = tops.get(base) ?? spot.y;
    const at = new Vector3(spot.x, floor + made.size.y / 2, spot.z);
    tops.set(base, floor + made.size.y);

    return [{ ...made, at, id }];
  });
};

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Options {
  colors: Colors;
  signal: AbortSignal;
  stock: Stock;
  layout: Layout;
  events: RoomEvents;
}

export const openRoom = async (
  canvas: HTMLCanvasElement,
  { colors, events, layout, signal, stock }: Options
) => {
  const paths = stock.map((item) => modelPath(item, "classic"));

  const files = new Map(
    [...new Set(paths)].map((path) => [path, loadModel(path, signal)])
  );

  const [drawings, ...scenes] = await Promise.all([
    loadDrawings(),
    ...paths.map((path) => files.get(path) ?? []),
  ]);

  signal.throwIfAborted();
  const things = standUp(stock, scenes, layout);
  const weaponInHand = heldWeapon(drawings);

  const shards = things.map(({ pieces }) => {
    const group = new Group().add(...pieces.map(({ model }) => model));
    group.visible = false;

    return group;
  });

  const {
    group: decor,
    fixtures,
    walls,
    door,
    repaint,
  } = buildDecor(
    layout,
    colors,
    things.flatMap(({ model, id }, i) =>
      id === "watermelon" ? [] : [model, ...(shards[i] ? [shards[i]] : [])]
    )
  );

  const rips = upholstery();
  const { parts } = planFor(layout);
  let tool: Tool = "hands";
  let carried: number | null = null;
  let lit: number | null = null;
  let isStale = true;
  /** When the weapon goes out of sight again, on a screen with no pointer. */
  let hideAt = Infinity;

  const placeOf = (index: number) =>
    things[index]?.model.position ?? new Vector3();

  let cabinetOpen = false;

  const setCabinet = (open: boolean) => {
    cabinetOpen = open;
    events.cabinet(open);
    stage.wake();
  };

  const moveDoor = (seconds: number) => {
    const end = cabinetOpen ? -Math.PI * 0.57 : 0;
    const delta = end - door.rotation.y;

    if (delta === 0) {
      return false;
    }

    const travel = reducedMotion()
      ? Math.abs(delta)
      : Math.min(Math.abs(delta), seconds * 4.8);

    door.rotation.y += Math.sign(delta) * travel;
    simulation.setDoor(door.rotation.y);
    stage.redrawShadows();

    return door.rotation.y !== end;
  };

  let collapsing = false;

  const collapse = (point: Vector3) => {
    if (collapsing) {
      return;
    }

    collapsing = true;
    const pan = stage.panOf(point);
    events.blackout(true, pan);
    weaponInHand.group.visible = false;
    stage.collapse(point, reducedMotion(), () => {
      simulation.putBack();
      rips.clear();
      setCabinet(false);
      marks.clear();
      heat.clear();
      setCarried(null);
      light(null);
      isStale = true;
      hideAt = 0;
      collapsing = false;
      events.blackout(false, pan);
    });
  };

  const simulation = openSimulation(
    things,
    {
      bounced(index, speed) {
        const at = simulation.things[index]?.body.position;

        if (at && !collapsing) {
          events.bounced(
            index,
            stage.panOf(new Vector3(at.x, at.y, at.z)),
            speed
          );
        }
      },
      broke(index) {
        const at = placeOf(index).copy(
          simulation.things[index]?.body.position ?? new Vector3()
        );

        if (!reducedMotion()) {
          marks.burst(at, performance.now());
        }

        events.broke(index, stage.panOf(at));
      },
      held(index, speed) {
        events.held(index, stage.panOf(placeOf(index)), speed);
      },
      marked(wall, { x, y, z }) {
        const group = walls.get(wall);

        if (hitsWindow(layout, wall, { x, y, z })) {
          collapse(new Vector3(x, y, z));
        } else if (group) {
          marks.crack(group, new Vector3(x, y, z));
        }
      },
    },
    layout
  );

  const available = (index: number) => {
    const body = simulation.things[index]?.body;

    return cabinetOpen || !body || !insideStorage(layout, body.position);
  };

  const isThere = (index: number) =>
    simulation.things[index]?.state !== "broken" && available(index);

  /** With motion turned down, go straight to where everything ends up. */
  const skipAhead = () => {
    for (let step = 0; step < 120 && simulation.isMoving(); step += 1) {
      simulation.advance(0.05);
    }
  };

  /** Put every model where the simulation says its body is. */
  const follow = () => {
    for (const [index, body] of simulation.furniture.bodies.entries()) {
      const mesh = fixtures[index];
      mesh?.position.copy(body.position);
      mesh?.quaternion.copy(body.quaternion);
    }

    for (const [
      index,
      { body, shards: loose, state },
    ] of simulation.things.entries()) {
      const thing = things[index];
      const group = shards[index];

      if (!thing || !group) {
        continue;
      }

      thing.model.visible = state !== "broken";
      group.visible = state === "broken";
      thing.model.position.copy(body.position);
      thing.model.quaternion.copy(body.quaternion);

      for (const [piece, { position, quaternion }] of loose.entries()) {
        const model = thing.pieces[piece]?.model;
        model?.position.copy(position);
        model?.quaternion.copy(quaternion);
      }
    }
  };

  const stage = openStage(canvas, signal, (now, seconds) => {
    const swingingDoor = moveDoor(seconds);
    const isSwinging = weaponInHand.advance(now);

    if (simulation.isMoving() || carried !== null || isStale) {
      isStale = false;
      simulation.advance(seconds);

      if (carried === null && reducedMotion()) {
        skipAhead();
      }

      follow();
      stage.redrawShadows();
    }

    for (const wall of walls.values()) {
      wall.visible = wall.worldToLocal(stage.camera.position.clone()).z > 0;
    }

    const { group } = weaponInHand;
    const distance = stage.camera.position.distanceTo(group.position);
    const tall = 2 * distance * Math.tan((stage.camera.fov * Math.PI) / 360);
    group.visible = now < hideAt;
    group.quaternion.copy(stage.camera.quaternion);
    group.scale.setScalar(tall * 0.15);
    const hasBurst = marks.advance(now);
    const smoking = heat.advance(seconds);

    return (
      swingingDoor ||
      isSwinging ||
      smoking ||
      hasBurst ||
      simulation.isMoving() ||
      carried !== null ||
      (hideAt !== Infinity && now < hideAt)
    );
  });

  signal.addEventListener("abort", rips.clear, { once: true });
  const marks = openMarks(stage.scene);
  const heat = openHeat(stage.scene);
  signal.addEventListener("abort", heat.dispose, { once: true });
  signal.addEventListener("abort", marks.dispose, { once: true });
  stage.scene.add(
    decor,
    weaponInHand.group,
    ...things.map(({ model }) => model),
    ...shards
  );

  for (const [index, { model }] of things.entries()) {
    model.userData.thing = index;
  }

  const light = (index: number | null) => {
    if (lit !== index) {
      things[lit ?? -1]?.light(false);
      things[index ?? -1]?.light(true);
      lit = index;
      stage.wake();
    }
  };

  const setCarried = (index: number | null) => {
    if (carried !== index) {
      carried = index;
      events.carrying(index);
      stage.wake();
    }
  };

  const setTool = (next: Tool) => {
    tool = next;

    if (carried !== null && next !== "hands") {
      simulation.drop(performance.now());
      setCarried(null);
    }

    const weapon = next === "hands" ? null : next;
    weaponInHand.choose(weapon);
    weaponInHand.group.position.set(0, 1.2, 0.35);
    hideAt = 0;

    light(null);
    stage.redrawShadows();
    stage.wake();
  };

  /** What is under this point of the page. */
  const pick = (x: number, y: number) => {
    const solid = [
      ...things.filter((_, index) => isThere(index)).map(({ model }) => model),
      ...decor.children.filter(({ visible }) => visible),
    ];

    const [hit] = stage.lookThrough(x, y).intersectObjects(solid);

    if (!hit) {
      return null;
    }

    let part: Object3D | null = hit.object;

    while (part && part.userData.thing === undefined) {
      part = part.parent;
    }

    // SAFETY: only this function's caller sets this, to the object's index.
    let thing = part?.userData.thing as number | undefined;

    const pane = hit.object.userData.pane === true;

    const cabinet = hit.object.userData.cabinet === true;

    if (
      thing === undefined &&
      !pane &&
      !cabinet &&
      hit.object.userData.fixture === undefined
    ) {
      let nearest = REACH;

      for (const [index, { model }] of things.entries()) {
        const at = stage.onPage(model.position);
        const gap = Math.hypot(at.x - x, at.y - y);

        if (isThere(index) && gap < nearest) {
          nearest = gap;
          thing = index;
        }
      }
    }

    return {
      cabinet,
      pane,
      surface: hit.object,
      point: hit.point,
      thing,
    };
  };

  const throwAt = (point: Vector3) => {
    const from = simulation.things[carried ?? -1]?.body.position;

    if (from) {
      simulation.throwAt(aimAt(from, point, THROW));
      setCarried(null);
    }
  };

  const damageAt = (
    surface: Object3D | undefined,
    weapon: WeaponId,
    point: Vector3,
    away: Vector3
  ) => {
    const index = surface?.userData.fixture;

    if (!surface || index === undefined) {
      return null;
    }

    const damage = simulation.furniture.strike(index, weapon, away);
    const piece = parts[index];

    if (damage === "tear" && piece) {
      rips.rip(surface, point, piece.size);
    }

    if (damage) {
      isStale = true;
      stage.redrawShadows();
    }

    return damage;
  };

  const swingAt = (
    point: Vector3,
    index: number | undefined,
    pane = false,
    surface?: Object3D
  ) => {
    if (tool === "hands") {
      return;
    }

    const weapon = tool;
    const away = point.clone().sub(stage.camera.position).setY(0).normalize();
    weaponInHand.group.position.copy(point);
    weaponInHand.swing(performance.now(), () => {
      if (pane) {
        collapse(point);

        return;
      }

      const target = index === undefined ? surface : things[index]?.model;

      if (weapon === "pan" && target) {
        heat.scorch(
          index === undefined && target.userData.fixture === undefined
            ? (target.parent ?? target)
            : target,
          point,
          stage.camera.position,
          !reducedMotion()
        );
      }

      const damage =
        index === undefined ? damageAt(surface, weapon, point, away) : null;

      events.struck(weapon, index === undefined, stage.panOf(point), damage);

      if (index !== undefined) {
        simulation.hit(index, weapon, away);
      }
    });
    stage.wake();
  };

  /** Pick it up, throw what is held at it, or hit it: whatever a tap on it
   * would do. */
  const act = (
    point: Vector3,
    thing: number | undefined,
    pane = false,
    surface?: Object3D
  ) => {
    if (tool !== "hands") {
      swingAt(point, thing, pane, surface);
    } else if (carried === null) {
      if (thing !== undefined && simulation.things[thing]?.state === "whole") {
        simulation.pickUp(thing);
        setCarried(thing);
        light(null);
      }
    } else if (thing === carried) {
      simulation.drop(performance.now());
      setCarried(null);
    } else {
      throwAt(thing === undefined ? point : placeOf(thing));
    }
  };

  const palm = new Plane(new Vector3(0, 1, 0));

  /** Where the hand is over the floor: the line of sight, at the height things
   * are carried. Looking up past it means as far as the room goes. */
  const handAt = (ray: Ray) => {
    palm.constant = -(CARRY_HEIGHT + (things[carried ?? -1]?.size.y ?? 0) / 2);
    const point = ray.intersectPlane(palm, new Vector3());

    return point && point.distanceTo(ray.origin) < 14
      ? point
      : ray.at(14, new Vector3());
  };

  let press: {
    pointer: number;
    x: number;
    y: number;
    kind: "carry" | "look" | "done";
    isDrag: boolean;
    /** It was already in hand before this press, so a tap puts it down. */
    wasHeld: boolean;
  } | null = null;

  /** A mouse keeps the weapon under it; a finger is gone again after a tap. */
  const showWeapon = ({ pointerType, timeStamp }: PointerEvent) => {
    hideAt = pointerType === "mouse" ? Infinity : timeStamp + 700;
  };

  /** What a press on this does at once: swing the one in hand,
   * or grab an object. A press on the room itself only looks around. */
  const pressOn = (event: PointerEvent, found: ReturnType<typeof pick>) => {
    if (found?.thing === undefined) {
      return "look";
    }

    if (tool !== "hands") {
      showWeapon(event);
      swingAt(found.point, found.thing);

      return "done";
    }

    if (carried === null) {
      act(found.point, found.thing, found.pane, found.surface);
    }

    return carried === found.thing ? "carry" : "look";
  };

  const onDown = (event: PointerEvent) => {
    const { button, clientX: x, clientY: y, pointerId: pointer } = event;

    if (press) {
      // A second finger is a pinch, never a tap.
      press.isDrag = true;
    } else if (button === 0) {
      const wasHeld = carried !== null;
      const kind = pressOn(event, pick(x, y));
      press = { isDrag: false, kind, pointer, wasHeld, x, y };

      if (kind !== "look") {
        stage.controls.enabled = false;
        canvas.setPointerCapture(pointer);
      }
    }
  };

  const hover = (x: number, y: number) => {
    const found = pick(x, y);
    const thing = found?.thing === carried ? undefined : found?.thing;
    light(thing ?? null);

    if (tool === "hands" || !found) {
      const canGrab = found?.thing;
      canvas.style.cursor = canGrab === undefined ? "" : "grab";

      if (found?.cabinet) {
        canvas.style.cursor = "pointer";
      }

      hideAt = 0;
    } else {
      canvas.style.cursor = "none";
      hideAt = Infinity;
      weaponInHand.group.position.copy(found.point);
    }

    if (tool !== "hands") {
      stage.wake();
    }
  };

  const onMove = (event: PointerEvent) => {
    const { clientX: x, clientY: y, pointerId, pointerType, timeStamp } = event;

    if (press?.pointer !== pointerId) {
      if (!press && pointerType === "mouse") {
        hover(x, y);
      }

      return;
    }

    press.isDrag ||= Math.hypot(x - press.x, y - press.y) > SLOP;

    if (press.kind === "carry" && press.isDrag) {
      if (simulation.moveTo(handAt(stage.lookThrough(x, y).ray), timeStamp)) {
        press.kind = "done";
        setCarried(null);
      }

      stage.wake();
    }
  };

  const onUp = (event: PointerEvent) => {
    if (press?.pointer !== event.pointerId) {
      return;
    }

    const { isDrag, kind, wasHeld } = press;
    const isTap = !isDrag && event.type === "pointerup";
    press = null;
    stage.controls.enabled = true;

    if (kind === "carry" && (isDrag || wasHeld)) {
      simulation.drop(event.timeStamp);
      setCarried(null);
    } else if (kind === "look" && isTap) {
      const found = pick(event.clientX, event.clientY);

      if (found?.cabinet && tool === "hands" && carried === null) {
        setCabinet(!cabinetOpen);
      } else if (found && (carried !== null || tool !== "hands")) {
        showWeapon(event);
        act(found.point, found.thing, found.pane, found.surface);
      }
    }
  };

  const listen = { capture: true, signal };
  canvas.addEventListener("pointerdown", onDown, listen);
  canvas.addEventListener("pointermove", onMove, listen);
  canvas.addEventListener("pointerup", onUp, listen);
  canvas.addEventListener("pointercancel", onUp, listen);
  canvas.addEventListener(
    "pointerleave",
    () => {
      light(null);

      if (tool !== "hands") {
        hideAt = 0;
        stage.wake();
      }
    },
    listen
  );

  setTool(tool);
  follow();
  stage.start();

  return {
    setTool,
    repaint(next: Colors) {
      repaint(next);
      stage.wake();
    },
    light,

    /** What a tap would do, for the keyboard and screen readers. */
    available,
    toggleCabinet() {
      setCabinet(!cabinetOpen);
    },
    furniture: parts.flatMap(({ joint }, index) =>
      joint && joint.slot >= 0
        ? [{ index, kind: joint.frame.kind, slot: joint.slot }]
        : []
    ),
    windows: windowsFor(layout),
    use(target: Target) {
      if (collapsing) {
        return;
      }

      hideAt = performance.now() + 700;

      if ("thing" in target) {
        if (isThere(target.thing)) {
          act(placeOf(target.thing), target.thing);
        }
      } else if ("fixture" in target) {
        const fixture = fixtures[target.fixture];

        if (fixture && tool !== "hands") {
          const at = stage.onPage(fixture.position);
          const ray = stage.lookThrough(at.x, at.y);
          const [hit] = ray.intersectObject(fixture, false);

          if (hit) {
            swingAt(hit.point, undefined, false, fixture);
          }
        }
      } else if ("pane" in target) {
        const centre = new Vector3(windowX(target.pane), PANE.y, 0);
        const wall = walls.get(target.pane);

        if (wall) {
          act(wall.localToWorld(centre), undefined, true);
        }
      } else {
        const wall = walls.get(target.wall);
        const middle = new Vector3(0, 1.5, 0);
        act(wall?.localToWorld(middle) ?? middle, undefined);
      }
    },

    resetView() {
      stage.controls.reset();
      stage.wake();
    },

    putBack() {
      simulation.putBack();
      rips.clear();
      setCabinet(false);
      marks.clear();
      heat.clear();
      setCarried(null);
      isStale = true;
      stage.wake();
    },
  };
};

export type Room = Awaited<ReturnType<typeof openRoom>>;
