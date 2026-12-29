import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

import {
  ARMORY,
  COUNTER,
  CRATES,
  ROOM,
  SHELVES,
  TABLE_LEGS,
  TABLE_TOP,
  WALL_IDS,
  WALLS,
} from "./room";
import type { WallId } from "./room";

/** The room's colours are artwork, the same in both themes. */
const PAINT = {
  brass: "#c99b45",
  cabinet: "#5f8a6d",
  cabinetLight: "#6d9a7a",
  cream: "#fff3cf",
  grout: "#eef3dd",
  plaster: "#dfe8c4",
  steel: "#7d918f",
  tile: "#b9d6bd",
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
      glaze.addColorStop(0, "#cde4cd");
      glaze.addColorStop(0.35, PAINT.tile);
      glaze.addColorStop(1, "#a9cab0");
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
const view = () =>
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

const pegs = () =>
  paint(128, 128, (ink) => {
    ink.fillStyle = "#e9c795";
    ink.fillRect(0, 0, 128, 128);
    ink.fillStyle = "#b58a58";

    for (const x of [32, 96]) {
      for (const y of [32, 96]) {
        ink.beginPath();
        ink.arc(x, y, 9, 0, Math.PI * 2);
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

const counter = (top: MeshStandardMaterial) => {
  const group = new Group();
  const front = matte(PAINT.cabinet, 0.55);
  const panel = matte(PAINT.cabinetLight, 0.5);

  const brass = new MeshStandardMaterial({
    color: PAINT.brass,
    metalness: 0.85,
    roughness: 0.3,
  });

  const [x, y, z] = COUNTER.at;
  const [width, height, depth] = COUNTER.size;
  const face = z + depth / 2 - 0.04;
  group.add(
    block([width, height - 0.12, depth - 0.08], [x, y + 0.02, z - 0.04], front),
    block([width, 0.1, depth - 0.16], [x, 0.05, z - 0.08], matte("#3f5c49")),
    block([width, 0.055, depth], [x, height - 0.0275, z], top)
  );

  const units = 6;
  const wide = width / units;

  for (let unit = 0; unit < units; unit += 1) {
    const middle = -width / 2 + (unit + 0.5) * wide;

    for (const [low, high] of [
      [0.13, 0.6],
      [0.64, 0.82],
    ] as const) {
      const tall = high - low;
      const centre = (low + high) / 2;
      group.add(
        block(
          [wide - 0.05, tall, 0.022],
          [middle, centre, face + 0.011],
          front
        ),
        block(
          [wide - 0.17, tall - 0.11, 0.012],
          [middle, centre, face + 0.026],
          panel
        )
      );

      const isDoor = tall > 0.3;

      const handle = new Mesh(
        new CylinderGeometry(0.009, 0.009, 0.16, 8),
        brass
      );

      handle.position.set(
        isDoor ? middle + (unit % 2 ? -1 : 1) * (wide / 2 - 0.055) : middle,
        isDoor ? centre + 0.1 : centre,
        face + 0.05
      );
      handle.rotation.z = isDoor ? 0 : Math.PI / 2;
      handle.castShadow = true;
      group.add(handle);
    }
  }

  return group;
};

const furniture = () => {
  const top = new MeshStandardMaterial({
    map: boards(10, ["#dfb27c", "#d6a36b", "#e6bd8a", "#d9a972"], "#b9854f"),
    roughness: 0.55,
  });

  const pale = matte("#e3bb88", 0.6);
  const legs = matte(PAINT.cream, 0.6);
  const crateWood = matte("#d3a066", 0.8);
  const crateEdge = matte("#b98550", 0.8);
  const group = new Group();
  group.add(
    counter(top),
    block(TABLE_TOP.size, TABLE_TOP.at, top),
    ...TABLE_LEGS.map(({ at, size }) => block(size, at, legs))
  );

  for (const { at, size } of SHELVES) {
    group.add(block(size, at, pale));

    for (const side of [-0.5, 0.5]) {
      group.add(
        block(
          [0.03, 0.14, 0.2],
          [at[0] + side, at[1] - 0.09, at[2] - 0.03],
          legs
        )
      );
    }
  }

  for (const { at, size } of CRATES) {
    const [width, height, depth] = size;
    group.add(
      block([width - 0.03, height - 0.02, depth - 0.03], at, crateWood)
    );

    for (const y of [-1, 0, 1]) {
      group.add(
        block(
          [width, 0.09, depth],
          [at[0], at[1] + y * (height / 2 - 0.045), at[2]],
          crateEdge
        )
      );
    }
  }

  return group;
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

const windowFrame = () => {
  const group = new Group();
  const width = 1.44;
  const height = 1.2;
  const trim = matte(PAINT.cream, 0.5);
  const scenery = flat(width, height, new MeshBasicMaterial({ map: view() }));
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
  group.position.set(-1.72, 1.78, 0);

  return group;
};

const armory = () => {
  const group = new Group();
  const { height, width, x, y } = ARMORY;
  const holes = pegs();
  holes.repeat.set(width * 7, height * 7);

  const board = flat(
    width,
    height,
    new MeshStandardMaterial({ map: holes, roughness: 0.8 })
  );

  board.position.z = 0.022;
  const trim = matte(PAINT.cabinet, 0.6);
  group.add(board);

  for (const side of [-1, 1]) {
    group.add(
      block(
        [width + 0.09, 0.045, 0.045],
        [0, (side * height) / 2, 0.022],
        trim
      ),
      block([0.045, height, 0.045], [(side * width) / 2, 0, 0.022], trim)
    );
  }

  group.position.set(x, y, 0);

  return group;
};

/** Rings painted on the side walls: something to throw at. */
const rings = () => {
  const group = new Group();

  for (const [index, colour] of [
    "#e98b7d",
    PAINT.cream,
    "#e98b7d",
    PAINT.cream,
    "#e98b7d",
  ].entries()) {
    const ring = new Mesh(
      new CircleGeometry(0.62 - index * 0.125, 40),
      matte(colour, 0.85)
    );

    ring.position.z = 0.003 + index * 0.0015;
    ring.receiveShadow = true;
    group.add(ring);
  }

  group.position.set(0, 1.62, 0);

  return group;
};

/** A wall with its thickness, its top edge and what is on it. It is hidden
 * while the camera is behind it, so there is always a way to see in. */
const wall = (id: WallId) => {
  const group = new Group();
  const { at, turn } = WALLS[id];
  const isLong = id === "back" || id === "front";
  const width = isLong ? ROOM.width : ROOM.depth;
  const trim = matte(PAINT.cream, 0.6);
  let face: MeshStandardMaterial;

  if (id === "back") {
    const map = tiles();
    map.repeat.set(ROOM.width / 0.46, ROOM.height / 0.23);
    face = new MeshStandardMaterial({ map, roughness: 0.32 });
    group.add(windowFrame(), armory());
  } else {
    face = matte(PAINT.plaster, 0.9);
    group.add(
      block([width, 0.12, 0.025], [0, 0.06, 0.012], trim),
      block([width, 0.035, 0.03], [0, 0.94, 0.015], trim)
    );

    const lower = flat(width, 0.82, matte("#b7cf9f", 0.85));
    lower.position.set(0, 0.53, 0.004);
    group.add(lower);
  }

  if (id === "left" || id === "right") {
    group.add(rings());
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
    group.traverse((part) => {
      part.castShadow = false;
    });
  }

  slab.castShadow = false;
  group.position.set(...at);
  group.rotation.y = turn;

  return group;
};

const floor = () => {
  const map = boards(
    8,
    ["#c98f5c", "#c08452", "#d09a68", "#bb7f4e"],
    "#8f5d36"
  );

  map.repeat.set(ROOM.width / 1.5, ROOM.depth / 1.5);
  const group = new Group();

  const surface = flat(
    ROOM.width,
    ROOM.depth,
    new MeshStandardMaterial({ map, roughness: 0.6 })
  );

  surface.rotation.x = -Math.PI / 2;

  const base = block(
    [ROOM.width + 0.24, 0.16, ROOM.depth + 0.24],
    [0, -0.081, 0],
    matte(PAINT.woodDark)
  );

  base.castShadow = false;
  group.add(surface, base);

  for (const [index, colour] of ["#fff3cf", "#8fb573", "#fff3cf"].entries()) {
    const rug = new Mesh(
      new CircleGeometry(1.35 - index * (index === 1 ? 0.09 : 0.1), 56),
      matte(colour, 0.95)
    );

    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.002 + index * 0.0015, 0.35);
    rug.receiveShadow = true;
    group.add(rug);
  }

  return group;
};

export const buildDecor = () => {
  const walls = new Map(WALL_IDS.map((id) => [id, wall(id)]));
  const group = new Group();
  group.add(floor(), furniture(), ...walls.values());

  return { group, walls };
};
