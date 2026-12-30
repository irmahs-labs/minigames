import {
  BoxGeometry,
  Box3,
  QuadraticBezierCurve3,
  Vector3,
  TubeGeometry,
  Color,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  Group,
  SphereGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import type { Object3D } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { tones } from "./colors";
import type { Colors } from "./colors";
import { part, assemble } from "./furniture";
import { finishes, planFor, storage } from "./homes";
import type { Layout } from "./homes";
import { ROOM, WALL_IDS, WALLS } from "./room";
import type { WallId } from "./room";
import { PANE, windowX } from "./windows";

/** Base materials for the scene, before applying the selected colors. */
const PAINT = {
  brass: "#c99b45",
  cream: "#fff3cf",
  grout: "#eef3dd",
  tile: "#dddddd",
  wood: "#dba873",
  woodDark: "#a8774a",
};

/** The same scatter every time, so the room never changes between visits. */
const scatter = (seed: number) => {
  let value = seed;

  return () => {
    value = (value * 16_807) % 2_147_483_647;

    return value / 2_147_483_647;
  };
};

const paint = (
  width: number,
  height: number,
  draw: (ink: CanvasRenderingContext2D, random: () => number) => void
) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ink = canvas.getContext("2d");

  if (ink) {
    draw(ink, scatter(width + height));
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;

  return texture;
};

/** Glazed tiles, two staggered rows of two. */
const tiles = () =>
  paint(512, 256, (ink, random) => {
    ink.fillStyle = PAINT.grout;
    ink.fillRect(0, 0, 512, 256);

    for (const [x, y] of [
      [0, 0],
      [256, 0],
      [-128, 128],
      [128, 128],
      [384, 128],
    ] as const) {
      const glaze = ink.createLinearGradient(x, y, x + 60, y + 128);
      glaze.addColorStop(0, "#eeeeee");
      glaze.addColorStop(0.35, PAINT.tile);
      glaze.addColorStop(1, "#cecece");
      ink.fillStyle = glaze;
      ink.globalAlpha = x === -128 || x === 384 ? 0.96 : 0.9 + random() * 0.1;
      ink.beginPath();
      ink.roundRect(x + 5, y + 5, 246, 118, 6);
      ink.fill();
      ink.globalAlpha = 0.5;
      ink.fillStyle = "#f4fbef";
      ink.fillRect(x + 12, y + 9, 230, 4);
    }
  });

/** Boards laid side by side, each its own shade, with a little grain. */
const boards = (rows: number, shades: string[], gap: string) =>
  paint(1024, 1024, (ink, random) => {
    const tall = 1024 / rows;

    for (let row = 0; row < rows; row += 1) {
      const cut = Math.floor(random() * 1024);

      for (const x of [cut - 1024, cut]) {
        const shade = shades[Math.floor(random() * shades.length)];
        ink.fillStyle = shade ?? PAINT.wood;
        ink.fillRect(x, row * tall, 1024, tall);
        ink.strokeStyle = gap;
        ink.lineWidth = 3;
        ink.strokeRect(x, row * tall, 1024, tall);
      }

      ink.lineWidth = 1.5;
      ink.globalAlpha = 0.22;

      for (let line = 0; line < 7; line += 1) {
        const y = row * tall + 6 + random() * (tall - 12);
        const x = random() * 1024;
        ink.beginPath();
        ink.moveTo(x, y);
        ink.bezierCurveTo(
          x + 90,
          y + random() * 8 - 4,
          x + 190,
          y + random() * 8 - 4,
          x + 260 + random() * 200,
          y
        );
        ink.stroke();
      }

      ink.globalAlpha = 1;
    }
  });

/** A morning over the tea fields. */
const view = (city: boolean) =>
  paint(768, 512, (ink, random) => {
    const sky = ink.createLinearGradient(0, 0, 0, 330);
    sky.addColorStop(0, "#9fd0e6");
    sky.addColorStop(1, "#fdf1cf");
    ink.fillStyle = sky;
    ink.fillRect(0, 0, 768, 512);
    ink.fillStyle = "#fffbe6";
    ink.beginPath();
    ink.arc(560, 120, 44, 0, Math.PI * 2);
    ink.fill();

    for (const [x, y] of [
      [130, 90],
      [350, 140],
      [660, 70],
    ] as const) {
      ink.globalAlpha = 0.85;

      for (const [dx, dy, r] of [
        [-38, 6, 20],
        [-10, -8, 28],
        [24, 2, 24],
        [48, 8, 16],
      ] as const) {
        ink.beginPath();
        ink.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        ink.fill();
      }
    }

    ink.globalAlpha = 1;

    if (city) {
      for (const [layer, color] of [
        "#94b4c6",
        "#617d98",
        "#3c526b",
      ].entries()) {
        ink.fillStyle = color;

        for (let x = 0; x < 768; x += 86) {
          const y = 135 + random() * 183 + layer * 63;
          ink.fillStyle = color;
          ink.fillRect(x, y, 82, 512 - y);
          ink.fillStyle = "#c7dce4";

          for (let row = y + 12; row < 512; row += 26) {
            for (let col = x + 9; col < x + 73; col += 18) {
              if (random() > 0.28) {
                ink.fillRect(col, row, 10, 14);
              }
            }
          }
        }
      }

      return;
    }

    for (const [index, colour] of ["#a9c9b0", "#8cb68a", "#77a467"].entries()) {
      ink.fillStyle = colour;
      ink.beginPath();
      ink.moveTo(0, 512);
      ink.lineTo(0, 270 + index * 46);
      ink.bezierCurveTo(
        180,
        190 + index * 70,
        340,
        330 + index * 30,
        768,
        240 + index * 56
      );
      ink.lineTo(768, 512);
      ink.fill();
    }

    for (let row = 0; row < 6; row += 1) {
      for (let x = -20; x < 800; x += 26 + row * 5) {
        const size = 12 + row * 5;
        ink.fillStyle = row % 2 ? "#6b9a57" : "#86b568";
        ink.beginPath();
        ink.arc(
          x + random() * 6,
          396 + row * 22 - Math.sin(x / 130) * 12,
          size,
          0,
          Math.PI * 2
        );
        ink.fill();
      }
    }
  });

const matte = (color: string, roughness = 0.75) =>
  new MeshStandardMaterial({ color, roughness });

type Size = readonly [number, number, number];

const block = (
  size: Size,
  at: Size,
  material: MeshStandardMaterial | MeshStandardMaterial[]
) => {
  const mesh = new Mesh(new BoxGeometry(...size), material);
  mesh.position.set(...at);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  return mesh;
};

const dressWindow = (window: Group, layout: Layout) => {
  const fabric = matte(
    layout === "bedroom" ? "#cd889b" : finishes[layout].accent
  );

  window.add(block([1.86, 0.037, 0.04], [0, 0.69, 0.1], matte(PAINT.brass)));

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      const fold = new Mesh(
        new CylinderGeometry(0.044, 0.059, 1.56, 10),
        fabric
      );

      fold.position.set(
        side * (0.57 + i * 0.068),
        -0.11,
        0.113 + 0.019 * (i % 2)
      );
      window.add(fold);
    }

    window.add(
      block(
        [0.39, 0.06, 0.12],
        [side * 0.703, -0.32, 0.126],
        matte(PAINT.brass)
      )
    );
  }
};

