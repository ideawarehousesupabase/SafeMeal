import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Loader2, ShieldCheck, Database, Map, UserCircle,
  CheckCircle2, Sparkles, Plane, Hotel, Train,
  ArrowRight, AlertTriangle, Utensils, Activity,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getUserProfile, getLegs, getOrders, saveAnalysis } from "@/lib/firebase-service";
import { processUserData } from "@/lib/meal-engine";
import { useItinerary } from "@/hooks/use-itinerary";
import { useUserProfile } from "@/hooks/use-user-profile";
import { toast } from "sonner";
import { AppLayout } from "@/components/app-layout";

export const Route = createFileRoute("/ai-analysis")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "AI Match Engine — SafeMeal" },
      { name: "description", content: "Analyze your itinerary for personalized safe meal placement." },
    ],
  }),
  component: AIAnalysisPage,
});

const STEPS = [
  { id: 1, text: "Scanning dietary profile & allergy severity...", icon: UserCircle },
  { id: 2, text: "Mapping travel itinerary nodes...", icon: Map },
  { id: 3, text: "Querying certified partner kitchens...", icon: Database },
  { id: 4, text: "Cross-referencing delivery logistics...", icon: Loader2 },
  { id: 5, text: "Generating 100% safe meal timeline.", icon: ShieldCheck },
];

const LEG_ICONS: Record<string, any> = { flight: Plane, hotel: Hotel, train: Train };

type Phase = "ready" | "running" | "done";

function AIAnalysisPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const { legs, loading: legsLoading } = useItinerary();

  const [phase, setPhase] = useState<Phase>("ready");
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // ── Start the analysis when user clicks the button ──
  function startAnalysis() {
    if (legs.length === 0) {
      toast.error("Add at least one itinerary leg before running the analysis.");
      return;
    }
    setPhase("running");
    setCurrentStep(1);
  }

  // ── Step ticker — only runs while phase === "running" ──
  useEffect(() => {
    if (phase !== "running") return;

    let step = currentStep;
    let cancelled = false;

    const interval = setInterval(() => {
      step++;
      if (!cancelled) setCurrentStep(step);

      if (step > STEPS.length) {
        clearInterval(interval);
        if (user) {
          runAnalysis(user.uid).then(() => {
            if (!cancelled) {
              setPhase("done");
              setTimeout(() => navigate({ to: "/meals" }), 1200);
            }
          });
        }
      }
    }, 1100);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [phase]);

  async function runAnalysis(uid: string) {
    try {
      const [userProfile, userLegs, orders] = await Promise.all([
        getUserProfile(uid),
        getLegs(uid),
        getOrders(uid),
      ]);
      if (!userProfile) return;
      const result = processUserData(uid, userProfile, userLegs, orders.length);
      await saveAnalysis(uid, result);
    } catch (e: any) {
      console.error("Analysis failed:", e);
      setError(e.message ?? "Analysis failed");
      toast.error("Analysis encountered an issue — proceeding with available data.");
    }
  }

  // ─────────────────────────────────────────────────────
  //  PHASE: RUNNING
  // ─────────────────────────────────────────────────────
  if (phase === "running" || phase === "done") {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background rings */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--color-primary),0.08),transparent_70%)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/10 rounded-full animate-[spin_60s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-accent/10 rounded-full animate-[spin_40s_linear_infinite_reverse]" />

        <div className="relative z-10 w-full max-w-lg">
          <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4">
            <div className="relative inline-flex mb-6">
              <div className="absolute inset-0 bg-primary rounded-full blur-xl opacity-20 animate-pulse" />
              <div className="size-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-elegant relative z-10">
                {phase === "done"
                  ? <CheckCircle2 className="size-10 text-emerald-500" />
                  : <ShieldCheck className="size-10 text-primary animate-pulse" />
                }
              </div>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              {phase === "done" ? "Analysis Complete!" : "Processing Itinerary"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {error
                ? "Analysis encountered an issue — proceeding with available data."
                : phase === "done"
                ? "Redirecting to your personalised meal plan..."
                : "Our engine is constructing your personalized safety timeline."}
            </p>
          </div>

          <div className="bg-card/50 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-sm">
            <div className="space-y-6">
              {STEPS.map((s) => {
                const isActive = s.id === currentStep;
                const isCompleted = s.id < currentStep;
                const Icon = isCompleted ? CheckCircle2 : s.icon;

                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-4 transition-all duration-500 ${
                      isActive ? "opacity-100 translate-x-2" :
                      isCompleted ? "opacity-60" : "opacity-25"
                    }`}
                  >
                    <div className={`
                      size-10 rounded-full flex items-center justify-center shrink-0 transition-colors
                      ${isActive ? "bg-primary text-primary-foreground shadow-glow" :
                        isCompleted ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" :
                        "bg-secondary text-muted-foreground border border-border"}
                    `}>
                      <Icon className={`size-5 ${isActive && s.icon === Loader2 ? "animate-spin" : ""}`} />
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                        {s.text}
                      </p>
                      {isActive && (
                        <div className="h-1 mt-2 w-full bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-primary animate-pulse w-full" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────
  //  PHASE: READY  (pre-analysis interface)
  // ─────────────────────────────────────────────────────
  const loading = profileLoading || legsLoading;
  const canRun = legs.length > 0 && !!profile;

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-6 py-12 space-y-10">

        {/* Hero */}
        <div className="text-center animate-in fade-in slide-in-from-bottom-4">
          <div className="relative inline-flex mb-6">
            <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl" />
            <div className="relative size-20 rounded-2xl bg-gradient-to-br from-primary to-accent grid place-items-center shadow-elegant">
              <Sparkles className="size-9 text-primary-foreground" />
            </div>
          </div>
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-foreground">
            AI Match Engine
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Our rule engine scans your dietary profile and travel legs to generate a personalised,
            100% allergen-safe meal plan with match scores.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-8">

            {/* Left — Profile + Legs summary */}
            <div className="space-y-6">

              {/* Dietary profile card */}
              <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="size-10 rounded-xl bg-primary/10 grid place-items-center">
                    <UserCircle className="size-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-xl">Your Safety Profile</h2>
                    <p className="text-xs text-muted-foreground">Used as the base for all meal scoring</p>
                  </div>
                </div>

                {profile ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-secondary/50 border border-border">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Diet</p>
                        <p className="font-bold text-foreground">{profile.dietaryPreference || "None"}</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-secondary/50 border border-border">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Severity</p>
                        <p className="font-bold text-foreground">{profile.allergySeverity || "Not set"}</p>
                      </div>
                    </div>

                    {profile.allergies?.length > 0 ? (
                      <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2">
                          <AlertTriangle className="size-3.5" /> Allergen Blocks
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {profile.allergies.map((a) => (
                            <span key={a} className="text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-full uppercase tracking-wider">
                              No {a}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
                        <p className="text-sm font-semibold text-emerald-500 flex items-center gap-2">
                          <CheckCircle2 className="size-4" /> No allergen restrictions
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground">No profile found.</p>
                    <a href="/settings" className="text-xs font-bold text-primary hover:underline mt-1 block">Set up profile →</a>
                  </div>
                )}
              </div>

              {/* Itinerary summary */}
              <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="size-10 rounded-xl bg-accent/10 grid place-items-center">
                    <Map className="size-5 text-accent" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-xl">Travel Itinerary</h2>
                    <p className="text-xs text-muted-foreground">{legs.length} leg{legs.length !== 1 ? "s" : ""} detected</p>
                  </div>
                </div>

                {legs.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-3">No legs added yet.</p>
                    <a
                      href="/itinerary"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-sm font-bold text-foreground hover:bg-secondary/80 border border-border transition-colors"
                    >
                      <Plane className="size-4" /> Build Itinerary
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {legs.map((leg) => {
                      const Icon = LEG_ICONS[leg.type] ?? Plane;
                      return (
                        <div key={leg.id} className="flex items-center gap-3 p-3 rounded-2xl bg-secondary/50 border border-border">
                          <div className="size-9 rounded-xl bg-primary/10 grid place-items-center text-primary shrink-0">
                            <Icon className="size-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-foreground truncate">{leg.title}</p>
                            <p className="text-xs text-muted-foreground">{leg.from} → {leg.to} · {leg.departDate}</p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-1 rounded-md">{leg.type}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right — Engine info + Launch button */}
            <div className="space-y-6">

              {/* What the engine does */}
              <div className="rounded-3xl border border-border bg-card p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="size-10 rounded-xl bg-emerald-500/10 grid place-items-center">
                    <Activity className="size-5 text-emerald-500" />
                  </div>
                  <h2 className="font-display font-extrabold text-xl">What Gets Analysed</h2>
                </div>
                <div className="space-y-4">
                  {[
                    { step: "01", title: "Allergen Blocking", desc: "Every meal is cross-checked against your restrictions with zero-tolerance rules." },
                    { step: "02", title: "Dietary Scoring", desc: "Meals matching your preference (Vegan, Halal, Kosher etc.) get boosted scores." },
                    { step: "03", title: "Kitchen Verification", desc: "Only BRCGS/HACCP certified kitchens are included in the match pool." },
                    { step: "04", title: "Travel Scheduling", desc: "One safe meal per itinerary leg, timed to your departure." },
                    { step: "05", title: "Safety Score", desc: "Your personal safety rating (0–100%) based on match quality." },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-4 p-4 rounded-2xl bg-secondary/40 border border-border hover:bg-secondary/70 transition-colors">
                      <span className="text-[11px] font-extrabold text-primary bg-primary/10 px-2 py-1 rounded-lg h-fit shrink-0">{item.step}</span>
                      <div>
                        <p className="font-bold text-foreground text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Output preview */}
              <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6">
                <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4 flex items-center gap-2">
                  <Sparkles className="size-3.5" /> You'll get
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["10 Ranked Meals", Utensils],
                    ["Safety Score", ShieldCheck],
                    ["Meal Schedule", Map],
                    ["Weekly Stats", Activity],
                  ].map(([label, Icon]: any) => (
                    <div key={label} className="flex items-center gap-2 p-3 rounded-xl bg-card border border-border">
                      <Icon className="size-4 text-primary shrink-0" />
                      <span className="text-xs font-bold text-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA button */}
              <button
                onClick={startAnalysis}
                disabled={!canRun}
                className={`w-full rounded-3xl py-6 text-base font-extrabold flex items-center justify-center gap-3 transition-all shadow-elegant
                  ${canRun
                    ? "bg-primary text-primary-foreground hover:opacity-90 hover:scale-[1.02] active:scale-100"
                    : "bg-secondary text-muted-foreground cursor-not-allowed border border-border"
                  }`}
              >
                {canRun ? (
                  <>
                    <Sparkles className="size-5" />
                    Run AI Analysis
                    <ArrowRight className="size-5" />
                  </>
                ) : (
                  <>
                    <AlertTriangle className="size-5" />
                    {legs.length === 0 ? "Add itinerary legs first" : "Set up your profile first"}
                  </>
                )}
              </button>

              {!canRun && (
                <p className="text-center text-xs text-muted-foreground -mt-2">
                  {legs.length === 0
                    ? "Go to Itinerary Builder and add at least one flight, hotel, or train leg."
                    : "Complete your profile in Settings before running the analysis."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
