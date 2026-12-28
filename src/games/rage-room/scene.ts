import {
  Box3,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  OrthographicCamera,
  PCFShadowMap,
  PointLight,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { shatter } from "./fragments";
import { OBJECTS } from "./objects";

const loadModel = async (id: string, signal: AbortSignal) => {
  const response = await fetch(`/rage-room/${id}.glb`, { signal });

  if (!response.ok) {
    throw new Error(`Missing model: ${id}`);
  }

  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  const { scene } = await new GLTFLoader().parseAsync(bytes, "");

  return scene;
};

/** Centre even a model with its origin outside it, and sit it on the shelf. */
const fit = (model: Group) => {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  const center = box.getCenter(new Vector3());
  const scale = Math.min(2.42 / size.x, 1.81 / size.y, 1.67 / size.z);
  model.scale.setScalar(scale);
  model.position.set(-center.x, -box.min.y, -center.z).multiplyScalar(scale);
  model.traverse((part) => {
    part.castShadow = true;
  });
};

const makeTarget = (model: Group, bay: Group) => {
  const root = new Group();
  fit(model);
  root.add(bay.clone(), model);
  const lamp = new PointLight(0xff_f9_d9, 3.8, 2.75);
  lamp.position.set(0, 2, 0.45);
  root.add(lamp);

  let broken: ReturnType<typeof shatter> | undefined;
  let hit = 0;

  return {
    root,
    breakApart() {
      if (!model.visible) {
        return;
      }

      if (!broken) {
        // Work in shelf coordinates, independent of the current screen width.
        root.remove(model);
        broken = shatter(model);
        root.add(model, broken.debris);
      }

      model.visible = false;
      broken.debris.visible = true;
      hit = performance.now();
    },
    reset() {
      model.visible = true;

      if (broken) {
        broken.debris.visible = false;
      }
    },
    advance(now: number) {
      return !model.visible && broken?.advance((now - hit) / 1000);
    },
  };
};

const release = (scene: Scene) => {
  scene.traverse((part) => {
    if (part instanceof Mesh) {
      part.geometry.dispose();

      for (const value of Object.values(part.material)) {
        if (value instanceof Texture) {
          value.dispose();
        }
      }

      part.material.dispose();
    }
  });
};

export const openRoom = async (
  canvas: HTMLCanvasElement,
  signal: AbortSignal
) => {
  const [bay, models] = await Promise.all([
    loadModel("bay", signal),
    Promise.all(OBJECTS.map(({ id }) => loadModel(id, signal))),
  ]);

  signal.throwIfAborted();
  const scene = new Scene();
  const targets = models.map((model) => makeTarget(model, bay));
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.set(0, 2, 16);
  camera.lookAt(0, 0, 0);

  const sun = new DirectionalLight(0xff_f6_e8, 1.65);
  sun.position.set(-1.5, 2.3, 8);
  sun.shadow.radius = 3;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { bottom: -6, left: -6, right: 6, top: 6 });
  sun.shadow.normalBias = 0.018;
  scene.add(
    sun,
    new HemisphereLight(0xf0_fa_ff, 0xff_dd_dd, 1.54),
    ...targets.map(({ root }) => root)
  );
  scene.traverse((part) => {
    part.receiveShadow = true;
  });

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = PCFShadowMap;

  let frame = 0;

  const draw = (animating = false) => {
    if (!animating) {
      renderer.shadowMap.needsUpdate = true;
    }

    window.cancelAnimationFrame(frame);

    const now = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? Infinity
      : performance.now();

    let active = false;

    for (const target of targets) {
      if (target.advance(now)) {
        active = true;
      }
    }

    renderer.render(scene, camera);

    if (active) {
      frame = window.requestAnimationFrame(() => draw(true));
    }
  };

  // Each HTML button lines up with a 3.2 × 2.6 section of shelving.
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const columns = width > height ? 3 : 2;
    const rows = targets.length / columns;
    const halfWidth = columns * 1.6;
    const halfHeight = rows * 1.3 * Math.cos(camera.rotation.x);
    Object.assign(camera, {
      left: -halfWidth,
      right: halfWidth,
      top: halfHeight,
      bottom: -halfHeight,
    });
    camera.updateProjectionMatrix();

    for (const [index, target] of targets.entries()) {
      target.root.position.set(
        ((index % columns) + 0.5) * 3.2 - halfWidth,
        (rows / 2 - Math.floor(index / columns) - 0.5) * 2.6 - 0.89,
        0
      );
    }

    renderer.setSize(width, height, false);
    draw();
  };

  const observer = new ResizeObserver(resize);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      release(scene);
      sun.shadow.dispose();
      renderer.dispose();
    },
    { once: true }
  );
  resize();
  observer.observe(canvas);

  return {
    smash(index: number) {
      targets[index]?.breakApart();
      draw();
    },
    reset() {
      for (const target of targets) {
        target.reset();
      }

      draw();
    },
  };
};
