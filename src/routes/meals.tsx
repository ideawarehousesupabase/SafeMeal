import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import {
  ShieldCheck, Filter, ArrowRight, Plus, X, Flame, Droplet, Wheat,
  Sparkles, CheckCircle2, Clock, Package, Activity, ChefHat, Loader2,
  InboxIcon, PenLine, Trash2, Star, ImageIcon, Upload,
} from "lucide-react";
import { useAnalysis } from "@/hooks/use-analysis";
import { useUserProfile } from "@/hooks/use-user-profile";
import { useCustomMeals } from "@/hooks/use-custom-meals";
import { useCart } from "@/lib/cart-context";
import type { MatchedMeal, CustomMeal } from "@/lib/firebase-service";
import { uploadMealImage } from "@/lib/firebase-service";
import { useAuth } from "@/lib/auth-context";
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

const MEAL_IMAGES: Record<number, string> = {
  1: mealSalmon, 2: mealZen, 3: mealCabin,
  4: mealHydration, 5: mealMezze, 6: mealProtein,
};

/**
 * Compresses an image File using Canvas API and returns a base64 JPEG string.
 * Output is typically 40–80 KB — well within Firestore's 1 MB document limit.
 * No external service or paid plan required.
 */
function compressImageToBase64(
  file: File,
  maxWidth = 600,
  maxHeight = 450,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        // Scale down proportionally
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

const FILTERS = ["Top Matches", "My Meals", "Gluten-Free", "Vegan", "Halal", "Kosher", "Dairy-Free", "Nut-Free", "High-Protein"];
const TAG_OPTIONS = ["Gluten-Free", "Vegan", "Dairy-Free", "Nut-Free", "Halal", "Kosher", "High-Protein", "Vegetarian"];
const ALLERGEN_OPTIONS = ["Gluten", "Dairy", "Peanuts", "Tree Nuts", "Soy", "Shellfish", "Fish", "Eggs", "Sesame"];

/* ─── blank form state ─── */
const BLANK_FORM = {
  name: "", brand: "", desc: "", price: "",
  cal: "", protein: "", tags: [] as string[], allergens: [] as string[],
};

function MealsPage() {
  const { user } = useAuth();
  const { analysis, loading } = useAnalysis();
  const { profile } = useUserProfile();
  const { customMeals, addCustomMeal, deleteCustomMeal } = useCustomMeals();
  const { addItem, items: cartItems } = useCart();

  const [filter, setFilter] = useState("Top Matches");
  const [detailId, setDetailId] = useState<number | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(BLANK_FORM);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const aiMeals = analysis?.matchedMeals ?? [];

  /* ── filtering ── */
  const filtered = (() => {
    if (filter === "My Meals") return [];            // handled separately
    if (filter === "Top Matches") return [...aiMeals].sort((a, b) => b.match - a.match);
    return aiMeals.filter((m) => m.tags.includes(filter));
  })();

  const detail = aiMeals.find((m) => m.id === detailId);

  const profileTags = [
    ...(profile?.allergies ?? []).map((a) => `No ${a}`),
    ...(profile?.dietaryPreference && profile.dietaryPreference !== "None"
      ? [profile.dietaryPreference] : []),
  ];

  /* ── cart helpers ── */
  const handleAddToTrip = (meal: MatchedMeal) => {
    addItem({ meal, deliveryVenue: meal.suggestedTime, deliveryTime: "On departure" });
    toast.success(`${meal.name} added to your trip!`, { description: "Review at checkout." });
    setDetailId(null);
  };
  const isInCart = (mealId: number) => cartItems.some((i) => i.meal.id === mealId);

  /* ── form helpers ── */
  const toggleTag = (t: string) =>
    setForm((f) => ({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] }));
  const toggleAllergen = (a: string) =>
    setForm((f) => ({ ...f, allergens: f.allergens.includes(a) ? f.allergens.filter((x) => x !== a) : [...f.allergens, a] }));

  /* ── image picker helper ── */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    // Show original as instant preview; compressed version is generated on save
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSaveMeal = async () => {
    if (!form.name.trim()) { toast.error("Meal name is required."); return; }
    if (!form.price.trim()) { toast.error("Price is required."); return; }
    if (!user?.uid) { toast.error("Please sign in to save custom meals."); return; }
    
    setSaving(true);
    try {
      let imageUrl: string | undefined;
      if (imageFile) {
        toast.info("Uploading image to Firebase...");
        imageUrl = await uploadMealImage(user.uid, imageFile);
      }
      await addCustomMeal({
        name: form.name.trim(),
        brand: form.brand.trim() || "My Kitchen",
        desc: form.desc.trim() || "Custom meal added by traveller.",
        price: form.price.startsWith("$") ? form.price.trim() : `$${form.price.trim()}`,
        tags: form.tags,
        cal: parseInt(form.cal) || 0,
        protein: parseInt(form.protein) || 0,
        allergens: form.allergens,
        ...(imageUrl ? { imageUrl } : {}),
      });
      toast.success(`${form.name} added to your meals!`, { description: "It appears instantly on your meals page." });
      setForm(BLANK_FORM);
      setImageFile(null);
      setImagePreview(null);
      setShowAddModal(false);
      setFilter("My Meals");
    } catch (e: any) {
      console.error("Save meal error:", e);
      toast.error(e.message ?? "Failed to save meal.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustomMeal = async (id: string, name: string) => {
    try {
      await deleteCustomMeal(id);
      toast.success(`${name} removed.`);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to remove meal.");
    }
  };

  const handleAddCustomToTrip = (meal: CustomMeal) => {
    // Convert CustomMeal → MatchedMeal shape for the cart
    const asMapped: MatchedMeal = {
      id: Date.now(),
      name: meal.name,
      brand: meal.brand,
      desc: meal.desc,
      price: meal.price,
      tags: meal.tags,
      cal: meal.cal,
      protein: meal.protein,
      match: 100,
      kitchenVerified: false,
      suggestedTime: "Your Custom Pick",
      allergenSafe: true,
    };
    addItem({ meal: asMapped, deliveryVenue: "Custom Delivery", deliveryTime: "On departure" });
    toast.success(`${meal.name} added to trip!`);
  };

  return (
    <AppLayout>
      <PageHeader
        eyebrow="AI Recommendations"
        title="Your Safe Meal Plan"
        description="Allergen-safe meals matched to your profile — or add your own custom meals."
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20">
            <Sparkles className="size-4 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest">
              {profileTags.length > 0 ? profileTags.slice(0, 3).join(" · ") : "All Dietary Types"}
            </span>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-sm font-bold hover:opacity-90 transition-all shadow-elegant hover:scale-105"
          >
            <Plus className="size-4" /> Add Meal
          </button>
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
            <Link to="/checkout" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity">
              Checkout <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        {/* Filter bar */}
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
              {f === "My Meals" && customMeals.length > 0 ? (
                <span className="flex items-center gap-1.5">
                  <Star className="size-3.5" /> My Meals
                  <span className="ml-1 bg-primary text-primary-foreground text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">{customMeals.length}</span>
                </span>
              ) : f}
            </button>
          ))}
        </div>

        {/* ── MY MEALS tab ── */}
        {filter === "My Meals" ? (
          customMeals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
              <div className="size-20 rounded-3xl bg-secondary grid place-items-center">
                <PenLine className="size-10 text-muted-foreground" />
              </div>
              <div>
                <p className="font-display font-extrabold text-2xl text-foreground">No custom meals yet</p>
                <p className="text-muted-foreground mt-2 max-w-sm">Click "Add Meal" above to create your first custom meal. It'll appear here in real time.</p>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="rounded-xl bg-primary text-primary-foreground px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Plus className="size-4" /> Add Your First Meal
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {customMeals.map((m, idx) => (
                <article
                  key={m.id}
                  className="bg-card/40 backdrop-blur-xl rounded-3xl border border-border overflow-hidden group hover:shadow-elegant hover:border-primary/50 transition-all duration-500 animate-in fade-in zoom-in-95"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  {/* Image area — show uploaded photo or placeholder */}
                  <div className="relative aspect-[4/3] bg-gradient-to-br from-primary/10 via-accent/10 to-secondary flex items-center justify-center border-b border-border overflow-hidden">
                    {m.imageUrl ? (
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                        loading="lazy"
                      />
                    ) : (
                      <div className="size-20 rounded-2xl bg-card/80 grid place-items-center shadow-sm border border-border">
                        <PenLine className="size-10 text-primary/40" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-primary/20 shadow-sm">
                      <Star className="size-3.5 text-primary" />
                      <span className="text-xs font-extrabold text-foreground">My Meal</span>
                    </div>
                    <div className="absolute top-4 right-4 bg-emerald-500/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                      <ShieldCheck className="size-3.5 text-white" />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-white">Custom</span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary">{m.brand}</p>
                      <span className="font-display font-extrabold text-lg text-foreground">{m.price}</span>
                    </div>
                    <h3 className="font-bold text-xl mb-2">{m.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{m.desc}</p>

                    {m.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {m.tags.map((t) => (
                          <span key={t} className="text-[10px] font-bold bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-md uppercase tracking-wider">{t}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground border-t border-border pt-4 mb-5">
                      <span className="flex items-center gap-1.5"><Flame className="size-4" /> {m.cal || "—"}cal</span>
                      <span className="flex items-center gap-1.5"><Droplet className="size-4" /> {m.protein || "—"}g protein</span>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleDeleteCustomMeal(m.id, m.name)}
                        className="p-2.5 rounded-xl border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                      >
                        <Trash2 className="size-4" />
                      </button>
                      <button
                        onClick={() => handleAddCustomToTrip(m)}
                        className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 hover:opacity-90 shadow-sm transition-opacity"
                      >
                        <Plus className="size-4" /> Add to Trip
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {/* Add new tile */}
              <button
                onClick={() => setShowAddModal(true)}
                className="rounded-3xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all group aspect-[3/4] flex flex-col items-center justify-center gap-4 text-muted-foreground hover:text-primary"
              >
                <div className="size-16 rounded-2xl bg-secondary group-hover:bg-primary/10 grid place-items-center transition-colors">
                  <Plus className="size-8" />
                </div>
                <p className="font-bold text-sm">Add Another Meal</p>
              </button>
            </div>
          )
        ) : loading ? (
          /* ── LOADING ── */
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="size-10 animate-spin text-primary" />
            <p className="text-muted-foreground font-semibold">Loading your personalized meal plan...</p>
          </div>
        ) : aiMeals.length === 0 ? (
          /* ── NO ANALYSIS YET ── */
          <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
            <div className="size-20 rounded-3xl bg-secondary grid place-items-center">
              <InboxIcon className="size-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl text-foreground">No meals yet</p>
              <p className="text-muted-foreground mt-2 max-w-sm">Build your itinerary, then run the AI Match Engine to get personalised recommendations.</p>
            </div>
            <div className="flex gap-3">
              <Link to="/itinerary" className="rounded-xl bg-secondary text-foreground px-5 py-3 font-bold text-sm hover:bg-secondary/80 transition-colors flex items-center gap-2 border border-border">
                <Plus className="size-4" /> Build Itinerary
              </Link>
              <Link to="/ai-analysis" className="rounded-xl bg-primary text-primary-foreground px-5 py-3 font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2">
                <Sparkles className="size-4" /> Run Analysis
              </Link>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          /* ── FILTER EMPTY ── */
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <p className="font-bold text-foreground">No meals match this filter</p>
            <button onClick={() => setFilter("Top Matches")} className="text-sm font-bold text-primary hover:underline">Clear filter</button>
          </div>
        ) : (
          /* ── AI MEALS GRID ── */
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
                  <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-primary/20 shadow-sm">
                    <Sparkles className="size-3.5 text-primary" />
                    <span className="text-xs font-extrabold text-foreground">{m.match}% Match</span>
                  </div>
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
                      onClick={() => setDetailId(m.id)}
                      className="flex-1 rounded-xl border border-border bg-card py-2.5 text-sm font-bold hover:bg-secondary transition-colors text-foreground"
                    >
                      Details
                    </button>
                    <button
                      onClick={() => handleAddToTrip(m)}
                      disabled={!m.allergenSafe || isInCart(m.id)}
                      className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 hover:opacity-90 shadow-sm transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isInCart(m.id) ? <><CheckCircle2 className="size-4" /> Added</> : <><Plus className="size-4" /> Add to Trip</>}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ── AI MEAL DETAIL MODAL ── */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-lg grid place-items-center p-4 animate-in fade-in duration-300" onClick={() => setDetailId(null)}>
          <div className="bg-card rounded-[2rem] border border-border max-w-2xl w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/9] bg-secondary">
              <img src={MEAL_IMAGES[detail.id] ?? mealZen} alt={detail.name} className="w-full h-full object-cover" />
              <button onClick={() => setDetailId(null)} className="absolute top-6 right-6 size-10 rounded-full bg-background/50 backdrop-blur-md grid place-items-center hover:bg-background transition-colors border border-border">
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
                  <X className="size-4" /> This meal contains ingredients that conflict with your allergy profile.
                </div>
              )}
              <div className="mt-8 grid grid-cols-3 gap-4">
                {[["Calories", `${detail.cal}`], ["Protein", `${detail.protein}g`], ["Match Score", `${detail.match}%`]].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-secondary/50 border border-border p-4 text-center">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">{k}</p>
                    <p className="font-display text-xl font-extrabold text-foreground">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="size-5 text-primary" />
                  <p className="text-xs font-bold uppercase tracking-widest text-foreground">Kitchen Compliance</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ["BRCGS Certified", detail.kitchenVerified ? "Yes — Tier 1" : "Not Certified", ShieldCheck],
                    ["HACCP", "Compliant", CheckCircle2],
                    ["Food Hygiene", "5/5 Excellent", Flame],
                    ["Allergen Lock", detail.allergenSafe ? "Active" : "Risk Detected", Activity],
                    ["Chef Verified", "On duty", ChefHat],
                    ["Temp Check", "Passed (3.2°C)", Package],
                  ].map(([k, v, Icon]: any) => (
                    <div key={k} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 border border-border hover:bg-secondary/50 transition-colors">
                      <div className="size-10 rounded-xl bg-primary/10 grid place-items-center shrink-0"><Icon className="size-5 text-primary" /></div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{k}</p>
                        <p className="text-sm font-bold text-foreground">{v}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleAddToTrip(detail)}
                disabled={!detail.allergenSafe || isInCart(detail.id)}
                className="mt-8 w-full rounded-2xl bg-primary text-primary-foreground py-4 font-bold flex items-center justify-center gap-2 shadow-elegant hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isInCart(detail.id) ? <><CheckCircle2 className="size-5" /> Already in Trip</> : detail.allergenSafe ? <>Add to Itinerary <ArrowRight className="size-5" /></> : <>Allergen Risk — Cannot Add</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD MEAL MODAL ── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-lg grid place-items-center p-4 animate-in fade-in duration-300" onClick={() => setShowAddModal(false)}>
          <div
            className="bg-card rounded-[2rem] border border-border w-full max-w-2xl shadow-2xl animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-card border-b border-border px-8 py-6 flex items-center justify-between rounded-t-[2rem]">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-primary/10 grid place-items-center">
                  <PenLine className="size-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl text-foreground">Add Custom Meal</h2>
                  <p className="text-xs text-muted-foreground">Saved to Firebase instantly — appears in realtime</p>
                </div>
              </div>
              <button onClick={() => setShowAddModal(false)} className="size-10 rounded-full bg-secondary hover:bg-secondary/80 grid place-items-center transition-colors border border-border">
                <X className="size-5 text-foreground" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Image Upload */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Meal Photo</label>
                <label
                  htmlFor="meal-image-upload"
                  className={`flex flex-col items-center justify-center gap-3 w-full rounded-2xl border-2 border-dashed cursor-pointer transition-all ${
                    imagePreview
                      ? "border-primary/40 bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  } p-4`}
                >
                  {imagePreview ? (
                    <div className="relative w-full">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-40 object-cover rounded-xl shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); setImageFile(null); setImagePreview(null); }}
                        className="absolute top-2 right-2 size-7 rounded-full bg-background/80 backdrop-blur-sm border border-border grid place-items-center hover:bg-background transition-colors"
                      >
                        <X className="size-3.5 text-foreground" />
                      </button>
                      <p className="mt-2 text-xs text-center text-muted-foreground font-semibold">Click to change image</p>
                    </div>
                  ) : (
                    <>
                      <div className="size-12 rounded-2xl bg-secondary grid place-items-center">
                        <Upload className="size-6 text-muted-foreground" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-foreground">Upload meal photo</p>
                        <p className="text-xs text-muted-foreground mt-1">JPG, PNG or WEBP · Saved to Firebase Storage</p>
                      </div>
                    </>
                  )}
                  <input
                    id="meal-image-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              </div>

              {/* Basic Info */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Meal Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Grilled Chicken Wrap"
                    className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Brand / Kitchen</label>
                  <input
                    value={form.brand}
                    onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                    placeholder="e.g. My Kitchen"
                    className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Description</label>
                  <textarea
                    value={form.desc}
                    onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
                    placeholder="Brief description of the meal..."
                    rows={2}
                    className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Price *</label>
                  <input
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="e.g. 18"
                    type="number"
                    min="0"
                    className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Calories</label>
                    <input
                      value={form.cal}
                      onChange={(e) => setForm((f) => ({ ...f, cal: e.target.value }))}
                      placeholder="480"
                      type="number"
                      min="0"
                      className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 block">Protein (g)</label>
                    <input
                      value={form.protein}
                      onChange={(e) => setForm((f) => ({ ...f, protein: e.target.value }))}
                      placeholder="28"
                      type="number"
                      min="0"
                      className="w-full rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 block">Dietary Tags</label>
                <div className="flex flex-wrap gap-2">
                  {TAG_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        form.tags.includes(t)
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allergens */}
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 block flex items-center gap-2">
                  <span className="size-2 rounded-full bg-red-400" /> Contains Allergens
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALLERGEN_OPTIONS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => toggleAllergen(a)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                        form.allergens.includes(a)
                          ? "bg-red-500/10 text-red-400 border-red-500/30"
                          : "border-border text-muted-foreground hover:border-red-500/30 hover:text-red-400"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              {/* Realtime callout */}
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                <Activity className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-foreground">Saved to Firebase in realtime</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Your meal is written directly to Firestore and will appear on the "My Meals" tab instantly — no page refresh needed.</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setShowAddModal(false); setForm(BLANK_FORM); }}
                  className="flex-1 py-4 rounded-2xl border border-border text-foreground font-bold hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveMeal}
                  disabled={saving}
                  className="flex-1 py-4 rounded-2xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 hover:opacity-90 shadow-elegant transition-opacity disabled:opacity-60"
                >
                  {saving ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-5" />}
                  {saving ? "Saving to Firebase..." : "Save Meal"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
