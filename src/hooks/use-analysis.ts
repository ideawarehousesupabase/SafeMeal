import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  subscribeToAnalysis,
  type AnalysisResult,
} from "@/lib/firebase-service";

export function useAnalysis() {
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToAnalysis(user.uid, (result) => {
      setAnalysis(result);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.uid]);

  return { analysis, loading };
}
