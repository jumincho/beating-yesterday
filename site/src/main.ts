import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./styles/main.css";
import { initLanguage, onLanguageChange } from "./i18n";
import { animateFlames, paintIcons } from "./ui/icons";
import { startHero } from "./ui/hero";
import { renderStreak, startSimulator, type SimulatorState } from "./ui/play";
import { renderPhones } from "./ui/phones";
import { revealOnScroll } from "./ui/reveal";

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const reducedMotion = (): boolean => motionQuery.matches;

initLanguage();
paintIcons();

const flames = [...document.querySelectorAll<HTMLCanvasElement>("canvas.flame, canvas.brand-icon")];
animateFlames(flames, reducedMotion);

const hero = document.querySelector<HTMLElement>(".hero");
const heroStage = hero ? startHero(hero, reducedMotion) : null;

const phones = document.querySelector<HTMLElement>(".phones");
if (phones) renderPhones(phones);

const play = document.querySelector<HTMLElement>("#play");
const streak = document.querySelector<HTMLElement>("#streak");
if (play && streak) {
  const simulator = startSimulator(play, reducedMotion);
  let last: SimulatorState | null = null;
  simulator.onChange((state) => {
    last = state;
    renderStreak(streak, state);
  });
  onLanguageChange(() => {
    if (last) renderStreak(streak, last);
  });
}

motionQuery.addEventListener("change", () => {
  if (heroStage) heroStage.reducedMotion = reducedMotion();
});

// The APK link appears only on builds that ship one next to the page.
if (import.meta.env.VITE_APK === "1") {
  document.querySelectorAll<HTMLElement>("[data-apk]").forEach((link) => (link.hidden = false));
}

document.querySelectorAll(".section-head, .card, .streak-board, .diagram, .chips").forEach((element) => {
  element.classList.add("reveal");
});
revealOnScroll(reducedMotion);
