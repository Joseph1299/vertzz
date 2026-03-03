import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { MealType, ScheduleEntry } from "../backend.d";
import {
  useAddScheduleEntry,
  useDeleteScheduleEntry,
  useMeals,
  useUpdateScheduleEntry,
} from "../hooks/useQueries";
import {
  MEAL_TYPE_COLORS,
  MEAL_TYPE_EMOJIS,
  MEAL_TYPE_LABELS,
} from "../utils/mealUtils";

interface ScheduleEntryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: Date;
  mealType: MealType;
  entry?: ScheduleEntry | null;
}

const NO_MEAL_VALUE = "__none__";

export function ScheduleEntryModal({
  open,
  onOpenChange,
  date,
  mealType,
  entry,
}: ScheduleEntryModalProps) {
  const [selectedMealId, setSelectedMealId] = useState<string>(NO_MEAL_VALUE);
  const [customName, setCustomName] = useState("");
  const [notes, setNotes] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: meals = [] } = useMeals();
  const addEntry = useAddScheduleEntry();
  const updateEntry = useUpdateScheduleEntry();
  const deleteEntry = useDeleteScheduleEntry();

  const isEditing = !!entry;
  const isPending = addEntry.isPending || updateEntry.isPending;

  // Filter meals by the selected mealType for convenience
  const relevantMeals = meals.filter((m) => m.mealType === mealType);
  const otherMeals = meals.filter((m) => m.mealType !== mealType);

  useEffect(() => {
    if (open) {
      setShowDeleteConfirm(false);
      if (entry) {
        setSelectedMealId(
          entry.mealId ? entry.mealId.toString() : NO_MEAL_VALUE,
        );
        setCustomName(entry.customMealName ?? "");
        setNotes(entry.notes ?? "");
      } else {
        setSelectedMealId(NO_MEAL_VALUE);
        setCustomName("");
        setNotes("");
      }
    }
  }, [open, entry]);

  const isCustom = selectedMealId === NO_MEAL_VALUE;
  const canSubmit = isCustom ? customName.trim().length > 0 : true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const mealId = isCustom ? null : BigInt(selectedMealId);
    const customMealName = isCustom ? customName.trim() : null;

    if (isEditing && entry) {
      await updateEntry.mutateAsync({
        entryId: entry.id,
        date,
        mealType,
        mealId,
        customMealName,
        notes: notes.trim() || null,
      });
    } else {
      await addEntry.mutateAsync({
        date,
        mealType,
        mealId,
        customMealName,
        notes: notes.trim() || null,
      });
    }
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!entry) return;
    await deleteEntry.mutateAsync(entry.id);
    onOpenChange(false);
  };

  const colorClass = MEAL_TYPE_COLORS[mealType];
  const label = MEAL_TYPE_LABELS[mealType];
  const emoji = MEAL_TYPE_EMOJIS[mealType];

  const formattedDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-sm mx-auto rounded-2xl border-border/60 shadow-lg"
        data-ocid="entry_form.modal"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${colorClass}`}
            >
              {emoji} {label}
            </span>
          </div>
          <DialogTitle className="font-display text-lg text-muted-foreground font-normal">
            {formattedDate}
          </DialogTitle>
        </DialogHeader>

        {showDeleteConfirm ? (
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Remove this meal from your schedule?
            </p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={deleteEntry.isPending}
                data-ocid="entry_form.confirm_button"
              >
                {deleteEntry.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Remove
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
                data-ocid="entry_form.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">From my meals</Label>
              <Select value={selectedMealId} onValueChange={setSelectedMealId}>
                <SelectTrigger
                  className="rounded-xl"
                  data-ocid="entry_form.meal.select"
                >
                  <SelectValue placeholder="Pick a saved meal..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_MEAL_VALUE}>
                    ✏️ Type a custom name instead
                  </SelectItem>
                  {relevantMeals.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-xs text-muted-foreground font-medium">
                        {label} meals
                      </div>
                      {relevantMeals.map((m) => (
                        <SelectItem
                          key={m.id.toString()}
                          value={m.id.toString()}
                        >
                          {m.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                  {otherMeals.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-xs text-muted-foreground font-medium">
                        Other meals
                      </div>
                      {otherMeals.map((m) => (
                        <SelectItem
                          key={m.id.toString()}
                          value={m.id.toString()}
                        >
                          {MEAL_TYPE_EMOJIS[m.mealType]} {m.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            {isCustom && (
              <div className="space-y-1.5">
                <Label htmlFor="custom-name" className="text-sm font-medium">
                  Meal name
                </Label>
                <Input
                  id="custom-name"
                  placeholder="What are you having?"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required={isCustom}
                  className="rounded-xl"
                  data-ocid="entry_form.custom_name.input"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="entry-notes" className="text-sm font-medium">
                Notes{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="entry-notes"
                placeholder="Any reminders or details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl resize-none"
                rows={2}
                data-ocid="entry_form.notes.textarea"
              />
            </div>

            <DialogFooter className="flex-row gap-2 pt-2">
              {isEditing && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 mr-auto"
                  onClick={() => setShowDeleteConfirm(true)}
                  data-ocid="entry_form.delete_button"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                data-ocid="entry_form.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!canSubmit || isPending}
                className="flex-1 bg-primary text-primary-foreground rounded-xl font-semibold"
                data-ocid="entry_form.submit_button"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {isEditing ? "Save" : "Schedule"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
