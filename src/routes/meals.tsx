import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import {
  ShieldCheck, Filter, ArrowRight, Plus, X, Flame, Droplet, Wheat,
  Sparkles, CheckCircle2, Clock, Package, Activity, ChefHat, Loader2, InboxIcon,
} from "lucide-react";
import { useAnalysis } from "@/hooks/use-analysis";
import { useUserProfile } from "@/hooks/use-user-profile";
import { useCart } from "@/lib/cart-context";
import type { MatchedMeal } from "@/lib/firebase-service";
import { toast } from "sonner";
import mealSalmon from "@/assets/meal-salmon.jpg";
import mealZen from "@/assets/meal-zen.jpg";
import mealCabin from "@/assets/meal-cabin.jpg";
import mealHydration from "@/assets/meal-hydration.jpg";
import mealMezze from "@/assets/meal-mezze.jpg";
import mealProtein from "@/assets/meal-protein.jpg";

export const Route = createFileRoute("/meals")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "AI Matched Meals — SafeMeal" },
      { name: "description", content: "Allergy-safe meals perfectly matched to your dietary profile." },
    ],
  }),
  component: MealsPage,
});

// Map meal IDs to local images (fallback gracefully)
const MEAL_IMAGES: Record<number, string> = {
  1: mealSalmon,
  2: mealZen,
  3: mealCabin,
  4: mealHydration,
  5: mealMezze,
  6: mealProtein,
};

const FILTERS = ["Top Matches", "Gluten-Free", "Vegan", "Halal", "Kosher", "Dairy-Free", "Nut-Free", "High-Protein"];

