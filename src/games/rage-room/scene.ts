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
import { modelPath } from "./objects";
import type { Shelf, Palette } from "./objects";

// Each compressed GLB pairs the whole and broken scenes with one shared texture.
const loadModel = async (path: string, signal: AbortSignal) => {
  const response = await fetch(`/rage-room/${path}`, { signal });

  if (!response.ok || !response.body) {
    throw new Error(`Missing model: ${path}`);
  }

  // Vite sends Content-Encoding: gzip. A plain file server can send the
  // same bytes without that header, leaving decompression to us.
  const data = await response.arrayBuffer();

  const bytes =
    new DataView(data).getUint16(0) === 0x1f_8b
      ? await new Response(
          new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))
        ).arrayBuffer()
      : data;

  signal.throwIfAborted();
  const { scenes } = await new GLTFLoader().parseAsync(bytes, "");

  return scenes;
};

/** Tilt flat things like plates and motherboards so their faces are visible. */
export const fit = (model: Group) => {
  const box = new Box3().setFromObject(model);
  const size = box.getSize(new Vector3());
  model.rotation.x = size.y < size.z * 0.6 ? 1 : 0.06;
  model.rotation.y = size.x > size.z ? -0.22 : 0.21;

  if (size.y > size.x * 5) {
    model.rotation.z = -0.45;
  }

  box.setFromObject(model, true);
  box.getSize(size);
  const center = box.getCenter(new Vector3());
  const scale = Math.min(2.42 / size.x, 1.81 / size.y, 1.67 / size.z);
  model.scale.setScalar(scale);
  model.position.set(-center.x, -box.min.y, -center.z).multiplyScalar(scale);
  model.updateMatrix();
  model.traverse((part) => {
    part.castShadow = true;
  });
};

const makeTarget = (scenes: Group[], bay: Group) => {
  const [whole, pieces] = scenes;

  if (!whole || !pieces) {
    throw new Error("Missing intact or broken scene");
  }

  const root = new Group();
  const model = whole.clone();
  fit(model);
  const broken = shatter(model, pieces.clone());
  const lamp = new PointLight(0xff_f9_d9, 3.8, 2.75);
  lamp.position.set(0, 2, 0.45);
  root.add(bay.clone(), model, broken.debris, lamp);
  let hit = 0;
  let moving = false;

  return {
    root,
    breakApart() {
      model.visible = false;
      broken.debris.visible = true;
      moving = true;
      hit = performance.now();
    },
    reset() {
      model.visible = true;
      broken.debris.visible = false;
      moving = false;
    },
    advance(now: number) {
      moving &&= broken.advance((now - hit) / 1000);

      return moving;
    },
  };
};

const release = (scene: Scene) => {
  // The six bays and repeated objects share geometry, materials and images.
  const resources = new Set<{ dispose: () => void }>();
  const images = new Set<ImageBitmap>();

  scene.traverse((part) => {
    if (part instanceof Mesh) {
      resources.add(part.geometry);
      resources.add(part.material);

      for (const value of Object.values(part.material)) {
        if (value instanceof Texture) {
          resources.add(value);

          if (
            typeof ImageBitmap !== "undefined" &&
            value.image instanceof ImageBitmap
          ) {
            images.add(value.image);
          }
        }
      }
    }
  });

  for (const resource of resources) {
    resource.dispose();
  }

  for (const image of images) {
    image.close();
  }
};

export const openRoom = async (
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  shelf: Shelf,
  palette: Palette
) => {
  const paths = shelf.map((item) => modelPath(item, palette));

  const models = new Map(
    [...new Set(paths)].map((path) => [path, loadModel(path, signal)])
  );

  const [[bay], ...slots] = await Promise.all([
    loadModel("bay.glb", signal),
    ...paths.map((path) => models.get(path) ?? []),
  ]);

  if (!bay) {
    throw new Error("Missing shelf");
  }

  signal.throwIfAborted();
  const scene = new Scene();
  const targets = slots.map((model) => makeTarget(model, bay));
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
      renderer.forceContextLoss();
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
