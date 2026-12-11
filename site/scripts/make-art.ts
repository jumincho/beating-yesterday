/**
 * Draws the project's static art from the same sprites the demo uses:
 *
 *   ../docs/banner.svg     animated README banner
 *   public/og.png          link preview image, 1200 by 630
 *   public/favicon.svg     browser tab icon
 *   ../app/src/main/res/drawable/ic_launcher_*.xml   Android launcher icon layers
 *
 * Run with `npm run art`. Text is set in Galmuri, read straight from its bitmap (BDF) files.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
import { fileURLToPath } from "node:url";
import {
  BRAND,
  BRAND_PALETTE,
  FIGHTER,
  SPARK,
  TODAY_PALETTE,
  YESTERDAY_PALETTE,
  type Palette,
  type Sprite,
} from "../src/game/sprites.ts";

const root = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));

// Galmuri bitmap glyphs --------------------------------------------------------------------------

interface Glyph {
  advance: number;
  width: number;
  height: number;
  xOffset: number;
  yOffset: number;
  rows: number[];
}

interface BitmapFont {
  ascent: number;
  glyphs: Map<number, Glyph>;
}

function loadBdf(path: string): BitmapFont {
  const lines = readFileSync(path, "utf8").split("\n");
  const glyphs = new Map<number, Glyph>();
  let ascent = 0;
  let code = -1;
  let glyph: Glyph | null = null;
  let inBitmap = false;
  for (const line of lines) {
    const [key, ...rest] = line.trim().split(" ");
    if (key === "FONT_ASCENT") ascent = Number(rest[0]);
    else if (key === "ENCODING") code = Number(rest[0]);
    else if (key === "DWIDTH")
      glyph = { advance: Number(rest[0]), width: 0, height: 0, xOffset: 0, yOffset: 0, rows: [] };
    else if (key === "BBX" && glyph) {
      [glyph.width, glyph.height, glyph.xOffset, glyph.yOffset] = rest.map(Number) as [number, number, number, number];
    } else if (key === "BITMAP") inBitmap = true;
    else if (key === "ENDCHAR") {
      if (glyph && code >= 0) glyphs.set(code, glyph);
      inBitmap = false;
      glyph = null;
    } else if (inBitmap && glyph && key) glyph.rows.push(Number.parseInt(key, 16));
  }
  return { ascent, glyphs };
}

const BOLD = loadBdf(root("node_modules/galmuri/dist/Galmuri11-Bold.bdf"));
const REGULAR = loadBdf(root("node_modules/galmuri/dist/Galmuri11.bdf"));

/** Every lit pixel of a line of text, with the baseline at y = font ascent. */
function textPixels(font: BitmapFont, text: string): { pixels: Array<[number, number]>; width: number } {
  const pixels: Array<[number, number]> = [];
  let pen = 0;
  for (const char of text) {
    const glyph = font.glyphs.get(char.codePointAt(0) ?? 32);
    if (!glyph) continue;
    const bytes = Math.ceil(glyph.width / 8);
    glyph.rows.forEach((bits, row) => {
      for (let col = 0; col < glyph.width; col++) {
        if (bits & (1 << (bytes * 8 - 1 - col))) {
          pixels.push([pen + glyph.xOffset + col, font.ascent - glyph.yOffset - glyph.height + row]);
        }
      }
    });
    pen += glyph.advance;
  }
  return { pixels, width: pen };
}

// A small scene graph of rectangles that can become SVG or a PNG ---------------------------------

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  opacity?: number;
}

class Layer {
  readonly rects: Rect[] = [];
  readonly id: string;
  readonly className: string;

  constructor(id: string, className = "") {
    this.id = id;
    this.className = className;
  }

  rect(x: number, y: number, w: number, h: number, color: string, opacity?: number): this {
    if (w > 0 && h > 0) this.rects.push({ x, y, w, h, color, ...(opacity === undefined ? {} : { opacity }) });
    return this;
  }