const picture = (
  x: number,
  y: number,
  w: number,
  h: number,
  sky: string,
  style: "hills" | "arch" | "shapes" | "orbit" = "hills"
) => {
  const frame = new Group();
  frame.position.set(x, y, 0.04);
  frame.add(
    block([w, h, 0.044], [0, 0, 0], matte("#844d31")),
    block([w - 0.055, h - 0.055, 0.02], [0, 0, 0.026], matte(PAINT.cream))
  );

  const map = paint(512, 384, (ink) => {
    ink.fillStyle = sky;
    ink.fillRect(0, 0, 512, 384);

    if (style === "arch") {
      for (const [i, tone] of [
        "#274f59",
        "#b85340",
        "#faf1cd",
        "#e19f53",
        "#2e4147",
      ].entries()) {
        ink.fillStyle = tone;
        ink.beginPath();
        ink.arc(256, 210, 177 - i * 31, Math.PI, 2 * Math.PI);
        ink.fill();
        ink.fillRect(79 + i * 31, 209, 354 - i * 62, 176);
      }

      return;
    }

    if (style === "shapes") {
      ink.fillStyle = "#224854";
      ink.fillRect(0, 0, 200, 257);
      ink.fillStyle = "#f6e1ba";
      ink.fillRect(200, 167, 312, 217);
      ink.fillStyle = "#b45849";
      ink.beginPath();
      ink.arc(203, 189, 102, 0, Math.PI * 2);
      ink.fill();
      ink.fillStyle = "#31384b";
      ink.fillRect(355, 53, 45, 272);

      return;
    }

    if (style === "orbit") {
      ink.fillStyle = "#e0a257";
      ink.beginPath();
      ink.arc(177, 160, 119, 0, Math.PI * 2);
      ink.fill();
      ink.strokeStyle = "#f2dec1";
      ink.lineWidth = 11;

      for (let i = 0; i < 5; i += 1) {
        ink.beginPath();
        ink.ellipse(245, 193, 210, 33 + i * 19, -0.48, 0, 2 * Math.PI);
        ink.stroke();
      }

      return;
    }

    ink.fillStyle = "#fff2bd";
    ink.beginPath();
    ink.arc(327, 133, 81, 0, Math.PI * 2);
    ink.fill();

    for (const [i, tone] of [
      "#c96959",
      "#91526a",
      "#475367",
      "#245364",
    ].entries()) {
      ink.fillStyle = tone;
      ink.beginPath();
      ink.moveTo(0, 384);

      for (let t = 0; t <= 512; t += 1) {
        ink.lineTo(
          t,
          186 +
            i * 49 +
            42 * Math.sin(t * 0.012 + i * 2) +
            11 * Math.cos(t * 0.029 + i)
        );
      }

      ink.lineTo(512, 384);
      ink.fill();
    }
  });

  const art = flat(w - 0.15, h - 0.15, new MeshBasicMaterial({ map }));
  art.position.z = 0.039;
  frame.add(art);

  return frame;
};

