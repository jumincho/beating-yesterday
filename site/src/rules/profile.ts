/**
 * Profile form validation, ported from core/profile/ProfileValidator.kt and
 * core/validation/FieldError.kt.
 */
import { yearOf, type IsoDate } from "./dates";
import type { ActivityLevel, Sex, UserProfile } from "./health";

export const NAME_MAX_LENGTH = 30;
export const MIN_AGE = 14;
export const MAX_AGE = 100;
export const MIN_HEIGHT_CM = 100;
export const MAX_HEIGHT_CM = 250;
export const MIN_WEIGHT_KG = 30;
export const MAX_WEIGHT_KG = 300;

export type ProfileField = "NAME" | "SEX" | "BIRTH_YEAR" | "HEIGHT" | "WEIGHT" | "ACTIVITY_LEVEL";

export type FieldError =
  | { type: "Required" }
  | { type: "NotANumber" }
  | { type: "TooLong"; maxLength: number }
  | { type: "OutOfRange"; min: number; max: number };

/** Raw form input exactly as typed. */
export interface ProfileDraft {
  name: string;
  sex: Sex | null;
  birthYear: string;
  heightCm: string;
  weightKg: string;
  activityLevel: ActivityLevel | null;
}

export type ProfileValidationResult =
  | { valid: true; profile: UserProfile & { name: string } }
  | { valid: false; errors: Partial<Record<ProfileField, FieldError>> };

/** The decimal forms Kotlin's String.toDoubleOrNull() reads, including the optional d or f suffix. */
const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[dDfF]?$/;
const INTEGER = /^[+-]?\d+$/;

/** Parses user-typed decimals, accepting either "." or "," as the separator. */
export function toDecimalOrNull(text: string): number | null {
  const normalized = text.trim().replaceAll(",", ".");
  if (!DECIMAL.test(normalized)) return null;
  const value = Number(normalized.replace(/[dDfF]$/, ""));
  return Number.isFinite(value) ? value : null;
}

function toIntOrNull(text: string): number | null {
  const trimmed = text.trim();
  if (!INTEGER.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && Math.abs(value) <= 2_147_483_647 ? value : null;
}

/** Kotlin's String.length counts UTF-16 code units, exactly like JavaScript. */
function textError(text: string, maxLength: number): FieldError | null {
  if (text.length === 0) return { type: "Required" };
  if (text.length > maxLength) return { type: "TooLong", maxLength };
  return null;
}

/** Kotlin's isBlank(): empty or only whitespace. */
function isBlank(text: string): boolean {
  return text.trim().length === 0;
}

function numberError(text: string, value: number | null, min: number, max: number): FieldError | null {
  if (isBlank(text)) return { type: "Required" };
  if (value === null) return { type: "NotANumber" };
  if (value < min || value > max) return { type: "OutOfRange", min, max };
  return null;
}

export function validateProfile(draft: ProfileDraft, today: IsoDate): ProfileValidationResult {
  const name = draft.name.trim();
  const birthYear = toIntOrNull(draft.birthYear);
  const heightCm = toDecimalOrNull(draft.heightCm);
  const weightKg = toDecimalOrNull(draft.weightKg);
  const year = yearOf(today);

  const errors: Partial<Record<ProfileField, FieldError>> = {};
  const nameError = textError(name, NAME_MAX_LENGTH);
  if (nameError) errors.NAME = nameError;
  if (draft.sex === null) errors.SEX = { type: "Required" };
  const birthYearError = numberError(draft.birthYear, birthYear, year - MAX_AGE, year - MIN_AGE);
  if (birthYearError) errors.BIRTH_YEAR = birthYearError;
  const heightError = numberError(draft.heightCm, heightCm, MIN_HEIGHT_CM, MAX_HEIGHT_CM);
  if (heightError) errors.HEIGHT = heightError;
  const weightError = numberError(draft.weightKg, weightKg, MIN_WEIGHT_KG, MAX_WEIGHT_KG);
  if (weightError) errors.WEIGHT = weightError;
  if (draft.activityLevel === null) errors.ACTIVITY_LEVEL = { type: "Required" };

  if (
    Object.keys(errors).length === 0 &&
    draft.sex !== null &&
    birthYear !== null &&
    heightCm !== null &&
    weightKg !== null &&
    draft.activityLevel !== null
  ) {
    return {
      valid: true,
      profile: { name, sex: draft.sex, birthYear, heightCm, weightKg, activityLevel: draft.activityLevel },
    };
  }
  return { valid: false, errors };
}
