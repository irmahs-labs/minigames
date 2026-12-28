import { Box3, Euler, Group, Mesh, MeshStandardMaterial, Vector3 } from "three";
import type { Object3D } from "three";

/** Guitars, pencils and paintings can't stand on their own: lay them on their
 * backs, along the furniture. Everything else stands as it was made. */
const poseOf = ({ y, z }: Vector3) =>
  z < y * 0.25 ? new Euler(-Math.PI / 2, Math.PI / 2, 0, "YXZ") : new Euler();

const pose = (model: Object3D) => {
  const box = new Box3().setFromObject(model);
  const posed = new Group();
  posed.rotation.copy(poseOf(box.getSize(new Vector3())));

  return posed;
};

/** An object's real size, as it will lie. */
export const measure = (whole: Group) => {
  const posed = pose(whole);
  posed.add(whole.clone());

  return new Box3().setFromObject(posed, true).getSize(new Vector3());
};

const boxAround = (part: Object3D) => {
  const box = new Box3().setFromObject(part, true);

  return {
    at: box.getCenter(new Vector3()),
    size: box.getSize(new Vector3()),
  };
};

/** Turn a pair of scenes, whole and broken, into parts centred on the point
 * the simulation moves them by. Both scenes share an origin, so the pieces
 * start exactly where they were in the whole. */
export const mould = ([whole, broken]: Group[], scale: number) => {
  if (!whole || !broken) {
    throw new Error("Missing intact or broken scene");
  }

  const frame = pose(whole);
  frame.scale.setScalar(scale);
  const body = frame.clone().add(whole.clone());
  const { at: middle, size } = boxAround(body);
  body.position.sub(middle);

  // A material of its own, so that one object can be lit up under the pointer.
  const materials: MeshStandardMaterial[] = [];

  body.traverse((part) => {
    if (part instanceof Mesh) {
      part.castShadow = true;
      part.receiveShadow = true;

      if (part.material instanceof MeshStandardMaterial) {
        part.material = part.material.clone();
        materials.push(part.material);
      }
    }
  });

  const pieces = broken.children.map((piece) => {
    const shard = frame.clone().add(piece.clone());
    shard.position.sub(middle);
    const box = boxAround(shard);
    shard.position.sub(box.at);
    shard.traverse((part) => {
      part.castShadow = true;
      part.receiveShadow = true;
    });

    return { ...box, model: new Group().add(shard) };
  });

  return {
    model: new Group().add(body),
    pieces,
    size,
    light(isLit: boolean) {
      for (const material of materials) {
        material.emissive.set(isLit ? 0xf6_c4_53 : 0x00_00_00);
        material.emissiveIntensity = isLit ? 0.38 : 0;
      }
    },
  };
};

export type Mould = ReturnType<typeof mould>;
