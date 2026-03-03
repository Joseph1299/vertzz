import { motion } from "motion/react";
import { DayMealView } from "../components/DayMealView";
import { useMeals, useScheduleEntries } from "../hooks/useQueries";
import { MONTH_NAMES } from "../utils/mealUtils";

const today = new Date();
today.setHours(0, 0, 0, 0);

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function TodayPage() {
  const { data: entries = [], isLoading: entriesLoading } =
    useScheduleEntries();
  const { data: meals = [], isLoading: mealsLoading } = useMeals();

  const now = new Date();
  const dayName = DAY_NAMES[now.getDay()];
  const monthName = MONTH_NAMES[now.getMonth()];
  const dateNum = now.getDate();
  const year = now.getFullYear();

  const isLoading = entriesLoading || mealsLoading;

  // Determine greeting based on time of day
  const hour = now.getHours();
  let greeting = "Good morning";
  if (hour >= 12 && hour < 17) greeting = "Good afternoon";
  else if (hour >= 17) greeting = "Good evening";

  return (
    <div className="px-4 pt-6 pb-4 space-y-6">
      {/* Date header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-1"
      >
        <p className="text-sm font-medium text-muted-foreground">
          {greeting} 👋
        </p>
        <h1 className="font-display text-3xl font-bold text-foreground">
          {dayName}
        </h1>
        <p className="text-muted-foreground text-sm">
          {monthName} {dateNum}, {year}
        </p>
      </motion.div>

      {/* Progress summary */}
      {!isLoading && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="bg-primary/10 rounded-2xl p-4 flex items-center justify-between"
        >
          <div>
            <div className="font-display font-bold text-2xl text-primary">
              {
                ["breakfast", "lunch", "snack", "dinner"].filter((type) =>
                  entries.some(
                    (e) =>
                      e.mealType === type &&
                      (() => {
                        const d = new Date(Number(e.date / 1_000_000n));
                        return (
                          d.getFullYear() === now.getFullYear() &&
                          d.getMonth() === now.getMonth() &&
                          d.getDate() === now.getDate()
                        );
                      })(),
                  ),
                ).length
              }
              <span className="text-muted-foreground font-normal text-base">
                {" "}
                / 4
              </span>
            </div>
            <div className="text-sm text-muted-foreground mt-0.5">
              meals planned today
            </div>
          </div>
          <div className="text-3xl">🥗</div>
        </motion.div>
      )}

      {/* Meal slots */}
      <div>
        <h2 className="font-display text-lg font-bold mb-3 text-foreground">
          Today's meals
        </h2>
        <DayMealView
          date={today}
          entries={entries}
          meals={meals}
          isLoading={isLoading}
          data-ocid-prefix="today"
        />
      </div>
    </div>
  );
}
