import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { getUserProfile, saveUserProfile, type UserProfile } from "@/lib/firebase-service";

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getUserProfile(user.uid)
      .then((p) => {
        setProfile(p);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message ?? "Failed to load profile");
        setLoading(false);
      });
  }, [user?.uid]);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    await saveUserProfile(user.uid, updates);
    setProfile((prev) => (prev ? { ...prev, ...updates } : null));
  };

  return { profile, loading, error, updateProfile };
}
