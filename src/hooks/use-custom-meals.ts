import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  subscribeToCustomMeals,
  addCustomMeal as addCustomMealService,
  deleteCustomMeal as deleteCustomMealService,
  type CustomMeal,
} from "@/lib/firebase-service";

export function useCustomMeals() {
  const { user } = useAuth();
  const [customMeals, setCustomMeals] = useState<CustomMeal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToCustomMeals(user.uid, (meals) => {
      setCustomMeals(meals);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.uid]);

  const addCustomMeal = async (
    meal: Omit<CustomMeal, "id" | "createdAt" | "userId">
  ) => {
    if (!user) throw new Error("Not authenticated");
    return addCustomMealService(user.uid, meal);
  };

  const deleteCustomMeal = async (mealId: string) => {
    if (!user) throw new Error("Not authenticated");
    return deleteCustomMealService(user.uid, mealId);
  };

  return { customMeals, loading, addCustomMeal, deleteCustomMeal };
}
