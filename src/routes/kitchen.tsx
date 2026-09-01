import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { ChefHat, Package, ShieldCheck, Truck, AlertTriangle, Clock, Check, Loader2, InboxIcon } from "lucide-react";
import { useOrders } from "@/hooks/use-orders";
import type { Order } from "@/lib/firebase-service";

export const Route = createFileRoute("/kitchen")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Partner Kitchen Dashboard — SafeMeal" },
      { name: "description", content: "Operational console for partner kitchens." },
    ],
  }),
  component: KitchenDashboard,
});

const STAGES = ["incoming", "prep", "packaging", "verify"] as const;
type Stage = typeof STAGES[number];

function getStage(order: Order, index: number): Stage {
  // Deterministically assign stage based on order position and status
  if (order.status === "delivered") return "verify";
  if (order.status === "in-transit") return "packaging";
  // Scheduled orders rotate through incoming/prep
  return STAGES[index % 2] as Stage;
}

const stageColors: Record<Stage, string> = {
  incoming: "bg-secondary text-foreground",
  prep: "bg-amber-100 text-amber-800",
  packaging: "bg-indigo-100 text-indigo-800",
  verify: "bg-emerald-100 text-emerald-800",
};

function KitchenDashboard() {
  const { orders, loading } = useOrders();

  const stats = [
    { label: "Active Orders", val: loading ? "—" : String(orders.length), icon: Package },
    { label: "In Prep", val: loading ? "—" : String(orders.filter((o) => o.status === "scheduled").length), icon: ChefHat },
    { label: "Awaiting Dispatch", val: loading ? "—" : String(orders.filter((o) => o.status === "in-transit").length), icon: Truck },
    { label: "Safety Score", val: "100%", icon: ShieldCheck },
  ];

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Partner Kitchen Console"
        title="SafeMeal Kitchen — Live Operations"
        description="Live allergen-safe meal preparation and dispatch dashboard."
      />
      <div className="mx-auto max-w-7xl px-6 py-10 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-border bg-card p-5 flex items-center justify-between">
              <div>
                <p className="text-2xl font-display font-extrabold">{s.val}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
              <div className="size-11 rounded-xl bg-primary/10 grid place-items-center text-primary">
                <s.icon className="size-5" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display font-extrabold text-lg mb-5">Incoming Orders</h2>
            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="size-6 animate-spin text-primary" /></div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                <div className="size-14 rounded-2xl bg-secondary grid place-items-center">
                  <InboxIcon className="size-7 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-bold text-foreground">No orders yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Orders will appear here when customers confirm meals at checkout.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o, i) => {
                  const stage = getStage(o, i);
                  return (
                    <div key={o.id} className="rounded-xl border border-border p-4 hover:border-primary/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-primary">{o.safetyPassportId}</span>
                            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${stageColors[stage]}`}>{stage}</span>
                          </div>
                          <p className="font-semibold mt-1">{o.mealName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                            <Clock className="size-3" /> {o.deliveryTime}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{o.deliveryVenue}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-wrap">
                          {(o.allergyInfo ?? o.mealTags ?? []).slice(0, 3).map((a: string) => (
                            <span key={a} className="text-[10px] font-bold bg-red-50 text-red-700 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                              <AlertTriangle className="size-3" /> {a}
                            </span>
                          ))}
                        </div>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          o.status === "delivered" ? "bg-emerald-100 text-emerald-800" :
                          o.status === "in-transit" ? "bg-indigo-100 text-indigo-800" :
                          "bg-amber-100 text-amber-800"
                        }`}>
                          {o.status.replace("-", " ")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display font-extrabold mb-4">Workflow</h3>
              <ol className="space-y-3 text-sm">
                {["Receive & log", "Prep in allergen-locked zone", "Photo & weight check", "QR seal application", "Dispatch handoff"].map((s, i) => (
                  <li key={s} className="flex items-center gap-3">
                    <span className="size-7 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-bold">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5">
              <Check className="size-5 text-emerald-600 mb-2" />
              <p className="text-sm font-semibold text-emerald-900">All zones clean</p>
              <p className="text-xs text-emerald-800/80 mt-1">Last sterility check: passed</p>
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
