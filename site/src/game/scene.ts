/**
 * The arena behind the fighters: yesterday's night on the left fading into today's sunrise on the
 * right, a pixel city in two layers and a rooftop floor. Static layers are painted once per size.
 */
import { BAYER4, hexToRgb, mix, rgb, seeded } from "./pixels";

const NIGHT_TOP = hexToRgb("#070a1a");
const NIGHT_LOW = hexToRgb("#28265a");
const DAWN_TOP = hexToRgb("#1d1b45");
const DAWN_LOW = hexToRgb("#ff9a62");
const DAWN_MID = hexToRgb("#c24f73");

export interface Layer {
  canvas: HTMLCanvasElement;
  /** Horizontal parallax factor: 0 does not move, 1 moves with the pointer the most. */
  depth: number;
}

export interface Backdrop {
  width: number;
  height: number;
  groundY: number;
  sky: HTMLCanvasElement;
  layers: Layer[];
  floor: HTMLCanvasElement;
  stars: { x: number; y: number; phase: number }[];
  windows: { x: number; y: number; phase: number; layer: number }[];
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  return [canvas, ctx];
}

/** 0 on the left (yesterday), 1 on the right (today), eased so the middle stays dusky. */
function dawnAt(x: number, width: number): number {
  const t = Math.min(1, Math.max(0, x / Math.max(1, width - 1)));
  return t * t * (3 - 2 * t);
}

function paintSky(width: number, height: number, groundY: number): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  const step = 18;
  for (let y = 0; y < height; y++) {
    const v = Math.min(1, y / Math.max(1, groundY));
    for (let x = 0; x < width; x++) {
      const d = dawnAt(x, width);
      const night = mix(NIGHT_TOP, NIGHT_LOW, v * v);
      const dawnUpper = mix(DAWN_TOP, DAWN_MID, Math.min(1, v * 1.25));
      const dawn = v > 0.72 ? mix(DAWN_MID, DAWN_LOW, (v - 0.72) / 0.28) : dawnUpper;
      const color = mix(night, dawn, d);
      const threshold = ((BAYER4[(y % 4) * 4 + (x % 4)] ?? 0) / 16 - 0.5) * step;
      const i = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const q = Math.round(((color[c] ?? 0) + threshold) / step) * step;
        image.data[i + c] = Math.max(0, Math.min(255, q));
      }
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  // A retro sun on today's side, cut by stripes near the horizon.
  const sunX = Math.round(width * 0.8);
  const sunY = groundY - Math.round(height * 0.16);
  const radius = Math.max(9, Math.round(height * 0.13));
  for (let dy = -radius; dy <= radius; dy++) {
    const span = Math.floor(Math.sqrt(radius * radius - dy * dy));
    const row = sunY + dy;
    const fromTop = (dy + radius) / (2 * radius);
    if (dy > 0 && Math.floor(dy / 2) % 2 === 1 && dy > radius * 0.2) continue;
    const color = mix(hexToRgb("#ffe08a"), hexToRgb("#ff6f61"), fromTop);
    ctx.fillStyle = rgb(...color);
    ctx.fillRect(sunX - span, row, span * 2 + 1, 1);
  }

  // A crescent moon on yesterday's side.
  const moonX = Math.round(width * 0.44);
  const moonY = Math.round(height * 0.2);
  const moonR = Math.max(5, Math.round(height * 0.05));
  ctx.fillStyle = "#e9ecff";
  for (let dy = -moonR; dy <= moonR; dy++) {
    for (let dx = -moonR; dx <= moonR; dx++) {
      const inside = dx * dx + dy * dy <= moonR * moonR;
      const cut = (dx - 3) * (dx - 3) + (dy + 1) * (dy + 1) <= moonR * moonR;
      if (inside && !cut) ctx.fillRect(moonX + dx, moonY + dy, 1, 1);
    }
  }
  return canvas;
}

