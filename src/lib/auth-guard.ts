import { redirect } from "@tanstack/react-router";
import { auth } from "./firebase";

export async function requireAuth() {
  if (typeof window === "undefined") {
    // Skip auth check on the server for this prototype.
    // In a production app, use session cookies.
    return;
  }

  await auth.authStateReady();
  if (!auth.currentUser) {
    throw redirect({ to: "/onboarding" });
  }
}
