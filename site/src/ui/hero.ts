import { judge, type DailyRecord } from "../rules";
import { Stage } from "../game/stage";
import { Cancel, playMatch } from "./match";
import { Hud } from "./hud";
import { onLanguageChange } from "../i18n";

const ATTRACT_TARGET = 2_000;

/** A believable pair of days for the attract loop, varied so every outcome shows up now and then. */
export function randomDay(random: () => number = Math.random): DailyRecord {
  return {
    intakeKcal: random() < 0.08 ? null : ATTRACT_TARGET + Math.round(((random() - 0.5) * 1_200) / 10) * 10,
    focusSeconds: Math.round(random() * 24) * 5 * 60,
    tasksCompleted: Math.floor(random() * 7),
  };
}

/** The hero stage plays an endless exhibition match while it is on screen. */
export function startHero(root: HTMLElement, reducedMotion: () => boolean): Stage | null {
  const canvas = root.querySelector<HTMLCanvasElement>(".hero-stage");
  const calloutEl = root.querySelector<HTMLElement>(".hero-callout");
  const hudEl = root.querySelector<HTMLElement>(".hud");
  if (!canvas || !calloutEl || !hudEl) return null;

  const wide = window.matchMedia("(min-width: 960px)");
  const stage = new Stage({
    canvas,
    pixelHeight: (height) => Math.min(176, Math.max(96, height / 4.5)),
    groundRatio: 0.2,
    reducedMotion: reducedMotion(),
  });
  const hud = new Hud(hudEl);
  const place = (): void => stage.setCenter(wide.matches ? 0.72 : 0.5);
  wide.addEventListener("change", place);
  place();
  hud.reset();
  onLanguageChange(() => hud.render());

  root.addEventListener("pointermove", (event) => {
    const rect = root.getBoundingClientRect();
    stage.setPan(((event.clientX - rect.left) / rect.width) * 2 - 1);
  });
  stage.start();

  const cancel = new Cancel();
  const loop = async (): Promise<void> => {
    await stage.wait(1_200);
    while (!cancel.cancelled) {
      if (reducedMotion()) {
        await stage.wait(1_000);
        continue;
      }
      const yesterday = randomDay();
      const today = randomDay();
      await playMatch({ stage, callout: calloutEl, hud }, judge(today, yesterday, ATTRACT_TARGET), cancel);
      stage.reset();
      hud.reset();
      await stage.wait(1_800);
    }
  };
  void loop();
  return stage;
}
