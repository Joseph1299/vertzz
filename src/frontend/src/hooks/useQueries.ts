import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Meal, MealType, ScheduleEntry, Time } from "../backend.d";
import { useActor } from "./useActor";

// ── Helpers ──────────────────────────────────────────────────────────────────
export function dateToTime(date: Date): Time {
  return BigInt(date.getTime()) * 1_000_000n;
}

export function timeToDate(time: Time): Date {
  return new Date(Number(time / 1_000_000n));
}

// ── Meals ─────────────────────────────────────────────────────────────────────
export function useMeals() {
  const { actor, isFetching } = useActor();
  return useQuery<Meal[]>({
    queryKey: ["meals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMeals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddMeal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      description,
      mealType,
    }: {
      name: string;
      description: string | null;
      mealType: MealType;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addMeal(name, description, mealType);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meals"] });
      toast.success("Meal saved!");
    },
    onError: () => toast.error("Failed to save meal."),
  });
}

export function useUpdateMeal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      mealId,
      name,
      description,
      mealType,
    }: {
      mealId: bigint;
      name: string;
      description: string | null;
      mealType: MealType;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateMeal(mealId, name, description, mealType);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meals"] });
      toast.success("Meal updated!");
    },
    onError: () => toast.error("Failed to update meal."),
  });
}

export function useDeleteMeal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (mealId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteMeal(mealId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meals"] });
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Meal deleted.");
    },
    onError: () => toast.error("Failed to delete meal."),
  });
}

// ── Schedule Entries ──────────────────────────────────────────────────────────
export function useScheduleEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<ScheduleEntry[]>({
    queryKey: ["schedule"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getScheduleEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useScheduleEntriesByRange(startDate: Date, endDate: Date) {
  const { actor, isFetching } = useActor();
  return useQuery<ScheduleEntry[]>({
    queryKey: [
      "schedule",
      "range",
      startDate.toISOString(),
      endDate.toISOString(),
    ],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getScheduleEntriesByDateRange(
        dateToTime(startDate),
        dateToTime(endDate),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddScheduleEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      date,
      mealType,
      mealId,
      customMealName,
      notes,
    }: {
      date: Date;
      mealType: MealType;
      mealId: bigint | null;
      customMealName: string | null;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addScheduleEntry(
        dateToTime(date),
        mealType,
        mealId,
        customMealName,
        notes,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Meal scheduled!");
    },
    onError: () => toast.error("Failed to schedule meal."),
  });
}

export function useUpdateScheduleEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      entryId,
      date,
      mealType,
      mealId,
      customMealName,
      notes,
    }: {
      entryId: bigint;
      date: Date;
      mealType: MealType;
      mealId: bigint | null;
      customMealName: string | null;
      notes: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateScheduleEntry(
        entryId,
        dateToTime(date),
        mealType,
        mealId,
        customMealName,
        notes,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Entry updated!");
    },
    onError: () => toast.error("Failed to update entry."),
  });
}

export function useDeleteScheduleEntry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (entryId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteScheduleEntry(entryId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["schedule"] });
      toast.success("Entry removed.");
    },
    onError: () => toast.error("Failed to remove entry."),
  });
}
