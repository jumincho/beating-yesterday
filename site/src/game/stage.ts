/**
 * A tiny pixel stage: a backdrop, two fighters, particles and a scripted timeline. The canvas is
 * drawn at a low resolution and scaled up by a whole number, so every pixel stays square.
 */
import { compile } from "./pixels";
import { buildBackdrop, drawBackdrop, type Backdrop } from "./scene";
import { FIGHTER, SPARK, TODAY_PALETTE, YESTERDAY_PALETTE, type FighterPose } from "./sprites";

export type Side = "yesterday" | "today";

interface Fighter {
  side: Side;
  pose: FighterPose;
  /** Horizontal position of the sprite's left edge, in stage pixels. */
  x: number;
  homeX: number;
  alpha: number;
  /** Seconds left in a short knockback wobble. */
  wobble: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  gravity: number;
}

interface Spark {
  x: number;
  y: number;
  age: number;
}

interface Tween {
  update: (time: number) => boolean;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  /** Rows of stage pixels to show, or a function of the canvas height in CSS pixels. */
  pixelHeight: number | ((cssHeight: number) => number);
  /** Fraction of the height used by the floor. */
  groundRatio?: number;
  reducedMotion?: boolean;
  /** Where the pair stands, 0 to 1 across the stage. */
  centerRatio?: number;
}

const SPARK_PALETTE = { y: "#ffe066", w: "#ffffff" } as const;
const SPRITE_W = 28;
const SPRITE_H = 32;
/** The glove tip of the punch frame and the front of the face, in sprite columns facing right. */
const GLOVE_TIP = 27;
const FACE_FRONT = 19;

export class Stage {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly options: Required<StageOptions>;
  private backdrop: Backdrop | null = null;
  private width = 0;
  private height = 0;
  private scale = 1;
  private running = false;
  private visible = true;
  private frame = 0;
  private last = 0;
  /** Stage clock in milliseconds. It stops while the stage is off screen. */
  private time = 0;
  private pan = 0;
  private targetPan = 0;
  private shakeLeft = 0;
  private flashLeft = 0;
  private readonly tweens: Tween[] = [];
  private readonly particles: Particle[] = [];
  private readonly sparks: Spark[] = [];
  private readonly fighters: Record<Side, Fighter> = {
    yesterday: { side: "yesterday", pose: "idle", x: 0, homeX: 0, alpha: 1, wobble: 0 },
    today: { side: "today", pose: "idle", x: 0, homeX: 0, alpha: 1, wobble: 0 },
  };
  private readonly observer: ResizeObserver;

