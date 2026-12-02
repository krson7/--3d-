/**
 * Every surface in the gallery is painted here at runtime: plaster, fluted
 * walnut, oak planks, baked light pools, shadows, labels and lettering.
 * No image files are needed apart from the artworks themselves.
 */
import { CanvasTexture, LinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace } from "three";
import { MUSEUM, OUTER_R, SCHOOL, SLOT, WALL_H, type Artwork } from "./layout";

const SANS = '"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
const SERIF = '"Noto Serif KR","Nanum Myeongjo","AppleMyungjo","Batang",serif';

type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

function canvas(width: number, height: number, draw: Draw) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  draw(element.getContext("2d")!, width, height);
  return element;
}

function texture(source: HTMLCanvasElement, options: { color?: boolean; repeat?: [number, number]; anisotropy?: number } = {}) {
  const map = new CanvasTexture(source);
  map.colorSpace = options.color === false ? NoColorSpace : SRGBColorSpace;
  map.anisotropy = options.anisotropy ?? 8;
  if (options.repeat) {
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(...options.repeat);
  }
  return map;
}

/** Small deterministic generator so every visit paints identical surfaces. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable fractal value noise in 0..1. */
function tileNoise(size: number, baseCells: number, octaves: number, seed: number) {
  const out = new Float32Array(size * size);
  let amplitude = 1, total = 0;
  for (let octave = 0; octave < octaves; octave++) {
    const cells = baseCells << octave;
    const rand = random(seed + octave * 97);
    const lattice = Float32Array.from({ length: cells * cells }, rand);
    const fade = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * cells, y0 = Math.floor(gy), ty = fade(gy - y0), y1 = (y0 + 1) % cells;
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * cells, x0 = Math.floor(gx), tx = fade(gx - x0), x1 = (x0 + 1) % cells;
        const top = lattice[y0 * cells + x0] * (1 - tx) + lattice[y0 * cells + x1] * tx;
        const bottom = lattice[y1 * cells + x0] * (1 - tx) + lattice[y1 * cells + x1] * tx;
        out[y * size + x] += (top * (1 - ty) + bottom * ty) * amplitude;
      }
    }
    total += amplitude;
    amplitude *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

