import { Group, Plane, Vector3 } from "three";
import type { Object3D, Ray } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { openBlasts } from "./blast";
import type { Colors } from "./colors";
import { heldWeapon, loadDrawings } from "./cutouts";
import { buildDecor } from "./decor";
import { objectFuel, fixtureFuel } from "./fuel";
import type { Fuel } from "./fuel";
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
  burning: (active: boolean) => void;
  explosion: (radius: number, pan: number) => void;
  cabinet: (open: boolean) => void;
  bounced: (index: number, pan: number, speed: number) => void;
  blackout: (active: boolean, pan: number) => void;
  broke: (index: number, pan: number) => void;
  /** Took a hit, still in one piece. */
  held: (index: number, pan: number, speed: number) => void;
  furnitureHit: (damage: FurnitureSound, pan: number) => void;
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

  const remains = new Map<Object3D, Object3D>();
  const assemblies = new Map<Object3D, object>();

  const shards = things.map(({ pieces }, index) => {
    const group = new Group().add(...pieces.map(({ model }) => model));
    group.userData.thing = index;
    group.visible = false;

    return group;
  });

  const {
    group: decor,
    fixtures,
    parts,
    mounted,
    ground,
    walls,
    repaint,
  } = buildDecor(
    layout,
    colors,
    things.flatMap(({ model, id }, i) =>
      id === "watermelon" || stock[i]?.category === "groceries"
        ? []
        : [model, ...(shards[i] ? [shards[i]] : [])]
    )
  );

  const rips = upholstery();
  const { doorIndex } = planFor(layout);
  let tool: Tool = "hands";
  let carried: number | null = null;
  let lit: number | null = null;
  let isStale = true;
  /** When the weapon goes out of sight again, on a screen with no pointer. */
  let hideAt = Infinity;

  const placeOf = (index: number) =>
    things[index]?.model.position ?? new Vector3();

  let cabinetOpen = false;
  let doorAngle = 0;

  const setCabinet = (open: boolean) => {
    cabinetOpen = open;
    events.cabinet(open);
    stage.wake();
  };

  const moveDoor = (seconds: number) => {
    if (simulation.furniture.loose.has(doorIndex)) {
      return false;
    }

    const end = cabinetOpen ? -Math.PI * 0.57 : 0;
    const delta = end - doorAngle;

    if (delta === 0) {
      return false;
    }

    const travel = reducedMotion()
      ? Math.abs(delta)
      : Math.min(Math.abs(delta), seconds * 4.8);

    doorAngle += Math.sign(delta) * travel;
    simulation.setDoor(doorAngle);
    isStale = true;
    stage.redrawShadows();

    return doorAngle !== end;
  };

  let collapsing = false;

  const collapse = (point: Vector3) => {
    if (collapsing) {
      return;
    }

    releasePan();
    collapsing = true;
    const pan = stage.panOf(point);
    events.burning(false);
    events.blackout(true, pan);
    weaponInHand.group.visible = false;
    stage.collapse(point, reducedMotion(), () => {
      simulation.putBack();
      doorAngle = 0;
      rips.clear();
      setCabinet(false);
      marks.clear();
      heat.clear();
      blasts.clear();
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
    layout,
    parts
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

      if (objectFuel(thing.id) === "electronic") {
        const [main] = group.children;

        if (main) {
          for (const piece of group.children) {
            piece.visible = group.visible;
          }

          if (group.visible) {
            remains.set(thing.model, main);
          } else {
            remains.delete(thing.model);
          }
        }
      }

      thing.model.position.copy(body.position);
      thing.model.quaternion.copy(body.quaternion);

      for (const [piece, { position, quaternion }] of loose.entries()) {
        const model = thing.pieces[piece]?.model;
        model?.position.copy(position);
        model?.quaternion.copy(quaternion);
      }
    }
  };

  const stage = openStage(canvas, signal, (now, seconds, elapsed) => {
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

    for (const [fixture, wall] of mounted) {
      fixture.visible =
        wall.visible ||
        simulation.furniture.loose.has(fixture.userData.fixture);
    }

    const { group } = weaponInHand;
    const distance = stage.camera.position.distanceTo(group.position);
    const tall = 2 * distance * Math.tan((stage.camera.fov * Math.PI) / 360);
    group.visible = now < hideAt;
    group.quaternion.copy(stage.camera.quaternion);
    group.scale.setScalar(tall * 0.15);
    const hasBurst = marks.advance(now);
    const smoking = heat.advance(elapsed);
    const exploding = blasts.advance(elapsed);

    return (
      swingingDoor ||
      isSwinging ||
      smoking ||
      exploding ||
      hasBurst ||
      simulation.isMoving() ||
      carried !== null ||
      (hideAt !== Infinity && now < hideAt)
    );
  });

  signal.addEventListener("abort", rips.clear, { once: true });
  const marks = openMarks(stage.scene);
  const blasts = openBlasts(stage.scene, canvas);
  signal.addEventListener("abort", () => blasts.dispose(), { once: true });
  const fuel = new Map<Object3D, Fuel>();

  const frames = new Map<object, Object3D>();

  for (const [index, mesh] of fixtures.entries()) {
    const piece = parts[index];
    const material = piece && fixtureFuel(piece, layout);
    const frame = piece?.joint?.frame;

    if (frame) {
      if (!frames.has(frame)) {
        frames.set(frame, mesh);
      }

      if (frame.powered) {
        assemblies.set(mesh, frame);
      }
    }

    if (material) {
      fuel.set(mesh, material);
    }
  }

  for (const [index, { model, id, pieces }] of things.entries()) {
    const material = objectFuel(id);

    if (material) {
      fuel.set(model, material);

      if (material === "electronic") {
        for (const piece of pieces) {
          piece.model.visible = false;
          piece.model.userData.thing = index;
          fuel.set(piece.model, material);
          assemblies.set(piece.model, model);
        }
      }
    }
  }

  const heat = openHeat(stage.scene, {
    fuel,
    remains,
    assemblies,
    room: [...frames.values(), ...things.map((t) => t.model)],
    consume(target) {
      const { fixture } = target.userData;

      if (fixture !== undefined) {
        simulation.furniture.burn(fixture);

        if (simulation.furniture.loose.has(doorIndex)) {
          setCabinet(true);
        }
      } else if (target.userData.thing !== undefined) {
        simulation.consume(target.userData.thing);

        if (carried === target.userData.thing) {
          setCarried(null);
        }
      }

      isStale = true;
      stage.wake();
    },
    burning: events.burning,
    explode(device) {
      const index = device.userData.thing;
      const point = device.position.clone();

      const radius =
        index === undefined
          ? simulation.explodeFixture(device.userData.fixture)
          : simulation.explode(index, point);

      if (!radius) {
        return;
      }

      if (carried !== null && simulation.things[carried]?.state === "broken") {
        setCarried(null);
      }

      if (simulation.furniture.loose.has(doorIndex)) {
        setCabinet(true);
      }

      blasts.burst(point, radius, reducedMotion());
      events.explosion(radius, stage.panOf(point));
      isStale = true;
      follow();
      stage.redrawShadows();
      stage.wake();
    },
  });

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

  let pendingHeat = 0;
  let panPressed = false;

  const releasePan = () => {
    window.clearTimeout(pendingHeat);
    weaponInHand.release(performance.now());

    if (!signal.aborted) {
      stage.wake();
    }

    heat.release();
  };

  signal.addEventListener("abort", releasePan, { once: true });

  const setTool = (next: Tool) => {
    releasePan();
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
      ...shards.filter(
        (group, i) =>
          tool === "pan" &&
          group.visible &&
          things[i] &&
          remains.has(things[i].model)
      ),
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

    const cabinet =
      hit.object.userData.cabinet === true &&
      !simulation.furniture.loose.has(doorIndex);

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

    if (simulation.furniture.loose.has(doorIndex) && !cabinetOpen) {
      setCabinet(true);
    }

    const piece = parts[index];

    if (damage === "tear" && piece) {
      rips.rip(surface, point, piece.size);
    }

    if (damage) {
      isStale = true;
      stage.redrawShadows();
    }

    if (
      damage === "snap" &&
      piece?.joint?.frame.kind === "storage" &&
      (layout === "kitchen" || layout === "grocery")
    ) {
      return "metal";
    }

    return damage;
  };

  const burnTarget = (
    surface: Object3D | undefined,
    index: number | undefined
  ) => {
    if (index !== undefined) {
      const model = things[index]?.model;

      let piece = surface;

      while (piece && piece.userData.thing === undefined) {
        piece = piece.parent ?? undefined;
      }

      if (piece && assemblies.has(piece)) {
        return piece;
      }

      return model && (remains.get(model) ?? model);
    }

    return surface?.userData.fixture === undefined
      ? (surface?.parent ?? surface)
      : fixtures[surface.userData.fixture];
  };

  const holdPan = (point: Vector3, index?: number, surface?: Object3D) => {
    const target = burnTarget(surface, index);

    if (target && tool === "pan" && !collapsing) {
      weaponInHand.group.position.copy(point);
      hideAt = Infinity;
      heat.hold(target, point, stage.camera.position, !reducedMotion());
      stage.wake();
    }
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

    const land = () => {
      if (pane) {
        collapse(point);

        return;
      }

      const target = burnTarget(surface, index);

      if (weapon === "pan" && target) {
        heat.scorch(target, point, stage.camera.position, !reducedMotion());
      }

      if (index !== undefined) {
        simulation.hit(index, weapon, away);

        return;
      }

      const damage = damageAt(surface, weapon, point, away);

      if (damage) {
        events.furnitureHit(damage, stage.panOf(point));
      } else if (weapon !== "pan" && surface?.parent) {
        const { parent } = surface;

        if (
          parent === ground ||
          [...walls.values()].some((wall) => wall === parent)
        ) {
          marks.crack(parent, point, parent === ground);
        }
      }
    };

    if (weapon === "pan" && panPressed) {
      land();
    } else {
      weaponInHand.swing(performance.now(), land);
    }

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
    if (tool === "pan" || found?.thing === undefined) {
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
      releasePan();
      // A second finger is a pinch, never a tap.
      press.isDrag = true;
    } else if (button === 0) {
      const wasHeld = carried !== null;
      const found = pick(x, y);
      const kind = pressOn(event, found);
      press = { isDrag: false, kind, pointer, wasHeld, x, y };

      if (tool === "pan" && found) {
        showWeapon(event);
        weaponInHand.group.position.copy(found.point);
        weaponInHand.press(performance.now());
        panPressed = true;
        stage.wake();
      }

      if (tool === "pan" && found && !found.pane) {
        pendingHeat = window.setTimeout(() => {
          if (press?.pointer === pointer && !press.isDrag && !collapsing) {
            press.kind = "done";
            holdPan(found.point, found.thing, found.surface);
          }
        }, 300);
      }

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

    if (press.isDrag && tool === "pan") {
      releasePan();
    }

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

    releasePan();

    if (event.pointerType !== "mouse" && tool === "pan") {
      hideAt = event.timeStamp + 450;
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

    panPressed = false;
  };

  const listen = { capture: true, signal };
  canvas.addEventListener("pointerdown", onDown, listen);
  canvas.addEventListener("pointermove", onMove, listen);
  canvas.addEventListener("pointerup", onUp, listen);
  canvas.addEventListener("pointercancel", onUp, listen);
  canvas.addEventListener("lostpointercapture", onUp, listen);
  window.addEventListener("blur", releasePan, { signal });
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

  const activateThing = (index: number, hold: boolean) => {
    const debris = burnTarget(undefined, index);

    if (hold && debris && debris !== things[index]?.model) {
      holdPan(debris.position.clone(), index);
    } else if (isThere(index)) {
      if (hold) {
        holdPan(placeOf(index), index);
      } else {
        act(placeOf(index), index);
      }
    }
  };

  return {
    setTool,
    repaint(next: Colors) {
      repaint(next);
      stage.wake();
    },
    light,

    /** What a tap would do, for the keyboard and screen readers. */
    available,
    doorBroken: () => simulation.furniture.loose.has(doorIndex),
    toggleCabinet() {
      if (!simulation.furniture.loose.has(doorIndex)) {
        setCabinet(!cabinetOpen);
      }
    },
    furniture: parts.flatMap(({ joint }, index) =>
      joint && joint.slot >= 0
        ? [{ index, kind: joint.frame.kind, slot: joint.slot }]
        : []
    ),
    windows: windowsFor(layout),
    releasePan,
    use(target: Target, hold = false) {
      if (collapsing) {
        return;
      }

      if (hold && tool === "pan") {
        weaponInHand.press(performance.now());
      }

      hideAt = performance.now() + 700;

      if ("thing" in target) {
        activateThing(target.thing, hold);
      } else if ("fixture" in target) {
        const fixture = fixtures[target.fixture];

        if (fixture && tool !== "hands") {
          const at = stage.onPage(fixture.position);
          const ray = stage.lookThrough(at.x, at.y);
          const [hit] = ray.intersectObject(fixture, true);

          if (hit) {
            if (hold) {
              holdPan(hit.point, undefined, fixture);
            } else {
              swingAt(hit.point, undefined, false, fixture);
            }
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
      releasePan();
      simulation.putBack();
      doorAngle = 0;
      rips.clear();
      setCabinet(false);
      marks.clear();
      heat.clear();
      blasts.clear();
      setCarried(null);
      isStale = true;
      stage.wake();
    },
  };
};

export type Room = Awaited<ReturnType<typeof openRoom>>;
