import {
  Box3,
  Euler,
  Group,
  Mesh,
  ShaderMaterial,
  Sphere,
  SphereGeometry,
  Vector3,
} from "three";
import type { Object3D, Scene } from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";

import type { Combustion } from "./fire";
import { openFire } from "./fire";

const RADIUS = 0.34;
const DIAMETER = 2 * RADIUS;
const CLOUD_TIME = 1.3;
const LIMIT = 24;

// The stain is measured in metres from the strike, including around corners.
// Each clipped triangle keeps its offset from that same point, so adjoining
// cushions, trim and panels share a continuous feathered edge.
const sootMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -2,
    vertexShader: `
 varying vec3 offset;
 void main(){
   offset=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec3 offset;
 void main(){
   vec3 p=offset/${RADIUS};
   float ripple=dot(sin(p*14.+cos(p.zxy*6.)),cos(p.yzx*9.));
   float grain=fract(sin(dot(floor(p*95.),vec3(12.99,78.23,31.52)))*43758.54);
   float d=length(p)+.045*ripple+.055*(grain-.5);
   float density=(1.-smoothstep(.06,.91,d))*(1.-smoothstep(.78,1.,length(p)));
   vec3 ash=mix(vec3(.015,.008,.006),vec3(.23,.077,.022),smoothstep(.18,.83,d));
   gl_FragColor=vec4(ash,density*(.77+.16*grain));
   #include <colorspace_fragment>
 }`,
  });

// Soft edges on a cluster of spheres, with no rectangular sprite bounds.
const smokeMaterial = () =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { fade: { value: 1 } },
    vertexShader: `
 varying float facing;
 varying float height;
 void main(){
   vec4 eye=modelViewMatrix*vec4(position,1.);
   facing=dot(normalize(normalMatrix*normal),normalize(-eye.xyz));
   height=position.y;
   gl_Position=projectionMatrix*eye;
 }`,
    fragmentShader: `
 uniform float fade;
 varying float facing;
 varying float height;
 void main(){
   vec3 grey=mix(vec3(.078,.066,.075),vec3(.56,.51,.48),smoothstep(-.8,1.,height));
   gl_FragColor=vec4(grey,fade*.56*smoothstep(.04,.96,facing));
   #include <colorspace_fragment>
 }`,
  });

const stainAt = (
  target: Object3D,
  point: Vector3,
  material: ShaderMaterial
) => {
  const bounds = new Sphere(point, RADIUS);
  const size = new Vector3(DIAMETER, DIAMETER, DIAMETER);
  const stain = new Group();
  stain.position.copy(point);
  const box = new Box3();
  target.traverseVisible((mesh) => {
    if (!(mesh instanceof Mesh) || mesh.material === material) {
      return;
    }

    if (!mesh.geometry.boundingBox) {
      mesh.geometry.computeBoundingBox();
    }

    box.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);

    if (!box.intersectsSphere(bounds)) {
      return;
    }

    const geometry = new DecalGeometry(mesh, point, new Euler(), size);

    if (!geometry.getAttribute("position").count) {
      geometry.dispose();

      return;
    }

    geometry.translate(-point.x, -point.y, -point.z);
    const patch = new Mesh(geometry, material);
    patch.raycast = () => {
      // Hits still reach the underlying surface.
    };

    stain.add(patch);
  });
  target.attach(stain);

  return stain;
};

