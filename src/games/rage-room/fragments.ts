import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from "three";

import { flight } from "./objects";

/** Split the model's actual faces into chunks, keeping their material colours. */
const piecesOf = (model: Group) => {
  const cells = new Map<string, { positions: number[]; colors: number[] }>();
  const point = new Vector3();
  const centre = new Vector3();

  model.updateMatrixWorld();
  model.traverse((part) => {
    if (!(part instanceof Mesh)) {
      return;
    }

    const { index, attributes } = part.geometry;
    const count = index?.count ?? attributes.position.count;
    const { color } = part.material;

    for (let i = 0; i < count; i += 3) {
      const corners = [];
      centre.set(0, 0, 0);

      for (let j = i; j < i + 3; j += 1) {
        point
          .fromBufferAttribute(attributes.position, index?.getX(j) ?? j)
          .applyMatrix4(part.matrixWorld);
        centre.add(point);
        corners.push(point.x, point.y, point.z);
      }

      const key = centre
        .divideScalar(3 * 0.44)
        .floor()
        .toArray()
        .join(",");

      let cell = cells.get(key);

      if (!cell) {
        cell = { positions: [], colors: [] };
        cells.set(key, cell);
      }

      cell.positions.push(...corners);

      for (let j = 0; j < 3; j += 1) {
        cell.colors.push(color.r, color.g, color.b);
      }
    }
  });

  return cells.values();
};

export const shatter = (model: Group) => {
  const debris = new Group();

  const material = new MeshStandardMaterial({
    side: DoubleSide,
    vertexColors: true,
  });

  const shards = Array.from(piecesOf(model), ({ positions, colors }) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();

    const start =
      geometry.boundingBox?.getCenter(new Vector3()) ?? new Vector3();

    geometry.center();
    const mesh = new Mesh(geometry, material);
    debris.add(mesh);

    const x = Math.max(
      -1.35,
      Math.min(1.35, start.x * 1.65 + Math.random() - 0.5)
    );

    const z = Math.random() * 1.45 - 0.7;
    const speed = 1 + Math.random() * 3.5;
    const spin = Math.random() * 16 - 8;

    return (seconds: number) => {
      const { y, progress, done } = flight(start.y, speed, seconds);
      const t = 1 - (1 - progress) ** 2;
      mesh.position.set(
        start.x + (x - start.x) * t,
        y + 0.045,
        start.z + (z - start.z) * t
      );
      mesh.rotation.set(t * spin, progress * spin, progress * 4);
      mesh.scale.set(1 - 0.35 * t, 1 - 0.35 * t, 1 - 0.35 * t);

      return done;
    };
  });

  return {
    debris,
    advance(seconds: number) {
      let moving = false;

      for (const move of shards) {
        if (!move(seconds)) {
          moving = true;
        }
      }

      return moving;
    },
  };
};
