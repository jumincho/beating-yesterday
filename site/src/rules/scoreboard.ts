/**
 * Streak and recent history, ported from core/contest/Scoreboard.kt and DailyTotals.kt.
 */
import { judge, type ContestResult, type DailyRecord, type Verdict } from "./contest";
import { minusDays, toEpochDay, type IsoDate } from "./dates";

/**
 * Per-day aggregates as the repositories produce them. A day missing from a map had nothing
 * logged for that metric.
 */
export interface DailyTotals {
  intakeKcal: ReadonlyMap<IsoDate, number>;
  focusSeconds: ReadonlyMap<IsoDate, number>;
  tasksCompleted: ReadonlyMap<IsoDate, number>;
}

export interface DayResult {
  date: IsoDate;
  verdict: Verdict;
}

export interface Scoreboard {
  /** Today's contest against yesterday, still in progress until midnight. */
  today: ContestResult;
  /** Consecutive days, ending today, that each beat the day before. Today can extend it but not break it. */
  streakDays: number;
  /** One result per day, oldest first, ending today. */
  recentDays: DayResult[];
}

export const HISTORY_DAYS = 7;

export function firstDate(totals: DailyTotals): IsoDate | null {
  const dates = [...totals.intakeKcal.keys(), ...totals.focusSeconds.keys(), ...totals.tasksCompleted.keys()];
  if (dates.length === 0) return null;
  return dates.reduce((min, date) => (toEpochDay(date) < toEpochDay(min) ? date : min));
}

export function recordFor(totals: DailyTotals, date: IsoDate): DailyRecord {
  return {
    date,
    intakeKcal: totals.intakeKcal.get(date) ?? null,
    focusSeconds: totals.focusSeconds.get(date) ?? 0,
    tasksCompleted: totals.tasksCompleted.get(date) ?? 0,
  };
}

function judgeDay(date: IsoDate, totals: DailyTotals, target: number | null): ContestResult {
  return judge(recordFor(totals, date), recordFor(totals, minusDays(date, 1)), target);
}

function streak(today: IsoDate, totals: DailyTotals, target: number | null): number {
  const first = firstDate(totals);
  if (first === null) return 0;
  let day = judgeDay(today, totals, target).verdict === "WIN" ? today : minusDays(today, 1);
  let count = 0;
  while (toEpochDay(day) >= toEpochDay(first) && judgeDay(day, totals, target).verdict === "WIN") {
    count++;
    day = minusDays(day, 1);
  }
  return count;
}

export function calculateScoreboard(
  today: IsoDate,
  totals: DailyTotals,
  dailyTargetKcal: number | null,
  historyDays: number = HISTORY_DAYS,
): Scoreboard {
  if (!(historyDays > 0)) throw new RangeError(`historyDays must be positive but was ${historyDays}`);
  const recentDays: DayResult[] = [];
  for (let daysAgo = historyDays - 1; daysAgo >= 0; daysAgo--) {
    const date = minusDays(today, daysAgo);
    recentDays.push({ date, verdict: judgeDay(date, totals, dailyTargetKcal).verdict });
  }
  return {
    today: judgeDay(today, totals, dailyTargetKcal),
    streakDays: streak(today, totals, dailyTargetKcal),
    recentDays,
  };
}

/** Builds totals from per-day entries, keeping only the metrics each day actually logged. */
export function totalsFrom(
  days: Readonly<Record<IsoDate, { intakeKcal?: number; focusSeconds?: number; tasksCompleted?: number }>>,
): DailyTotals {
  const intakeKcal = new Map<IsoDate, number>();
  const focusSeconds = new Map<IsoDate, number>();
  const tasksCompleted = new Map<IsoDate, number>();
  for (const [date, day] of Object.entries(days)) {
    if (day.intakeKcal !== undefined) intakeKcal.set(date, day.intakeKcal);
    if (day.focusSeconds !== undefined) focusSeconds.set(date, day.focusSeconds);
    if (day.tasksCompleted !== undefined) tasksCompleted.set(date, day.tasksCompleted);
  }
  return { intakeKcal, focusSeconds, tasksCompleted };
}
