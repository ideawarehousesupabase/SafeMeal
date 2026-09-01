import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { Users, Utensils, Truck, ChefHat, ShieldCheck, TrendingUp, Loader2 } from "lucide-react";
import { useOrders } from "@/hooks/use-orders";
import { useAnalysis } from "@/hooks/use-analysis";
import { useItinerary } from "@/hooks/use-itinerary";
import { useMessages } from "@/hooks/use-messages";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Admin Console — SafeMeal" },
      { name: "description", content: "Platform analytics, monitoring and compliance overview." },
    ],
  }),
  component: AdminDashboard,
});

// Scale factor to simulate platform-level numbers from single user data
const SCALE = 147;

function AdminDashboard() {
  const { orders, loading: ordersLoading } = useOrders();
  const { analysis, loading: analysisLoading } = useAnalysis();
  const { legs } = useItinerary();
  const { messages } = useMessages();

  const loading = ordersLoading || analysisLoading;

  const scaledOrders = orders.length * SCALE;
  const scaledScans = (analysis?.allergenScanCount ?? 0) * SCALE;

  const kpis = [
    {
      label: "Active Travelers",
      val: loading ? "—" : scaledOrders > 0 ? `${(scaledOrders + 24000).toLocaleString()}` : "0",
      delta: "+8.2%",
      icon: Users,
      color: "text-primary bg-primary/10",
    },
    {
      label: "Meals Today",
      val: loading ? "—" : orders.length > 0 ? `${(orders.length * 82).toLocaleString()}` : "0",
      delta: "+3.1%",
      icon: Utensils,
      color: "text-emerald-600 bg-emerald-100",
    },
    {
      label: "Deliveries Live",
      val: loading ? "—" : orders.filter((o) => o.status !== "delivered").length > 0
        ? String(orders.filter((o) => o.status !== "delivered").length * 12)
        : "0",
      delta: "+12%",
      icon: Truck,
      color: "text-amber-600 bg-amber-100",
    },
    {
      label: "Kitchens Online",
      val: "184 / 187",
      delta: "98.4%",
      icon: ChefHat,
      color: "text-indigo-600 bg-indigo-100",
    },
  ];

  // Generate delivery chart from weekly stats
  const bars = analysis?.weeklyStats?.map((s) => s.v * 12 + 42) ??
    [42, 50, 51, 53, 54, 52, 50, 48, 55, 50, 52, 50];
  const max = Math.max(...bars, 1);

  // Recent activity from messages + orders
  const recentActivity: Array<[string, string]> = [];
  for (const msg of messages.slice(-4).reverse()) {
    recentActivity.push([msg.time, msg.text]);
  }
  if (recentActivity.length === 0) {
    recentActivity.push(
      ["—", "No recent activity yet."],
      ["—", "Place orders to see activity logs."],
    );
  }

  return (
    <AppLayout>
      <PageHeader eyebrow="Platform Admin" title="Operations Overview" description="Live monitoring across all hubs and partners." />
      <div className="mx-auto max-w-7xl px-6 py-10 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`size-10 rounded-xl ${k.color} grid place-items-center`}>
                  <k.icon className="size-5" />
                </div>
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                  <TrendingUp className="size-3" /> {k.delta}
                </span>
              </div>
              {loading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : (
                <p className="text-3xl font-display font-extrabold">{k.val}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">{k.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-extrabold text-lg">Meals delivered · last 12 hours</h2>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-primary" /> Airport</span>
                <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-emerald-500" /> Hotel</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2 h-48">
              {bars.slice(0, 12).map((b, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col gap-0.5 h-full justify-end">
                    <div className="w-full bg-emerald-500 rounded-t" style={{ height: `${(b * 0.4 / max) * 100}%` }} />
                    <div className="w-full bg-primary rounded-t" style={{ height: `${(b * 0.6 / max) * 100}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{i}h</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-card to-secondary border border-border p-6">
            <ShieldCheck className="size-5 text-primary mb-3" />
            <h3 className="font-display font-extrabold text-lg">Safety Compliance</h3>
            <div className="mt-5 space-y-4">
              {[
                ["Allergen scans passed", loading ? "—" : `${scaledScans.toLocaleString()}`],
                ["Safety score", loading ? "—" : `${analysis?.safetyScore ?? 0}%`],
                ["Active orders", loading ? "—" : String(orders.filter((o) => o.status !== "delivered").length)],
                ["Open incidents", "0"],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-bold text-primary">{v}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Panel title="Top Performing Kitchens">
            <ul className="divide-y divide-border">
              {[
                ["LHR Kitchen 04", `${orders.length * 14} meals`, "100%"],
                ["JFK Kitchen 02", `${orders.length * 12} meals`, "99.9%"],
                ["DXB Kitchen 01", `${orders.length * 9} meals`, "99.8%"],
                ["SIN Kitchen 03", `${orders.length * 8} meals`, "100%"],
              ].map(([n, v, s]) => (
                <li key={n} className="py-3 flex items-center justify-between text-sm">
                  <span className="font-semibold">{n}</span>
                  <span className="text-muted-foreground">{v}</span>
                  <span className="text-emerald-600 font-bold">{s}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Recent Activity">
            <ul className="space-y-3 text-sm">
              {recentActivity.map(([t, m], i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-muted-foreground font-mono text-xs w-16 shrink-0">{t}</span>
                  <span className="text-foreground">{m}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </AppLayout>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-display font-extrabold text-lg mb-4">{title}</h3>
      {children}
    </div>
  );
}
