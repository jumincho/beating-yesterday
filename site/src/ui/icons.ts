import { compile } from "../game/pixels";
import { FLAME, ICONS, ICON_PALETTE } from "../game/sprites";

const FLAME_PALETTE = ICON_PALETTE;

/** Fills every element marked with data-icon with its pixel icon. CSS scales it up crisply. */
export function paintIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-icon]").forEach((slot) => {
    const name = slot.dataset.icon as keyof typeof ICONS;
    const sprite = ICONS[name];
    if (!sprite || slot.querySelector("canvas")) return;
    slot.append(copyOf(compile(sprite, ICON_PALETTE)));
  });
}

export function iconCanvas(name: keyof typeof ICONS): HTMLCanvasElement {
  return copyOf(compile(ICONS[name], ICON_PALETTE));
}

function copyOf(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.getContext("2d")?.drawImage(source, 0, 0);
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

/** Draws a flame frame on each given canvas and flickers it, unless motion is reduced. */
export function animateFlames(canvases: readonly HTMLCanvasElement[], reducedMotion: () => boolean): void {
  let frame = 0;
  const draw = (): void => {
    const sprite = FLAME[frame % FLAME.length];
    if (!sprite) return;
    const image = compile(sprite, FLAME_PALETTE);
    for (const canvas of canvases) {
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0);
    }
  };
  draw();
  window.setInterval(() => {
    if (reducedMotion() || document.hidden) return;
    frame++;
    draw();
  }, 170);
}
