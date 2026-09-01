import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { Sparkles, Plane, Hotel, Train, Clock, Zap, ArrowRight, ShieldCheck, Activity, Loader2, InboxIcon } from "lucide-react";
import { useAnalysis } from "@/hooks/use-analysis";
import { useOrders } from "@/hooks/use-orders";

export const Route = createFileRoute("/scheduling")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "AI Meal Scheduler — SafeMeal" },
      { name: "description", content: "AI-generated meal timeline that adapts to your travel in real time." },
    ],
  }),
  component: SchedulingPage,
});

const LEG_TYPE_ICONS: Record<string, any> = {
  flight: Plane,
  hotel: Hotel,
  train: Train,
};

function SchedulingPage() {
  const { analysis, loading } = useAnalysis();
  const { orders } = useOrders();

  const timeline = analysis?.scheduledMeals ?? [];
  const totalPrice = timeline.reduce((acc, m) => acc + (m.price ?? 0), 0);
  const confirmedCount = orders.filter((o) => o.status !== "delivered").length;

  return (
    <AppLayout>
      <PageHeader
        eyebrow="AI Meal Scheduling"
        title="Your itinerary, decoded into safe meals."
        description={
          loading
            ? "Loading your meal schedule..."
            : timeline.length > 0
            ? `${timeline.length} meal${timeline.length !== 1 ? "s" : ""} scheduled across your itinerary.`
            : "Run an AI analysis on your itinerary to generate a meal schedule."
        }
      >
        <div className="rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {loading ? "Loading..." : `AI Live · ${analysis?.safetyScore ?? 0}% safe`}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
              <Sparkles className="size-5 text-primary" /> AI Meal Timeline
            </h2>
            <Link to="/ai-analysis" className="text-sm font-bold text-primary hover:underline">
              Regenerate
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="size-8 animate-spin text-primary" />
            </div>
          ) : timeline.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
              <div className="size-16 rounded-2xl bg-secondary grid place-items-center">
                <InboxIcon className="size-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-bold text-foreground">No schedule yet</p>
                <p className="text-sm text-muted-foreground mt-1">Build your itinerary and run the AI analysis to generate a meal timeline.</p>
              </div>
              <Link
                to="/itinerary"
                className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
              >
                Build Itinerary
              </Link>
            </div>
          ) : (
            <div className="relative pl-8 border-l-2 border-primary/20 space-y-5">
              {timeline.map((m, idx) => {
                const Icon = LEG_TYPE_ICONS[m.legType] ?? Plane;
                return (
                  <div key={idx} className="relative animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className={`absolute -left-[37px] size-5 rounded-full grid place-items-center ${
                      m.status === "delivered" ? "bg-emerald-500" :
                      m.status === "in-transit" ? "bg-primary animate-pulse" :
                      "bg-card border-2 border-border"
                    }`}>
                      {m.status === "delivered" && <span className="text-white text-[10px]">✓</span>}
                    </div>
                    <div className="rounded-2xl border border-border p-4 hover:border-primary/50 transition-colors bg-card/40">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold text-primary">{m.time} · {m.venue}</p>
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-secondary text-muted-foreground">
                          {m.status.replace("-", " ")}
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="size-10 rounded-xl bg-primary/10 grid place-items-center text-primary">
                          <Icon className="size-4" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{m.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{m.place}</p>
                          <span className="mt-2 inline-block text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded uppercase">
                            {m.tag}
                          </span>
                        </div>
                        <span className="font-display font-bold text-foreground">${m.price}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-card to-secondary border border-border text-foreground p-6">
            <Zap className="size-5 text-primary mb-3" />
            <h3 className="font-display font-extrabold text-lg">Smart Automation</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                "Real-time itinerary-based scheduling",
                "Allergen-safe meal matching",
                "Time-zone aligned meal timing",
                "Certified kitchen coordination",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-display font-extrabold mb-4">Live Status</h3>
            <div className="space-y-3 text-sm">
              {confirmedCount > 0 ? (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <ShieldCheck className="size-4 text-emerald-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">{confirmedCount} active order{confirmedCount !== 1 ? "s" : ""}</p>
                    <p className="text-xs text-muted-foreground">Kitchen verification in progress</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-secondary border border-border">
                  <Activity className="size-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-semibold text-muted-foreground">No active orders</p>
                    <p className="text-xs text-muted-foreground">Confirm meals at checkout to activate tracking</p>
                  </div>
                </div>
              )}
              {analysis && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
                  <Sparkles className="size-4 text-primary mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Safety score: {analysis.safetyScore}%</p>
                    <p className="text-xs text-muted-foreground">{analysis.allergenScanCount} allergen scans completed</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {timeline.length > 0 && (
            <Link
              to="/checkout"
              className="block rounded-2xl bg-primary text-primary-foreground p-6 hover:scale-[1.02] transition-transform shadow-elegant"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-primary-foreground/70">Total · {timeline.length} meals</p>
              <p className="font-display text-3xl font-extrabold mt-1">${totalPrice}</p>
              <p className="mt-3 text-sm font-bold flex items-center gap-1">
                Confirm & checkout <ArrowRight className="size-4" />
              </p>
            </Link>
          )}
        </aside>
      </div>
    </AppLayout>
  );
}
