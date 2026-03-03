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
import type { Meal, MealType } from "../backend.d";
import { useAddMeal, useDeleteMeal, useUpdateMeal } from "../hooks/useQueries";
import {
  MEAL_TYPES,
  MEAL_TYPE_EMOJIS,
  MEAL_TYPE_LABELS,
} from "../utils/mealUtils";

interface MealFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meal?: Meal | null;
}

export function MealFormModal({
  open,
  onOpenChange,
  meal,
}: MealFormModalProps) {
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState<MealType>("breakfast" as MealType);
  const [description, setDescription] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const addMeal = useAddMeal();
  const updateMeal = useUpdateMeal();
  const deleteMeal = useDeleteMeal();

  const isEditing = !!meal;
  const isPending = addMeal.isPending || updateMeal.isPending;

  useEffect(() => {
    if (open) {
      setName(meal?.name ?? "");
      setMealType(meal?.mealType ?? ("breakfast" as MealType));
      setDescription(meal?.description ?? "");
      setShowDeleteConfirm(false);
    }
  }, [open, meal]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isEditing && meal) {
      await updateMeal.mutateAsync({
        mealId: meal.id,
        name: name.trim(),
        description: description.trim() || null,
        mealType,
      });
    } else {
      await addMeal.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        mealType,
      });
    }
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (!meal) return;
    await deleteMeal.mutateAsync(meal.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-sm mx-auto rounded-2xl border-border/60 shadow-lg"
        data-ocid="meal_form.modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEditing ? "Edit Meal" : "New Meal"}
          </DialogTitle>
        </DialogHeader>

        {showDeleteConfirm ? (
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground">
              Delete <strong>{meal?.name}</strong>? This won't affect existing
              schedule entries.
            </p>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={deleteMeal.isPending}
                data-ocid="meal_form.confirm_button"
              >
                {deleteMeal.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Delete
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowDeleteConfirm(false)}
                data-ocid="meal_form.cancel_button"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="meal-name" className="text-sm font-medium">
                Meal name
              </Label>
              <Input
                id="meal-name"
                placeholder="e.g. Avocado Toast"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="rounded-xl"
                data-ocid="meal_form.name.input"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Meal type</Label>
              <Select
                value={mealType}
                onValueChange={(v) => setMealType(v as MealType)}
              >
                <SelectTrigger
                  className="rounded-xl"
                  data-ocid="meal_form.type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEAL_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {MEAL_TYPE_EMOJIS[type]} {MEAL_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="meal-desc" className="text-sm font-medium">
                Description{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="meal-desc"
                placeholder="Any notes about ingredients or prep..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
                data-ocid="meal_form.description.textarea"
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
                  data-ocid="meal_form.delete_button"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                data-ocid="meal_form.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!name.trim() || isPending}
                className="flex-1 bg-primary text-primary-foreground rounded-xl font-semibold"
                data-ocid="meal_form.submit_button"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                {isEditing ? "Save" : "Add Meal"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
