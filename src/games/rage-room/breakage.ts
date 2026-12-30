import { Body, Material } from "cannon-es";

import type { part, FrameKind } from "./furniture";
import type { Point } from "./rules";
import type { WeaponId } from "./weapons";

type Piece = ReturnType<typeof part>;

const debris = new Material({ friction: 0.87, restitution: 0.1 });

export const furniturePhysics = (
  parts: Piece[],
  bodies: Body[],
  wake: (part: Piece) => void
) => {
  const loose = new Set<number>();
  const torn = new Set<number>();
  const age = new Map<number, number>();

  const release = (index: number, away: Point, force: number) => {
    const body = bodies[index];
    const part = parts[index];

    if (!body || !part) {
      return;
    }

    const [w, h, d] = part.size;
    body.mass = Math.max(0.4, Math.min(14, w * h * d * 160));
    body.type = Body.DYNAMIC;
    body.material = debris;
    body.angularDamping = 0.52;
    body.linearDamping = 0.32;
    body.updateMassProperties();
    body.wakeUp();
    body.velocity.set(
      away.x * force + Math.random() - 0.5,
      force * 0.5,
      away.z * force + Math.random() - 0.5
    );
    body.angularVelocity.set(
      3 * away.z,
      Math.random() * 4 - 2,
      -3 * away.x + 1
    );
    loose.add(index);
    age.set(index, 0);
    wake(part);
  };

  const connected = (frame: { kind: FrameKind }) =>
    parts.flatMap((p, i) =>
      p.joint?.frame === frame && !loose.has(i) ? [i] : []
    );

  const single = (
    members: number[],
    kind: FrameKind,
    slot: number,
    cloth: boolean
  ) => {
    if (cloth) {
      return slot > 0 && !(kind === "bed" && slot === 3);
    }

    if (kind !== "chair" && kind !== "table") {
      return false;
    }

    const first = kind === "chair" ? 3 : 1;

    return (
      slot >= first &&
      slot < first + 4 &&
      members.filter((i) => {
        const position = parts[i]?.joint?.slot ?? -1;

        return position >= first && position < first + 4;
      }).length > 3
    );
  };

  const strike = (index: number, weapon: WeaponId, away: Point) => {
    const piece = parts[index];
    const joint = piece?.joint;

    if (!joint || weapon === "pan") {
      return null;
    }

    const { frame, slot } = joint;
    const { kind } = frame;
    const cloth = kind === "sofa" || (kind === "bed" && slot >= 2);

    if (cloth && !torn.has(index) && weapon === "axe") {
      torn.add(index);

      return "tear";
    }

    const force = weapon === "bat" ? 3.2 : 1.75;

    if (loose.has(index)) {
      release(index, away, force);

      return "knock";
    }

    const members = connected(frame);
    const alone = single(members, frame.kind, slot, cloth);

    if (alone) {
      release(index, away, force);
    } else {
      for (const i of members) {
        release(i, away, i === index ? force : force * 0.38);
      }
    }

    return cloth ? "soft" : "snap";
  };

  const settle = (seconds: number) => {
    for (const [index, time] of age) {
      const body = bodies[index];

      if (body && (time > 4 || body.sleepState === Body.SLEEPING)) {
        body.sleep();
        age.delete(index);
      } else {
        age.set(index, time + seconds);
      }
    }
  };

  const reset = () => {
    for (const index of loose) {
      const body = bodies[index];
      const part = parts[index];

      if (!body || !part) {
        continue;
      }

      body.mass = 0;
      body.type = Body.STATIC;
      body.material = originalMaterial;
      body.position.set(...part.at);
      body.quaternion.set(0, 0, 0, 1);
      body.velocity.setZero();
      body.angularVelocity.setZero();
      body.updateMassProperties();
      body.aabbNeedsUpdate = true;
      body.wakeUp();
    }

    loose.clear();
    torn.clear();
    age.clear();
  };

  const originalMaterial = bodies[0]?.material ?? null;

  return { loose, torn, bodies, strike, reset, settle };
};
