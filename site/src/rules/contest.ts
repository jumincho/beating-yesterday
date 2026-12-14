/**
 * The daily contest, ported from core/contest/Contest.kt.
 *
 * Diet: the day whose intake is closer to the daily target wins. A day without a logged meal has
 * no data, so the round is not judged. Focus: more whole minutes wins. Tasks: more completed
 * tasks wins. Equal values tie the round.
 */
import type { IsoDate } from "./dates";

export const ROUNDS = ["DIET", "FOCUS", "TASKS"] as const;
export type Round = (typeof ROUNDS)[number];
export type RoundOutcome = "WON" | "LOST" | "TIED" | "NO_DATA";
export type Verdict = "WIN" | "LOSE" | "DRAW";

/** What happened on one day, reduced to the three numbers the contest compares. */
export interface DailyRecord {
  date?: IsoDate;
  /** Calories eaten, or null when no meal was logged. A meal of 0 kcal still counts as logged. */
  intakeKcal: number | null;
  focusSeconds: number;
  tasksCompleted: number;
}

export interface RoundResult {
  round: Round;
  outcome: RoundOutcome;
}

export interface ContestResult {
  today: DailyRecord;
  yesterday: DailyRecord;
  dailyTargetKcal: number | null;
  rounds: RoundResult[];
  roundsWon: number;
  roundsLost: number;
  verdict: Verdict;
}

export const EMPTY_DAY: Readonly<DailyRecord> = { intakeKcal: null, focusSeconds: 0, tasksCompleted: 0 };

/** Whole minutes, as kotlin.time.Duration.inWholeMinutes counts them. */
export function wholeMinutes(seconds: number): number {
  return Math.trunc(seconds / 60);
}

function compareHigherWins(today: number, yesterday: number): RoundOutcome {
  if (today > yesterday) return "WON";
  if (today < yesterday) return "LOST";
  return "TIED";
}

function dietOutcome(today: DailyRecord, yesterday: DailyRecord, target: number | null): RoundOutcome {
  if (target === null || today.intakeKcal === null || yesterday.intakeKcal === null) return "NO_DATA";
  return compareHigherWins(-Math.abs(today.intakeKcal - target), -Math.abs(yesterday.intakeKcal - target));
}

export function judge(today: DailyRecord, yesterday: DailyRecord, dailyTargetKcal: number | null): ContestResult {
  const rounds: RoundResult[] = [
    { round: "DIET", outcome: dietOutcome(today, yesterday, dailyTargetKcal) },
    {
      round: "FOCUS",
      outcome: compareHigherWins(wholeMinutes(today.focusSeconds), wholeMinutes(yesterday.focusSeconds)),
    },
    { round: "TASKS", outcome: compareHigherWins(today.tasksCompleted, yesterday.tasksCompleted) },
  ];
  const roundsWon = rounds.filter((r) => r.outcome === "WON").length;
  const roundsLost = rounds.filter((r) => r.outcome === "LOST").length;
  const verdict: Verdict = roundsWon > roundsLost ? "WIN" : roundsWon < roundsLost ? "LOSE" : "DRAW";
  return { today, yesterday, dailyTargetKcal, rounds, roundsWon, roundsLost, verdict };
}

export function outcomeOf(result: ContestResult, round: Round): RoundOutcome {
  const found = result.rounds.find((r) => r.round === round);
  if (!found) throw new Error(`No result for ${round}`);
  return found.outcome;
}
