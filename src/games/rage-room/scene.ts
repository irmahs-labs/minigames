import { Group, Plane, Vector3 } from "three";
import type { Object3D, Ray } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { cutout, heldWeapon, loadDrawings } from "./cutouts";
import type { Drawings } from "./cutouts";
import { buildDecor } from "./decor";
import { openMarks } from "./marks";
import { measure, mould } from "./models";
import { modelPath } from "./objects";
import type { Palette, Stock } from "./objects";
import { ARMORY, arrange, CARRY_HEIGHT, SPOTS } from "./room";
import type { WallId } from "./room";
import { aimAt, sizeInRoom } from "./rules";
import { openSimulation } from "./simulation";
import { openStage } from "./stage";
import { WEAPON_IDS } from "./weapons";
import type { Tool, WeaponId } from "./weapons";

/** What the page hears from the room. `pan` is where on the screen, from -0.5
 * on the left to 0.5 on the right. */
export interface RoomEvents {
  broke: (index: number, pan: number) => void;
  /** Took a hit, still in one piece. */
  held: (index: number, pan: number, speed: number) => void;
  /** A weapon came down, on an object or on the room itself. */
  struck: (weapon: WeaponId, isRoom: boolean, pan: number) => void;
  /** This object is in your hand now, or nothing is. */
  carrying: (index: number | null) => void;
  /** A weapon was taken off the armory's wall. */
  armed: (weapon: WeaponId) => void;
}

export type Target = { thing: number } | { wall: WallId };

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
export const standUp = (stock: Stock, scenes: readonly Group[][]) => {
  const sizes = scenes.map(([whole]) => measure(whole ?? new Group()));
  const longest = sizes.map(({ x, y, z }) => sizeInRoom(Math.max(x, y, z)));
  const places = arrange(longest);

  return stock.flatMap(({ id }, index) => {
    const spot = SPOTS[places[index] ?? index];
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
    const at = new Vector3(spot.x, spot.y + made.size.y / 2, spot.z);

    return [{ ...made, at, id }];
  });
};

/** The weapons on their hooks, as flat as they were drawn. */
const hangWeapons = (drawings: Drawings) => {
  const hung = new Map<WeaponId, Object3D>();
  const step = ARMORY.width / WEAPON_IDS.length;

  for (const [index, id] of WEAPON_IDS.entries()) {
    const drawing = drawings.get(id);

    if (!drawing) {
      continue;
    }

    const weapon = cutout(drawing);
    weapon.scale.setScalar(0.6);
    weapon.position.set(
      ARMORY.x - ARMORY.width / 2 + (index + 0.5) * step,
      ARMORY.y - 0.3,
      0.07
    );
    weapon.rotation.z = index % 2 ? 0.05 : -0.05;
    weapon.castShadow = true;
    weapon.userData.weapon = id;
    hung.set(id, weapon);
  }

  return hung;
};

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Options {
  signal: AbortSignal;
  stock: Stock;
  palette: Palette;
  events: RoomEvents;
}

