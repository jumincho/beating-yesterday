/**
 * Health numbers, ported line by line from core/health/HealthCalculator.kt.
 * General population estimates for motivation, not medical advice.
 */
import { yearOf, type IsoDate } from "./dates";

export type Sex = "MALE" | "FEMALE";

export type ActivityLevel = "SEDENTARY" | "LIGHT" | "MODERATE" | "ACTIVE" | "VERY_ACTIVE";

export type BmiCategory = "UNDERWEIGHT" | "NORMAL" | "OVERWEIGHT" | "OBESE";

/** Factor that scales the basal metabolic rate up to total daily energy expenditure. */
export const ACTIVITY_MULTIPLIER: Readonly<Record<ActivityLevel, number>> = {
  SEDENTARY: 1.2,
  LIGHT: 1.375,
  MODERATE: 1.55,
  ACTIVE: 1.725,
  VERY_ACTIVE: 1.9,
};

export const ACTIVITY_LEVELS = Object.keys(ACTIVITY_MULTIPLIER) as ActivityLevel[];

export interface UserProfile {
  sex: Sex;
  birthYear: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
}

export interface HealthMetrics {
  /** Body mass index rounded to one decimal place. */
  bmi: number;
  /** The category of the rounded BMI, so the number and the label always agree. */
  bmiCategory: BmiCategory;
  basalMetabolicRateKcal: number;
  totalDailyEnergyExpenditureKcal: number;
  /** The calorie goal the Diet round is judged against. */
  dailyTargetKcal: number;
}

/** Lower bounds of the Asia-Pacific BMI bands that the Korean Society for the Study of Obesity uses. */
export const BMI_NORMAL_FROM = 18.5;
export const BMI_OVERWEIGHT_FROM = 23;
export const BMI_OBESE_FROM = 25;

export const MIN_TARGET_KCAL: Readonly<Record<Sex, number>> = { MALE: 1_500, FEMALE: 1_200 };

export const CALORIE_ADJUSTMENT: Readonly<Record<BmiCategory, number>> = {
  UNDERWEIGHT: 300,
  NORMAL: 0,
  OVERWEIGHT: -300,
  OBESE: -500,
};

/** Kotlin's Double.roundToInt(): halves round up, as Math.round does. */
export function roundToInt(value: number): number {
  if (!Number.isFinite(value)) throw new RangeError(`Cannot round ${value}`);
  return Math.round(value);
}

export function bmiCategoryOf(bmi: number): BmiCategory {
  if (bmi < BMI_NORMAL_FROM) return "UNDERWEIGHT";
  if (bmi < BMI_OVERWEIGHT_FROM) return "NORMAL";
  if (bmi < BMI_OBESE_FROM) return "OVERWEIGHT";
  return "OBESE";
}

/** Body mass index in kg/m², unrounded. */
export function bmi(weightKg: number, heightCm: number): number {
  if (!(weightKg > 0)) throw new RangeError(`weightKg must be positive but was ${weightKg}`);
  if (!(heightCm > 0)) throw new RangeError(`heightCm must be positive but was ${heightCm}`);
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

/** Basal metabolic rate in kcal per day, Mifflin-St Jeor equation. */
export function basalMetabolicRate(sex: Sex, weightKg: number, heightCm: number, ageYears: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  return sex === "MALE" ? base + 5 : base - 161;
}

export function totalDailyEnergyExpenditure(bmr: number, activityLevel: ActivityLevel): number {
  return bmr * ACTIVITY_MULTIPLIER[activityLevel];
}

/** TDEE adjusted for the BMI category, never below the floor for the given sex. */
export function dailyCalorieTarget(tdee: number, category: BmiCategory, sex: Sex): number {
  const adjusted = roundToInt(tdee + CALORIE_ADJUSTMENT[category]);
  return Math.max(adjusted, MIN_TARGET_KCAL[sex]);
}

/** Age in whole years on a date, approximated as the difference between calendar years. */
export function ageOn(profile: Pick<UserProfile, "birthYear">, date: IsoDate): number {
  return yearOf(date) - profile.birthYear;
}

export function metricsFor(profile: UserProfile, date: IsoDate): HealthMetrics {
  const rounded = roundToInt(bmi(profile.weightKg, profile.heightCm) * 10) / 10;
  const category = bmiCategoryOf(rounded);
  const bmr = basalMetabolicRate(profile.sex, profile.weightKg, profile.heightCm, ageOn(profile, date));
  const tdee = totalDailyEnergyExpenditure(bmr, profile.activityLevel);
  return {
    bmi: rounded,
    bmiCategory: category,
    basalMetabolicRateKcal: roundToInt(bmr),
    totalDailyEnergyExpenditureKcal: roundToInt(tdee),
    dailyTargetKcal: dailyCalorieTarget(tdee, category, profile.sex),
  };
}
