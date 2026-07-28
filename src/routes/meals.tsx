import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { ShieldCheck, Filter, ArrowRight, Plus, X, Flame, Droplet, Wheat, Sparkles, CheckCircle2, Clock, Package, Activity, ChefHat } from "lucide-react";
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

const FILTERS = ["Top Matches", "Gluten-Free", "Vegan", "Halal", "Kosher", "Dairy-Free", "Nut-Free"];

const MEALS = [
  { id: 1, name: "Transatlantic Salmon", brand: "Nordic Galley Co.", img: mealSalmon, desc: "Omega-3 rich for jet-lag recovery", price: "$24", tags: ["Gluten-Free", "Dairy-Free"], cal: 540, protein: 38, match: 99, ingredients: "Wild salmon, quinoa, asparagus, lemon, olive oil, sea salt, fresh dill.", kitchenVerified: true, suggestedTime: "BA 112 In-Flight" },
  { id: 2, name: "Altitude Zen Bowl", brand: "Verdant Kitchens", img: mealZen, desc: "Vegan, designed for digestive ease", price: "$19", tags: ["Vegan", "Nut-Free"], cal: 460, protein: 22, match: 96, ingredients: "Brown rice, edamame, roasted sweet potato, sesame dressing, microgreens.", kitchenVerified: true, suggestedTime: "Hotel Check-in" },
  { id: 3, name: "Overnight Cabin Box", brand: "Halal Skyline", img: mealCabin, desc: "Slow-release energy for red-eyes", price: "$16", tags: ["Halal", "High-Protein"], cal: 510, protein: 30, match: 92, ingredients: "Free-range chicken breast, hummus, cucumbers, whole wheat pita.", kitchenVerified: true, suggestedTime: "Amtrak Acela" },
  { id: 4, name: "Hydration Plus Bowl", brand: "PureGrain Lab", img: mealHydration, desc: "Electrolyte-balanced grain salad", price: "$18", tags: ["Vegan", "Gluten-Free"], cal: 420, protein: 18, match: 88, ingredients: "Farro, watermelon radish, cucumber, mint, lemon vinaigrette.", kitchenVerified: true, suggestedTime: "LHR Departure" },
  { id: 5, name: "Mediterranean Mezze", brand: "Levant & Co.", img: mealMezze, desc: "Light, fragrant and Kosher-certified", price: "$22", tags: ["Kosher", "Dairy-Free"], cal: 480, protein: 24, match: 85, ingredients: "Falafel, babaganoush, israeli salad, tahini, olives.", kitchenVerified: false, suggestedTime: "JFK Arrival" },
  { id: 6, name: "Long-Haul Protein Box", brand: "Atlas Provisions", img: mealProtein, desc: "Designed for 8h+ flights", price: "$26", tags: ["High-Protein", "Halal"], cal: 620, protein: 44, match: 94, ingredients: "Hard-boiled eggs, almonds, turkey jerky, cheddar cheese, grapes.", kitchenVerified: true, suggestedTime: "BA 112 In-Flight" },
];