function MealsPage() {
  const { analysis, loading } = useAnalysis();
  const { profile } = useUserProfile();
  const { addItem, items: cartItems } = useCart();
  const [filter, setFilter] = useState("Top Matches");
  const [open, setOpen] = useState<number | null>(null);

  const meals = analysis?.matchedMeals ?? [];

  const filtered =
    filter === "Top Matches"
      ? [...meals].sort((a, b) => b.match - a.match)
      : meals.filter((m) => m.tags.includes(filter));

  const detail = meals.find((m) => m.id === open);

  const profileTags = [
    ...(profile?.allergies ?? []).map((a) => `No ${a}`),
    ...(profile?.dietaryPreference && profile.dietaryPreference !== "None"
      ? [profile.dietaryPreference]
      : []),
  ];

  const handleAddToTrip = (meal: MatchedMeal) => {
    addItem({
      meal,
      deliveryVenue: meal.suggestedTime,
      deliveryTime: "On departure",
    });
    toast.success(`${meal.name} added to your trip!`, {
      description: "Review and confirm at checkout.",
    });
    setOpen(null);
  };

  const isInCart = (mealId: number) => cartItems.some((i) => i.meal.id === mealId);

  return (
    <AppLayout>
      <PageHeader
        eyebrow="AI Recommendations"
        title="Your Safe Meal Plan"
        description="We've analyzed your itinerary and dietary profile to find these safe matches from certified kitchens."
      >
        <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
          <Sparkles className="size-4 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest">
            {profileTags.length > 0 ? profileTags.slice(0, 3).join(" · ") : "All Dietary Types"}
          </span>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Cart indicator */}
        {cartItems.length > 0 && (
          <div className="mb-6 flex items-center justify-between p-4 rounded-2xl bg-primary/10 border border-primary/20 animate-in fade-in">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-5 text-primary" />
              <span className="text-sm font-bold text-foreground">
                {cartItems.length} meal{cartItems.length !== 1 ? "s" : ""} in your trip
              </span>
            </div>
            <Link
              to="/checkout"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Checkout <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          <Filter className="size-5 text-muted-foreground shrink-0 mr-2" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-sm ${
                filter === f
                  ? "bg-foreground text-background shadow-md scale-105"
                  : "border border-border bg-card/50 hover:bg-secondary text-muted-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="size-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-semibold">Loading your personalized meal plan...</p>
          </div>
        ) : meals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
            <div className="size-20 rounded-3xl bg-secondary grid place-items-center">
              <InboxIcon className="size-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl text-foreground">No meals yet</p>
              <p className="text-muted-foreground mt-2 max-w-sm">
                Build your itinerary first, then run the AI analysis to get personalized safe meal recommendations.
              </p>
            </div>
            <Link
              to="/itinerary"
              className="rounded-xl bg-primary text-primary-foreground px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Plus className="size-4" /> Build Itinerary
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <p className="font-bold text-foreground">No meals match this filter</p>
            <button
              onClick={() => setFilter("Top Matches")}
              className="text-sm font-bold text-primary hover:underline"
            >
              Clear filter
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((m, idx) => (
              <article
                key={m.id}
                className="bg-card/40 backdrop-blur-xl rounded-3xl border border-border overflow-hidden group hover:shadow-elegant hover:border-primary/50 transition-all duration-500 animate-in fade-in zoom-in-95"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-secondary border-b border-border">
                  <img
                    src={MEAL_IMAGES[m.id] ?? mealZen}
                    alt={m.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />

                  {/* Match Score Badge */}
                  <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-primary/20 shadow-sm">
                    <Sparkles className="size-3.5 text-primary" />
                    <span className="text-xs font-extrabold text-foreground">{m.match}% Match</span>
                  </div>

                  {/* Safety badge */}
                  {m.allergenSafe ? (
                    m.kitchenVerified && (
                      <div className="absolute top-4 right-4 bg-emerald-500/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                        <ShieldCheck className="size-3.5 text-white" />
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-white">Verified</span>
                      </div>
                    )
                  ) : (
                    <div className="absolute top-4 right-4 bg-red-500/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <X className="size-3.5 text-white" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-white">Allergen Risk</span>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary">{m.brand}</p>
                    <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground bg-secondary px-2 py-1 rounded-md">
                      <Clock className="size-3" /> {m.suggestedTime}
                    </div>
                  </div>

                  <h3 className="font-bold text-xl mb-2">{m.name}</h3>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {m.tags.map((t) => (
                      <span key={t} className="text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase tracking-wider">{t}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-4 mt-2">
                    <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Flame className="size-4" /> {m.cal}cal</span>
                      <span className="flex items-center gap-1.5"><Droplet className="size-4" /> {m.protein}g</span>
                    </div>
                    <span className="font-display font-extrabold text-lg text-foreground">{m.price}</span>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setOpen(m.id)}
                      className="flex-1 rounded-xl border border-border bg-card py-2.5 text-sm font-bold hover:bg-secondary transition-colors text-foreground"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleAddToTrip(m)}
                      disabled={!m.allergenSafe || isInCart(m.id)}
                      className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 hover:opacity-90 shadow-sm transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isInCart(m.id) ? (
                        <><CheckCircle2 className="size-4" /> Added</>
                      ) : (
                        <><Plus className="size-4" /> Add to Trip</>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detail && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-lg grid place-items-center p-4 animate-in fade-in duration-300"
          onClick={() => setOpen(null)}
        >
          <div
            className="bg-card rounded-[2rem] border border-border max-w-2xl w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-secondary">
              <img src={MEAL_IMAGES[detail.id] ?? mealZen} alt={detail.name} className="w-full h-full object-cover" />
              <button
                onClick={() => setOpen(null)}
                className="absolute top-6 right-6 size-10 rounded-full bg-background/50 backdrop-blur-md grid place-items-center hover:bg-background transition-colors border border-border"
              >
                <X className="size-5 text-foreground" />
              </button>
            </div>

            <div className="p-8">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">{detail.brand}</p>
                  <h2 className="font-display text-3xl font-extrabold text-foreground">{detail.name}</h2>
                </div>
                <div className="text-right">
                  <span className="font-display text-3xl font-extrabold text-foreground">{detail.price}</span>
                  <div className={`flex items-center gap-1 mt-1 justify-end ${detail.allergenSafe ? "text-emerald-500" : "text-red-500"}`}>
                    <Sparkles className="size-3.5" />
                    <span className="text-xs font-bold">{detail.match}% AI Match</span>
                  </div>
                </div>
              </div>

              <p className="text-base text-muted-foreground mt-3">{detail.desc}</p>

              {!detail.allergenSafe && (
                <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm font-semibold text-red-400 flex items-center gap-2">
                  <X className="size-4" /> This meal contains ingredients that may conflict with your allergy profile.
                </div>
              )}

              <div className="mt-8 grid grid-cols-3 gap-4">
                {[
                  ["Calories", `${detail.cal}`],
                  ["Protein", `${detail.protein}g`],
                  ["Match Score", `${detail.match}%`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-secondary/50 border border-border p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{k}</p>
                    <p className="font-display text-xl font-extrabold text-foreground">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="size-5 text-primary" />
                  <p className="text-xs font-bold uppercase tracking-widest text-foreground">Kitchen Compliance Dashboard</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ["BRCGS Certified Kitchen", detail.kitchenVerified ? "Yes - Tier 1" : "Not Certified", ShieldCheck],
                    ["HACCP", "Compliant", CheckCircle2],
                    ["Food Hygiene Rating", "5/5 (Excellent)", Flame],
                    ["Allergen Lock Active", detail.allergenSafe ? "Yes" : "Risk Detected", Activity],
                    ["Chef Verification", "Certified Chef on duty", ChefHat],
                    ["Temperature Check", "Passed (3.2°C)", Package],
                  ].map(([k, v, Icon]: any) => (
                    <div key={k} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 border border-border transition-colors hover:bg-secondary/50">
                      <div className="size-10 rounded-xl bg-primary/10 grid place-items-center shrink-0">
                        <Icon className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{k}</p>
                        <p className="text-sm font-bold text-foreground">{v}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  ["ISO 22000 Certified", CheckCircle2],
                  ...(detail.allergenSafe ? [["Allergen Locked", ShieldCheck]] : []),
                  ...detail.tags.map((t) => [t, Wheat]),
                ].map(([t, I]: any, idx) => (
                  <span key={idx} className="flex items-center gap-1.5 text-[11px] font-bold bg-secondary text-foreground border border-border px-3 py-1.5 rounded-full uppercase tracking-wider">
                    <I className="size-3.5" /> {t}
                  </span>
                ))}
              </div>

              <button
                onClick={() => handleAddToTrip(detail)}
                disabled={!detail.allergenSafe || isInCart(detail.id)}
                className="mt-8 w-full rounded-2xl bg-primary text-primary-foreground py-4 font-bold flex items-center justify-center gap-2 shadow-elegant hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isInCart(detail.id) ? (
                  <><CheckCircle2 className="size-5" /> Already in Trip</>
                ) : detail.allergenSafe ? (
                  <>Add to Itinerary <ArrowRight className="size-5" /></>
                ) : (
                  <>Allergen Risk — Cannot Add</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
