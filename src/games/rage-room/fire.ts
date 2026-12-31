import {
  Box3,
  Vector3,
  Group,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
} from "three";
import type { Scene, Object3D } from "three";

import type { Fuel } from "./fuel";

export interface Combustion {
  room?: Object3D[];
  remains?: Map<Object3D, Object3D>;
  assemblies?: Map<Object3D, object>;
  consume?: (target: Object3D) => void;
  fuel: Map<Object3D, Fuel>;
  explode: (device: Object3D) => void;
  burning: (active: boolean) => void;
}

// Taper each flame toward its tip, leaving a broad, hot base.
export const openFire = (
  scene: Scene,
  combustion?: Combustion,
  onSpread?: (target: Object3D, point: Vector3, moving: boolean) => void
) => {
  const flameGeometry = new SphereGeometry(1, 16, 14);

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying float h;
      varying float edge;
      void main(){
        h=position.y*.5+.5;
        vec3 p=vec3(position.x,h,position.z);
        p.xz*=1.35-h;
        p.x+=.38*h*h;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        edge=abs(dot(normalize(normalMatrix*normal),normalize(-eye.xyz)));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying float h;
      varying float edge;
      void main(){
        vec3 color=mix(vec3(1.,.12,.012),vec3(1.,.85,.18),smoothstep(.1,.78,edge-h*.4));
        gl_FragColor=vec4(color,(1.-h*h)*smoothstep(.0,.32,edge));
        #include <colorspace_fragment>
      }`,
  });

  const fires: {
    group: Group;
    life: number;
    time: number;
    moving: boolean;
    target: Object3D;
    local: Vector3;
  }[] = [];

  const remove = (index: number) => {
    fires[index]?.group.removeFromParent();
    fires.splice(index, 1);
  };

  const key = (target: Object3D) =>
    combustion?.assemblies?.get(target) ?? target;

  const burned = new Set<object>();
  const spent = new Set<object>();
  let wave: { target: Object3D; delay: number; moving: boolean }[] = [];
  let engulfed = false;

  const resolve = (target: Object3D) =>
    combustion?.remains?.get(target) ?? target;

  let lastCount = 0;
  let nextSpread = 0;

  const report = () => {
    if (Boolean(lastCount) !== Boolean(fires.length)) {
      combustion?.burning(fires.length > 0);
    }

    lastCount = fires.length;
  };

  const ignite = (point: Vector3, moving: boolean, target: Object3D) => {
    const current = fires.find((fire) => key(fire.target) === key(target));

    if (current) {
      return current;
    }

    burned.add(key(target));

    const group = new Group();
    // Spread can ignite after this frame’s animation pass. Hide the unit
    // spheres until the next pass has shaped them into flames.
    group.visible = false;
    group.position.copy(point);

    for (let i = 0; i < (engulfed ? 5 : 8); i += 1) {
      const flame = new Mesh(flameGeometry, material);
      const angle = i * 2.4;
      const radius = 0.058 * Math.sqrt(i);
      flame.position.set(
        Math.cos(angle) * radius,
        -0.045,
        Math.sin(angle) * radius
      );
      group.add(flame);
    }

    scene.add(group);

    const fire = {
      group,
      life: 4,
      time: 0,
      moving,
      target,
      local: target.worldToLocal(point.clone()),
    };

    fires.push(fire);

    return fire;
  };

  // Fire travels across a surface before jumping the small gap to a neighbour.
  const spread = () => {
    if (!combustion) {
      return;
    }

    const bounds = new Box3();
    const near = new Vector3();

    const sources = fires.flatMap((fire) =>
      fire.time >= 1.15
        ? [{ fire, surface: new Box3().setFromObject(fire.target) }]
        : []
    );

    if (!sources.length) {
      return;
    }

    for (const target of combustion.fuel.keys()) {
      if (
        !target.visible ||
        burned.has(key(target)) ||
        spent.has(key(target))
      ) {
        continue;
      }

      bounds.setFromObject(target);

      for (const { fire: source, surface } of sources) {
        const origin = source.group.position;
        bounds.clampPoint(origin, near);
        const reach = 0.26 + (source.time - 1.15) * 0.64;

        if (
          surface.distanceToPoint(near) <= 0.28 &&
          near.distanceTo(origin) <= reach
        ) {
          near.lerp(bounds.getCenter(new Vector3()), 0.38);
          near.y = Math.min(bounds.max.y, near.y + 0.12);
          ignite(near, source.moving, target);
          onSpread?.(target, near, source.moving);
          break;
        }
      }
    }
  };

  const track = (fire: (typeof fires)[number]) => {
    if (!fire.target.visible) {
      const replacement = resolve(fire.target);

      if (replacement !== fire.target) {
        fire.target = replacement;
        fire.local.set(0, 0, 0);
      } else if (fire.target.userData.fixture === undefined) {
        return false;
      }
    }

    return true;
  };

  return {
    ignite,
    canLight: (target: Object3D) =>
      !spent.has(key(target)) && (!combustion || combustion.fuel.has(target)),
    engulf(point: Vector3, moving: boolean) {
      if (engulfed || !combustion?.room) {
        return;
      }

      engulfed = true;
      wave = combustion.room.map((target) => ({
        target,
        moving,
        delay: resolve(target).position.distanceTo(point) * 0.42,
      }));

      for (const fire of fires) {
        fire.life = 4;
      }
    },
    advance(seconds: number) {
      wave = wave.filter((entry) => {
        entry.delay -= seconds;

        if (entry.delay > 0) {
          return true;
        }

        const target = resolve(entry.target);

        if (
          !spent.has(key(target)) &&
          (target.visible || target.userData.fixture !== undefined)
        ) {
          const bounds = new Box3().setFromObject(target);
          const at = bounds.getCenter(new Vector3());
          at.y = bounds.max.y;
          ignite(at, entry.moving, target).life = 4;
        }

        return false;
      });

      for (const [index, fire] of [...fires.entries()].toReversed()) {
        if (!track(fire)) {
          remove(index);
          continue;
        }

        fire.target.localToWorld(fire.group.position.copy(fire.local));
        fire.life -= seconds;
        fire.time += seconds;

        if (
          fire.time >= 1.85 &&
          combustion?.fuel.get(fire.target) === "electronic"
        ) {
          remove(index);
          spent.add(key(fire.target));
          combustion.explode(fire.target);

          if (engulfed) {
            combustion.consume?.(fire.target);
          }

          continue;
        }

        const t = fire.moving ? fire.time : 0;
        fire.group.scale.setScalar(
          Math.min(1, fire.life * 1.6, fire.moving ? fire.time * 4 : 1)
        );

        for (const [i, flame] of fire.group.children.entries()) {
          const phase = t * 9 + i * 2.4;
          const width = 0.106 + 0.019 * Math.cos(phase);
          flame.scale.set(
            width,
            0.78 -
              0.041 * i +
              0.1 * Math.sin(phase) +
              0.055 * Math.cos(phase * 1.7),
            width
          );
          flame.rotation.set(
            0.16 * Math.sin(phase),
            i,
            0.23 * Math.cos(phase * 0.71)
          );
        }

        fire.group.visible = fire.target.visible;

        if (fire.life <= 0) {
          if (engulfed) {
            combustion?.consume?.(fire.target);
          }

          remove(index);
        }
      }

      if (fires.length) {
        nextSpread -= seconds;

        if (!engulfed && nextSpread <= 0) {
          spread();
          nextSpread = 0.25;
        }
      } else {
        if (!wave.length) {
          engulfed = false;
        }

        burned.clear();
      }

      report();

      return fires.length > 0 || wave.length > 0;
    },
    clear() {
      for (const { group } of fires) {
        group.removeFromParent();
      }

      fires.length = 0;
      spent.clear();
      wave = [];
      engulfed = false;
      burned.clear();
      report();
    },
    dispose() {
      flameGeometry.dispose();
      material.dispose();
    },
  };
};