const houseplant = (x: number, z: number) => {
  const group = new Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(0.71);

  const pot = new Mesh(
    new CylinderGeometry(0.22, 0.15, 0.37, 20),
    matte("#cd7249")
  );

  pot.position.y = 0.185;
  group.add(pot);

  const soil = new Mesh(
    new CylinderGeometry(0.213, 0.213, 0.015, 20),
    matte("#674432")
  );

  soil.position.y = 0.375;
  group.add(soil);

  for (let i = 0; i < 13; i += 1) {
    const leaf = new Mesh(
      new SphereGeometry(1, 10, 8),
      matte(i % 2 ? "#458460" : "#88ac54")
    );

    const stem = new Group();
    stem.rotation.y = i * 2.4;
    const height = 0.39 + (i % 4) * 0.075;
    leaf.scale.set(0.112, height, 0.045);
    leaf.position.y = height;
    stem.position.y = 0.36;
    stem.rotation.order = "YXZ";
    stem.rotation.z = 0.23 + (i % 5) * 0.199;
    stem.add(leaf);
    group.add(stem);
  }

  return group;
};

const workplaceDetails = (group: Group, layout: Layout) => {
  if (layout === "computer") {
    // Shelf-edge product labels and barcodes.
    for (const y of [0.66, 1.22, 1.78]) {
      const shelf = group.children.find(
        (mesh) =>
          Math.abs(mesh.position.y - (y - 0.026)) < 0.001 &&
          mesh.position.x === -2.32
      );

      if (!shelf) {
        continue;
      }

      for (const z of [-0.731, -0.041, 0.649]) {
        shelf.attach(
          block(
            [0.012, 0.079, 0.195],
            [-2.069, y - 0.04, z],
            matte(PAINT.cream)
          )
        );

        for (const dz of [-0.066, -0.045, -0.032, -0.006, 0.016]) {
          shelf.attach(
            block(
              [0.008, 0.041, 0.008],
              [-2.059, y - 0.036, z + dz],
              matte("#374a52")
            )
          );
        }
      }
    }
  }

  if (layout === "office") {
    group.add(houseplant(2.07, 0.91));
  }

  if (layout === "museum") {
    const brass = matte(PAINT.brass, 0.25);

    for (const x of [-1.6, 0, 1.6]) {
      for (const [r, h, y] of [
        [0.135, 0.045, 0.023],
        [0.023, 0.56, 0.317],
        [0.05, 0.05, 0.611],
      ] as const) {
        const post = new Mesh(new CylinderGeometry(r, r, h, 18), brass);
        post.position.set(x, y, 1.077);
        group.add(post);
      }

      const finial = new Mesh(new SphereGeometry(0.057, 16, 10), brass);
      finial.position.set(x, 0.67, 1.077);
      group.add(finial);
    }

    for (const x of [-1.6, 0]) {
      const rope = new QuadraticBezierCurve3(
        new Vector3(x, 0.59, 1.077),
        new Vector3(x + 0.8, 0.13, 1.077),
        new Vector3(x + 1.6, 0.59, 1.077)
      );

      group.add(
        new Mesh(new TubeGeometry(rope, 24, 0.024, 8), matte("#863344"))
      );
    }
  }

  if (layout === "pottery") {
    // Circular kiln port and its ceramic lining.
    for (const [radius, z, color] of [
      [0.269, 0.956, "#454449"],
      [0.22, 0.961, "#a35638"],
      [0.182, 0.966, "#e39957"],
    ] as const) {
      const port = new Mesh(new CircleGeometry(radius, 36), matte(color));
      port.position.set(2.012, 0.76, z);
      group.add(port);
    }
  }
};

