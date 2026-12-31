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

  const releaseEquipment = (members: number[], away: Point, force: number) => {
    // Release equipment resting on the broken worktop, but leave wall mounts alone.
    for (const [i, appliance] of parts.entries()) {
      if (appliance.joint?.frame.kind !== "appliance" || loose.has(i)) {
        continue;
      }

      const [x, y, z] = appliance.at;

      if (
        members.some((member) => {
          const top = parts[member];

          return (
            top &&
            top.size[1] <= 0.09 &&
            Math.abs(y - appliance.size[1] / 2 - top.at[1] - top.size[1] / 2) <
              0.03 &&
            Math.abs(x - top.at[0]) < top.size[0] / 2 &&
            Math.abs(z - top.at[2]) < top.size[2] / 2
          );
        })
      ) {
        for (const j of connected(appliance.joint.frame)) {
          release(j, away, force * 0.3);
        }
      }
    }
  };

  const collapse = (
    members: number[],
    kind: FrameKind,
    index: number,
    away: Point,
    force: number
  ) => {
    for (const i of members) {
      const member = parts[i];

      if (kind === "bed" && member) {
        // Separate bedding from the frame, even when the headboard is against a wall.
        const side = member.at[0] || (i % 2 === 0 ? 0.7 : -0.7);
        release(i, { x: side, y: 0, z: 0.6 + member.at[2] }, force * 1.35);
      } else {
        release(i, away, i === index ? force : force * 0.38);
      }
    }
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

    const alone =
      single(members, frame.kind, slot, cloth) &&
      !(kind === "bed" && slot >= 6 && weapon !== "axe");

    if (alone) {
      release(index, away, force);
    } else {
      collapse(members, kind, index, away, force);
    }

    if (kind === "counter") {
      releaseEquipment(members, away, force);
    }

    if (kind === "appliance") {
      return "metal";
    }

    return cloth ? "soft" : "snap";
  };

  const burn = (index: number) => {
    const frame = parts[index]?.joint?.frame;

    if (frame) {
      for (const member of connected(frame)) {
        release(member, { x: 0, y: 0, z: 0 }, 0.25);
      }
    }
  };

  const blast = (center: Point, radius: number) => {
    const hit = new Set<number>();

    for (const [index, body] of bodies.entries()) {
      const piece = parts[index];

      if (!piece?.joint || hit.has(index)) {
        continue;
      }

      const { x, y, z } = body.position;
      const [w, h, d] = piece.size;

      const gap = Math.hypot(
        Math.max(0, Math.abs(x - center.x) - w / 2),
        Math.max(0, Math.abs(y - center.y) - h / 2),
        Math.max(0, Math.abs(z - center.z) - d / 2)
      );

      if (gap > radius) {
        continue;
      }

      const members = loose.has(index) ? [index] : connected(piece.joint.frame);

      for (const member of members) {
        const pos = bodies[member]?.position;

        if (pos) {
          const dx = pos.x - center.x;
          const dz = pos.z - center.z;
          const length = Math.max(0.15, Math.hypot(dx, dz));
          release(member, { x: dx / length, y: 0, z: dz / length }, 2 + radius);
          hit.add(member);
        }
      }

      if (piece.joint.frame.kind === "counter") {
        releaseEquipment(members, { x: 0, y: 0, z: 1 }, 2 + radius);
      }
    }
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

  return { loose, torn, bodies, strike, burn, blast, reset, settle };
};