export const openRoom = async (
  canvas: HTMLCanvasElement,
  { events, palette, signal, stock }: Options
) => {
  const paths = stock.map((item) => modelPath(item, palette));

  const files = new Map(
    [...new Set(paths)].map((path) => [path, loadModel(path, signal)])
  );

  const [drawings, ...scenes] = await Promise.all([
    loadDrawings(),
    ...paths.map((path) => files.get(path) ?? []),
  ]);

  signal.throwIfAborted();
  const things = standUp(stock, scenes);
  const { group: decor, walls } = buildDecor();
  const hung = hangWeapons(drawings);
  const weaponInHand = heldWeapon(drawings);

  const shards = things.map(({ pieces }) => {
    const group = new Group().add(...pieces.map(({ model }) => model));
    group.visible = false;

    return group;
  });

  let tool: Tool = "hands";
  let carried: number | null = null;
  let lit: number | null = null;
  let isStale = true;
  /** When the weapon goes out of sight again, on a screen with no pointer. */
  let hideAt = Infinity;

  const placeOf = (index: number) =>
    things[index]?.model.position ?? new Vector3();

  const simulation = openSimulation(things, {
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

      if (group) {
        marks.crack(group, new Vector3(x, y, z));
      }
    },
  });

  const isThere = (index: number) =>
    simulation.things[index]?.state !== "broken";

  /** With motion turned down, go straight to where everything ends up. */
  const skipAhead = () => {
    for (let step = 0; step < 120 && simulation.isMoving(); step += 1) {
      simulation.advance(0.05);
    }
  };

  /** Put every model where the simulation says its body is. */
  const follow = () => {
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
    group.scale.setScalar(tall * 0.32);
    const hasBurst = marks.advance(now);

    return (
      isSwinging ||
      hasBurst ||
      simulation.isMoving() ||
      carried !== null ||
      (hideAt !== Infinity && now < hideAt)
    );
  });

  const marks = openMarks(stage.scene);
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

  walls.get("back")?.add(...hung.values());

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

    for (const [id, model] of hung) {
      model.visible = id !== weapon;
    }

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

    // SAFETY: only `hangWeapons` sets this, to the weapon's id.
    const weapon = hit.object.userData.weapon as WeaponId | undefined;
    // SAFETY: only this function's caller sets this, to the object's index.
    let thing = part?.userData.thing as number | undefined;

    if (thing === undefined && !weapon) {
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
      point: hit.point,
      thing,
      weapon: weapon === tool ? undefined : weapon,
    };
  };

  const throwAt = (point: Vector3) => {
    const from = simulation.things[carried ?? -1]?.body.position;

    if (from) {
      simulation.throwAt(aimAt(from, point, THROW));
      setCarried(null);
    }
  };

  const swingAt = (point: Vector3, index: number | undefined) => {
    if (tool === "hands") {
      return;
    }

    const weapon = tool;
    const away = point.clone().sub(stage.camera.position).setY(0).normalize();
    weaponInHand.group.position.copy(point);
    weaponInHand.swing(performance.now(), () => {
      events.struck(weapon, index === undefined, stage.panOf(point));

      if (index !== undefined) {
        simulation.hit(index, weapon, away);
      }
    });
    stage.wake();
  };

  /** Pick it up, throw what is held at it, or hit it: whatever a tap on it
   * would do. */
  const act = (point: Vector3, thing: number | undefined) => {
    if (tool !== "hands") {
      swingAt(point, thing);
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

  /** What a press on this does at once: take a weapon, swing the one in hand,
   * or grab an object. A press on the room itself only looks around. */
  const pressOn = (event: PointerEvent, found: ReturnType<typeof pick>) => {
    if (found?.weapon) {
      events.armed(found.weapon);

      return "done";
    }

    if (found?.thing === undefined) {
      return "look";
    }

    if (tool !== "hands") {
      showWeapon(event);
      swingAt(found.point, found.thing);

      return "done";
    }

    if (carried === null) {
      act(found.point, found.thing);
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

    if (tool === "hands" || !found || found.weapon) {
      const canGrab = found?.weapon ?? found?.thing;
      canvas.style.cursor = canGrab === undefined ? "" : "grab";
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

      if (found && (carried !== null || tool !== "hands")) {
        showWeapon(event);
        act(found.point, found.thing);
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
    light,

    /** What a tap would do, for the keyboard and screen readers. */
    use(target: Target) {
      hideAt = performance.now() + 700;

      if ("thing" in target) {
        act(placeOf(target.thing), target.thing);
      } else {
        const wall = walls.get(target.wall);
        const middle = new Vector3(0, 1.5, 0);
        act(wall?.localToWorld(middle) ?? middle, undefined);
      }
    },

    zoom(isCloser: boolean) {
      if (isCloser) {
        stage.controls.dollyIn(0.8);
      } else {
        stage.controls.dollyOut(0.8);
      }

      stage.wake();
    },

    rotate(isTurning: boolean) {
      stage.controls.autoRotate = isTurning;
      stage.wake();
    },

    resetView() {
      stage.controls.reset();
      stage.wake();
    },

    putBack() {
      simulation.putBack();
      marks.clear();
      setCarried(null);
      isStale = true;
      stage.wake();
    },
  };
};

export type Room = Awaited<ReturnType<typeof openRoom>>;