const wallDisplay = (layout: Layout) => {
  const panel = new Group();
  const office = layout === "office";

  const map = paint(768, 384, (ink) => {
    ink.fillStyle = office ? "#fffdf3" : "#202e42";
    ink.fillRect(0, 0, 768, 384);

    if (office) {
      // Whiteboard with quarterly results, pie chart and sticky notes.
      ink.lineWidth = 5;
      ink.strokeStyle = "#697d83";
      ink.beginPath();
      ink.moveTo(48, 48);
      ink.lineTo(48, 331);
      ink.lineTo(438, 331);
      ink.stroke();

      for (const [i, h] of [85, 138, 117, 166, 228, 198, 254].entries()) {
        ink.fillStyle = i % 2 ? "#628f88" : "#466584";
        ink.fillRect(76 + i * 50, 329 - h, 34, h);
      }

      let a = 0;

      for (const [color, fraction] of [
        ["#628f88", 0.47],
        ["#d99560", 0.21],
        ["#466584", 0.32],
      ] as const) {
        ink.fillStyle = color;
        ink.beginPath();
        ink.moveTo(604, 136);
        ink.arc(604, 136, 97, a, a + fraction * 2 * Math.PI);
        ink.fill();
        a += fraction * 2 * Math.PI;
      }

      for (const [i, c] of ["#f1cb65", "#eda696", "#a0c8b7"].entries()) {
        ink.fillStyle = c;
        ink.fillRect(481 + i * 87, 267 + (i % 2) * 14, 71, 68);
      }

      return;
    }

    // Circuit traces around a large processor symbol.
    ink.lineWidth = 8;

    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i += 1) {
        const y = 108 + 34 * i;
        const end = 384 + side * (301 - 36 * (i % 3));
        const ey = y + (i - 2.5) * 22;
        ink.strokeStyle = i % 2 ? "#8bcfcc" : "#6296b6";
        ink.beginPath();
        ink.moveTo(384 + side * 96, y);
        ink.lineTo(384 + side * 141, y);
        ink.lineTo(384 + side * 195, ey);
        ink.lineTo(end, ey);
        ink.stroke();
        ink.beginPath();
        ink.arc(end, ey, 10, 0, Math.PI * 2);
        ink.stroke();
      }
    }

    ink.strokeStyle = "#f1ead6";
    ink.strokeRect(287, 95, 194, 194);
    ink.fillStyle = "#8bcfcc";
    ink.fillRect(321, 129, 126, 126);
  });

  panel.add(block([1.895, 0.973, 0.045], [0, 0, 0], matte("#434a53")));
  const face = flat(1.84, 0.92, new MeshBasicMaterial({ map }));
  face.position.z = 0.026;
  panel.add(face);
  panel.position.set(0.298, 1.89, 0.046);

  return panel;
};

const addDetails = (group: Group, layout: Layout) => {
  if (layout === "kitchen") {
    const herbs = houseplant(-0.31, -1.73);
    herbs.position.y = 0.91;
    herbs.scale.setScalar(0.21);
    group.add(herbs);

    for (const x of [0.05, 0.47]) {
      for (const z of [-1.85, -1.61]) {
        const ring = new Mesh(
          new CylinderGeometry(0.103, 0.103, 0.013, 24),
          matte("#88969f")
        );

        ring.position.set(x, 0.94, z);

        const burner = new Mesh(
          new CylinderGeometry(0.083, 0.083, 0.013, 24),
          matte("#222934")
        );

        burner.position.set(x, 0.948, z);
        group.add(ring, burner);
      }
    }

    return;
  }

  if (layout === "dining") {
    group.add(houseplant(-1.97, -1.46), houseplant(2.07, 1.18));

    return;
  }

  if (layout === "living") {
    group.add(houseplant(-2.01, 0.22));
  }

  if (layout === "bedroom") {
    group.add(houseplant(2.01, 1.24));
  }
};

const furniture = (layout: Layout) => {
  const group = new Group();

  const { parts, doorIndex } = planFor(layout);

  const pieces = parts.map(
    ({ at, size, color, radius, round, joint }, index) => {
      const mesh = new Mesh(
        round
          ? new CylinderGeometry(size[0] / 2, size[0] / 2, size[1], 36)
          : new RoundedBoxGeometry(...size, 2, radius),
        matte(color)
      );

      if (index === doorIndex) {
        cabinetDoor(layout, mesh);
      }

      if (joint) {
        mesh.userData.fixture = index;
      }

      mesh.position.set(...at);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      return mesh;
    }
  );

  addDetails(group, layout);
  workplaceDetails(group, layout);

  // Small trim follows the panel it is mounted on.
  for (const detail of [...group.children].slice(pieces.length)) {
    if (layout === "pottery" || layout === "kitchen") {
      const support = pieces.find(({ position: p }) => {
        if (layout === "pottery") {
          return p.z === 0.91 && p.x === 2.012;
        }

        return detail.position.x < 0
          ? p.x === -0.46 && p.y === 0.88
          : p.x === 0.26 && p.y === 0.922;
      });

      support?.attach(detail);
    }
  }

  for (const mesh of pieces) {
    mesh.traverse((child) => {
      child.userData.fixture = mesh.userData.fixture;
    });
  }

  return { group, pieces };
};

