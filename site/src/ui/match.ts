import { ROUNDS, type ContestResult, type RoundOutcome } from "../rules";
import type { Side, Stage } from "../game/stage";
import { t } from "../i18n";
import { callout, clearCallout } from "./callout";
import type { Hud } from "./hud";

export interface MatchView {
  stage: Stage;
  callout: HTMLElement;
  hud?: Hud;
  /** Called after each round has played, with its index. */
  onRound?: (index: number) => void;
}

/** Lets a running match stop early when the inputs change or a new match starts. */
export class Cancel {
  cancelled = false;
}

function winnerOf(outcome: RoundOutcome): Side | null {
  if (outcome === "WON") return "today";
  if (outcome === "LOST") return "yesterday";
  return null;
}

/** Plays a judged day on a stage, round by round, and resolves when the celebration is over. */
export async function playMatch(view: MatchView, result: ContestResult, cancel: Cancel): Promise<boolean> {
  const { stage, hud } = view;
  stage.reset();
  hud?.reset();
  callout(view.callout, t("callout.fight"));
  await stage.wait(900);
  if (cancel.cancelled) return false;

  const won: Record<Side, number> = { today: 0, yesterday: 0 };
  for (const [index, round] of ROUNDS.entries()) {
    const outcome = result.rounds[index]?.outcome ?? "NO_DATA";
    hud?.setRound(index, round);
    callout(view.callout, `${t("hud.round", { n: index + 1 })}  ${t(`hud.${round}`)}`);
    await stage.wait(650);
    if (cancel.cancelled) return false;
    clearCallout(view.callout);
    const winner = winnerOf(outcome);
    if (winner) await stage.exchange(winner);
    else if (outcome === "TIED") await stage.clash();
    else {
      callout(view.callout, t("callout.skip"), "draw");
      await stage.shrug();
    }
    if (cancel.cancelled) return false;
    if (winner) hud?.light(winner, won[winner]++);
    view.onRound?.(index);
    await stage.wait(350);
    if (cancel.cancelled) return false;
  }

  const verdict = result.verdict;
  const tone = verdict === "WIN" ? "today" : verdict === "LOSE" ? "yesterday" : "draw";
  callout(view.callout, t(`callout.${verdict}`), tone);
  await stage.celebrate(verdict === "WIN" ? "today" : verdict === "LOSE" ? "yesterday" : null);
  await stage.wait(1400);
  return !cancel.cancelled;
}