  constructor(options: StageOptions) {
    this.options = { groundRatio: 0.2, reducedMotion: false, centerRatio: 0.5, ...options };
    this.canvas = options.canvas;
    const ctx = this.canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("2D canvas is not available");
    this.ctx = ctx;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(this.canvas);
    new IntersectionObserver((entries) => {
      this.visible = entries.some((entry) => entry.isIntersecting);
      if (this.visible) this.kick();
    }).observe(this.canvas);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) this.kick();
    });
    this.resize();
  }

  get reducedMotion(): boolean {
    return this.options.reducedMotion;
  }

  set reducedMotion(value: boolean) {
    this.options.reducedMotion = value;
  }

  /** Lets the pointer or scroll position nudge the city sideways, -1 to 1. */
  setPan(value: number): void {
    this.targetPan = Math.max(-1, Math.min(1, value));
  }

  /** Moves the pair to another spot across the stage, 0 to 1. */
  setCenter(ratio: number): void {
    if (ratio === this.options.centerRatio) return;
    this.options.centerRatio = ratio;
    this.placeFighters();
    this.draw();
  }

  start(): void {
    this.running = true;
    this.kick();
  }

  private kick(): void {
    if (!this.running || this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  private readonly loop = (now: number): void => {
    this.frame = 0;
    if (!this.running || !this.visible || document.hidden) return;
    const dt = Math.min(64, now - this.last);
    this.last = now;
    this.time += dt;
    this.update(dt);
    this.draw();
    this.frame = requestAnimationFrame(this.loop);
  };

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const cssHeight = Math.max(1, rect.height);
    const cssWidth = Math.max(1, rect.width);
    // Whole device pixels per stage pixel keeps the art crisp.
    const rows =
      typeof this.options.pixelHeight === "number" ? this.options.pixelHeight : this.options.pixelHeight(cssHeight);
    this.scale = Math.max(1, Math.round((cssHeight * ratio) / rows));
    this.height = Math.ceil((cssHeight * ratio) / this.scale);
    this.width = Math.ceil((cssWidth * ratio) / this.scale);
    this.canvas.width = this.width * this.scale;
    this.canvas.height = this.height * this.scale;
    this.backdrop = buildBackdrop(this.width, this.height, this.options.groundRatio);
    this.placeFighters();
    this.draw();
  }

  private placeFighters(): void {
    const center = Math.round(this.width * this.options.centerRatio);
    const gap = 4;
    this.fighters.yesterday.homeX = center - SPRITE_W - gap + 5;
    this.fighters.today.homeX = center + gap - 5;
    for (const fighter of Object.values(this.fighters)) fighter.x = fighter.homeX;
  }

  private get groundY(): number {
    return this.backdrop?.groundY ?? this.height - 10;
  }

  private update(dt: number): void {
    this.pan += (this.targetPan - this.pan) * Math.min(1, dt / 300);
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      if (this.tweens[i]?.update(this.time)) this.tweens.splice(i, 1);
    }
    for (const fighter of Object.values(this.fighters)) fighter.wobble = Math.max(0, fighter.wobble - dt / 1000);
    this.shakeLeft = Math.max(0, this.shakeLeft - dt);
    this.flashLeft = Math.max(0, this.flashLeft - dt);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p) continue;
      p.life -= dt;
      p.vy += p.gravity * (dt / 16);
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      if (p.gravity > 0 && p.y >= this.groundY && p.vy > 0) {
        // Confetti bounces once or twice on the rooftop instead of falling through it.
        p.y = this.groundY - 1;
        p.vy *= -0.35;
        p.vx *= 0.6;
      }
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const spark = this.sparks[i];
      if (!spark) continue;
      spark.age += dt;
      if (spark.age > 260) this.sparks.splice(i, 1);
    }
    this.ambient(dt);
  }

  /** Fireflies on yesterday's side, warm dust on today's. */
  private ambient(dt: number): void {
    if (this.options.reducedMotion) return;
    const perSecond = this.width / 40;
    if (Math.random() < (perSecond * dt) / 1000) {
      const x = Math.random() * this.width;
      const dawn = x / this.width;
      this.particles.push({
        x,
        y: this.groundY - 2 - Math.random() * 6,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.08 - Math.random() * 0.12,
        life: 2600 + Math.random() * 2400,
        maxLife: 5000,
        color: dawn > 0.5 ? "#ffcf8a" : "#7ff0dc",
        size: 1,
        gravity: 0,
      });
    }
  }

  private draw(): void {
    const backdrop = this.backdrop;
    if (!backdrop) return;
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.scale(this.scale, this.scale);
    let sx = 0;
    let sy = 0;
    if (this.shakeLeft > 0 && !this.options.reducedMotion) {
      sx = Math.round((Math.random() - 0.5) * 3);
      sy = Math.round((Math.random() - 0.5) * 2);
    }
    ctx.translate(sx, sy);
    drawBackdrop(ctx, backdrop, this.time, this.pan);

    // Shadows under the fighters.
    ctx.fillStyle = "rgb(0 0 0 / 0.35)";
    for (const fighter of Object.values(this.fighters)) {
      const cx = Math.round(fighter.x + SPRITE_W / 2);
      ctx.fillRect(cx - 9, this.groundY - 1, 18, 2);
    }

    this.drawFighter(this.fighters.yesterday);
    this.drawFighter(this.fighters.today);

    for (const spark of this.sparks) {
      const frame = SPARK[spark.age < 120 ? 0 : 1];
      if (!frame) continue;
      ctx.drawImage(compile(frame, SPARK_PALETTE), Math.round(spark.x - 4), Math.round(spark.y - 4));
    }
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / Math.min(p.maxLife, 900)));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    if (this.flashLeft > 0) {
      ctx.fillStyle = `rgb(255 255 255 / ${(this.flashLeft / 120) * 0.5})`;
      ctx.fillRect(-4, -4, this.width + 8, this.height + 8);
    }
  }

  private drawFighter(fighter: Fighter): void {
    const ctx = this.ctx;
    const ghost = fighter.side === "yesterday";
    const breathing = Math.floor(this.time / 520) % 2 === 1;
    const pose = fighter.pose === "idle" && breathing ? "breathe" : fighter.pose;
    const rows = pose === "breathe" ? breathe(FIGHTER.idle) : FIGHTER[pose];
    const image = compile(rows, ghost ? YESTERDAY_PALETTE : TODAY_PALETTE, !ghost);
    let x = Math.round(fighter.x);
    if (fighter.wobble > 0) x += Math.round(Math.sin(fighter.wobble * 60) * 1.5);
    let y = this.groundY - SPRITE_H + 1;
    if (ghost && !this.options.reducedMotion) {
      // Yesterday hovers a little, like a memory.
      y += Math.round(Math.sin(this.time / 420) * 1) - 1;
      ctx.globalAlpha = fighter.alpha * 0.22;
      ctx.drawImage(image, x - 3, y);
      ctx.globalAlpha = fighter.alpha * 0.12;
      ctx.drawImage(image, x - 6, y);
    }
    ctx.globalAlpha = fighter.alpha * (ghost ? 0.9 : 1);
    ctx.drawImage(image, x, y);
    ctx.globalAlpha = 1;
  }

  // Timeline helpers -------------------------------------------------------------------------

  /** Resolves after [ms] of stage time; quicker when motion is reduced. */
  wait(ms: number): Promise<void> {
    const until = this.time + (this.options.reducedMotion ? ms * 0.35 : ms);
    return new Promise((resolve) => {
      this.tweens.push({
        update: (time) => {
          if (time < until) return false;
          resolve();
          return true;
        },
      });
      this.kick();
    });
  }

  private move(fighter: Fighter, to: number, ms: number): Promise<void> {
    const from = fighter.x;
    const start = this.time;
    const duration = this.options.reducedMotion ? 1 : ms;
    return new Promise((resolve) => {
      this.tweens.push({
        update: (time) => {
          const t = Math.min(1, (time - start) / duration);
          // Stepped easing reads as frame-by-frame animation.
          const eased = Math.round(easeOut(t) * 6) / 6;
          fighter.x = from + (to - from) * eased;
          if (t < 1) return false;
          fighter.x = to;
          resolve();
          return true;
        },
      });
      this.kick();
    });
  }

  private fade(fighter: Fighter, to: number, ms: number): Promise<void> {
    const from = fighter.alpha;
    const start = this.time;
    return new Promise((resolve) => {
      this.tweens.push({
        update: (time) => {
          const t = Math.min(1, (time - start) / ms);
          fighter.alpha = from + (to - from) * (Math.round(t * 5) / 5);
          if (t < 1) return false;
          resolve();
          return true;
        },
      });
      this.kick();
    });
  }

  private burst(x: number, y: number, colors: readonly string[], count: number, speed = 1.4): void {
    const n = this.options.reducedMotion ? Math.ceil(count / 4) : count;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random());
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 0.6,
        life: 500 + Math.random() * 400,
        maxLife: 900,
        color: colors[i % colors.length] ?? "#fff",
        size: Math.random() < 0.3 ? 2 : 1,
        gravity: 0.06,
      });
    }
  }

  private hit(x: number, y: number): void {
    this.sparks.push({ x, y, age: 0 });
    this.burst(x, y, ["#ffe066", "#ffffff", "#ff8a3d"], 14);
    if (!this.options.reducedMotion) {
      this.shakeLeft = 180;
      this.flashLeft = 90;
    }
  }

  /** Where the attacker must stand so that a punch lands on the defender's face. */
  private strikeX(attacker: Fighter, defender: Fighter): number {
    if (attacker.side === "yesterday") {
      const faceX = defender.x + (SPRITE_W - 1 - FACE_FRONT);
      return faceX - GLOVE_TIP;
    }
    const faceX = defender.x + FACE_FRONT;
    return faceX - (SPRITE_W - 1 - GLOVE_TIP);
  }

  /** One fighter lands a punch on the other. */
  async exchange(winner: Side): Promise<void> {
    const attacker = this.fighters[winner];
    const defender = this.fighters[winner === "today" ? "yesterday" : "today"];
    const target = this.strikeX(attacker, defender);
    await this.move(attacker, target + (winner === "today" ? 3 : -3), 180);
    attacker.pose = "punch";
    await this.move(attacker, target, 60);
    defender.pose = "hit";
    defender.wobble = 0.35;
    const contactX = winner === "today" ? defender.x + SPRITE_W - FACE_FRONT : defender.x + FACE_FRONT;
    this.hit(contactX, this.groundY - 23);
    const knock = winner === "today" ? -7 : 7;
    await Promise.all([this.move(defender, defender.homeX + knock, 160), this.wait(260)]);
    attacker.pose = "idle";
    await Promise.all([this.move(attacker, attacker.homeX, 240), this.move(defender, defender.homeX, 320)]);
    defender.pose = "idle";
  }

  /** Both throw at once and the gloves meet in the middle. */
  async clash(): Promise<void> {
    const { yesterday, today } = this.fighters;
    const center = Math.round((yesterday.homeX + SPRITE_W + today.homeX) / 2);
    await Promise.all([
      this.move(yesterday, center - GLOVE_TIP - 1, 200),
      this.move(today, center - (SPRITE_W - GLOVE_TIP) + 1, 200),
    ]);
    yesterday.pose = "punch";
    today.pose = "punch";
    this.hit(center, this.groundY - 19);
    await this.wait(240);
    yesterday.pose = "idle";
    today.pose = "idle";
    await Promise.all([this.move(yesterday, yesterday.homeX, 260), this.move(today, today.homeX, 260)]);
  }

  /** Nobody moves: a round without data. A question mark of dust rises between them. */
  async shrug(): Promise<void> {
    const center = Math.round((this.fighters.yesterday.homeX + SPRITE_W + this.fighters.today.homeX) / 2);
    this.burst(center, this.groundY - 16, ["#9aa7c7", "#5a6a96"], 8, 0.6);
    await this.wait(500);
  }

  async celebrate(winner: Side | null): Promise<void> {
    if (winner === null) {
      await this.wait(400);
      return;
    }
    const loser = this.fighters[winner === "today" ? "yesterday" : "today"];
    this.fighters[winner].pose = "victory";
    loser.pose = "hit";
    const confetti = ["#3fd6bf", "#ff8a3d", "#ffe066", "#ffffff", "#ff5d5d"];
    const x = this.fighters[winner].x + SPRITE_W / 2;
    for (let i = 0; i < 3; i++) this.burst(x, this.groundY - 34, confetti, 18, 1.8);
    if (winner === "today") await this.fade(loser, 0.25, 900);
    else await this.wait(900);
  }

  /** Puts both fighters back in their corners, fully visible. */
  reset(): void {
    for (const fighter of Object.values(this.fighters)) {
      fighter.pose = "idle";
      fighter.alpha = 1;
      fighter.x = fighter.homeX;
      fighter.wobble = 0;
    }
    this.kick();
  }

  destroy(): void {
    this.running = false;
    this.observer.disconnect();
    if (this.frame) cancelAnimationFrame(this.frame);
  }
}

function easeOut(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

const breatheCache = new WeakMap<readonly string[], readonly string[]>();

/** The idle frame with the upper body one pixel lower, for a breathing loop. */
function breathe(rows: readonly string[]): readonly string[] {
  const cached = breatheCache.get(rows);
  if (cached) return cached;
  const waist = 23;
  const blank = ".".repeat(rows[0]?.length ?? 0);
  const result = [blank, ...rows.slice(0, waist - 1), ...rows.slice(waist)];
  breatheCache.set(rows, result);
  return result;
}