const flat = (
  width: number,
  height: number,
  material: MeshStandardMaterial | MeshBasicMaterial
) => {
  const mesh = new Mesh(new PlaneGeometry(width, height), material);
  mesh.receiveShadow = true;

  return mesh;
};

const windowFrame = (city = false) => {
  const group = new Group();
  const { width, height } = PANE;
  const trim = matte(PAINT.cream, 0.5);

  const scenery = flat(
    width,
    height,
    new MeshBasicMaterial({ map: view(city) })
  );

  scenery.position.z = 0.004;
  group.add(scenery);

  for (const x of [-width / 2, 0, width / 2]) {
    group.add(block([0.075, height + 0.075, 0.07], [x, 0, 0.03], trim));
  }

  for (const y of [-height / 2, height / 2]) {
    group.add(block([width + 0.075, 0.075, 0.07], [0, y, 0.03], trim));
  }

  for (const x of [-width / 4, width / 4]) {
    group.add(block([width / 2, 0.035, 0.04], [x, 0.1, 0.025], trim));
  }

  group.add(
    block([width + 0.22, 0.05, 0.14], [0, -height / 2 - 0.05, 0.07], trim)
  );

  for (const piece of group.children) {
    piece.userData.pane = true;
  }

  group.position.y = PANE.y;

  return group;
};

const decorateWall = (
  group: Group,
  id: WallId,
  layout: Layout,
  trim: MeshStandardMaterial
) => {
  if (id === "back") {
    const business = layout === "office" || layout === "computer";
    const window = windowFrame(business);

    window.position.x = windowX("back");

    if (["living", "bedroom", "dining"].includes(layout)) {
      dressWindow(window, layout);
    }

    group.add(window);

    if (business) {
      group.add(wallDisplay(layout));
    }

    if (layout === "museum") {
      group.add(
        picture(0.31, 1.918, 1.78, 1.057, "#71989c"),
        picture(1.93, 1.82, 0.9, 1.18, "#cfa362", "arch")
      );
    }

    if (layout === "bedroom") {
      group.add(picture(0, 1.73, 1.38, 0.88, "#ebadad"));
    }

    if (layout === "dining") {
      group.add(picture(0.21, 1.82, 1.66, 1.08, "#ed955a"));
    }

    if (layout === "living") {
      group.add(picture(0.21, 2.01, 1.32, 0.68, "#efab46"));
    }
  }

  if (id === "left" && layout === "museum") {
    group.add(
      picture(-0.75, 2.047, 1.1, 0.78, "#344556", "orbit"),
      picture(0.75, 2.047, 1.1, 0.78, "#e7b276", "shapes")
    );
  }

  if (id === "left" && layout === "dining") {
    const second = windowFrame();
    second.position.x = windowX("left");
    dressWindow(second, layout);
    group.add(second);
  }

  if (id === "left" && (layout === "living" || layout === "kitchen")) {
    const clock = new Group();
    clock.position.set(layout === "living" ? 0.22 : 1.13, 1.83, 0.04);
    const rim = new Mesh(new CircleGeometry(0.31, 48), matte(PAINT.woodDark));
    const dial = new Mesh(new CircleGeometry(0.28, 48), trim);
    dial.position.z = 0.006;
    clock.add(rim, dial);
    const ink = matte("#364246");

    for (let i = 0; i < 12; i += 1) {
      const tick = block(
        [0.015, 0.043, 0.012],
        [
          Math.sin((i * Math.PI) / 6) * 0.235,
          Math.cos((i * Math.PI) / 6) * 0.235,
          0.015,
        ],
        ink
      );

      tick.rotation.z = (-i * Math.PI) / 6;
      clock.add(tick);
    }

    for (const [angle, length] of [
      [1.05, 0.13],
      [-0.91, 0.19],
    ] as const) {
      const hand = block([0.018, length, 0.012], [0, 0, 0.022], ink);
      hand.geometry.translate(0, length / 2, 0);
      hand.rotation.z = angle;
      clock.add(hand);
    }

    group.add(clock);
  }
};

/** A wall with its thickness, its top edge and what is on it. It is hidden
 * while the camera is behind it, so there is always a way to see in. */