/** Turn a tileable height field into a tangent-space normal map. */
function normalCanvas(width: number, height: number, heights: (x: number, y: number) => number, strength: number) {
  return canvas(width, height, ctx => {
    const image = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dx = (heights((x + 1) % width, y) - heights((x + width - 1) % width, y)) * strength;
        const dy = (heights(x, (y + 1) % height) - heights(x, (y + height - 1) % height)) * strength;
        const length = Math.hypot(dx, dy, 1), at = (y * width + x) * 4;
        image.data[at] = (-dx / length * 0.5 + 0.5) * 255;
        image.data[at + 1] = (dy / length * 0.5 + 0.5) * 255;
        image.data[at + 2] = (1 / length * 0.5 + 0.5) * 255;
        image.data[at + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });
}

/** Hand-trowelled plaster relief for the picture wall. */
export function plasterNormal() {
  const size = 512;
  const broad = tileNoise(size, 4, 4, 11), fine = tileNoise(size, 48, 3, 29);
  const source = normalCanvas(size, size, (x, y) => broad[y * size + x] * 0.75 + fine[y * size + x] * 0.25, 5.5);
  return texture(source, { color: false, repeat: [(OUTER_R * 2 * Math.PI) / 2.6, WALL_H / 2.6] });
}

/**
 * Light falling on the picture wall, one tile per artwork: a warm scallop
 * from the ceiling spot, a wash from the cove above and the glow off the floor.
 */
export function wallLightMap() {
  const source = canvas(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#151c19";
    ctx.fillRect(0, 0, w, h);
    const metre = h / WALL_H, tile = OUTER_R * SLOT;
    // Scale so one unit is a metre on the wall, origin bottom-centre of the tile.
    ctx.save();
    ctx.translate(w / 2, h);
    ctx.scale(w / tile, -metre);
    ctx.globalCompositeOperation = "lighter";
    const pool = (x: number, y: number, rx: number, ry: number, stops: [number, string][]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [offset, colour] of stops) gradient.addColorStop(offset, colour);
      ctx.fillStyle = gradient;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    // Main beam, widest at picture height and narrowing towards the lamp.
    pool(0, 1.8, 2.8, 2.4, [[0, "rgba(150,176,160,.95)"], [0.35, "rgba(116,140,126,.72)"], [0.7, "rgba(60,78,70,.3)"], [1, "rgba(0,0,0,0)"]]);
    pool(0, 2.9, 1.5, 1.7, [[0, "rgba(120,140,122,.42)"], [1, "rgba(0,0,0,0)"]]);
    pool(0, 1.7, 1.5, 1.25, [[0, "rgba(255,236,205,.2)"], [1, "rgba(0,0,0,0)"]]);
    ctx.restore();
    // Cove wash along the top and warm bounce off the oak at the bottom.
    ctx.globalCompositeOperation = "lighter";
    const cove = ctx.createLinearGradient(0, 0, 0, h * 0.26);
    cove.addColorStop(0, "rgba(196,206,184,.6)");
    cove.addColorStop(0.3, "rgba(110,126,112,.26)");
    cove.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cove;
    ctx.fillRect(0, 0, w, h * 0.26);
    const bounce = ctx.createLinearGradient(0, h, 0, h * 0.8);
    bounce.addColorStop(0, "rgba(120,96,66,.3)");
    bounce.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bounce;
    ctx.fillRect(0, h * 0.8, w, h * 0.2);
  });
  const map = texture(source);
  map.wrapS = RepeatWrapping;
  map.repeat.set((Math.PI * 2) / SLOT, 1);
  return map;
}

const FLUTES = 8;
const fluteProfile = (u: number) => Math.pow(Math.abs(Math.sin(Math.PI * u)), 0.6);

/** Vertical walnut slats for the inner drum: colour, relief and grazing light. */
export function flutedWalnut(circumference: number) {
  const repeat: [number, number] = [circumference / (FLUTES * 0.052), 1];
  const rand = random(404);
  const colour = canvas(512, 512, (ctx, w, h) => {
    const slat = w / FLUTES;
    for (let index = 0; index < FLUTES; index++) {
      const light = 21 + rand() * 7;
      ctx.fillStyle = `hsl(${22 + rand() * 6} ${34 + rand() * 8}% ${light}%)`;
      ctx.fillRect(index * slat, 0, slat, h);
      for (let grain = 0; grain < 26; grain++) {
        const x = index * slat + 3 + rand() * (slat - 6);
        ctx.strokeStyle = rand() > 0.5 ? "rgba(20,10,4,.16)" : "rgba(255,214,170,.06)";
        ctx.lineWidth = 0.6 + rand() * 1.2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + rand() * 5 - 2.5, h * 0.33, x + rand() * 5 - 2.5, h * 0.66, x, h);
        ctx.stroke();
      }
    }
  });
  const relief = normalCanvas(256, 4, x => fluteProfile(((x / 256) * FLUTES) % 1), 7);
  // Emissive light keeps the slat rhythm so the glow still reads as fluted.
  const light = canvas(512, 512, (ctx, w, h) => {
    const up = ctx.createLinearGradient(0, h, 0, 0);
    up.addColorStop(0, "#d79752");
    up.addColorStop(0.07, "#96602f");
    up.addColorStop(0.3, "#3a2413");
    up.addColorStop(0.62, "#1c120b");
    up.addColorStop(0.9, "#3b2a1b");
    up.addColorStop(1, "#8f6f4b");
    ctx.fillStyle = up;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "multiply";
    for (let x = 0; x < w; x++) {
      const shade = Math.round((0.3 + 0.7 * fluteProfile(((x / w) * FLUTES) % 1)) * 255);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, 0, 1, h);
    }
  });
  return {
    map: texture(colour, { repeat }),
    normalMap: texture(relief, { color: false, repeat }),
    emissiveMap: texture(light, { repeat }),
  };
}

