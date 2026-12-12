import { describe, expect, test } from "vitest";
import cases from "../../../spec/rule-cases.json";
import {
  calculateScoreboard,
  judge,
  metricsFor,
  totalsFrom,
  validateProfile,
  type ActivityLevel,
  type ProfileDraft,
  type Sex,
} from "./index";

type DayEntry = { intakeKcal?: number; focusSeconds?: number; tasksCompleted?: number };

// The same file drives core/src/test/.../spec/SharedRuleCasesTest.kt, so the demo scores days
// exactly like the app.
const day = (d: { intakeKcal?: number | null; focusSeconds?: number; tasksCompleted?: number }) => ({
  intakeKcal: d.intakeKcal ?? null,
  focusSeconds: d.focusSeconds ?? 0,
  tasksCompleted: d.tasksCompleted ?? 0,
});

describe("health", () => {
  test.each(cases.health)("$name", ({ date, profile, expected }) => {
    const metrics = metricsFor(
      { ...profile, sex: profile.sex as Sex, activityLevel: profile.activityLevel as ActivityLevel },
      date,
    );
    expect(metrics).toEqual(expected);
  });
});

describe("contest", () => {
  test.each(cases.contest)("$name", ({ target, today, yesterday, expected }) => {
    const result = judge(day(today), day(yesterday), target);
    expect(Object.fromEntries(result.rounds.map((r) => [r.round, r.outcome]))).toEqual(expected.rounds);
    expect(result.verdict).toBe(expected.verdict);
  });
});

describe("scoreboard", () => {
  test.each(cases.scoreboard)("$name", ({ today, target, historyDays, days, expected }) => {
    const board = calculateScoreboard(today, totalsFrom(days as Record<string, DayEntry>), target, historyDays);
    expect({
      todayVerdict: board.today.verdict,
      streakDays: board.streakDays,
      recentDays: board.recentDays.map((d) => d.verdict),
    }).toEqual(expected);
  });
});

describe("profile validation", () => {
  test.each(cases.profileValidation)("$name", ({ today, draft, expected }) => {
    const result = validateProfile(draft as ProfileDraft, today);
    expect(result.valid ? { valid: true } : { valid: false, errors: result.errors }).toEqual(expected);
  });
});

describe("number parsing", () => {
  test("Kotlin's d and f suffixes and the comma separator are accepted", () => {
    const base: ProfileDraft = {
      name: "A",
      sex: "FEMALE",
      birthYear: "2000",
      heightCm: "160,5",
      weightKg: "55f",
      activityLevel: "LIGHT",
    };
    const result = validateProfile(base, "2026-12-11");
    expect(result.valid && result.profile.heightCm).toBe(160.5);
    expect(result.valid && result.profile.weightKg).toBe(55);
  });
});