const wall = (id: WallId, layout: Layout) => {
  const group = new Group();
  const { at, turn } = WALLS[id];
  const isLong = id === "back" || id === "front";
  const width = isLong ? ROOM.width : ROOM.depth;
  const trim = matte(PAINT.cream, 0.6);
  let face: MeshStandardMaterial;

  decorateWall(group, id, layout, trim);

  for (const detail of group.children) {
    if (!detail.children.some((child) => child.userData.pane)) {
      detail.userData.decoration = true;
    }
  }

  if (id === "back" && layout === "kitchen") {
    const map = tiles();
    map.repeat.set(ROOM.width / 0.46, ROOM.height / 0.23);
    face = new MeshStandardMaterial({ map, roughness: 0.32 });
    face.userData.tiles = true;
  } else {
    face = matte(finishes[layout].wall, 0.9);
    group.add(
      block([width, 0.12, 0.025], [0, 0.06, 0.012], trim),
      block([width, 0.035, 0.03], [0, 0.94, 0.015], trim)
    );

    const lower = flat(width, 0.82, matte(finishes[layout].accent, 0.85));

    lower.position.set(0, 0.53, 0.004);
    group.add(lower);
  }

  const surface = flat(width, ROOM.height, face);
  surface.position.y = ROOM.height / 2;

  // Wide enough to close the corners with the next wall.
  const slab = block(
    [width + 0.24, ROOM.height + 0.06, 0.118],
    [0, ROOM.height / 2, -0.06],
    trim
  );

  group.add(surface, slab);

  // The sun comes in over the walls: only the back one, facing it, has things
  // on it that throw a shadow.
  if (id !== "back") {
    group.traverse((panel) => {
      panel.castShadow = false;
    });
  }

  slab.castShadow = false;
  group.position.set(...at);
  group.rotation.y = turn;

  return group;
};

const floor = (layout: Layout) => {
  const commercial =
    layout === "museum" ||
    layout === "computer" ||
    layout === "office" ||
    layout === "grocery" ||
    layout === "pottery";

  const map = commercial
    ? paint(512, 512, (ink, random) => {
        const colors = {
          museum: ["#e5daca", "#faf5e8"],
          office: ["#697780", "#6d7e88"],
          grocery: ["#dce4dc", "#fbf1db"],
          pottery: ["#b56c50", "#c77d5d"],
          computer: ["#b6c1c6", "#c9d2d7"],
        } as const;

        ink.fillStyle = layout === "office" ? "#596674" : "#aca59a";
        ink.fillRect(0, 0, 512, 512);

        for (let i = 0; i < 4; i += 1) {
          ink.fillStyle = colors[layout][i === 0 || i === 3 ? 0 : 1];
          ink.fillRect((i % 2) * 256, Math.floor(i / 2) * 256, 253, 253);
        }

        ink.globalAlpha = 0.115;
        ink.fillStyle = "#fff";

        for (let i = 0; i < 3500; i += 1) {
          ink.fillRect(random() * 512, random() * 512, 3, 2);
        }
      })
    : boards(8, ["#dedede", "#cdcdcd", "#e7e7e7", "#d7d7d7"], "#a3a3a3");

  map.repeat.set(ROOM.width / 1.5, ROOM.depth / 1.5);
  const group = new Group();

  const surface = flat(
    ROOM.width,
    ROOM.depth,
    new MeshStandardMaterial({ map, roughness: 0.6 })
  );

  surface.material.userData.floor = true;
  surface.rotation.x = -Math.PI / 2;

  const base = block(
    [ROOM.width + 0.24, 0.16, ROOM.depth + 0.24],
    [0, -0.081, 0],
    matte(PAINT.woodDark)
  );

  base.castShadow = false;
  group.add(surface, base);

  if (commercial) {
    return group;
  }

  const kitchen = layout === "kitchen";
  const width = kitchen ? 2.45 : 3.26;
  const depth = kitchen ? 0.57 : 2.86;
  const z = kitchen ? -0.77 : 0;

  const accent = "#386e78";

  const rug = paint(768, 512, (ink) => {
    ink.fillStyle = accent;
    ink.fillRect(0, 0, 768, 512);
    ink.strokeStyle = "#fff1ce";
    ink.lineWidth = 4;

    for (const inset of [15, 30]) {
      ink.strokeRect(inset, inset, 768 - 2 * inset, 512 - 2 * inset);
    }

    ink.fillStyle = "#f4e7d4";
    ink.fillRect(44, 44, 680, 424);
    ink.fillStyle = accent;

    for (let i = 0; i < 15; i += 1) {
      for (let j = 0; j < 9; j += 1) {
        const x = 72 + i * 44;
        const y = 76 + j * 45;
        ink.beginPath();
        ink.moveTo(x, y - 10);
        ink.lineTo(x + 7, y);
        ink.lineTo(x, y + 10);
        ink.lineTo(x - 7, y);
        ink.fill();
      }
    }
  });

  const carpet = flat(width, depth, new MeshStandardMaterial({ map: rug }));
  carpet.userData.woven = true;
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.004, z);
  group.add(carpet);

  return group;
};

