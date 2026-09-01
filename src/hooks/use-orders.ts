import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  subscribeToOrders,
  addOrder as addOrderService,
  type Order,
} from "@/lib/firebase-service";

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToOrders(user.uid, (newOrders) => {
      setOrders(newOrders);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.uid]);

  const addOrder = async (order: Omit<Order, "id">) => {
    if (!user) throw new Error("Not authenticated");
    return addOrderService(user.uid, order);
  };

  return { orders, loading, error, addOrder };
}
