import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { Plane, Hotel, Train, ShieldCheck, Check, MapPin, Clock, ArrowRight, Truck } from "lucide-react";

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

function CheckoutPage() {
  const [done, setDone] = useState(false);
  const items = [
    { name: "Transatlantic Salmon", venue: "LHR · T5 Gate 12", time: "10:30", price: 24, icon: Plane },
    { name: "Altitude Zen Bowl", venue: "Edition NY · Front Desk", time: "16:15", price: 19, icon: Hotel },
    { name: "Overnight Cabin Box", venue: "Penn Station · Track 5", time: "20:45", price: 16, icon: Train },
  ];
  const total = items.reduce((a, b) => a + b.price, 0);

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
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-foreground">Order Review & Delivery Coordination</h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto">
            Your safe meals are now scheduled and locked in with our certified kitchens. Live tracking is active.
          </p>
          <div className="mt-10 flex justify-center gap-4 w-full max-w-sm">
            <Link to="/tracking" className="flex-1 rounded-2xl bg-primary text-primary-foreground py-4 font-bold text-sm hover:opacity-90 transition-opacity shadow-elegant border border-transparent">
              Track Deliveries
            </Link>
            <Link to="/dashboard" className="flex-1 rounded-2xl border border-border bg-card/50 py-4 font-bold text-sm text-foreground hover:bg-secondary transition-colors">
              Dashboard
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader 
        eyebrow="Order Review" 
        title="Confirm Logistics" 
        description="Verify your delivery locations and timing. No payment required for this prototype." 
      />

      <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-bottom-4">
          
          <Section title="Confirmed Meals & Logistics">
            <div className="space-y-4">
              {items.map((it) => (
                <div key={it.name} className="flex flex-col sm:flex-row gap-4 p-5 rounded-2xl border border-border bg-card/40 backdrop-blur-sm hover:border-primary/50 transition-colors">
                  <div className="size-14 rounded-2xl bg-primary/10 grid place-items-center text-primary shrink-0">
                    <it.icon className="size-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-lg">{it.name}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm font-semibold text-muted-foreground">
                          <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-foreground"><MapPin className="size-3.5 text-primary" /> {it.venue}</span>
                          <span className="flex items-center gap-1.5 bg-secondary px-2.5 py-1 rounded-md text-foreground"><Clock className="size-3.5 text-primary" /> {it.time}</span>
                        </div>
                      </div>
                      <span className="font-display font-extrabold text-xl text-foreground">${it.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Delivery Hand-off Preferences">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { title: "Direct Hand-off", desc: "Driver meets you at exact location", icon: Truck },
                { title: "Concierge / Desk", desc: "Left securely at reception", icon: Hotel },
              ].map((d, i) => {
                const Icon = d.icon;
                return (
                  <label key={d.title} className="flex items-start gap-4 p-5 rounded-2xl border border-border bg-card/40 hover:border-primary/50 cursor-pointer transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:checked]:ring-1 has-[:checked]:ring-primary/20">
                    <input type="radio" name="delivery" defaultChecked={i === 0} className="mt-1 accent-primary" />
                    <div>
                      <div className="flex items-center gap-2">
                        <Icon className="size-4 text-primary" />
                        <span className="text-base font-bold">{d.title}</span>
                      </div>
                      <span className="text-sm text-muted-foreground mt-1 block">{d.desc}</span>
                    </div>
                  </label>
                )
              })}
            </div>
          </Section>

        </div>

        <aside className="space-y-6 animate-in fade-in slide-in-from-right-4">
          <div className="rounded-3xl border border-border bg-card/50 backdrop-blur-xl p-8 sticky top-24 shadow-sm">
            <h3 className="font-display font-extrabold text-xl mb-6">Order Summary</h3>
            <div className="space-y-4 text-sm font-semibold">
              <Row k="Subtotal (3 meals)" v={`$${total}`} />
              <Row k="VIP Delivery Routing" v="Included" />
              <Row k="Kitchen Safety Verification" v="Included" />
              <Row k="Taxes & Fees" v={`$${(total * 0.08).toFixed(2)}`} />
            </div>
            
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex justify-between items-center mb-6">
                <span className="text-base font-bold text-muted-foreground">Total Due</span>
                <span className="font-display text-3xl font-extrabold text-foreground">${(total * 1.08).toFixed(2)}</span>
              </div>
              
              <button onClick={() => setDone(true)} className="w-full rounded-2xl bg-primary text-primary-foreground py-4 font-bold flex items-center justify-center gap-2 shadow-elegant hover:opacity-90 transition-opacity text-base">
                Confirm Logistics <ArrowRight className="size-5" />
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
      <h2 className="font-display font-extrabold text-2xl mb-6 text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between items-center text-muted-foreground">
      <span>{k}</span>
      <span className="text-foreground">{v}</span>
    </div>
  );
}

