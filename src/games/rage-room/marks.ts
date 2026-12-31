import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import type { Object3D, Scene, Vector3 } from "three";

const MOST_MARKS = 24;
const BURST = 240;

const sketch = (draw: (ink: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ink = canvas.getContext("2d");

  if (ink) {
    ink.translate(128, 128);
    ink.lineJoin = "round";
    ink.lineCap = "round";
    draw(ink);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;

  return texture;
};

const star = (ink: CanvasRenderingContext2D, size: number, points: number) => {
  ink.beginPath();

  for (let point = 0; point < points * 2; point += 1) {
    const angle = (point / points) * Math.PI;
    const far = point % 2 ? size * 0.55 : size * (point % 4 ? 0.82 : 1);
    ink.lineTo(Math.cos(angle) * far, Math.sin(angle) * far);
  }

  ink.closePath();
};

const drawBurst = (ink: CanvasRenderingContext2D) => {
  star(ink, 118, 11);
  ink.fillStyle = "#f6c453";
  ink.strokeStyle = "#2f3b34";
  ink.lineWidth = 9;
  ink.fill();
  ink.stroke();
  star(ink, 64, 11);
  ink.fillStyle = "#fffaf0";
  ink.fill();
};

const drawCrack = (ink: CanvasRenderingContext2D) => {
  ink.strokeStyle = "#2f3b34";
  ink.lineWidth = 5;

  for (let ray = 0; ray < 7; ray += 1) {
    const angle = (ray / 7) * Math.PI * 2 + (ray % 2) * 0.2;
    const long = ray % 2 ? 66 : 108;
    ink.beginPath();
    ink.moveTo(0, 0);

    for (const [far, bend] of [
      [0.35, 0.18],
      [0.65, -0.14],
      [1, 0.08],
    ] as const) {
      ink.lineTo(
        Math.cos(angle + bend) * long * far,
        Math.sin(angle + bend) * long * far
      );
    }

    ink.stroke();
  }

  star(ink, 26, 7);
  ink.fillStyle = "#2f3b34";
  ink.fill();
};

/** What a hit leaves, drawn in 2D like the weapons: a burst that is gone in a
 * moment, and a crack that stays on the wall. */
export const openMarks = (scene: Scene) => {
  const burst = new SpriteMaterial({
    depthTest: false,
    map: sketch(drawBurst),
    toneMapped: false,
  });

  const crack = new Mesh(
    new PlaneGeometry(1, 1),
    new MeshBasicMaterial({
      map: sketch(drawCrack),
      opacity: 0.7,
      transparent: true,
    })
  );

  const bursts: { sprite: Sprite; at: number }[] = [];
  const cracks: Mesh[] = [];

  return {
    burst(point: Vector3, now: number) {
      const sprite = new Sprite(burst);
      sprite.position.copy(point);
      sprite.renderOrder = 5;
      sprite.scale.setScalar(0.1);
      scene.add(sprite);
      bursts.push({ at: now, sprite });
    },

    crack(wall: Object3D, point: Vector3, floor = false) {
      const mark = crack.clone();
      wall.worldToLocal(mark.position.copy(point));
      // Keep later marks over earlier ones.
      const lift = 0.012 + (cracks.length % MOST_MARKS) * 0.0002;

      if (floor) {
        mark.position.y = lift;
        mark.rotation.x = -Math.PI / 2;
      } else {
        mark.position.z = lift;
      }

      mark.raycast = () => {
        /* The mark is part of the surface. */
      };

      mark.rotation.z = Math.random() * Math.PI * 2;
      mark.scale.setScalar(0.34 + Math.random() * 0.22);
      wall.add(mark);
      cracks.push(mark);

      if (cracks.length > MOST_MARKS) {
        cracks.shift()?.removeFromParent();
      }
    },

    clear() {
      for (const mark of cracks.splice(0)) {
        mark.removeFromParent();
      }
    },

    advance(now: number) {
      while (bursts[0] && now - bursts[0].at > BURST) {
        bursts.shift()?.sprite.removeFromParent();
      }

      for (const { at, sprite } of bursts) {
        const grown = Math.max(0, now - at) / BURST;
        sprite.scale.setScalar(0.18 + 0.5 * (1 - (1 - grown) ** 3));
      }

      return bursts.length > 0;
    },

    dispose() {
      crack.geometry.dispose();
      burst.map?.dispose();
      burst.dispose();
    },
  };
};
