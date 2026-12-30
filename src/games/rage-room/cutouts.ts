import {
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector2,
} from "three";

import { WEAPON_IDS, WEAPONS } from "./weapons";
import type { WeaponId } from "./weapons";

/** Every drawing is 160 × 240. */
const PAPER = { height: 240, width: 160 };
const SHARPNESS = 3;
const EDGE = 5;

const load = async (url: string) => {
  const image = new Image(PAPER.width, PAPER.height);
  image.src = url;
  await image.decode();

  return image;
};

/** Cut a drawing out of cream paper, with a margin all round it. */
const cutOut = (image: HTMLImageElement) => {
  const canvas = document.createElement("canvas");
  canvas.width = (PAPER.width + EDGE * 2) * SHARPNESS;
  canvas.height = (PAPER.height + EDGE * 2) * SHARPNESS;
  const ink = canvas.getContext("2d");

  if (ink) {
    const draw = (x: number, y: number) =>
      ink.drawImage(
        image,
        (EDGE + x) * SHARPNESS,
        (EDGE + y) * SHARPNESS,
        PAPER.width * SHARPNESS,
        PAPER.height * SHARPNESS
      );

    for (let turn = 0; turn < Math.PI * 2; turn += Math.PI / 12) {
      draw(Math.cos(turn) * EDGE, Math.sin(turn) * EDGE);
    }

    ink.globalCompositeOperation = "source-in";
    ink.fillStyle = "#fffaf0";
    ink.fillRect(0, 0, canvas.width, canvas.height);
    ink.globalCompositeOperation = "source-over";
    draw(0, 0);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  return texture;
};

type Drawings = Map<WeaponId, CanvasTexture>;

export const loadDrawings = async (): Promise<Drawings> =>
  new Map(
    await Promise.all(
      WEAPON_IDS.map(
        async (id) => [id, cutOut(await load(WEAPONS[id].art))] as const
      )
    )
  );

/** A flat drawing one unit tall, held by the bottom of its handle. */
const cutout = (texture: CanvasTexture) => {
  const height = 1;
  const width = PAPER.width / PAPER.height;

  const mesh = new Mesh(
    new PlaneGeometry(width, height).translate(0, height / 2, 0),
    new MeshBasicMaterial({
      alphaTest: 0.4,
      map: texture,
      side: DoubleSide,
      toneMapped: false,
      transparent: true,
    })
  );

  return mesh;
};

/** Raised and ready, up and to the right of the target, then down on it. */
const RAISED = { across: 0.2, tilt: -0.3, up: 0.24 };
const STRUCK = 0.8;
const DOWN = 80;
const BACK = 190;

/** From where the handle is held to where the blow lands, at this tilt. */
const headAt = (id: WeaponId, tilt: number) => {
  const [x, y] = WEAPONS[id].head;

  return new Vector2(
    (x - PAPER.width / 2) / PAPER.height,
    1 - y / PAPER.height
  ).rotateAround(new Vector2(), tilt);
};

/** The weapon in your hand: always facing you, always on top, always flat. */
export const heldWeapon = (drawings: Drawings) => {
  const group = new Group();

  const meshes = new Map(
    [...drawings].map(([id, texture]) => {
      const mesh = cutout(texture);
      mesh.material.depthTest = false;
      mesh.renderOrder = 10;
      mesh.visible = false;
      group.add(mesh);

      return [id, mesh];
    })
  );

  let weapon: WeaponId | null = null;
  let pressing = false;
  let swungAt = -Infinity;
  let land: (() => void) | null = null;

  return {
    group,

    choose(id: WeaponId | null) {
      weapon = id;

      for (const [other, mesh] of meshes) {
        mesh.visible = other === id;
      }
    },

    press(now: number) {
      land?.();
      land = null;
      pressing = true;
      swungAt = now;
    },
    release(now: number) {
      if (pressing) {
        pressing = false;
        swungAt = now - DOWN;
      }
    },
    swing(now: number, onLanding: () => void) {
      // Swinging again before the last blow landed lands that one first.
      land?.();
      swungAt = now;
      land = onLanding;
    },

    /** Turn it for this moment of the swing, its head on the spot aimed at.
     * Says whether it is still moving. */
    advance(now: number) {
      const time = pressing ? Math.min(DOWN, now - swungAt) : now - swungAt;

      if (time >= DOWN && land) {
        const landed = land;
        land = null;
        landed();
      }

      if (!weapon) {
        return false;
      }

      const lifted =
        time < DOWN
          ? 1 - (time / DOWN) ** 2
          : Math.min(1, (time - DOWN) / BACK);

      const tilt = STRUCK + (RAISED.tilt - STRUCK) * lifted;
      const head = headAt(weapon, tilt);

      for (const mesh of meshes.values()) {
        mesh.rotation.z = tilt;
        mesh.position.set(
          RAISED.across * lifted - head.x,
          RAISED.up * lifted - head.y,
          0
        );
      }

      return pressing ? time < DOWN : time < DOWN + BACK;
    },
  };
};
