import {
  ROUNDS,
  calculateScoreboard,
  judge,
  localToday,
  metricsFor,
  minusDays,
  totalsFrom,
  validateProfile,
  wholeMinutes,
  type ActivityLevel,
  type ContestResult,
  type DailyRecord,
  type IsoDate,
  type ProfileField,
  type Round,
  type Sex,
} from "../rules";
import { Stage } from "../game/stage";
import { formatNumber, lang, onLanguageChange, t } from "../i18n";
import { clearCallout } from "./callout";
import { iconCanvas } from "./icons";
import { Cancel, playMatch } from "./match";

type DaySide = "yesterday" | "today";

interface DayInput {
  kcal: number;
  noMeals: boolean;
  focusMinutes: number;
  tasks: number;
}

const DEFAULT_DAYS: Record<DaySide, DayInput> = {
  yesterday: { kcal: 2_350, noMeals: false, focusMinutes: 40, tasks: 3 },
  today: { kcal: 1_850, noMeals: false, focusMinutes: 55, tasks: 3 },
};

const DEFAULT_PROFILE = { sex: "FEMALE", birthYear: "1998", height: "165", weight: "58", activity: "LIGHT" } as const;

/**
 * The five days before the two you play, as distances from the calorie target, so the week keeps
 * its shape when the target changes. Oldest first, ending the day before yesterday.
 */
const HISTORY = [
  { kcalOff: 400, focusMinutes: 20, tasks: 2 },
  { kcalOff: 250, focusMinutes: 30, tasks: 3 },
  { kcalOff: 300, focusMinutes: 25, tasks: 2 },
  { kcalOff: 120, focusMinutes: 45, tasks: 4 },
  { kcalOff: 60, focusMinutes: 50, tasks: 4 },
  { kcalOff: 600, focusMinutes: 35, tasks: 2 },
] as const;

const ICON_FOR: Record<Round, "apple" | "hourglass" | "check"> = { DIET: "apple", FOCUS: "hourglass", TASKS: "check" };

export function formatMinutes(minutes: number): string {
  return t("minutes", { h: Math.floor(minutes / 60), m: minutes % 60 });
}