  /** A sprite at a whole-number scale, merged into runs so the SVG stays small. */
  sprite(sprite: Sprite, palette: Palette, x: number, y: number, scale = 1, flip = false, opacity?: number): this {
    const width = Math.max(...sprite.map((row) => row.length));
    sprite.forEach((row, ry) => {
      let col = 0;
      while (col < width) {
        const char = row[flip ? width - 1 - col : col] ?? ".";
        const color = palette[char];
        let run = 1;
        while (col + run < width && (row[flip ? width - 1 - col - run : col + run] ?? ".") === char) run++;
        if (color) this.rect(x + col * scale, y + ry * scale, run * scale, scale, color, opacity);
        col += run;
      }
    });
    return this;
  }

  text(font: BitmapFont, text: string, x: number, y: number, color: string, scale = 1): number {
    const { pixels, width } = textPixels(font, text);
    this.runs(pixels, x, y, color, scale);
    return width * scale;
  }

  /** Lit pixels merged into horizontal runs. */
  runs(pixels: ReadonlyArray<readonly [number, number]>, x: number, y: number, color: string, scale: number): void {
    const rows = new Map<number, number[]>();
    for (const [px, py] of pixels) rows.set(py, [...(rows.get(py) ?? []), px]);
    for (const [py, xs] of rows) {
      xs.sort((a, b) => a - b);
      let start = xs[0] ?? 0;
      let prev = start;
      for (const px of [...xs.slice(1), Number.NaN]) {
        if (px === prev + 1) {
          prev = px;
          continue;
        }
        this.rect(x + start * scale, y + py * scale, (prev - start + 1) * scale, scale, color);
        start = px;
        prev = px;
      }
    }
  }

  /** Text with a dark outline and a drop shadow, like the demo's title. */
  loudText(font: BitmapFont, text: string, x: number, y: number, color: string, shadow: string, scale: number): void {
    const { pixels } = textPixels(font, text);
    const offsets = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [2, 2],
      [3, 3],
    ] as const;
    const outline = new Set<string>();
    for (const [px, py] of pixels) for (const [dx, dy] of offsets) outline.add(`${px + dx},${py + dy}`);
    this.runs(
      [...outline].map((key) => key.split(",").map(Number) as [number, number]),
      x,
      y,
      "#14141f",
      scale,
    );
    this.runs(pixels, x + scale, y + scale, shadow, scale);
    this.runs(pixels, x, y, color, scale);
  }
}

