import {
  Group,
  Mesh,
  MeshStandardMaterial,
  BufferGeometry,
  IcosahedronGeometry,
  Vector3,
} from "three";
import type { Object3D } from "three";

// Keep the frayed edges and batting in cushion space as it tumbles.
export const upholstery = () => {
  const patches: Group[] = [];

  const clear = () => {
    for (const patch of patches) {
      patch.removeFromParent();
      patch.traverse((mesh) => {
        if (mesh instanceof Mesh) {
          mesh.geometry.dispose();
          mesh.material.dispose();
        }
      });
    }

    patches.length = 0;
  };

  const rip = (target: Object3D, point: Vector3, size: readonly number[]) => {
    const center = target.worldToLocal(point.clone());
    const extents = new Vector3().fromArray(size).multiplyScalar(0.5);

    const axes = (["x", "y", "z"] as const).toSorted(
      (a, b) =>
        Math.abs(center[b]) / extents[b] - Math.abs(center[a]) / extents[a]
    );

    const face = axes[0] ?? "z";
    const normal = new Vector3();
    normal[face] = Math.sign(center[face]) || 1;
    const patch = new Group();
    patch.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
    const width = face === "x" ? "z" : "x";
    const height = face === "y" ? "z" : "y";
    const length = Math.min(0.27, extents[width] * 0.79);
    const depth = Math.min(0.068, extents[height] * 0.55);
    center[face] = normal[face] * (extents[face] + 0.003);

    for (const axis of [width, height] as const) {
      const limit = Math.max(
        0,
        extents[axis] - (axis === width ? length : depth * 1.6) - 0.045
      );

      center[axis] = Math.min(limit, Math.max(-limit, center[axis]));
    }

    patch.position.copy(center);
    patch.rotateZ(0.24 * Math.min(1, extents[height] / length));
    const vertices: Vector3[] = [];
    const triangles: number[] = [];

    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const x = (2 * t - 1) * length;
      const y = (t - 0.5) * depth;
      const spread = Math.sin(t * Math.PI) * depth;
      vertices.push(
        new Vector3(x, y - spread * (i % 2 ? 0.86 : 0.54), 0),
        new Vector3(x, y + spread * (i % 2 ? 0.61 : 1.04), 0)
      );
      const j = i * 2;

      if (i > 0) {
        triangles.push(j - 2, j, j - 1, j - 1, j, j + 1);
      }
    }

    const split = new BufferGeometry().setFromPoints(vertices);
    split.setIndex(triangles);
    split.computeVertexNormals();
    patch.add(new Mesh(split, new MeshStandardMaterial({ color: "#392432" })));

    for (let i = 0; i < 20; i += 1) {
      const t = i / 19;

      const puff = new Mesh(
        new IcosahedronGeometry(1, 1),
        new MeshStandardMaterial({ color: i % 3 === 0 ? "#ead8b4" : "#fff7e6" })
      );

      const radius =
        depth * (0.19 + 0.45 * Math.sin(t * Math.PI)) * (i % 2 ? 0.71 : 1);

      puff.scale.set(length * 0.081, radius, radius * 1.28);
      puff.position.set(
        (t - 0.56) * length * 1.2,
        (t - 0.75 + Math.sin(i * 2.45) * 0.48) * depth,
        0.002
      );
      patch.add(puff);
    }

    patch.traverse((child) => {
      child.raycast = () => {
        // Keep subsequent strikes on the cushion.
      };
    });
    patches.push(patch);
    target.add(patch);
  };

  return { rip, clear };
};