function toRecord(day: DayInput): DailyRecord {
  return {
    intakeKcal: day.noMeals ? null : day.kcal,
    focusSeconds: day.focusMinutes * 60,
    tasksCompleted: day.tasks,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface Simulator {
  /** Called whenever the result changes, with the scoreboard inputs for the streak section. */
  onChange(listener: (state: SimulatorState) => void): void;
}

export interface SimulatorState {
  today: IsoDate;
  yesterday: DailyRecord;
  todayRecord: DailyRecord;
  target: number | null;
}

export function startSimulator(section: HTMLElement, reducedMotion: () => boolean): Simulator {
  const forms: Record<DaySide, HTMLFormElement> = {
    yesterday: section.querySelector<HTMLFormElement>('form[data-day="yesterday"]')!,
    today: section.querySelector<HTMLFormElement>('form[data-day="today"]')!,
  };
  const roundsEl = section.querySelector<HTMLOListElement>(".rounds")!;
  const verdictEl = section.querySelector<HTMLElement>(".verdict")!;
  const fightButton = section.querySelector<HTMLButtonElement>(".fight")!;
  const shuffleButton = section.querySelector<HTMLButtonElement>(".shuffle")!;
  const calloutEl = section.querySelector<HTMLElement>(".play-callout")!;
  const profileForm = section.querySelector<HTMLFormElement>(".profile-form")!;
  const targetEl = section.querySelector<HTMLElement>(".target")!;
  const metricsEl = section.querySelector<HTMLElement>(".metrics")!;
  const errorsEl = section.querySelector<HTMLElement>(".profile-errors")!;
  const stage = new Stage({
    canvas: section.querySelector<HTMLCanvasElement>(".play-stage")!,
    pixelHeight: (height) => Math.min(96, Math.max(64, height / 3.2)),
    groundRatio: 0.24,
    reducedMotion: reducedMotion(),
  });
  stage.start();

  const today = localToday();
  const days: Record<DaySide, DayInput> = structuredClone(DEFAULT_DAYS);
  let target: number | null = null;
  let result: ContestResult = judge(toRecord(days.today), toRecord(days.yesterday), target);
  let running: Cancel | null = null;
  const listeners = new Set<(state: SimulatorState) => void>();

  // Profile ------------------------------------------------------------------------------------

  const profileField = (name: string): HTMLInputElement | HTMLSelectElement =>
    profileForm.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
  for (const [name, value] of Object.entries(DEFAULT_PROFILE)) profileField(name).value = value;

  const FIELD_INPUT: Partial<Record<ProfileField, string>> = {
    SEX: "sex",
    BIRTH_YEAR: "birthYear",
    HEIGHT: "height",
    WEIGHT: "weight",
    ACTIVITY_LEVEL: "activity",
  };

  const readProfile = (): void => {
    const validation = validateProfile(
      {
        name: "Player",
        sex: profileField("sex").value as Sex,
        birthYear: profileField("birthYear").value,
        heightCm: profileField("height").value,
        weightKg: profileField("weight").value,
        activityLevel: profileField("activity").value as ActivityLevel,
      },
      today,
    );
    for (const name of Object.values(FIELD_INPUT)) profileField(name).removeAttribute("aria-invalid");
    errorsEl.textContent = "";
    if (!validation.valid) {
      const messages: string[] = [];
      for (const [field, error] of Object.entries(validation.errors) as Array<
        [ProfileField, NonNullable<(typeof validation.errors)[ProfileField]>]
      >) {
        const input = FIELD_INPUT[field];
        if (input) profileField(input).setAttribute("aria-invalid", "true");
        const detail =
          error.type === "OutOfRange"
            ? t("error.OutOfRange", { min: error.min, max: error.max })
            : error.type === "TooLong"
              ? t("error.TooLong", { max: error.maxLength })
              : t(`error.${error.type}`);
        messages.push(`${t(`field.${field}`)}: ${detail}`);
      }
      // The last valid target stays in place while the form is being fixed.
      errorsEl.textContent = messages.join(". ") + ".";
      return;
    }
    const metrics = metricsFor(validation.profile, today);
    target = metrics.dailyTargetKcal;
    targetEl.textContent = t("kcal", { n: formatNumber(target) });
    const rows: Array<[string, string]> = [
      [t("metric.bmi"), `${metrics.bmi.toFixed(1)} (${t(`bmi.${metrics.bmiCategory}`)})`],
      [t("metric.bmr"), t("kcal", { n: formatNumber(metrics.basalMetabolicRateKcal) })],
      [t("metric.tdee"), t("kcal", { n: formatNumber(metrics.totalDailyEnergyExpenditureKcal) })],
      [t("metric.target"), t("kcal", { n: formatNumber(metrics.dailyTargetKcal) })],
    ];
    metricsEl.replaceChildren(
      ...rows.flatMap(([label, value]) => {
        const dt = document.createElement("dt");
        dt.textContent = label;
        const dd = document.createElement("dd");
        dd.textContent = value;
        return [dt, dd];
      }),
    );
  };

  // Days ---------------------------------------------------------------------------------------

  const field = (side: DaySide, name: string): HTMLInputElement =>
    forms[side].elements.namedItem(name) as HTMLInputElement;

  const writeDay = (side: DaySide): void => {
    const day = days[side];
    field(side, "kcal").value = String(day.kcal);
    field(side, "kcal").disabled = day.noMeals;
    field(side, "noMeals").checked = day.noMeals;
    field(side, "focus").value = String(day.focusMinutes);
    field(side, "tasks").value = String(day.tasks);
    const out = forms[side].elements.namedItem("focusOut") as HTMLOutputElement;
    out.value = formatMinutes(day.focusMinutes);
  };

  const readDay = (side: DaySide): void => {
    const day = days[side];
    const kcal = Number.parseInt(field(side, "kcal").value, 10);
    if (Number.isFinite(kcal)) day.kcal = clamp(kcal, 0, 9_000);
    day.noMeals = field(side, "noMeals").checked;
    day.focusMinutes = clamp(Number(field(side, "focus").value) || 0, 0, 480);
    const tasks = Number.parseInt(field(side, "tasks").value, 10);
    if (Number.isFinite(tasks)) day.tasks = clamp(tasks, 0, 30);
  };

  for (const side of ["yesterday", "today"] as const) {
    const form = forms[side];
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", () => {
      readDay(side);
      field(side, "kcal").disabled = days[side].noMeals;
      (form.elements.namedItem("focusOut") as HTMLOutputElement).value = formatMinutes(days[side].focusMinutes);
      update();
    });
    form.addEventListener("change", () => writeDay(side));
    form.querySelectorAll<HTMLButtonElement>("[data-step]").forEach((button) => {
      button.addEventListener("click", () => {
        days[side].tasks = clamp(days[side].tasks + Number(button.dataset.step), 0, 30);
        writeDay(side);
        update();
      });
    });
    writeDay(side);
  }

  profileForm.addEventListener("submit", (event) => event.preventDefault());
  profileForm.addEventListener("input", () => {
    readProfile();
    update();
  });

  // Results ------------------------------------------------------------------------------------

  const rows = ROUNDS.map((round) => {
    const item = document.createElement("li");
    item.className = "round";
    item.dataset.round = round;
    const head = document.createElement("div");
    head.className = "round-head";
    const icon = document.createElement("span");
    icon.className = "icon";
    icon.append(iconCanvas(ICON_FOR[round]));
    const name = document.createElement("span");
    name.className = "round-name";
    const yesterday = document.createElement("span");
    yesterday.className = "round-value round-yesterday";
    const badge = document.createElement("span");
    badge.className = "badge";
    const todayValue = document.createElement("span");
    todayValue.className = "round-value round-today";
    head.append(icon, name, yesterday, badge, todayValue);
    const why = document.createElement("p");
    why.className = "round-why";
    item.append(head, why);
    roundsEl.append(item);
    return { round, item, name, yesterday, badge, today: todayValue, why };
  });

  const valueText = (round: Round, record: DailyRecord): string => {
    if (round === "DIET")
      return record.intakeKcal === null ? t("outcome.NO_DATA") : t("kcal", { n: formatNumber(record.intakeKcal) });
    if (round === "FOCUS") return formatMinutes(wholeMinutes(record.focusSeconds));
    return formatNumber(record.tasksCompleted);
  };

  const whyText = (round: Round): string => {
    const { today: td, yesterday: yd, dailyTargetKcal } = result;
    if (round === "DIET") {
      if (td.intakeKcal === null || yd.intakeKcal === null || dailyTargetKcal === null) return t("why.diet.none");
      return t("why.diet", {
        today: formatNumber(Math.abs(td.intakeKcal - dailyTargetKcal)),
        yesterday: formatNumber(Math.abs(yd.intakeKcal - dailyTargetKcal)),
      });
    }
    if (round === "FOCUS") {
      return t("why.focus", { today: wholeMinutes(td.focusSeconds), yesterday: wholeMinutes(yd.focusSeconds) });
    }
    return t("why.tasks", { today: td.tasksCompleted, yesterday: yd.tasksCompleted });
  };

  const renderResult = (): void => {
    rows.forEach((row, index) => {
      const outcome = result.rounds[index]?.outcome ?? "NO_DATA";
      row.item.dataset.outcome = outcome;
      row.name.textContent = t(`round.${row.round}`);
      row.yesterday.textContent = valueText(row.round, result.yesterday);
      row.today.textContent = valueText(row.round, result.today);
      row.badge.textContent = t(`outcome.${outcome}`);
      row.why.textContent = whyText(row.round);
    });
    verdictEl.dataset.verdict = result.verdict;
    verdictEl.textContent = t(`verdict.${result.verdict}`, { won: result.roundsWon, lost: result.roundsLost });
  };

  const stopMatch = (): void => {
    if (!running) return;
    running.cancelled = true;
    running = null;
    section.classList.remove("is-fighting");
    rows.forEach((row) => row.item.classList.remove("pending"));
    clearCallout(calloutEl);
    stage.reset();
  };

  const update = (): void => {
    stopMatch();
    result = judge(toRecord(days.today), toRecord(days.yesterday), target);
    renderResult();
    const state: SimulatorState = { today, yesterday: result.yesterday, todayRecord: result.today, target };
    listeners.forEach((listener) => listener(state));
  };

  fightButton.addEventListener("click", async () => {
    stopMatch();
    const cancel = new Cancel();
    running = cancel;
    section.classList.add("is-fighting");
    rows.forEach((row) => row.item.classList.add("pending"));
    section
      .querySelector(".ring-screen")
      ?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    await playMatch(
      { stage, callout: calloutEl, onRound: (index) => rows[index]?.item.classList.remove("pending") },
      result,
      cancel,
    );
    if (running === cancel) {
      running = null;
      section.classList.remove("is-fighting");
      rows.forEach((row) => row.item.classList.remove("pending"));
    }
  });

  shuffleButton.addEventListener("click", () => {
    const base = target ?? 2_000;
    for (const side of ["yesterday", "today"] as const) {
      days[side] = {
        kcal: Math.max(0, base + Math.round(((Math.random() - 0.5) * 1_400) / 10) * 10),
        noMeals: Math.random() < 0.1,
        focusMinutes: Math.round(Math.random() * 36) * 5,
        tasks: Math.floor(Math.random() * 8),
      };
      writeDay(side);
    }
    update();
  });

  onLanguageChange(() => {
    readProfile();
    (["yesterday", "today"] as const).forEach(writeDay);
    renderResult();
  });

  readProfile();
  update();

  return {
    onChange(listener) {
      listeners.add(listener);
      listener({ today, yesterday: result.yesterday, todayRecord: result.today, target });
    },
  };
}