function paintCity(
  width: number,
  height: number,
  groundY: number,
  seed: number,
  layer: number,
  windows: Backdrop["windows"],
): HTMLCanvasElement {
  // Wider than the view, so parallax never shows an edge.
  const pad = 8;
  const [canvas, ctx] = makeCanvas(width + pad * 2, height);
  const random = seeded(seed);
  const far = layer === 0;
  const nightColor = hexToRgb(far ? "#161a3a" : "#0b0e22");
  const dawnColor = hexToRgb(far ? "#5a2d57" : "#2a1630");
  let x = -2;
  while (x < width + pad * 2) {
    const w = Math.round((far ? 7 : 9) + random() * (far ? 10 : 14));
    const maxH = height * (far ? 0.42 : 0.3);
    const h = Math.round(height * (far ? 0.12 : 0.08) + random() * maxH);
    const top = groundY - h;
    const d = dawnAt(x - pad, width);
    ctx.fillStyle = rgb(...mix(nightColor, dawnColor, d));
    ctx.fillRect(x, top, w, h);
    // Roof details: antennas and water tanks.
    if (random() < 0.35) ctx.fillRect(x + Math.floor(w / 2), top - 3, 1, 3);
    if (!far && random() < 0.3) ctx.fillRect(x + 1, top - 2, 3, 2);
    // Lit windows: busier at night, fewer as the sun comes up.
    for (let wy = top + 3; wy < groundY - 2; wy += 3) {
      for (let wx = x + 2; wx < x + w - 1; wx += 2) {
        const chance = (far ? 0.18 : 0.26) * (1 - d * 0.75);
        if (random() < chance) windows.push({ x: wx - pad, y: wy, phase: random() * 10, layer });
      }
    }
    x += w + (random() < 0.3 ? 1 : 0);
  }
  return canvas;
}

function paintFloor(width: number, height: number, groundY: number): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(width, height - groundY);
  const depth = height - groundY;
  for (let y = 0; y < depth; y++) {
    const t = y / Math.max(1, depth - 1);
    for (let x = 0; x < width; x++) {
      const d = dawnAt(x, width);
      const base = mix(mix(hexToRgb("#1c2140"), hexToRgb("#3a2440"), d), hexToRgb("#0b0d1a"), t * 0.7);
      ctx.fillStyle = rgb(...base);
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Floor seams that converge on the center, like a rooftop seen from the street.
  const center = width / 2;
  ctx.fillStyle = "rgb(255 255 255 / 0.08)";
  for (let i = -12; i <= 12; i++) {
    for (let y = 1; y < depth; y++) {
      const x = Math.round(center + i * 10 * (0.35 + (y / depth) * 1.4));
      if (x >= 0 && x < width) ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let y = 3; y < depth; y += Math.max(2, Math.round(y / 2))) {
    ctx.fillRect(0, y, width, 1);
  }
  // Edge highlight in the app's teal.
  ctx.fillStyle = "#3fd6bf";
  ctx.fillRect(0, 0, width, 1);
  ctx.fillStyle = "rgb(63 214 191 / 0.35)";
  ctx.fillRect(0, 1, width, 1);
  return canvas;
}

export function buildBackdrop(width: number, height: number, groundRatio = 0.2): Backdrop {
  const groundY = height - Math.max(10, Math.round(height * groundRatio));
  const random = seeded(20210617);
  const stars: Backdrop["stars"] = [];
  const starCount = Math.round((width * groundY) / 260);
  for (let i = 0; i < starCount; i++) {
    const x = Math.floor(random() * width * 0.75);
    const y = Math.floor(random() * groundY * 0.7);
    stars.push({ x, y, phase: random() * Math.PI * 2 });
  }
  const windows: Backdrop["windows"] = [];
  return {
    width,
    height,
    groundY,
    sky: paintSky(width, height, groundY),
    layers: [
      { canvas: paintCity(width, height, groundY, 7, 0, windows), depth: 0.4 },
      { canvas: paintCity(width, height, groundY, 11, 1, windows), depth: 1 },
    ],
    floor: paintFloor(width, height, groundY),
    stars,
    windows,
  };
}

/** Paints the backdrop for this moment. [pan] is -1 to 1 from the pointer or scroll. */
export function drawBackdrop(ctx: CanvasRenderingContext2D, backdrop: Backdrop, time: number, pan: number): void {
  const { width, groundY } = backdrop;
  ctx.drawImage(backdrop.sky, 0, 0);
  for (const star of backdrop.stars) {
    const twinkle = Math.sin(time / 600 + star.phase);
    if (twinkle < -0.55) continue;
    const fade = 1 - dawnAt(star.x, width);
    ctx.fillStyle = twinkle > 0.85 ? `rgb(255 255 255 / ${fade})` : `rgb(190 200 255 / ${fade * 0.7})`;
    ctx.fillRect(star.x, star.y, 1, 1);
  }
  backdrop.layers.forEach((layer, index) => {
    const offset = Math.round(-8 + pan * 6 * layer.depth);
    ctx.drawImage(layer.canvas, offset, 0);
    for (const w of backdrop.windows) {
      if (w.layer !== index) continue;
      const on = Math.sin(time / 1700 + w.phase * 3) > -0.8;
      if (!on) continue;
      ctx.fillStyle = index === 0 ? "rgb(255 214 120 / 0.55)" : "rgb(255 220 130 / 0.9)";
      ctx.fillRect(w.x + offset + 8, w.y, 1, 1);
    }
  });
  ctx.drawImage(backdrop.floor, 0, groundY);
}
