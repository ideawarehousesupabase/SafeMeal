import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { Plane, Hotel, Train, ShieldCheck, Check, MapPin, Clock, ArrowRight, Truck, Loader2, InboxIcon } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { addOrder, generateOrderMessages } from "@/lib/firebase-service";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Order Review — SafeMeal" },
      { name: "description", content: "Review and confirm your safe meal logistics." },
    ],
  }),
  component: CheckoutPage,
});

const LEG_ICONS: Record<string, any> = { flight: Plane, hotel: Hotel, train: Train };

function CheckoutPage() {
  const { user } = useAuth();
  const { items, clearCart, totalPrice } = useCart();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"direct" | "concierge">("direct");

  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + tax;

  async function handleConfirm() {
    if (!user || items.length === 0) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      // Write all orders to Firestore
      for (const item of items) {
        await addOrder(user.uid, {
          mealId: item.meal.id,
          mealName: item.meal.name,
          mealTags: item.meal.tags,
          mealPrice: parseInt(item.meal.price.replace("$", "")),
          ...(item.legId !== undefined ? { legId: item.legId } : {}),
          deliveryVenue: item.deliveryVenue,
          deliveryTime: item.deliveryTime,
          status: "scheduled",
          deliveryMethod: deliveryMethod === "direct" ? "Direct Hand-off" : "Concierge / Desk",
          createdAt: now,
          userId: user.uid,
          allergyInfo: item.meal.tags,
          safetyPassportId: `SM-${Date.now().toString(36).toUpperCase()}`,
        });
      }

      // Generate system messages
      await generateOrderMessages(
        user.uid,
        items.map((i) => ({
          mealName: i.meal.name,
          deliveryVenue: i.deliveryVenue,
          deliveryTime: i.deliveryTime,
        }))
      );

      clearCart();
      setDone(true);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to place order.");
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="relative inline-flex mb-8">
            <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-20 animate-pulse" />
            <div className="size-24 rounded-full bg-emerald-500/10 border border-emerald-500/20 grid place-items-center relative z-10 shadow-elegant">
              <Check className="size-10 text-emerald-500" />
            </div>
          </div>
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-foreground">Order Confirmed!</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto">
            Your safe meals are now scheduled and locked in with our certified kitchens. Live tracking is active.
          </p>
          <div className="mt-10 flex justify-center gap-4 w-full max-w-sm">
            <Link
              to="/tracking"
              className="flex-1 rounded-2xl bg-primary text-primary-foreground py-4 font-bold text-sm hover:opacity-90 transition-opacity shadow-elegant border border-transparent text-center"
            >
              Track Deliveries
            </Link>
            <Link
              to="/dashboard"
              className="flex-1 rounded-2xl border border-border bg-card/50 py-4 font-bold text-sm text-foreground hover:bg-secondary transition-colors text-center"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (items.length === 0) {
    return (
      <AppLayout>
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center gap-6">
          <div className="size-20 rounded-3xl bg-secondary grid place-items-center">
            <InboxIcon className="size-10 text-muted-foreground" />
          </div>
          <div>
            <p className="font-display font-extrabold text-2xl text-foreground">Your trip is empty</p>
            <p className="text-muted-foreground mt-2 max-w-sm">
              Add meals from the marketplace to get started.
            </p>
          </div>
          <Link
            to="/meals"
            className="rounded-xl bg-primary text-primary-foreground px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Browse Meals
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Order Review"
        title="Confirm Logistics"
        description="Verify your delivery locations and timing before confirming."
      />

      <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-bottom-4">

          <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
            <h2 className="font-display font-extrabold text-2xl mb-6 text-foreground">Confirmed Meals & Logistics</h2>
            <div className="space-y-4">
              {items.map((item) => {
                const IconComp = item.meal.tags.some((t) => t.toLowerCase().includes("flight"))
                  ? Plane
                  : item.meal.tags.some((t) => t.toLowerCase().includes("hotel"))
                  ? Hotel
                  : Train;
                return (
                  <div
                    key={item.meal.id}
                    className="flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border border-border bg-card/40 backdrop-blur-sm hover:border-primary/50 transition-colors"
                  >
                    <div className="size-14 rounded-2xl bg-primary/10 grid place-items-center text-primary shrink-0">
                      <ShieldCheck className="size-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-lg">{item.meal.name}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm font-semibold text-muted-foreground">
                            <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-foreground">
                              <MapPin className="size-3.5 text-primary" /> {item.deliveryVenue}
                            </span>
                            <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-foreground">
                              <Clock className="size-3.5 text-primary" /> {item.deliveryTime}
                            </span>
                          </div>
                        </div>
                        <span className="font-display font-extrabold text-xl text-foreground">{item.meal.price}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
            <h2 className="font-display font-extrabold text-2xl mb-6 text-foreground">Delivery Hand-off Preferences</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { id: "direct" as const, title: "Direct Hand-off", desc: "Driver meets you at exact location", icon: Truck },
                { id: "concierge" as const, title: "Concierge / Desk", desc: "Left securely at reception", icon: Hotel },
              ].map((d) => (
                <label
                  key={d.id}
                  className={`flex items-start gap-4 p-5 rounded-2xl border cursor-pointer transition-all ${
                    deliveryMethod === d.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border bg-card/40 hover:border-primary/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === d.id}
                    onChange={() => setDeliveryMethod(d.id)}
                    className="mt-1 accent-primary"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <d.icon className="size-4 text-primary" />
                      <span className="text-base font-bold">{d.title}</span>
                    </div>
                    <span className="text-sm text-muted-foreground mt-1 block">{d.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="rounded-3xl border border-border bg-card/50 backdrop-blur-xl p-8 sticky top-24 shadow-sm">
            <h3 className="font-display font-extrabold text-xl mb-6">Order Summary</h3>
            <div className="space-y-4 text-sm font-semibold">
              {[
                [`Subtotal (${items.length} meal${items.length !== 1 ? "s" : ""})`, `$${totalPrice}`],
                ["VIP Delivery Routing", "Included"],
                ["Kitchen Safety Verification", "Included"],
                ["Taxes & Fees", `$${tax.toFixed(2)}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center text-muted-foreground">
                  <span>{k}</span>
                  <span className="text-foreground">{v}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex justify-between items-center mb-6">
                <span className="text-base font-bold text-muted-foreground">Total Due</span>
                <span className="font-display text-3xl font-extrabold text-foreground">${grandTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={handleConfirm}
                disabled={saving}
                className="w-full rounded-2xl bg-primary text-primary-foreground py-4 font-bold flex items-center justify-center gap-2 shadow-elegant hover:opacity-90 transition-opacity text-base disabled:opacity-60"
              >
                {saving ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5" />}
                {saving ? "Confirming..." : "Confirm Logistics"}
              </button>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3">
              <ShieldCheck className="size-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">100% Safety Guarantee</p>
                <p className="text-xs text-emerald-600/80 dark:text-emerald-400/80 mt-1">
                  Kitchens are locked. Ingredients verified. Tamper-evident seals are mandatory.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}