/** Wide oak boards with staggered joints; tiles seamlessly. */
export function oakFloor(repeat: number) {
  const size = 1024, rows = 8, board = size / rows;
  const rand = random(77);
  const boards: { x: number; y: number; length: number; tone: number }[] = [];
  for (let row = 0; row < rows; row++) {
    const start = rand() * size;
    let x = start;
    while (x < start + size) {
      const length = Math.min(360 + rand() * 330, start + size - x);
      boards.push({ x: x % size, y: row * board, length, tone: rand() });
      x += length;
    }
  }
  const paint = (each: (ctx: CanvasRenderingContext2D, piece: (typeof boards)[number], x: number) => void, base: string) =>
    canvas(size, size, ctx => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);
      for (const piece of boards) for (const x of [piece.x, piece.x - size]) each(ctx, piece, x);
    });
  const grainRand = random(78);
  const colour = paint((ctx, piece, x) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, piece.y, piece.length, board);
    ctx.clip();
    ctx.fillStyle = `hsl(${27 + piece.tone * 6} ${30 + piece.tone * 10}% ${27 + piece.tone * 5}%)`;
    ctx.fillRect(x, piece.y, piece.length, board);
    for (let grain = 0; grain < 44; grain++) {
      const y = piece.y + grainRand() * board, drift = (grainRand() - 0.5) * 16;
      ctx.strokeStyle = grainRand() > 0.45 ? "rgba(34,18,8,.13)" : "rgba(255,226,180,.07)";
      ctx.lineWidth = 0.5 + grainRand() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.bezierCurveTo(x + piece.length * 0.3, y + drift, x + piece.length * 0.7, y - drift, x + piece.length + 4, y + drift * 0.4);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(14,8,4,.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, piece.y, piece.length, board);
    ctx.restore();
  }, "#5a3f28");
  const rough = paint((ctx, piece, x) => {
    const value = Math.round(128 + piece.tone * 26);
    ctx.fillStyle = `rgb(${value},${value},${value})`;
    ctx.fillRect(x, piece.y, piece.length, board);
    ctx.strokeStyle = "rgb(235,235,235)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, piece.y, piece.length, board);
  }, "#909090");
  return {
    map: texture(colour, { repeat: [repeat, repeat], anisotropy: 16 }),
    roughnessMap: texture(rough, { color: false, repeat: [repeat, repeat], anisotropy: 16 }),
  };
}

/** Light spilling from one picture's spot onto the floor; u spans one slot, v runs inner → outer wall. */
export function floorLightMap() {
  const source = canvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const glow = (cx: number, cy: number, rx: number, ry: number, colour: string) => {
      ctx.save();
      ctx.translate(cx * w, (1 - cy) * h);
      ctx.scale(rx * w, ry * h);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, colour);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };
    glow(0.5, 0.86, 0.4, 0.34, "rgba(255,214,160,.5)");
    glow(0.5, 1, 0.3, 0.16, "rgba(255,226,186,.42)");
    // Amber line of light at the foot of the walnut drum.
    const foot = ctx.createLinearGradient(0, h, 0, h * 0.8);
    foot.addColorStop(0, "rgba(255,170,90,.42)");
    foot.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = foot;
    ctx.fillRect(0, h * 0.8, w, h * 0.2);
  });
  const map = texture(source);
  map.wrapS = RepeatWrapping;
  return map;
}

