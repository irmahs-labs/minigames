import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from "three";
import type { Scene, Vector3 } from "three";

// The expanding flash and the screen movement share the same lifetime.
export const openBlasts = (scene: Scene, canvas: HTMLCanvasElement) => {
  const ball = new SphereGeometry(1, 12, 8);

  const bursts: {
    group: Group;
    age: number;
    radius: number;
    material: MeshBasicMaterial;
  }[] = [];

  let shake: Animation | null = null;

  const remove = (index: number) => {
    const burst = bursts[index];
    burst?.group.removeFromParent();
    burst?.material.dispose();
    bursts.splice(index, 1);
  };

  return {
    burst(point: Vector3, radius: number, reduced: boolean) {
      if (reduced) {
        return;
      }

      const group = new Group();
      group.position.copy(point);

      const material = new MeshBasicMaterial({
        color: 0xff_e3_99,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });

      for (let i = 0; i < 16; i += 1) {
        const puff = new Mesh(ball, material);
        puff.position.set(
          Math.sin(i * 2.4) * 0.52,
          Math.cos(i * 1.72) * 0.44,
          Math.cos(i * 2.4) * 0.52
        );
        puff.scale.setScalar(0.23 + 0.09 * Math.sin(i));
        group.add(puff);
      }

      scene.add(group);
      bursts.push({ group, age: 0, radius, material });
      shake?.cancel();
      const amplitude = radius * 5;
      shake = canvas.animate(
        [0, 1, -0.82, 0.64, -0.42, 0.25, -0.1, 0].map((x, i) => ({
          transform: `translate(${x * amplitude}px,${x * amplitude * Math.cos(i * 1.5)}px) scale(${1 + Math.abs(x) * 0.04})`,
        })),
        { duration: 180 + radius * 165 }
      );
    },
    advance(seconds: number) {
      for (const [index, burst] of [...bursts.entries()].toReversed()) {
        const t = Math.min(1, burst.age / 0.46);
        burst.group.scale.setScalar(
          burst.radius * (0.15 + 0.95 * Math.sqrt(t))
        );
        burst.group.position.y += seconds * 0.52;
        burst.material.color.setRGB(1, 0.74 * (1 - t) ** 3 + 0.06, 0.035);
        burst.material.opacity = (1 - t) ** 2;
        burst.age += seconds;

        if (t === 1) {
          remove(index);
        }
      }

      return bursts.length > 0;
    },
    clear() {
      shake?.cancel();

      while (bursts.length) {
        remove(0);
      }
    },
    dispose() {
      this.clear();
      ball.dispose();
    },
  };
};
