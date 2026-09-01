/**
 * cart-context.tsx
 * ─────────────────
 * Session-scoped cart (no Firebase — cleared on tab close).
 * Orders only persist once user confirms at checkout.
 */

import { createContext, useContext, useState, ReactNode } from "react";
import type { MatchedMeal } from "./firebase-service";

export interface CartItem {
  meal: MatchedMeal;
  legId?: string;
  deliveryVenue: string;
  deliveryTime: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (mealId: number) => void;
  clearCart: () => void;
  totalPrice: number;
}

const CartContext = createContext<CartContextType>({
  items: [],
  addItem: () => {},
  removeItem: () => {},
  clearCart: () => {},
  totalPrice: 0,
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (item: CartItem) => {
    setItems((prev) => {
      // Replace if same meal already in cart
      const exists = prev.find((i) => i.meal.id === item.meal.id);
      if (exists) return prev.map((i) => (i.meal.id === item.meal.id ? item : i));
      return [...prev, item];
    });
  };

  const removeItem = (mealId: number) => {
    setItems((prev) => prev.filter((i) => i.meal.id !== mealId));
  };

  const clearCart = () => setItems([]);

  const totalPrice = items.reduce(
    (acc, i) => acc + parseInt(i.meal.price.replace("$", "")),
    0
  );

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
