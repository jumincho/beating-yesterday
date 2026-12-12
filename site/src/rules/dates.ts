/**
 * Calendar dates as ISO strings ("2026-12-11"), the same local dates the app keeps in
 * java.time.LocalDate. Arithmetic runs on whole days in UTC, so a time zone can never shift a day.
 */
export type IsoDate = string;

const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Days since 1970-01-01 for an ISO date. */
export function toEpochDay(date: IsoDate): number {
  const match = ISO_DATE.exec(date);
  if (!match) throw new RangeError(`Not an ISO date: ${date}`);
  const [, year, month, day] = match;
  return Math.round(Date.UTC(Number(year), Number(month) - 1, Number(day)) / DAY_MS);
}

/** The ISO date of a day counted from 1970-01-01. */
export function fromEpochDay(epochDay: number): IsoDate {
  return new Date(epochDay * DAY_MS).toISOString().slice(0, 10);
}

/** The date [days] days before [date]. */
export function minusDays(date: IsoDate, days: number): IsoDate {
  return fromEpochDay(toEpochDay(date) - days);
}

/** The calendar year of [date]. */
export function yearOf(date: IsoDate): number {
  return Number(date.slice(0, 4));
}

/** Today's date on this device, in its own time zone. */
export function localToday(now: Date = new Date()): IsoDate {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
