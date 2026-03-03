import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { useState } from "react";
import type { Meal, MealType, ScheduleEntry } from "../backend.d";
import { MEAL_TYPES, isSameDay } from "../utils/mealUtils";
import { MealSlot } from "./MealSlot";
import { ScheduleEntryModal } from "./ScheduleEntryModal";

interface DayMealViewProps {
  date: Date;
  entries: ScheduleEntry[];
  meals: Meal[];
  isLoading?: boolean;
  "data-ocid-prefix"?: string;
}

const SLOT_OCID: Record<string, string> = {
  breakfast: "today.breakfast.button",
  lunch: "today.lunch.button",
  snack: "today.snack.button",
  dinner: "today.dinner.button",
};

export function DayMealView({
  date,
  entries,
  meals,
  isLoading,
  "data-ocid-prefix": prefix,
}: DayMealViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeMealType, setActiveMealType] = useState<MealType | null>(null);
  const [activeEntry, setActiveEntry] = useState<ScheduleEntry | null>(null);

  const dayEntries = entries.filter((e) =>
    isSameDay(new Date(Number(e.date / 1_000_000n)), date),
  );

  const getEntry = (mealType: MealType) =>
    dayEntries.find((e) => e.mealType === mealType) ?? null;

  const handleSlotClick = (mealType: MealType) => {
    setActiveMealType(mealType);
    setActiveEntry(getEntry(mealType));
    setModalOpen(true);
  };

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.07 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  if (isLoading) {
    return (
      <div className="space-y-3" data-ocid="today.loading_state">
        {MEAL_TYPES.map((type) => (
          <Skeleton key={type} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <>
      <motion.div
        className="space-y-3"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {MEAL_TYPES.map((mealType) => (
          <motion.div key={mealType} variants={itemVariants}>
            <MealSlot
              mealType={mealType}
              entry={getEntry(mealType)}
              meals={meals}
              onClick={() => handleSlotClick(mealType)}
              data-ocid={
                prefix ? `${prefix}.${mealType}.button` : SLOT_OCID[mealType]
              }
            />
          </motion.div>
        ))}
      </motion.div>

      {activeMealType && (
        <ScheduleEntryModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          date={date}
          mealType={activeMealType}
          entry={activeEntry}
        />
      )}
    </>
  );
}