function hex(color: string): [number, number, number] {
  const value = Number.parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hex(a);
  const [br, bg, bb] = hex(b);
  const channel = (x: number, y: number): string =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${channel(ar, br)}${channel(ag, bg)}${channel(ab, bb)}`;
}

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The scene --------------------------------------------------------------------------------------

interface SceneOptions {
  width: number;
  height: number;
  groundY: number;
  titleScale: number;
  titleX: number;
  titleY: number;
  tagline: string;
  taglineScale: number;
  fighterScale: number;
  fightersX: number;
}

interface Scene {
  background: Layer;
  stars: Layer[];
  title: Layer;
  yesterdayIdle: Layer;
  yesterdayHit: Layer;
  todayIdle: Layer;
  todayPunch: Layer;
  spark: Layer;
}

function buildScene(o: SceneOptions): Scene {
  const random = seeded(2021);
  const bg = new Layer("bg");
  const { width, height, groundY } = o;

  // Sky: night on yesterday's side, dawn on today's, in hard bands like an old console.
  const bands = 14;
  const bandHeight = Math.ceil(groundY / bands);
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    bg.rect(0, i * bandHeight, width, bandHeight, mixHex("#0b0e2a", "#3a2456", t * t));
  }
  const columns = 32;
  const columnWidth = Math.ceil(width / columns);
  for (let c = 0; c < columns; c++) {
    const dawn = Math.max(0, (c / (columns - 1) - 0.35) / 0.65);
    if (dawn <= 0) continue;
    for (let i = 0; i < bands; i++) {
      const low = i / (bands - 1);
      bg.rect(
        c * columnWidth,
        i * bandHeight,
        columnWidth,
        bandHeight,
        "#ff7a59",
        Number((dawn * low * low * 0.55).toFixed(3)),
      );
    }
  }

  // Striped sun rising behind the city on the right.
  const sunX = Math.round(width * 0.93);
  const sunR = Math.round(groundY * 0.3);
  for (let dy = -sunR; dy <= 0; dy++) {
    if (dy > -sunR * 0.55 && (dy & 3) === 0) continue;
    const half = Math.round(Math.sqrt(sunR * sunR - dy * dy));
    const t = (dy + sunR) / sunR;
    bg.rect(sunX - half, groundY - 8 + dy, half * 2, 1, mixHex("#ffe066", "#ff5d73", t));
  }

  // Crescent moon on the night side.
  const moonX = Math.round(width * 0.47);
  const moonY = Math.round(groundY * 0.2);
  const moonR = Math.max(5, Math.round(groundY * 0.07));
  for (let dy = -moonR; dy <= moonR; dy++) {
    for (let dx = -moonR; dx <= moonR; dx++) {
      const inside = dx * dx + dy * dy <= moonR * moonR;
      const cut = (dx - 3) * (dx - 3) + (dy + 1) * (dy + 1) <= moonR * moonR;
      if (inside && !cut) bg.rect(moonX + dx, moonY + dy, 1, 1, dx < -moonR / 2 ? "#c9d3ea" : "#f1f5ff");
    }
  }

  // Stars, a few of which twinkle in the SVG.
  const stars = [new Layer("stars-a", "twinkle-a"), new Layer("stars-b", "twinkle-b")];
  for (let i = 0; i < Math.round((width * groundY) / 140); i++) {
    const x = Math.floor(random() * width * 0.72);
    const y = Math.floor(random() * groundY * 0.62);
    const layer = random() < 0.3 ? stars[i % 2] : null;
    (layer ?? bg).rect(x, y, 1, 1, random() < 0.2 ? "#ffffff" : "#aab6e8", layer ? undefined : 0.8);
  }

  // Two layers of city with lit windows.
  for (const [depth, color, windowColor, minH, maxH] of [
    [0, "#2a2150", "#e6b86a", 0.22, 0.5],
    [1, "#16122f", "#ffd27a", 0.14, 0.36],
  ] as const) {
    let x = -random() * 6;
    while (x < width) {
      const w = 10 + Math.floor(random() * (depth ? 22 : 16));
      const h = Math.round(groundY * (minH + random() * (maxH - minH)));
      const top = groundY - h;
      bg.rect(Math.round(x), top, w, h, color);
      if (random() < 0.3) bg.rect(Math.round(x + w / 2), top - 4, 1, 4, color);
      for (let wy = top + 3; wy < groundY - 2; wy += 3) {
        for (let wx = Math.round(x) + 2; wx < x + w - 2; wx += 3) {
          if (random() < (depth ? 0.22 : 0.12)) bg.rect(wx, wy, 1, 1, windowColor, depth ? 0.9 : 0.5);
        }
      }
      x += w + (depth ? 2 + Math.floor(random() * 6) : Math.floor(random() * 3));
    }
  }

  // Rooftop floor with a teal edge.
  const floorDepth = height - groundY;
  for (let i = 0; i < floorDepth; i++) {
    bg.rect(0, groundY + i, width, 1, mixHex("#1c1838", "#0b0d1a", i / floorDepth));
  }
  bg.rect(0, groundY, width, 1, "#3fd6bf");
  bg.rect(0, groundY + 1, width, 1, "#16806f");
  for (let i = 1; i < 6; i++) {
    const y = groundY + 2 + Math.round((floorDepth - 2) * (i / 6) ** 1.6);
    bg.rect(0, y, width, 1, "#2e3566", 0.6);
  }

  // Title and tagline.
  const title = new Layer("title");
  const lineHeight = 13 * o.titleScale;
  title.loudText(BOLD, "BEATING", o.titleX, o.titleY, "#ffffff", "#c85a1e", o.titleScale);
  title.loudText(BOLD, "YESTERDAY", o.titleX, o.titleY + lineHeight, "#3fd6bf", "#c85a1e", o.titleScale);
  title.text(REGULAR, o.tagline, o.titleX, o.titleY + lineHeight * 2 + 3 * o.titleScale, "#d3d8f3", o.taglineScale);

  // Fighters: yesterday faces right on the left, today faces left on the right.
  const s = o.fighterScale;
  const top = groundY - 32 * s + s;
  const yx = o.fightersX;
  const tx = yx + 24 * s;
  const shadow = (x: number): void => void bg.rect(x + 5 * s, groundY - s, 18 * s, 2 * s, "#000000", 0.35);
  shadow(yx);
  shadow(tx);

  const ghost = (layer: Layer, sprite: Sprite, x: number): Layer => {
    layer.sprite(sprite, YESTERDAY_PALETTE, x - 6 * s, top, s, false, 0.12);
    layer.sprite(sprite, YESTERDAY_PALETTE, x - 3 * s, top, s, false, 0.22);
    return layer.sprite(sprite, YESTERDAY_PALETTE, x, top, s, false, 0.9);
  };
  const yesterdayIdle = ghost(new Layer("y-idle", "frame-y-idle"), FIGHTER.idle, yx);
  const yesterdayHit = ghost(new Layer("y-hit", "frame-y-hit"), FIGHTER.hit, yx - 3 * s);
  const todayIdle = new Layer("t-idle", "frame-t-idle").sprite(FIGHTER.idle, TODAY_PALETTE, tx, top, s, true);
  // The glove tip is the punch frame's outermost column, so this lands it on yesterday's face.
  const todayPunch = new Layer("t-punch", "frame-t-punch").sprite(
    FIGHTER.punch,
    TODAY_PALETTE,
    yx + 17 * s,
    top,
    s,
    true,
  );
  const spark = new Layer("spark", "frame-spark").sprite(
    SPARK[0] ?? [],
    { y: "#ffe066", w: "#ffffff" },
    yx + 13 * s,
    top + 5 * s,
    s,
  );

  return { background: bg, stars, title, yesterdayIdle, yesterdayHit, todayIdle, todayPunch, spark };
}

// SVG --------------------------------------------------------------------------------------------

function svgRects(layer: Layer): string {
  return layer.rects
    .map((r) => {
      const opacity = r.opacity === undefined ? "" : ` fill-opacity="${r.opacity}"`;
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.color}"${opacity}/>`;
    })
    .join("");
}