function MealsPage() {
  const [filter, setFilter] = useState("Top Matches");
  const [open, setOpen] = useState<number | null>(null);
  
  const filtered = filter === "Top Matches" 
    ? [...MEALS].sort((a, b) => b.match - a.match) 
    : MEALS.filter((m) => m.tags.includes(filter));
    
  const detail = MEALS.find((m) => m.id === open);

  return (
    <AppLayout>
      <PageHeader 
        eyebrow="AI Recommendations" 
        title="Your Safe Meal Plan" 
        description="We've analyzed your itinerary and dietary profile to find these 100% safe matches from certified kitchens."
      >
        <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
          <Sparkles className="size-4 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest">Profile: No Dairy, No Peanuts</span>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex items-center gap-3 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          <Filter className="size-5 text-muted-foreground shrink-0 mr-2" />
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-sm ${
                filter === f ? "bg-foreground text-background shadow-md scale-105" : "border border-border bg-card/50 hover:bg-secondary text-muted-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((m, idx) => (
            <article
              key={m.id}
              className="bg-card/40 backdrop-blur-xl rounded-3xl border border-border overflow-hidden group hover:shadow-elegant hover:border-primary/50 transition-all duration-500 animate-in fade-in zoom-in-95"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-secondary border-b border-border">
                <img src={m.img} alt={m.name} width={800} height={600} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" loading="lazy" />
                
                {/* AI Match Score Badge */}
                <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-primary/20 shadow-sm">
                  <Sparkles className="size-3.5 text-primary" />
                  <span className="text-xs font-extrabold text-foreground">{m.match}% Match</span>
                </div>

                {/* Kitchen Verified Badge */}
                {m.kitchenVerified && (
                  <div className="absolute top-4 right-4 bg-emerald-500/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                    <ShieldCheck className="size-3.5 text-white" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-white">Verified</span>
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
                  <button onClick={() => setOpen(m.id)} className="flex-1 rounded-xl border border-border bg-card py-2.5 text-sm font-bold hover:bg-secondary transition-colors text-foreground">
                    Details
                  </button>
                  <Link to="/checkout" className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 hover:opacity-90 shadow-sm transition-opacity">
                    <Plus className="size-4" /> Add to Trip
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-lg grid place-items-center p-4 animate-in fade-in duration-300" onClick={() => setOpen(null)}>
          <div className="bg-card rounded-[2rem] border border-border max-w-2xl w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/9] bg-secondary">
              <img src={detail.img} alt={detail.name} className="w-full h-full object-cover" />
              <button onClick={() => setOpen(null)} className="absolute top-6 right-6 size-10 rounded-full bg-background/50 backdrop-blur-md grid place-items-center hover:bg-background transition-colors border border-border">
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
                  <div className="flex items-center gap-1 text-emerald-500 mt-1 justify-end">
                    <Sparkles className="size-3.5" />
                    <span className="text-xs font-bold">{detail.match}% AI Match</span>
                  </div>
                </div>
              </div>
              
              <p className="text-base text-muted-foreground mt-3">{detail.desc}</p>

              <div className="mt-8 grid grid-cols-3 gap-4">
                {[
                  ["Calories", `${detail.cal}`],
                  ["Protein", `${detail.protein}g`],
                  ["Carbs", "48g"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-secondary/50 border border-border p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{k}</p>
                    <p className="font-display text-xl font-extrabold text-foreground">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="size-5 text-emerald-500" />
                  <p className="text-xs font-bold uppercase tracking-widest text-foreground">Ingredient Transparency</p>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{detail.ingredients}</p>
              </div>

              <div className="mt-8 bg-card border border-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="size-5 text-primary" />
                  <p className="text-xs font-bold uppercase tracking-widest text-foreground">Kitchen Compliance Dashboard</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ["BRCGS Certified Kitchen", "Yes - Tier 1", ShieldCheck],
                    ["HACCP", "Compliant", CheckCircle2],
                    ["Food Hygiene Rating", "5/5 (Excellent)", Flame],
                    ["Preparation timestamp", "Today, 04:30 AM", Clock],
                    ["Batch number", "LOT-992-A", Package],
                    ["Temperature check", "Passed (3.2°C)", Activity],
                    ["Chef verification", "Chef Marco (ID: 442)", ChefHat],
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
                  ["Allergen Locked", ShieldCheck], 
                  ...detail.tags.map(t => [t, Wheat])
                ].map(([t, I]: any, idx) => (
                  <span key={idx} className="flex items-center gap-1.5 text-[11px] font-bold bg-secondary text-foreground border border-border px-3 py-1.5 rounded-full uppercase tracking-wider">
                    <I className="size-3.5" /> {t}
                  </span>
                ))}
              </div>

              <Link to="/checkout" className="mt-8 w-full rounded-2xl bg-primary text-primary-foreground py-4 font-bold flex items-center justify-center gap-2 shadow-elegant hover:opacity-90 transition-opacity">
                Add to Itinerary <ArrowRight className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