// Streak -----------------------------------------------------------------------------------------

export function renderStreak(section: HTMLElement, state: SimulatorState): void {
  const week = section.querySelector<HTMLOListElement>(".week")!;
  const count = section.querySelector<HTMLElement>(".streak-days")!;
  const unit = section.querySelector<HTMLElement>(".streak-unit")!;
  const base = state.target ?? 2_000;
  const days: Record<IsoDate, { intakeKcal?: number; focusSeconds?: number; tasksCompleted?: number }> = {};
  HISTORY.forEach((day, index) => {
    const date = minusDays(state.today, HISTORY.length + 1 - index);
    days[date] = { intakeKcal: base + day.kcalOff, focusSeconds: day.focusMinutes * 60, tasksCompleted: day.tasks };
  });
  const add = (date: IsoDate, record: DailyRecord): void => {
    days[date] = {
      ...(record.intakeKcal === null ? {} : { intakeKcal: record.intakeKcal }),
      ...(record.focusSeconds > 0 ? { focusSeconds: record.focusSeconds } : {}),
      ...(record.tasksCompleted > 0 ? { tasksCompleted: record.tasksCompleted } : {}),
    };
  };
  add(minusDays(state.today, 1), state.yesterday);
  add(state.today, state.todayRecord);

  const board = calculateScoreboard(state.today, totalsFrom(days), state.target);
  count.textContent = String(board.streakDays);
  unit.textContent = t("streak.unit", { n: board.streakDays });

  const weekday = new Intl.DateTimeFormat(lang() === "ko" ? "ko-KR" : "en-US", { weekday: "short", timeZone: "UTC" });
  week.replaceChildren(
    ...board.recentDays.map((day, index) => {
      const item = document.createElement("li");
      item.className = "day";
      item.dataset.verdict = day.verdict;
      const isToday = index === board.recentDays.length - 1;
      if (isToday) item.classList.add("is-today");
      if (index >= board.recentDays.length - 2) item.classList.add("is-played");
      const name = document.createElement("span");
      name.className = "dow";
      name.textContent = isToday ? t("week.today") : weekday.format(new Date(`${day.date}T00:00:00Z`));
      const mark = document.createElement("span");
      mark.className = "mark";
      mark.textContent = t(`verdictShort.${day.verdict}`);
      mark.setAttribute("aria-label", t(`verdictLong.${day.verdict}`));
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = isToday ? t("week.live") : t(`verdictLong.${day.verdict}`);
      item.append(name, mark, sub);
      return item;
    }),
  );
}
