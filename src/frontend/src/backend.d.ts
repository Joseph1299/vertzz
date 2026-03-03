import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Meal {
    id: bigint;
    name: string;
    description?: string;
    mealType: MealType;
}
export type Time = bigint;
export interface UserProfile {
    name: string;
}
export interface ScheduleEntry {
    id: bigint;
    customMealName?: string;
    date: Time;
    notes?: string;
    mealType: MealType;
    mealId?: bigint;
}
export enum MealType {
    breakfast = "breakfast",
    lunch = "lunch",
    snack = "snack",
    dinner = "dinner"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMeal(name: string, description: string | null, mealType: MealType): Promise<bigint>;
    addScheduleEntry(date: Time, mealType: MealType, mealId: bigint | null, customMealName: string | null, notes: string | null): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMeal(mealId: bigint): Promise<void>;
    deleteScheduleEntry(entryId: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMeals(): Promise<Array<Meal>>;
    getScheduleEntries(): Promise<Array<ScheduleEntry>>;
    getScheduleEntriesByDateRange(startDate: Time, endDate: Time): Promise<Array<ScheduleEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateMeal(mealId: bigint, name: string, description: string | null, mealType: MealType): Promise<void>;
    updateScheduleEntry(entryId: bigint, date: Time, mealType: MealType, mealId: bigint | null, customMealName: string | null, notes: string | null): Promise<void>;
}
