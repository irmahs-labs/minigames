import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Sprite,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Material } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { openHole } from "./black-hole";

/** Let go of everything on the graphics card. Objects share geometry,
 * materials and images, so each is let go of once. */
const release = (scene: Scene) => {
  const resources = new Set<{ dispose: () => void }>();
  const images = new Set<ImageBitmap>();

  scene.traverse((part) => {
    if (!(part instanceof Mesh || part instanceof Sprite)) {
      return;
    }

    // SAFETY: nothing here is given more than one material.
    const material = part.material as Material;
    resources.add(part.geometry);
    resources.add(material);

    for (const value of Object.values(material)) {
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
  });

  for (const resource of resources) {
    resource.dispose();
  }

  for (const image of images) {
    image.close();
  }
};

const light = (scene: Scene, renderer: WebGLRenderer) => {
  const sun = new DirectionalLight(0xff_e9_c4, 3.1);
  sun.position.set(3.1, 4.9, 3.7);
  sun.target.position.set(-0.2, 0.6, -0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, {
    bottom: -3.4,
    far: 13,
    left: -3.8,
    near: 1,
    right: 3.8,
    top: 3.4,
  });

  const generator = new PMREMGenerator(renderer);
  const surroundings = generator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = surroundings.texture;
  scene.environmentIntensity = 0.42;
  // Softer, from the other side, so the wall by the sun isn't left in the dark.
  const fill = new DirectionalLight(0xdf_ee_ff, 0.85);
  fill.position.set(-4, 2.6, 2.4);
  scene.add(
    sun,
    sun.target,
    fill,
    new HemisphereLight(0xe9_f6_ff, 0xd9_a8_78, 0.62)
  );
  generator.dispose();

  return () => {
    sun.shadow.dispose();
    surroundings.dispose();
  };
};

/** The camera, the lights and the clock. `advance` moves the room on and says
 * whether anything still moves: with nothing moving, nothing is drawn. */
export const openStage = (
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  advance: (now: number, seconds: number, elapsed: number) => boolean
) => {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, canvas });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const putOut = light(scene, renderer);
  const camera = new PerspectiveCamera(38, 1, 0.05, 40);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.minDistance = 0.9;
  controls.maxDistance = 9;
  controls.maxPolarAngle = 1.5;
  controls.zoomToCursor = true;

  // Panning keeps the middle of the view inside the room.
  controls.cursor.set(0, 1, 0);
  controls.maxTargetRadius = 2.3;

  let hole: ReturnType<typeof openHole> | null = null;
  let restore: (() => void) | null = null;
  let frame = 0;
  let before = 0;
  let isWoken = false;

  // `frame` stays set while drawing, so that being woken halfway through, as
  // by the camera moving, asks for one more frame and never for two.
  const draw = (now: number) => {
    isWoken = false;
    const elapsed = Math.max(0, now - before) / 1000;
    const seconds = Math.min(0.05, elapsed);
    before = now;

    if (hole) {
      if (hole.draw(now)) {
        frame = window.requestAnimationFrame(draw);

        return;
      }

      hole.dispose();
      hole = null;
      restore?.();
      restore = null;
    }

    const isTurning = controls.update(seconds);
    const isMoving = advance(now, seconds, elapsed);
    renderer.render(scene, camera);

    frame =
      isMoving || isTurning || isWoken ? window.requestAnimationFrame(draw) : 0;
  };

  const wake = () => {
    isWoken = true;

    if (!frame && !signal.aborted) {
      before = performance.now();
      frame = window.requestAnimationFrame(draw);
    }
  };

  // The room fills a wide screen from its usual place; on a tall one the
  // camera sees wider, so both side walls stay reachable.
  const resize = () => {
    const { clientHeight: height, clientWidth: width } = canvas;

    if (!width || !height) {
      return;
    }

    camera.aspect = width / height;
    camera.fov = Math.min(62, 38 * Math.max(1, 1.5 / camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    wake();
  };

  camera.position.set(1.69, 4.19, 5.25);
  controls.target.set(0, 0.84, -0.38);
  controls.update();
  controls.saveState();
  controls.addEventListener("change", wake);
  const observer = new ResizeObserver(resize);

  signal.addEventListener(
    "abort",
    () => {
      hole?.dispose();
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      controls.dispose();
      putOut();
      release(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
    { once: true }
  );

  const raycaster = new Raycaster();
  const toScreen = new Vector3();

  return {
    camera,
    controls,
    scene,
    wake,

    collapse(point: Vector3, reduced: boolean, done: () => void) {
      if (hole) {
        return;
      }

      hole = openHole(renderer, scene, camera, point, reduced);
      restore = done;
      wake();
    },
    start() {
      resize();
      observer.observe(canvas);
    },

    redrawShadows() {
      renderer.shadowMap.needsUpdate = true;
    },

    /** The line of sight through a point of the page. */
    lookThrough(x: number, y: number) {
      const box = canvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new Vector2(
          ((x - box.left) / box.width) * 2 - 1,
          1 - ((y - box.top) / box.height) * 2
        ),
        camera
      );

      return raycaster;
    },

    /** Where a point of the room is on the page. */
    onPage(point: Vector3) {
      const box = canvas.getBoundingClientRect();
      const { x, y } = toScreen.copy(point).project(camera);

      return {
        x: box.left + ((x + 1) / 2) * box.width,
        y: box.top + ((1 - y) / 2) * box.height,
      };
    },

    /** How far left or right it is, from -0.5 to 0.5, for the sound. */
    panOf(point: Vector3) {
      const { x } = toScreen.copy(point).project(camera);

      return Math.min(0.5, Math.max(-0.5, x / 2));
    },
  };
};

export type Stage = ReturnType<typeof openStage>;
