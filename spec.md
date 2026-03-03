# Vertzz - Student Meal Scheduling App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- A mobile-first meal scheduling app for students called "Vertzz"
- Weekly meal planner: students can plan breakfast, lunch, and dinner for each day of the week
- Meal suggestion/catalog: a list of common student-friendly meals to pick from or add custom ones
- Meal scheduling view: a calendar-style weekly grid showing planned meals per day/slot
- Add/edit/delete meals from the schedule
- Simple meal creation: name, optional notes, meal type (breakfast/lunch/dinner/snack)
- Dashboard with today's meals highlighted
- Meal prep reminders/notes per meal entry
- Persistent storage of meal schedule and meal catalog in the backend

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko):
   - Data types: `Meal` (id, name, notes, mealType), `ScheduleEntry` (id, date, mealType, mealId, customName, notes)
   - CRUD for meal catalog (addMeal, getMeals, updateMeal, deleteMeal)
   - CRUD for schedule entries (addScheduleEntry, getScheduleEntries, updateScheduleEntry, deleteScheduleEntry)
   - Query schedule entries by week (getEntriesForWeek)

2. Frontend (React + TypeScript):
   - Mobile-first layout with bottom navigation
   - Home/Today screen: shows today's planned meals (breakfast, lunch, dinner, snack slots)
   - Weekly Planner screen: 7-day grid with meal slots, tap to add/edit
   - Meals catalog screen: browse and manage saved meals
   - Add/Edit meal modal: form for meal name, type, notes
   - Add/Edit schedule entry modal: pick meal from catalog or type custom, select meal slot
   - Clean, modern mobile UI feel
