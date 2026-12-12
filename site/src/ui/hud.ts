import type { Round } from "../rules";
import { t } from "../i18n";
import type { Side } from "../game/stage";

/** The fighting game header: a name and three round lights for each side, and the round in the middle. */
export class Hud {
  private readonly roundLabel: HTMLElement | null;
  private readonly nameLabel: HTMLElement | null;
  private readonly pips: Record<Side, HTMLElement[]>;
  private state: { index: number; round: Round } | null = null;
  private readonly root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.roundLabel = root.querySelector(".hud-round");
    this.nameLabel = root.querySelector(".hud-label");
    this.pips = {
      yesterday: [...root.querySelectorAll<HTMLElement>(".hud-yesterday .hud-pips i")],
      today: [...root.querySelectorAll<HTMLElement>(".hud-today .hud-pips i")],
    };
  }

  reset(): void {
    this.state = null;
    for (const pip of [...this.pips.yesterday, ...this.pips.today]) pip.className = "";
    this.root.classList.remove("is-live");
    this.render();
  }

  setRound(index: number, round: Round): void {
    this.state = { index, round };
    this.root.classList.add("is-live");
    this.render();
  }

  light(side: Side, slot: number): void {
    this.pips[side][slot]?.classList.add("on");
  }

  render(): void {
    if (this.roundLabel) this.roundLabel.textContent = this.state ? t("hud.round", { n: this.state.index + 1 }) : "VS";
    if (this.nameLabel) this.nameLabel.textContent = this.state ? t(`hud.${this.state.round}`) : "";
  }
}
