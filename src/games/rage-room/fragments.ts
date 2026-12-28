import { Box3, Group, Vector3 } from "three";

import { flight } from "./objects";

/** Move each supplied piece around its own centre. Both scenes use the same
 * origin, so the first frame lines up with the whole model. */
export const shatter = (whole: Group, pieces: Group) => {
  const shards = [...pieces.children].map((mesh) => {
    const pivot = new Group();
    const centre = new Box3().setFromObject(mesh).getCenter(new Vector3());
    const start = centre.clone().applyMatrix4(whole.matrix);
    mesh.position.sub(centre);
    pivot.add(mesh);
    pivot.scale.copy(whole.scale);
    pivot.quaternion.copy(whole.quaternion);

    const size = new Box3()
      .setFromObject(pivot)
      .getSize(new Vector3())
      .length();

    const scale = Math.min(1, 0.7 / size);

    const x = Math.max(
      -1.22,
      Math.min(1.22, start.x * 1.6 + Math.random() * 1.5 - 0.75)
    );

    const z = Math.random() * 1.25 - 0.65;
    const speed = 1 + Math.random() * 3.5;
    const spin = Math.random() * 16 - 8;

    const turn = (t: number) => {
      pivot.rotation.set(t * spin, t * 4, t * spin * 0.7);
      pivot.quaternion.multiply(whole.quaternion);
      pivot.scale.copy(whole.scale).multiplyScalar(1 + (scale - 1) * t);
    };

    turn(1);
    const floor = -new Box3().setFromObject(pivot, true).min.y;

    return {
      pivot,
      advance(seconds: number) {
        const { y, progress, done } = flight(start.y, speed, seconds);
        const t = 1 - (1 - progress) ** 2;
        pivot.position.set(
          start.x + (x - start.x) * t,
          y + floor * t,
          start.z + (z - start.z) * t
        );
        turn(t);

        return done;
      },
    };
  });

  const debris = new Group();
  debris.add(...shards.map(({ pivot }) => pivot));
  debris.visible = false;

  return {
    debris,
    advance(seconds: number) {
      let moving = false;

      for (const shard of shards) {
        if (!shard.advance(seconds)) {
          moving = true;
        }
      }

      return moving;
    },
  };
};
