import type { Palette, Sprite } from "./sprites";

export type Surface = HTMLCanvasElement;

const cache = new Map<string, Surface>();
let nextId = 0;
const ids = new WeakMap<object, number>();

function idOf(value: object): number {
  let id = ids.get(value);
  if (id === undefined) {
    id = nextId++;
    ids.set(value, id);
  }
  return id;
}

/** Turns a sprite into a canvas once, mirrored if asked, and reuses it afterwards. */
export function compile(sprite: Sprite, palette: Palette, flip = false): Surface {
  const key = `${idOf(sprite)}:${idOf(palette)}:${flip ? 1 : 0}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const height = sprite.length;
  const width = Math.max(...sprite.map((row) => row.length));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas is not available");
  const image = ctx.createImageData(width, height);
  sprite.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x] ?? "."];
      if (!color) continue;
      const [r, g, b] = hexToRgb(color);
      const px = flip ? width - 1 - x : x;
      const i = (y * width + px) * 4;
      image.data[i] = r;
      image.data[i + 1] = g;
      image.data[i + 2] = b;
      image.data[i + 3] = 255;
    }
  });
  ctx.putImageData(image, 0, 0);
  cache.set(key, canvas);
  return canvas;
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgb(r: number, g: number, b: number): string {
  return `rgb(${r | 0} ${g | 0} ${b | 0})`;
}

export function mix(a: readonly number[], b: readonly number[], t: number): [number, number, number] {
  return [0, 1, 2].map((i) => (a[i] ?? 0) + ((b[i] ?? 0) - (a[i] ?? 0)) * t) as [number, number, number];
}

/** A small, seedable random generator, so the city looks the same on every visit. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 4 by 4 Bayer matrix for ordered dithering, values 0 to 15. */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;