export const openHeat = (scene: Scene, combustion?: Combustion) => {
  const soot = sootMaterial();
  const ball = new SphereGeometry(1, 20, 14);
  const burns: Group[] = [];

  const clouds: { cloud: Group; material: ShaderMaterial; age: number }[] = [];

  const removeBurn = () => {
    const stain = burns.shift();
    stain?.removeFromParent();
    stain?.traverse((mesh) => {
      if (mesh instanceof Mesh) {
        mesh.geometry.dispose();
      }
    });
  };

  const removeCloud = () => {
    const puff = clouds.shift();
    puff?.cloud.removeFromParent();
    puff?.material.dispose();
  };

  const stain = (target: Object3D, point: Vector3) => {
    burns.push(stainAt(target, point, soot));

    if (burns.length > LIMIT) {
      removeBurn();
    }
  };

  const fire = openFire(scene, combustion, (target, point, moving) => {
    stain(target, point);

    if (moving && clouds.length < 8) {
      smoke(point);
    }
  });

  let holding: {
    point: Vector3;
    target: Object3D;
    moving: boolean;
    engulfed: boolean;
    elapsed: number;
    next: number;
    fire: ReturnType<typeof fire.ignite> | null;
  } | null = null;

  const smoke = (point: Vector3) => {
    const material = smokeMaterial();
    const cloud = new Group();
    cloud.position.copy(point);

    for (let i = 0; i < 7; i += 1) {
      const lobe = new Mesh(ball, material);
      lobe.scale.setScalar(0.035);
      cloud.add(lobe);
    }

    scene.add(cloud);
    clouds.push({ cloud, material, age: 0 });
  };

  const clear = () => {
    holding = null;
    fire.clear();

    while (burns.length) {
      removeBurn();
    }

    while (clouds.length) {
      removeCloud();
    }
  };

  const advanceHold = (seconds: number) => {
    if (holding) {
      holding.elapsed += seconds;

      if (!holding.engulfed && holding.elapsed >= 5.7) {
        holding.engulfed = true;
        fire.engulf(holding.point, holding.moving);
      }

      if (
        !holding.engulfed &&
        holding.elapsed >= holding.next &&
        holding.moving
      ) {
        smoke(holding.point);
        holding.next = holding.elapsed + (holding.fire?.life ? 0.44 : 0.28);
      }

      if (
        !holding.engulfed &&
        holding.elapsed >= 1.65 &&
        fire.canLight(holding.target)
      ) {
        holding.fire ??= fire.ignite(
          holding.point,
          holding.moving,
          holding.target
        );
        holding.fire.life = 4;
      }
    }
  };

  return {
    clear,
    scorch(target: Object3D, point: Vector3, eye: Vector3, moving: boolean) {
      stain(target, point);

      if (!moving) {
        return;
      }

      smoke(
        point.clone().addScaledVector(eye.clone().sub(point).normalize(), 0.11)
      );
    },
    hold(target: Object3D, point: Vector3, eye: Vector3, moving: boolean) {
      this.scorch(target, point, eye, moving);
      const offset = eye.clone().sub(point).normalize().multiplyScalar(0.11);
      holding = {
        point: point.clone().add(offset),
        target,
        moving,
        elapsed: 0,
        engulfed: false,
        next: 0.36,
        fire: null,
      };
    },
    release() {
      holding = null;
    },
    advance(seconds: number) {
      for (const puff of clouds) {
        puff.age += seconds;
      }

      while (clouds[0] && clouds[0].age >= CLOUD_TIME) {
        removeCloud();
      }

      for (const { cloud, material, age } of clouds) {
        const t = age / CLOUD_TIME;

        if (material.uniforms.fade) {
          material.uniforms.fade.value = (1 - t * t) ** 2;
        }

        for (const [i, lobe] of cloud.children.entries()) {
          const angle = i * 2.4 + t * 1.35;
          const radius = 0.035 + (0.18 + i * 0.009) * Math.sqrt(t);
          const drift = radius * (i % 3) * 0.65;
          lobe.position.set(
            Math.cos(angle) * drift + 0.09 * t * t,
            radius + t * (0.37 + 0.072 * i),
            Math.sin(angle) * drift
          );
          lobe.scale.setScalar(radius * (0.86 + 0.12 * Math.sin(angle)));
        }
      }

      advanceHold(seconds);
      const flaming = fire.advance(seconds);

      return flaming || holding !== null || clouds.length > 0;
    },
    dispose() {
      clear();
      fire.dispose();
      soot.dispose();
      ball.dispose();
    },
  };
};
