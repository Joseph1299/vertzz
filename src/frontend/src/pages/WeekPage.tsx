import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { MealType } from "../backend.d";
import { DayMealView } from "../components/DayMealView";
import { useMeals, useScheduleEntries } from "../hooks/useQueries";
import {
  DAY_NAMES_SHORT,
  MONTH_NAMES,
  getWeekDays,
  isSameDay,
} from "../utils/mealUtils";

export function WeekPage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date>(today);
  const [direction, setDirection] = useState(0);

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() + weekOffset * 7);
  const weekDays = getWeekDays(weekStart);

  const { data: entries = [], isLoading: entriesLoading } =
    useScheduleEntries();
  const { data: meals = [], isLoading: mealsLoading } = useMeals();

  const isLoading = entriesLoading || mealsLoading;

  const goToPrevWeek = () => {
    setDirection(-1);
    setWeekOffset((o) => o - 1);
  };

  const goToNextWeek = () => {
    setDirection(1);
    setWeekOffset((o) => o + 1);
  };

  // Build month/year label for current week
  const monthLabel = (() => {
    const firstMonth = MONTH_NAMES[weekDays[0].getMonth()];
    const lastMonth = MONTH_NAMES[weekDays[6].getMonth()];
    const year = weekDays[0].getFullYear();
    if (firstMonth === lastMonth) {
      return `${firstMonth} ${year}`;
    }
    return `${firstMonth} – ${lastMonth} ${year}`;
  })();

  // Count meals per day for dots
  const getMealCount = (date: Date) => {
    return entries.filter((e) => {
      const d = new Date(Number(e.date / 1_000_000n));
      return isSameDay(d, date);
    }).length;
  };

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
    }),
  };

  return (
    <div className="space-y-0">
      {/* Week header */}
      <div className="px-4 pt-6 pb-4 sticky top-0 bg-background z-10 border-b border-border/40">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl h-9 w-9"
            onClick={goToPrevWeek}
            data-ocid="week.prev.button"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <motion.span
            key={monthLabel}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-bold text-base"
          >
            {monthLabel}
          </motion.span>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl h-9 w-9"
            onClick={goToNextWeek}
            data-ocid="week.next.button"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Day picker */}
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={weekOffset}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="grid grid-cols-7 gap-1"
          >
            {weekDays.map((day, idx) => {
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, today);
              const mealCount = getMealCount(day);

              return (
                <button
                  type="button"
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(new Date(day))}
                  data-ocid={`week.day.item.${idx + 1}`}
                  className={`
                    flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl transition-all
                    ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-accent"
                    }
                  `}
                >
                  <span
                    className={`text-xs font-medium ${
                      isSelected
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    }`}
                  >
                    {DAY_NAMES_SHORT[idx]}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      isToday && !isSelected
                        ? "text-primary"
                        : isSelected
                          ? "text-primary-foreground"
                          : "text-foreground"
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  {/* Meal count dots */}
                  <div className="flex gap-0.5 h-2 items-center">
                    {["d1", "d2", "d3", "d4"]
                      .slice(0, Math.min(mealCount, 4))
                      .map((k) => (
                        <div
                          key={k}
                          className={`w-1 h-1 rounded-full ${
                            isSelected
                              ? "bg-primary-foreground/60"
                              : "bg-primary/60"
                          }`}
                        />
                      ))}
                    {mealCount === 0 && <div className="w-1 h-1" />}
                  </div>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Day meal slots */}
      <div className="px-4 pt-5 pb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDate.toISOString()}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                {isSameDay(selectedDate, today)
                  ? "Today"
                  : selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
              </h2>
              {isSameDay(selectedDate, today) && (
                <span className="text-xs font-semibold bg-primary/15 text-primary px-2.5 py-1 rounded-full">
                  Today
                </span>
              )}
            </div>

            <DayMealView
              date={selectedDate}
              entries={entries}
              meals={meals}
              isLoading={isLoading}
              data-ocid-prefix="week"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