function svgGroup(layer: Layer): string {
  const cls = layer.className ? ` class="${layer.className}"` : "";
  return `<g id="${layer.id}"${cls}>${svgRects(layer)}</g>`;
}

const BANNER_CSS = `
.frame-t-punch,.frame-y-hit,.frame-spark{opacity:0}
.frame-t-idle{animation:t-idle 2.4s steps(1) infinite}
.frame-t-punch{animation:t-punch 2.4s steps(1) infinite}
.frame-y-idle{animation:y-idle 2.4s steps(1) infinite}
.frame-y-hit{animation:y-hit 2.4s steps(1) infinite}
.frame-spark{animation:spark 2.4s steps(1) infinite}
.twinkle-a{animation:twinkle 1.6s steps(1) infinite}
.twinkle-b{animation:twinkle 1.6s steps(1) .8s infinite}
@keyframes t-idle{0%{opacity:1}42%{opacity:0}62%{opacity:1}}
@keyframes t-punch{0%{opacity:0}42%{opacity:1}62%{opacity:0}}
@keyframes y-idle{0%{opacity:1}46%{opacity:0}70%{opacity:1}}
@keyframes y-hit{0%{opacity:0}46%{opacity:1}70%{opacity:0}}
@keyframes spark{0%{opacity:0}44%{opacity:1}54%{opacity:0}}
@keyframes twinkle{0%{opacity:1}50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`
  .trim()
  .replace(/\n/g, "");

