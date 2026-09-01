import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  subscribeToLegs,
  addLeg as addLegService,
  deleteLeg as deleteLegService,
  generateLegAddedMessage,
  type ItineraryLeg,
} from "@/lib/firebase-service";

export function useItinerary() {
  const { user } = useAuth();
  const [legs, setLegs] = useState<ItineraryLeg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToLegs(user.uid, (newLegs) => {
      setLegs(newLegs);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.uid]);

  const addLeg = async (leg: Omit<ItineraryLeg, "id" | "createdAt">) => {
    if (!user) throw new Error("Not authenticated");
    const id = await addLegService(user.uid, leg);
    // Generate a system message
    try {
      await generateLegAddedMessage(user.uid, leg.type, leg.title);
    } catch (_) {
      // Non-critical — don't fail the whole operation
    }
    return id;
  };

  const deleteLeg = async (legId: string) => {
    if (!user) throw new Error("Not authenticated");
    await deleteLegService(user.uid, legId);
  };

  return { legs, loading, error, addLeg, deleteLeg };
}