const cabinetDoor = (layout: Layout, door: Mesh) => {
  const hinge = storage[layout];
  door.userData.cabinet = true;

  if (layout === "kitchen") {
    door.add(
      block([0.055, 0.57, 0.07], [0.746, 1.14, 0.074], matte("#8ea6a7")),
      block([0.8, 0.019, 0.012], [0.435, 0.61, 0.053], matte("#aac6bf"))
    );

    for (const [i, color] of ["#d27751", "#f4bc4e", "#78a493"].entries()) {
      door.add(
        block(
          [0.098, 0.116, 0.012],
          [0.25 + i * 0.14, 1.68 - (i % 2) * 0.15, 0.057],
          matte(color)
        )
      );
    }
  } else {
    const { width: w, height: h, depth: d } = hinge;
    const frame = matte(finishes[layout].wood);

    for (const side of [-1, 1]) {
      door.add(
        block(
          [w - 0.12, 0.028, 0.018],
          [w / 2, h / 2 + side * (h / 2 - 0.075), d / 2],
          frame
        ),
        block(
          [0.028, h - 0.12, 0.018],
          [w / 2 + side * (w / 2 - 0.075), h / 2, d / 2],
          frame
        )
      );
    }

    door.add(
      block(
        [0.038, Math.min(0.29, h * 0.27), 0.062],
        [w - 0.146, h / 2, d / 2 + 0.03],
        matte(PAINT.brass)
      )
    );
  }

  for (const mesh of door.children) {
    mesh.position.x -= hinge.width / 2;
    mesh.position.y -= hinge.height / 2;
    mesh.userData.cabinet = true;
  }
};

