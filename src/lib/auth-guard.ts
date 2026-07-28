import { redirect } from "@tanstack/react-router";
import { auth } from "./firebase";

export async function requireAuth() {
  await auth.authStateReady();
  if (!auth.currentUser) {
    throw redirect({ to: "/onboarding" });
  }
}
