import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { MapPin, Clock, ShieldCheck, QrCode, Check, Package, Plane, ChefHat, Truck, FileText, Activity, Loader2, InboxIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useOrders } from "@/hooks/use-orders";
import { useAuth } from "@/lib/auth-context";
import { updateOrderStatus } from "@/lib/firebase-service";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/tracking")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Live Tracking & QR Safety Passport — SafeMeal" },
      { name: "description", content: "GPS delivery tracking and verified QR safety passport for every meal." },
    ],
  }),
  component: TrackingPage,
});

const QR_PATTERN = [
  1,0,1,1,0,1,1,0, 0,1,1,0,1,0,1,1, 1,1,0,1,0,1,0,1, 0,0,1,0,1,1,1,0,
  1,0,1,1,1,0,0,1, 0,1,0,1,0,1,1,0, 1,1,0,1,1,0,1,0, 0,1,1,0,0,1,0,1,
].map(Boolean);

function TrackingPage() {
  const { user } = useAuth();
  const { orders, loading } = useOrders();
  const [verified, setVerified] = useState(false);
  const [currentStage, setCurrentStage] = useState(3);

  // Pick the most recent order
  const latestOrder = orders.length > 0 ? orders[0] : null;

  const stages = [
    { label: "Confirmed", icon: FileText, done: currentStage >= 1, current: currentStage === 1 },
    { label: "Kitchen Prep", icon: ChefHat, done: currentStage >= 2, current: currentStage === 2 },
    { label: "QR Locked", icon: ShieldCheck, done: currentStage >= 3, current: currentStage === 3 },
    { label: "In Transit", icon: Truck, done: currentStage >= 4, current: currentStage === 4 },
    { label: "Handed Over", icon: Plane, done: currentStage >= 5, current: currentStage === 5 },
  ];

  // Map order status to stage
  useEffect(() => {
    if (latestOrder) {
      if (latestOrder.status === "scheduled") setCurrentStage(3);
      if (latestOrder.status === "in-transit") setCurrentStage(4);
      if (latestOrder.status === "delivered") setCurrentStage(5);
    }
  }, [latestOrder?.id]);

  // Simulate progression for active orders
  useEffect(() => {
    if (!latestOrder || latestOrder.status !== "scheduled") return;
    const timer = setTimeout(async () => {
      setCurrentStage(4);
      toast("Driver approaching your location", { icon: <Truck className="size-4 text-primary" /> });
      if (user) {
        try {
          await updateOrderStatus(user.uid, latestOrder.id, "in-transit");
        } catch (_) {}
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, [latestOrder?.id]);

  function handleVerify() {
    setVerified(true);
    toast.success("Meal verified! Ingredients and temperature seal are intact.", {
      icon: <ShieldCheck className="size-4 text-emerald-500" />,
    });
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!latestOrder) {
    return (
      <AppLayout>
        <PageHeader
          eyebrow="Order Review & Delivery Coordination"
          title="Live Delivery Tracking"
          description="No active orders yet."
        />
        <div className="mx-auto max-w-xl px-6 py-20 flex flex-col items-center text-center gap-6">
          <div className="size-20 rounded-3xl bg-secondary grid place-items-center">
            <InboxIcon className="size-10 text-muted-foreground" />
          </div>
          <div>
            <p className="font-display font-extrabold text-2xl text-foreground">No active deliveries</p>
            <p className="text-muted-foreground mt-2">Place an order from the meal marketplace to start tracking.</p>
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

  const progressPct = ((currentStage / stages.length) * 100);

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Order Review & Delivery Coordination"
        title="Live Delivery Tracking"
        description={`Tracking your ${latestOrder.mealName} — ${latestOrder.deliveryVenue}`}
      />

      <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-bottom-4">

          <div className="rounded-[2rem] border border-border bg-card overflow-hidden shadow-sm hover:shadow-elegant transition-shadow duration-500">
            {/* Map / Radar Area */}
            <div className="relative aspect-[21/9] bg-gradient-to-br from-primary/5 via-accent/5 to-background overflow-hidden border-b border-border">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--color-primary),0.15),transparent_70%)]" />
              <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 400 200" preserveAspectRatio="none">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                <path d="M40,160 Q120,40 240,90 T360,40" stroke="url(#route-grad)" strokeWidth="3" strokeDasharray="6 6" fill="none" />
                <linearGradient id="route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--color-primary)" />
                  <stop offset="100%" stopColor="var(--color-accent)" />
                </linearGradient>
                <circle cx="40" cy="160" r="8" className="fill-emerald-500" />
                <circle cx="360" cy="40" r="10" className="fill-primary">
                  <animate attributeName="r" values="10;16;10" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx={currentStage >= 4 ? "300" : "240"} cy={currentStage >= 4 ? "65" : "90"} r="12" className="fill-accent transition-all duration-1000">
                  <animate attributeName="opacity" values="1;0.7;1" dur="1s" repeatCount="indefinite" />
                </circle>
              </svg>

              <div className="absolute top-6 left-6 rounded-full bg-background/90 backdrop-blur-md px-4 py-2 text-xs font-bold uppercase tracking-widest text-primary shadow-sm flex items-center gap-2 border border-border">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" /> Live GPS Active
              </div>

              <div className="absolute bottom-6 right-6 rounded-2xl bg-background/90 backdrop-blur-md p-4 shadow-elegant border border-border text-sm flex flex-col gap-2">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <MapPin className="size-4 text-primary" /> {currentStage >= 4 ? "Approaching your location" : "En route"}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground font-semibold">
                  <Clock className="size-4" /> ETA {currentStage >= 4 ? "2 min" : "14 min"}
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="p-8">
              <h3 className="font-display font-extrabold text-2xl mb-8">Operational Workflow</h3>
              <div className="relative">
                <div className="absolute top-6 left-[10%] right-[10%] h-1 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 ease-out"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-5 relative z-10">
                  {stages.map((s) => (
                    <div key={s.label} className="text-center group">
                      <div className={`size-12 rounded-2xl mx-auto grid place-items-center transition-all duration-500 shadow-sm ${
                        s.current ? "bg-primary text-primary-foreground scale-110 shadow-glow animate-pulse border-2 border-background" :
                        s.done ? "bg-primary/10 text-primary border border-primary/20" :
                        "bg-secondary text-muted-foreground border border-border"
                      }`}>
                        <s.icon className="size-5" />
                      </div>
                      <p className={`mt-4 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                        s.current ? "text-primary" : s.done ? "text-foreground" : "text-muted-foreground"
                      }`}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
            <h3 className="font-display font-extrabold text-2xl mb-6">Order Details</h3>
            <div className="space-y-4 text-sm">
              {[
                ["Meal", latestOrder.mealName],
                ["Delivery Venue", latestOrder.deliveryVenue],
                ["Delivery Method", latestOrder.deliveryMethod],
                ["Safety Passport", latestOrder.safetyPassportId],
                ["Status", latestOrder.status.replace("-", " ").toUpperCase()],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-4 p-4 rounded-2xl border border-border bg-secondary/30">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{k}</p>
                    <p className="font-bold text-foreground mt-0.5">{v}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6 animate-in fade-in slide-in-from-right-4">
          {/* QR Safety Passport */}
          <div className="rounded-[2rem] bg-card border border-border p-8 shadow-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(var(--color-primary),0.05)_50%,transparent_100%)] h-[200%] -translate-y-full animate-[scan_3s_linear_infinite]" />

            <div className="flex items-center justify-between mb-8 relative z-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Safety Passport</p>
                <p className="font-display font-extrabold text-2xl text-foreground tracking-tight">{latestOrder.safetyPassportId}</p>
              </div>
              <div className="size-12 rounded-full bg-primary/10 grid place-items-center">
                <ShieldCheck className="size-6 text-primary" />
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 mx-auto w-full max-w-[240px] shadow-sm border border-border relative z-10 group-hover:scale-105 transition-transform duration-500">
              <div className="grid grid-cols-8 gap-1 aspect-square">
                {QR_PATTERN.map((on, i) => (
                  <div key={i} className={`rounded-sm transition-colors duration-300 ${on ? "bg-foreground" : "bg-transparent"} ${verified && on ? "bg-emerald-500" : ""}`} />
                ))}
              </div>
              {verified && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl animate-in fade-in zoom-in">
                  <div className="size-16 rounded-full bg-emerald-500 text-white grid place-items-center shadow-lg">
                    <Check className="size-8" />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 space-y-3 text-sm relative z-10">
              {[
                ["Meal ID Linked", "Verified", Check],
                ["Allergen Lock", "Active", ShieldCheck],
                ["Temp Seal", "4.1°C", Activity],
                ["Tamper Ind.", "Intact", Package],
              ].map(([k, v, Icon]: any) => (
                <div key={k} className="flex justify-between items-center p-3 rounded-xl bg-secondary/50 border border-border">
                  <span className="text-muted-foreground font-semibold flex items-center gap-2">
                    <Icon className="size-4" /> {k}
                  </span>
                  <span className={`font-bold flex items-center gap-1.5 ${verified ? "text-emerald-500" : "text-foreground"}`}>
                    {verified && <Check className="size-3.5" />} {v}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleVerify}
              disabled={verified}
              className={`mt-6 w-full rounded-2xl py-4 text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all relative z-10 shadow-sm ${
                verified
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                  : "bg-primary text-primary-foreground hover:opacity-90 shadow-elegant"
              }`}
            >
              {verified ? <Check className="size-5" /> : <QrCode className="size-5" />}
              {verified ? "Verified Safe" : "Scan to verify"}
            </button>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 flex gap-4">
            <div className="size-12 rounded-xl bg-primary/10 grid place-items-center shrink-0">
              <ShieldCheck className="size-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Certified By</p>
              <p className="font-bold text-foreground mt-0.5">SafeMeal Lab · London</p>
              <p className="text-xs text-muted-foreground mt-1 font-semibold">ISO 22000 · HACCP · FSMA-aligned</p>
            </div>
          </div>
        </aside>
      </div>
      <style>{`
        @keyframes scan {
          to { transform: translateY(100%); }
        }
      `}</style>
    </AppLayout>
  );
}
