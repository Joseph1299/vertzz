import { MealType } from "../backend.d";

export const MEAL_TYPES = [
  MealType.breakfast,
  MealType.lunch,
  MealType.snack,
  MealType.dinner,
] as const;

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  [MealType.breakfast]: "Breakfast",
  [MealType.lunch]: "Lunch",
  [MealType.snack]: "Snack",
  [MealType.dinner]: "Dinner",
};

export const MEAL_TYPE_EMOJIS: Record<MealType, string> = {
  [MealType.breakfast]: "☀️",
  [MealType.lunch]: "🌿",
  [MealType.snack]: "🍊",
  [MealType.dinner]: "🌙",
};

export const MEAL_TYPE_COLORS: Record<MealType, string> = {
  [MealType.breakfast]: "meal-breakfast",
  [MealType.lunch]: "meal-lunch",
  [MealType.snack]: "meal-snack",
  [MealType.dinner]: "meal-dinner",
};

export const MEAL_TYPE_DOT_COLORS: Record<MealType, string> = {
  [MealType.breakfast]: "meal-dot-breakfast",
  [MealType.lunch]: "meal-dot-lunch",
  [MealType.snack]: "meal-dot-snack",
  [MealType.dinner]: "meal-dot-dinner",
};

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function getWeekDays(referenceDate: Date): Date[] {
  const start = new Date(referenceDate);
  const day = start.getDay(); // 0 = Sunday
  const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday start
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export const DAY_NAMES_SHORT = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