/** Glow on the ceiling around its coves and the luminous band; v runs inner → outer wall. */
export function ceilingLightMap(band: number) {
  const source = canvas(8, 512, (ctx, w, h) => {
    ctx.fillStyle = "#0b0c0b";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const wash = (from: number, to: number, colour: string) => {
      const gradient = ctx.createLinearGradient(0, (1 - from) * h, 0, (1 - to) * h);
      gradient.addColorStop(0, colour);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    };
    wash(1, 0.8, "rgba(150,138,112,.8)");
    wash(0, 0.2, "rgba(150,112,72,.7)");
    wash(band, band + 0.3, "rgba(120,110,92,.75)");
    wash(band, band - 0.3, "rgba(120,110,92,.75)");
  });
  return texture(source);
}

/** Soft edge for the luminous ceiling band. */
export function bandTexture() {
  const source = canvas(8, 128, (ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, "#6f6552");
    gradient.addColorStop(0.12, "#f3e6cd");
    gradient.addColorStop(0.5, "#fff6e4");
    gradient.addColorStop(0.88, "#f3e6cd");
    gradient.addColorStop(1, "#6f6552");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });
  return texture(source);
}

/** Soft shadow a frame drops on the wall below and beside it. */
export function frameShadow() {
  const source = canvas(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.filter = "blur(14px)";
    ctx.fillStyle = "rgba(0,0,0,.9)";
    ctx.fillRect(48, 48, w - 96, h - 96);
  });
  return texture(source);
}

/** Round falloff for lamp lenses. */
export function glowSprite() {
  const source = canvas(128, 128, (ctx, w) => {
    const gradient = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gradient.addColorStop(0, "rgba(255,244,224,1)");
    gradient.addColorStop(0.25, "rgba(255,226,180,.55)");
    gradient.addColorStop(1, "rgba(255,200,140,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, w);
  });
  return texture(source);
}

export const LABEL_SIZE = { width: 0.5, height: 0.1875 };

/** Printed museum label: number, title, pupil. */
export function labelTexture(art: Artwork, index: number) {
  const source = canvas(1024, 384, (ctx, w, h) => {
    ctx.fillStyle = "#f3efe6";
    ctx.fillRect(0, 0, w, h);
    const rand = random(900 + index);
    for (let fleck = 0; fleck < 1600; fleck++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(90,70,40,.035)" : "rgba(255,255,255,.3)";
      ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
    }
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#a8875a";
    ctx.font = `700 40px ${SANS}`;
    ctx.letterSpacing = "8px";
    ctx.fillText(`NO. ${String(index + 1).padStart(2, "0")}`, 64, 96);
    ctx.fillRect(64, 122, 56, 4);
    ctx.fillStyle = "#1e2422";
    ctx.font = `700 96px ${SERIF}`;
    ctx.letterSpacing = "0px";
    ctx.fillText(art.title, 62, 236);
    ctx.fillStyle = "#3f4643";
    ctx.font = `600 54px ${SANS}`;
    ctx.letterSpacing = "2px";
    ctx.fillText(`${art.className}  ·  ${art.student}`, 64, 326);
  });
  const map = texture(source, { anisotropy: 16 });
  map.minFilter = LinearFilter;
  map.generateMipmaps = false;
  return map;
}

/** Brass lettering for the walnut drum, on a transparent ground. */
export function letteringTexture() {
  const source = canvas(2048, 640, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const brass = ctx.createLinearGradient(0, 120, 0, 520);
    brass.addColorStop(0, "#f6e2b4");
    brass.addColorStop(0.5, "#d9b877");
    brass.addColorStop(1, "#b08a4b");
    ctx.shadowColor = "rgba(0,0,0,.55)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = brass;
    ctx.font = `500 96px ${SANS}`;
    ctx.letterSpacing = "30px";
    ctx.fillText(SCHOOL, w / 2 + 15, 170);
    ctx.fillRect(w / 2 - 70, 268, 140, 4);
    ctx.font = `600 232px ${SERIF}`;
    ctx.letterSpacing = "24px";
    ctx.fillText(MUSEUM, w / 2 + 12, 440);
  });
  return texture(source, { anisotropy: 16 });
}
