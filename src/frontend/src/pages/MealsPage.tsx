import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, UtensilsCrossed } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Meal } from "../backend.d";
import type { MealType } from "../backend.d";
import { MealFormModal } from "../components/MealFormModal";
import { useMeals } from "../hooks/useQueries";
import {
  MEAL_TYPES,
  MEAL_TYPE_COLORS,
  MEAL_TYPE_EMOJIS,
  MEAL_TYPE_LABELS,
} from "../utils/mealUtils";

const FILTER_ALL = "all";

export function MealsPage() {
  const { data: meals = [], isLoading } = useMeals();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<MealType | "all">(FILTER_ALL);

  const filteredMeals = meals.filter((m) => {
    const matchType = filterType === FILTER_ALL || m.mealType === filterType;
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      (m.description ?? "").toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const handleAddNew = () => {
    setEditingMeal(null);
    setModalOpen(true);
  };

  const handleEdit = (meal: Meal) => {
    setEditingMeal(meal);
    setModalOpen(true);
  };

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
  };

  return (
    <div className="px-4 pt-6 pb-24 space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="font-display text-2xl font-bold">My Meals</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {meals.length} saved {meals.length === 1 ? "meal" : "meals"}
          </p>
        </div>
        <Button
          onClick={handleAddNew}
          className="rounded-xl bg-primary text-primary-foreground font-semibold h-10 px-4 gap-1.5"
          data-ocid="meals.add.button"
        >
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search meals..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 rounded-xl"
          data-ocid="meals.search_input"
        />
      </motion.div>

      {/* Type filter tabs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.08 }}
        className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        style={{ scrollbarWidth: "none" }}
      >
        <button
          type="button"
          onClick={() => setFilterType(FILTER_ALL)}
          data-ocid="meals.filter.tab"
          className={`
            flex-shrink-0 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all
            ${
              filterType === FILTER_ALL
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-accent"
            }
          `}
        >
          All
        </button>
        {MEAL_TYPES.map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => setFilterType(type)}
            data-ocid={`meals.${type}.tab`}
            className={`
              flex-shrink-0 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all
              ${
                filterType === type
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }
            `}
          >
            {MEAL_TYPE_EMOJIS[type]} {MEAL_TYPE_LABELS[type]}
          </button>
        ))}
      </motion.div>

      {/* Meal list */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="meals.loading_state">
          {["b", "l", "s", "d"].map((k) => (
            <Skeleton key={k} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : filteredMeals.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
          data-ocid="meals.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <UtensilsCrossed className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="font-display font-bold text-base mb-1">
            {search || filterType !== FILTER_ALL
              ? "No meals found"
              : "No meals yet"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            {search || filterType !== FILTER_ALL
              ? "Try adjusting your search or filter."
              : "Start building your meal catalog! Add your go-to meals to schedule them quickly."}
          </p>
          {!search && filterType === FILTER_ALL && (
            <Button
              onClick={handleAddNew}
              className="mt-5 rounded-xl bg-primary text-primary-foreground font-semibold"
              data-ocid="meals.empty_state.add_button"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add your first meal
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          <AnimatePresence>
            {filteredMeals.map((meal, idx) => {
              const colorClass = MEAL_TYPE_COLORS[meal.mealType];
              const emoji = MEAL_TYPE_EMOJIS[meal.mealType];
              const typeLabel = MEAL_TYPE_LABELS[meal.mealType];

              return (
                <motion.button
                  key={meal.id.toString()}
                  variants={itemVariants}
                  layout
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleEdit(meal)}
                  data-ocid={`meals.item.${idx + 1}`}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl bg-card border border-border/60 shadow-xs hover:border-primary/30 hover:shadow-sm transition-all text-left"
                >
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-xl ${colorClass}`}
                  >
                    {emoji}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {meal.name}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {meal.description || typeLabel}
                    </div>
                  </div>

                  {/* Badge */}
                  <div
                    className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold ${colorClass}`}
                  >
                    {typeLabel}
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* FAB for mobile (alternative to header button) */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 25 }}
        whileTap={{ scale: 0.92 }}
        onClick={handleAddNew}
        data-ocid="meals.fab.button"
        className="
          fixed bottom-24 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground
          shadow-lg flex items-center justify-center z-20
          hover:scale-105 transition-transform
        "
        style={{ boxShadow: "0 4px 20px oklch(0.72 0.2 145 / 0.4)" }}
      >
        <Plus className="h-6 w-6" />
      </motion.button>

      <MealFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        meal={editingMeal}
      />
    </div>
  );
}