// The models bake paint, highlights and shadows into the same texture.
// Retain neutral surfaces and shading, mapping cool and warm inks to the pair.
const dye = (
  material: MeshStandardMaterial,
  primary: Color,
  secondary: Color
) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.roomPrimary = { value: primary };
    shader.uniforms.roomSecondary = { value: secondary };
    shader.fragmentShader = `uniform vec3 roomPrimary;\nuniform vec3 roomSecondary;\n${shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
 vec3 ink = diffuseColor.rgb;
 float peak = max(ink.r, max(ink.g, ink.b));
 float chroma = peak - min(ink.r, min(ink.g, ink.b));
 float warm = smoothstep(-0.15, 0.15, ink.r - max(ink.g, ink.b));
 vec3 paint = mix(roomPrimary, roomSecondary, warm);
 vec3 shaded = paint * (0.32 + peak * 1.12);
 float coverage = smoothstep(0.08, 0.38, chroma / max(peak, 0.01));
 diffuseColor.rgb = mix(ink, shaded, coverage * 0.95);
 `
    )}`;
  };
};

export const buildDecor = (
  layout: Layout,
  initial: Colors,
  models: Group[]
) => {
  const base = finishes[layout];
  const walls = new Map(WALL_IDS.map((id) => [id, wall(id, layout)]));
  const group = new Group();

  const furnitureSet = furniture(layout);
  const ground = floor(layout);
  group.add(ground, furnitureSet.group, ...walls.values());
  group.updateMatrixWorld();
  const fixtures: Object3D[] = [...furnitureSet.pieces];
  const parts: ReturnType<typeof part>[] = [...planFor(layout).parts];
  const mounted = new Map<Object3D, Group>();

  // Decorative meshes have their own pivots. Center their physics bodies on
  // world bounds and keep the original transforms inside each moving group.
  const detach = (items: Object3D[], wallGroup?: Group) => {
    const pieces = items.map((item) => {
      const bounds = new Box3().setFromObject(item);
      const size = bounds.getSize(new Vector3());
      const pivot = new Group();
      bounds.getCenter(pivot.position);
      pivot.userData.fixture = fixtures.length;
      item.traverse((child) => {
        child.userData.fixture = fixtures.length;
      });
      fixtures.push(pivot);
      group.add(pivot);
      pivot.attach(item);

      if (wallGroup) {
        mounted.set(pivot, wallGroup);
      }

      return part("", size.toArray(), pivot.position.toArray());
    });

    parts.push(...assemble("decoration", pieces));
  };

  for (const side of walls.values()) {
    for (const detail of side.children) {
      if (detail.userData.decoration) {
        detach([...detail.children], side);
      }
    }
  }

  const extras = furnitureSet.group.children.slice(furnitureSet.pieces.length);

  if (layout === "museum") {
    detach(extras);
  } else {
    for (const item of extras) {
      detach(item.children.length ? [...item.children] : [item]);
    }
  }

  const rug = ground.children.find((item) => item.userData.woven);

  if (rug) {
    detach([rug]);
  }

  const primary = new Color();
  const secondary = new Color();
  const timber = new Color();
  const hardware = new Color();

  const swatches = new Map<string, Color>([
    [base.accent, primary],
    [base.wood, layout === "kitchen" ? secondary : timber],
    ["#744538", timber],
    ["#e9b55b", hardware],
    ["#d27751", secondary],
    ["#78a493", primary],
  ]);

  // Enamel, glass and brushed metal keep different values in the same finish.
  const enamel = new Color();
  const lining = new Color();
  const metal = new Color();
  const darkMetal = new Color();
  const glass = new Color();
  const scenery = new Color();
  const floorTint = new Color();

  for (const shade of ["#ecf5e8", "#d3e6dc", "#c6e1d8"]) {
    swatches.set(shade, enamel);
  }

  for (const shade of ["#def7fc", "#fff2d6"]) {
    swatches.set(shade, lining);
  }

  for (const shade of ["#a7bac1", "#88969f", "#8ea6a7", "#aac6bf"]) {
    swatches.set(shade, metal);
  }

  for (const shade of ["#607c82", "#60747a", "#526272"]) {
    swatches.set(shade, darkMetal);
  }

  for (const shade of ["#273444", "#222934", "#434a53", "#374a52", "#454449"]) {
    swatches.set(shade, glass);
  }

  for (const shade of ["#844d31", PAINT.woodDark, "#674432"]) {
    swatches.set(shade, timber);
  }

  for (const shade of [
    "#cd7249",
    "#a35638",
    "#f3c27b",
    "#f4bc4e",
    "#863344",
    PAINT.brass,
  ]) {
    swatches.set(shade, hardware);
  }

  swatches.set("#c5f6ef", lining);

  const trim = new Color();
  swatches.set(PAINT.cream, trim);
  const wallPaint = new Color();
  const fabric = new Color();
  const tile = new Color();
  swatches.set(base.wall, wallPaint);

  for (const color of [
    "#54a69c",
    "#43928e",
    "#dbafcb",
    "#e7b6d2",
    "#f2c8ce",
    "#e7adbf",
    "#cd889b",
    "#e495a7",
  ]) {
    swatches.set(color, fabric);
  }

  for (const color of [
    "#e9ad79",
    "#e49746",
    "#ffc76f",
    "#eba04c",
    "#ef926d",
    "#f6d8bc",
    "#f2cdb2",
  ]) {
    swatches.set(color, secondary);
  }

  const paints = new Map<MeshStandardMaterial | MeshBasicMaterial, Color>();
  group.traverse((mesh) => {
    if (mesh instanceof Mesh && mesh.material instanceof MeshBasicMaterial) {
      paints.set(mesh.material, scenery);
    }

    if (mesh instanceof Mesh && mesh.material instanceof MeshStandardMaterial) {
      const { material } = mesh;

      if (material.userData.floor) {
        paints.set(material, floorTint);
      }

      const color = material.userData.tiles
        ? tile
        : swatches.get(`#${material.color.getHexString()}`);

      if (color) {
        paints.set(material, color);
      }

      if (mesh.userData.woven) {
        dye(material, primary, secondary);
      }
    }
  });

  for (const model of models) {
    model.traverse((mesh) => {
      if (
        mesh instanceof Mesh &&
        mesh.material instanceof MeshStandardMaterial
      ) {
        dye(mesh.material, primary, secondary);
      }
    });
  }

  const repaint = ({ theme, primary: first, secondary: second }: Colors) => {
    const dark = theme === "dark";

    primary.set(first);
    secondary.set(second);
    const neutral = new Color(dark ? tones.taupe : tones.ivory);
    trim.copy(neutral).lerp(secondary, 0.26);
    floorTint
      .set(
        layout === "office" || layout === "computer" ? tones.ivory : tones.taupe
      )
      .lerp(secondary, 0.51)
      .lerp(primary, 0.09)
      .multiplyScalar(dark ? 0.65 : 1);
    wallPaint.copy(neutral).lerp(primary, dark ? 0.61 : 0.29);
    scenery
      .set(tones.ivory)
      .lerp(primary, dark ? 0.76 : 0.38)
      .lerp(secondary, 0.16);
    enamel.copy(primary).lerp(secondary, 0.35).lerp(neutral, 0.21);
    lining.copy(neutral).lerp(secondary, 0.2);
    metal.copy(secondary).lerp(neutral, 0.44).multiplyScalar(0.69);
    darkMetal.copy(metal).multiplyScalar(0.44);
    glass.set(tones.black).lerp(primary, 0.056);
    timber
      .copy(secondary)
      .multiplyScalar(0.64)
      .lerp(new Color(tones.walnut), 0.18);
    hardware.copy(secondary).lerp(new Color(tones.ivory), dark ? 0.31 : 0.1);
    fabric.copy(primary).lerp(wallPaint, 0.12);
    tile.copy(neutral).lerp(primary, 0.51).lerp(secondary, 0.18);

    for (const [material, color] of paints) {
      material.color.copy(color);
    }
  };

  repaint(initial);

  return { group, walls, repaint, fixtures, parts, mounted, ground };
};
