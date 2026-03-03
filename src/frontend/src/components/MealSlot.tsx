import { Plus } from "lucide-react";
import { motion } from "motion/react";
import type { Meal, MealType, ScheduleEntry } from "../backend.d";
import {
  MEAL_TYPE_COLORS,
  MEAL_TYPE_EMOJIS,
  MEAL_TYPE_LABELS,
} from "../utils/mealUtils";

interface MealSlotProps {
  mealType: MealType;
  entry?: ScheduleEntry | null;
  meals: Meal[];
  onClick: () => void;
  "data-ocid"?: string;
}

export function MealSlot({
  mealType,
  entry,
  meals,
  onClick,
  "data-ocid": dataOcid,
}: MealSlotProps) {
  const label = MEAL_TYPE_LABELS[mealType];
  const emoji = MEAL_TYPE_EMOJIS[mealType];
  const colorClass = MEAL_TYPE_COLORS[mealType];

  const mealName =
    entry?.customMealName ||
    (entry?.mealId ? meals.find((m) => m.id === entry.mealId)?.name : null);

  const hasEntry = !!entry;

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      data-ocid={dataOcid}
      className={`
        w-full flex items-center gap-4 p-4 rounded-2xl border transition-all
        text-left cursor-pointer group
        ${
          hasEntry
            ? "bg-card border-border/60 shadow-xs hover:border-primary/40 hover:shadow-sm"
            : "bg-card/50 border-dashed border-border/80 hover:border-primary/60 hover:bg-card"
        }
      `}
    >
      {/* Meal type badge */}
      <div
        className={`
          w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0
          text-lg font-bold ${colorClass}
        `}
      >
        <span className="text-xl">{emoji}</span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        {hasEntry ? (
          <>
            <div className="font-semibold text-foreground truncate text-sm mt-0.5">
              {mealName || "Custom meal"}
            </div>
            {entry?.notes && (
              <div className="text-xs text-muted-foreground truncate mt-0.5">
                {entry.notes}
              </div>
            )}
          </>
        ) : (
          <div className="text-sm text-muted-foreground mt-0.5">
            Tap to add...
          </div>
        )}
      </div>

      {/* Action icon */}
      <div
        className={`
          flex-shrink-0 transition-all
          ${hasEntry ? "opacity-0 group-hover:opacity-100" : "opacity-40 group-hover:opacity-100"}
        `}
      >
        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
          <Plus className="h-4 w-4 text-primary" />
        </div>
      </div>
    </motion.button>
  );
}