function banner(): string {
  const width = 400;
  const height = 128;
  const scene = buildScene({
    width,
    height,
    groundY: 108,
    titleScale: 2,
    titleX: 16,
    titleY: 16,
    tagline: "A daily match against yesterday's you",
    taglineScale: 1,
    fighterScale: 2,
    fightersX: 282,
  });
  const body = [
    svgGroup(scene.background),
    ...scene.stars.map(svgGroup),
    svgGroup(scene.title),
    svgGroup(scene.yesterdayIdle),
    svgGroup(scene.yesterdayHit),
    svgGroup(scene.todayIdle),
    svgGroup(scene.todayPunch),
    svgGroup(scene.spark),
  ].join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width * 3}" height="${height * 3}" ` +
    `shape-rendering="crispEdges" role="img" aria-label="Beating Yesterday: a pixel fighter punches a faded copy of itself">` +
    `<title>Beating Yesterday</title><style>${BANNER_CSS}</style>${body}</svg>\n`
  );
}

// PNG --------------------------------------------------------------------------------------------

function rasterize(layers: Layer[], width: number, height: number, scale: number): Buffer {
  const pixels = new Float64Array(width * height * 3);
  for (const layer of layers) {
    for (const r of layer.rects) {
      const [cr, cg, cb] = hex(r.color);
      const a = r.opacity ?? 1;
      for (let y = Math.max(0, Math.floor(r.y)); y < Math.min(height, r.y + r.h); y++) {
        for (let x = Math.max(0, Math.floor(r.x)); x < Math.min(width, r.x + r.w); x++) {
          const i = (y * width + x) * 3;
          pixels[i] = (pixels[i] ?? 0) * (1 - a) + cr * a;
          pixels[i + 1] = (pixels[i + 1] ?? 0) * (1 - a) + cg * a;
          pixels[i + 2] = (pixels[i + 2] ?? 0) * (1 - a) + cb * a;
        }
      }
    }
  }
  const outWidth = width * scale;
  const outHeight = height * scale;
  const raw = Buffer.alloc((outWidth * 3 + 1) * outHeight);
  for (let y = 0; y < outHeight; y++) {
    const rowStart = y * (outWidth * 3 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < outWidth; x++) {
      const source = (Math.floor(y / scale) * width + Math.floor(x / scale)) * 3;
      const target = rowStart + 1 + x * 3;
      raw[target] = Math.round(pixels[source] ?? 0);
      raw[target + 1] = Math.round(pixels[source + 1] ?? 0);
      raw[target + 2] = Math.round(pixels[source + 2] ?? 0);
    }
  }
  const chunk = (type: string, data: Buffer): Buffer => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(outWidth, 0);
  header.writeUInt32BE(outHeight, 4);
  header[8] = 8;
  header[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function ogImage(): Buffer {
  const width = 400;
  const height = 210;
  const scene = buildScene({
    width,
    height,
    groundY: 172,
    titleScale: 3,
    titleX: 22,
    titleY: 40,
    tagline: "A daily match against yesterday's you",
    taglineScale: 1,
    fighterScale: 2,
    fightersX: 290,
  });
  return rasterize(
    [scene.background, ...scene.stars, scene.title, scene.yesterdayHit, scene.todayPunch, scene.spark],
    width,
    height,
    3,
  );
}

// Favicon ----------------------------------------------------------------------------------------

function favicon(): string {
  const mark = new Layer("mark").sprite(BRAND, BRAND_PALETTE, 0, 0);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges">` +
    `${svgRects(mark)}</svg>\n`
  );
}

// Android launcher icon ---------------------------------------------------------------------------
// An adaptive icon is 108 by 108 dp, and launchers may crop it to any shape inside the middle 66 dp
// circle, so the mark sits in that circle on a 4 dp pixel grid.

const ICON_PIXEL = 4;
const ICON_X = 30;
const ICON_Y = 28;
const ICON_MARK: Sprite = [...BRAND.slice(0, 11), ".tttttttttt."];

function launcherBackground(): Layer {
  const layer = new Layer("background").rect(0, 0, 108, 108, "#0b0d1a");
  const bands = ["#11142a", "#161a34", "#1d2245"];
  bands.forEach((color, band) => {
    const top = 64 + band * 16;
    for (let x = -2; x < 108; x += ICON_PIXEL) {
      const checker = Math.round((x + 2) / ICON_PIXEL) % 2;
      layer.rect(x, top + checker * ICON_PIXEL, ICON_PIXEL, ICON_PIXEL, color);
    }
    layer.rect(0, top + 8, 108, 108 - top - 8, color);
  });
  const star = (col: number, row: number, color: string): void => {
    layer.rect(ICON_X + col * ICON_PIXEL, ICON_Y + row * ICON_PIXEL, ICON_PIXEL, ICON_PIXEL, color);
  };
  star(2, 2, "#d3d8f3");
  star(4, 0, "#6c739c");
  return layer;
}

function launcherForeground(): Layer {
  return new Layer("foreground").sprite(ICON_MARK, BRAND_PALETTE, ICON_X, ICON_Y, ICON_PIXEL);
}

/** One colour for themed icons: yesterday's bar drawn as an outline, today's bar solid. */
function launcherMonochrome(): Layer {
  const layer = new Layer("monochrome");
  const cell = (col: number, row: number, w: number, h: number): void => {
    layer.rect(ICON_X + col * ICON_PIXEL, ICON_Y + row * ICON_PIXEL, w * ICON_PIXEL, h * ICON_PIXEL, "#ffffff");
  };
  cell(1, 5, 4, 1);
  cell(1, 10, 4, 1);
  cell(1, 6, 1, 4);
  cell(4, 6, 1, 4);
  cell(7, 1, 4, 10);
  return layer;
}

/** A layer as an Android vector drawable, one path per colour. */
function vectorDrawable(layer: Layer): string {
  const paths = new Map<string, string>();
  for (const r of layer.rects) {
    const color = `#FF${r.color.slice(1).toUpperCase()}`;
    paths.set(color, `${paths.get(color) ?? ""}M${r.x},${r.y}h${r.w}v${r.h}h${-r.w}z`);
  }
  const body = [...paths]
    .map(([color, data]) => `    <path\n        android:fillColor="${color}"\n        android:pathData="${data}" />\n`)
    .join("");
  return (
    `<?xml version="1.0" encoding="utf-8"?>\n` +
    `<!-- Drawn by site/scripts/make-art.ts. Run npm run art in site/ to change it. -->\n` +
    `<vector xmlns:android="http://schemas.android.com/apk/res/android"\n` +
    `    android:width="108dp"\n    android:height="108dp"\n` +
    `    android:viewportWidth="108"\n    android:viewportHeight="108">\n${body}</vector>\n`
  );
}

const iconRes = (name: string): string => root(`../app/src/main/res/drawable/${name}.xml`);
writeFileSync(iconRes("ic_launcher_background"), vectorDrawable(launcherBackground()));
writeFileSync(iconRes("ic_launcher_foreground"), vectorDrawable(launcherForeground()));
writeFileSync(iconRes("ic_launcher_monochrome"), vectorDrawable(launcherMonochrome()));
if (process.env.ICON_PREVIEW) {
  writeFileSync(process.env.ICON_PREVIEW, rasterize([launcherBackground(), launcherForeground()], 108, 108, 4));
  writeFileSync(`${process.env.ICON_PREVIEW}.mono.png`, rasterize([launcherMonochrome()], 108, 108, 4));
}

writeFileSync(root("../docs/banner.svg"), banner());
writeFileSync(root("public/og.png"), ogImage());
writeFileSync(root("public/favicon.svg"), favicon());
console.log("Wrote the banner, link preview, favicon and Android launcher icon");
