import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Plane, Hotel, Train, Utensils, Calendar as CalIcon,
  MessageSquare, Settings, LogOut, Search, Bell, ChevronLeft, ChevronRight,
  TrendingUp, ShieldCheck, MapPin, Sparkles, Plus, Compass, Activity, Truck, QrCode, AlertTriangle, ChefHat, Stethoscope, ShieldAlert, Loader2, InboxIcon,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip,
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import { requireAuth } from "@/lib/auth-guard";
import { toast } from "sonner";
import { AppLayout } from "@/components/app-layout";
import { useAnalysis } from "@/hooks/use-analysis";
import { useItinerary } from "@/hooks/use-itinerary";
import { useOrders } from "@/hooks/use-orders";
import { useMessages } from "@/hooks/use-messages";
import { useState } from "react";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Dashboard — SafeMeal" },
      { name: "description", content: "Your travel meals, safety profile and AI recommendations." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading, logout } = useAuth();
  const userName = user?.displayName || user?.email?.split("@")[0] || "Traveler";
  const { analysis, loading: analysisLoading } = useAnalysis();
  const { legs, loading: legsLoading } = useItinerary();
  const { orders, loading: ordersLoading } = useOrders();
  const { messages, loading: msgsLoading } = useMessages();

  async function handleLogout() {
    await logout();
    navigate({ to: "/" });
  }

  if (authLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeOrder = orders.find((o) => o.status === "in-transit" || o.status === "scheduled");

  return (
    <AppLayout>
      <TopBar name={userName} />

      {/* Active Operations Bar */}
      {activeOrder ? (
        <ActiveOperations order={activeOrder} />
      ) : null}

      <KPIRow analysis={analysis} legs={legs} orders={orders} loading={analysisLoading} />

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2"><SafetyAnalyticsCard analysis={analysis} loading={analysisLoading} /></div>
        <UpcomingTripsCard legs={legs} loading={legsLoading} />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <MealPackagesCard analysis={analysis} loading={analysisLoading} />
        <CalendarCard legs={legs} />
        <MessagesCard messages={messages} loading={msgsLoading} />
      </div>

      <EmergencySupportCard />
    </AppLayout>
  );
}

/* ------------- Top Bar ------------- */

function TopBar({ name }: { name: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 animate-in fade-in slide-in-from-top-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
          <Activity className="size-3.5" /> System Status: Optimal
        </p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight mt-1 text-foreground">
          Travel Dashboard
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 rounded-full border border-border bg-card/50 backdrop-blur-md px-5 py-3 w-80 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all">
          <Search className="size-4.5 text-muted-foreground" />
          <input placeholder="Search itineraries, meals..." className="flex-1 bg-transparent text-sm outline-none font-medium placeholder:text-muted-foreground/70" />
        </div>
        <button className="relative size-12 rounded-full border border-border bg-card/50 backdrop-blur-md grid place-items-center hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
          <Bell className="size-5" />
          <span className="absolute top-2 right-2.5 size-3 rounded-full bg-primary ring-2 ring-background animate-pulse" />
        </button>
        <Link to="/itinerary" className="rounded-full bg-foreground text-background px-6 py-3 text-sm font-bold flex items-center gap-2 hover:opacity-90 shadow-elegant transition-all hover:scale-105">
          <Plus className="size-4.5" /> New Itinerary
        </Link>
      </div>
    </div>
  );
}

/* ------------- Active Operations Bar ------------- */

function ActiveOperations({ order }: { order: { mealName: string; status: string } }) {
  return (
    <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
        <div className="flex items-center gap-4 border-r border-primary/20 pr-6">
          <div className="size-12 rounded-full bg-primary/10 text-primary grid place-items-center">
            <Truck className="size-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Active Delivery</p>
            <p className="font-display font-extrabold text-lg text-foreground">{order.mealName}</p>
          </div>
        </div>

        <div className="flex-1 w-full">
          <div className="flex justify-between text-xs font-bold mb-2">
            <span className="text-muted-foreground">Kitchen Prep</span>
            <span className="text-primary flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              {order.status === "in-transit" ? "In Transit" : "Scheduled"}
            </span>
            <span className="text-muted-foreground">Gate Hand-off</span>
          </div>
          <div className="h-2 w-full bg-primary/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: order.status === "in-transit" ? "75%" : "40%" }} />
          </div>
        </div>

        <Link to="/tracking" className="shrink-0 px-6 py-3 rounded-2xl bg-primary text-primary-foreground text-sm font-bold shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2">
          Track Live <QrCode className="size-4" />
        </Link>
      </div>
    </div>
  );
}

/* ------------- KPI ------------- */

function KPIRow({ analysis, legs, orders, loading }: { analysis: any; legs: any[]; orders: any[]; loading: boolean }) {
  const stats = [
    {
      label: "Active Itineraries",
      val: loading ? "—" : String(analysis?.activeItineraries ?? (legs.length > 0 ? 1 : 0)),
      trend: legs.length > 0 ? "On schedule" : "None yet",
      icon: Plane, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20"
    },
    {
      label: "Safe Meals Delivered",
      val: loading ? "—" : String(analysis?.totalMealsDelivered ?? orders.length),
      trend: orders.length > 0 ? `+${orders.length} total` : "None yet",
      icon: Utensils, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20"
    },
    {
      label: "AI Safety Score",
      val: loading ? "—" : `${analysis?.safetyScore ?? 0}%`,
      trend: analysis ? (analysis.safetyScore >= 90 ? "Optimal" : "Good") : "Run analysis",
      icon: ShieldCheck, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20"
    },
    {
      label: "Allergen Scans",
      val: loading ? "—" : String(analysis?.allergenScanCount ?? 0),
      trend: "0 breaches",
      icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20"
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {stats.map((s, idx) => (
        <div
          key={s.label}
          className={`relative overflow-hidden rounded-[2rem] border ${s.border} bg-card/40 backdrop-blur-md p-6 shadow-sm hover:shadow-elegant transition-all hover:-translate-y-1`}
          style={{ animationDelay: `${idx * 100}ms` }}
        >
          <div className="flex items-start justify-between">
            <div className={`size-12 rounded-2xl ${s.bg} ${s.color} grid place-items-center`}>
              <s.icon className="size-6" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${s.bg} ${s.color}`}>
              {s.trend}
            </span>
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">{s.label}</p>
          <p className="font-display text-4xl font-extrabold tracking-tight mt-1 text-foreground">
            {loading ? <Loader2 className="size-6 animate-spin text-primary" /> : s.val}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------- Safety Analytics Chart ------------- */

function SafetyAnalyticsCard({ analysis, loading }: { analysis: any; loading: boolean }) {
  const chartData = analysis?.weeklyStats ?? [
    { d: "Mon", v: 0 }, { d: "Tue", v: 0 }, { d: "Wed", v: 0 },
    { d: "Thu", v: 0 }, { d: "Fri", v: 0 }, { d: "Sat", v: 0 }, { d: "Sun", v: 0 },
  ];

  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="font-display font-extrabold text-2xl">Safety Compliance</h3>
          <p className="text-sm font-semibold text-muted-foreground mt-1">
            {loading ? "Loading..." : analysis ? "Verified safe meals — last 7 days" : "Run AI analysis to see your compliance chart"}
          </p>
        </div>
        <div className="inline-flex p-1 rounded-xl border border-border bg-secondary/50 text-xs font-bold">
          {["Weekly", "Monthly"].map((t, i) => (
            <button key={t} className={`px-4 py-2 rounded-lg transition-all ${i === 0 ? "bg-card border border-border shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="h-64 w-full">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ left: -30, right: 0, top: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="d" stroke="currentColor" className="text-muted-foreground text-xs font-semibold" tickLine={false} axisLine={false} />
              <YAxis stroke="currentColor" className="text-muted-foreground text-xs font-semibold" tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 16, border: "1px solid var(--color-border)", backgroundColor: "var(--color-card)", fontSize: 12, fontWeight: "bold" }}
                itemStyle={{ color: "var(--color-primary)" }}
              />
              <Area type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={4} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ------------- Upcoming Trips ------------- */

const LEG_TYPE_ICONS: Record<string, any> = { flight: Plane, hotel: Hotel, train: Train };

function UpcomingTripsCard({ legs, loading }: { legs: any[]; loading: boolean }) {
  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-2xl">Journey</h3>
        <Link to="/itinerary" className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full">Manage</Link>
      </div>
      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="size-6 animate-spin text-primary" /></div>
      ) : legs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
          <InboxIcon className="size-8 text-muted-foreground" />
          <p className="text-sm font-semibold text-muted-foreground">No legs planned yet</p>
          <Link to="/itinerary" className="text-xs font-bold text-primary hover:underline">+ Add your first leg</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {legs.slice(0, 3).map((t, i) => {
            const Icon = LEG_TYPE_ICONS[t.type] ?? Plane;
            const isActive = i === 0;
            return (
              <div key={t.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${isActive ? "bg-primary/5 border-primary/20" : "bg-card border-border hover:border-primary/50"}`}>
                <div className={`size-12 rounded-xl grid place-items-center shrink-0 border ${isActive ? "bg-primary/10 text-primary border-primary/20" : "bg-secondary text-foreground border-border"}`}>
                  <Icon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base text-foreground truncate">{t.title}: {t.from} → {t.to}</p>
                  <p className="text-xs font-semibold text-muted-foreground mt-0.5 flex items-center gap-2">
                    {isActive && <span className="size-1.5 rounded-full bg-primary animate-pulse" />}
                    {t.departDate} · {t.departTime}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------- Calendar ------------- */

function CalendarCard({ legs }: { legs: any[] }) {
  const [month, setMonth] = useState(new Date());
  const today = new Date().getDate();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const monthName = month.toLocaleString("en", { month: "long", year: "numeric" });

  // Days with itinerary events this month
  const eventDays = new Set<number>();
  for (const leg of legs) {
    const d = new Date(leg.createdAt);
    if (d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()) {
      eventDays.add(d.getDate());
    }
  }

  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-xl">{monthName}</h3>
        <div className="flex gap-2">
          <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="size-8 rounded-full border border-border bg-card grid place-items-center hover:bg-secondary"><ChevronLeft className="size-4" /></button>
          <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="size-8 rounded-full border border-border bg-card grid place-items-center hover:bg-secondary"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase text-muted-foreground mb-4">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells.map((c, i) => (
          <div key={i} className={`aspect-square grid place-items-center text-sm font-bold rounded-xl transition-colors ${
            c === today && month.getMonth() === new Date().getMonth() && month.getFullYear() === new Date().getFullYear()
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
              : c && eventDays.has(c)
              ? "bg-primary/10 text-primary border border-primary/20"
              : c
              ? "hover:bg-secondary border border-transparent hover:border-border text-foreground cursor-pointer"
              : ""
          }`}>{c ?? ""}</div>
        ))}
      </div>
    </div>
  );
}

/* ------------- Meal Packages ------------- */

function MealPackagesCard({ analysis, loading }: { analysis: any; loading: boolean }) {
  const topMeals = (analysis?.matchedMeals ?? [])
    .filter((m: any) => m.allergenSafe)
    .slice(0, 2);

  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-xl">AI Recommendations</h3>
        <Link to="/meals" className="text-xs font-bold text-primary">See all</Link>
      </div>
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-4"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : topMeals.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">Run AI analysis to get meal recommendations</p>
            <Link to="/ai-analysis" className="mt-3 inline-block text-xs font-bold text-primary hover:underline">Analyze Trip →</Link>
          </div>
        ) : (
          topMeals.map((p: any) => (
            <Link to="/meals" key={p.name} className="group block p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <p className="font-bold text-foreground">{p.name}</p>
                <span className="text-[10px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md flex items-center gap-1">
                  <Sparkles className="size-3" /> {p.match}% Match
                </span>
              </div>
              <p className="text-xs font-semibold text-muted-foreground">{p.tags.join(" · ")}</p>
            </Link>
          ))
        )}
        <Link to="/meals" className="block w-full py-4 text-center rounded-2xl border-2 border-dashed border-border text-sm font-bold text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors">
          <Plus className="size-4 inline-block mr-1" /> Add Meal
        </Link>
      </div>
    </div>
  );
}

/* ------------- Messages ------------- */

function MessagesCard({ messages, loading }: { messages: any[]; loading: boolean }) {
  // Show last 3 system/kitchen messages
  const recent = messages
    .filter((m) => !m.isUser)
    .slice(-3)
    .reverse();

  const typeColors: Record<string, string> = {
    hotel: "bg-blue-500/10 text-blue-500",
    kitchen: "bg-emerald-500/10 text-emerald-500",
    system: "bg-amber-500/10 text-amber-500",
    driver: "bg-emerald-500/10 text-emerald-500",
  };

  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-xl">Comms Center</h3>
        <Link to="/messages" className="text-xs font-bold text-primary">Inbox</Link>
      </div>
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-4"><Loader2 className="size-6 animate-spin text-primary" /></div>
        ) : recent.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">No messages yet</p>
            <p className="text-xs text-muted-foreground mt-1">Messages appear when you confirm orders</p>
          </div>
        ) : (
          recent.map((m, i) => (
            <div key={m.id ?? i} className="flex items-start gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-secondary/50 transition-colors cursor-pointer">
              <div className={`size-10 rounded-xl grid place-items-center shrink-0 font-bold text-sm ${typeColors[m.type] ?? "bg-secondary text-foreground"}`}>
                {m.from.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm text-foreground truncate">{m.from}</p>
                  <span className="text-[10px] font-semibold text-muted-foreground shrink-0">{m.time}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{m.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ------------- Emergency Support ------------- */

function EmergencySupportCard() {
  const contacts = [
    { label: "Allergy Emergency", icon: ShieldAlert, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
    { label: "Contact Kitchen", icon: ChefHat, color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20" },
    { label: "Hotel Reception", icon: Hotel, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
    { label: "Delivery Driver", icon: Truck, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
    { label: "Medical Info", icon: Stethoscope, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  ];
  return (
    <div className="rounded-[2rem] border border-red-500/20 bg-red-500/5 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-extrabold text-xl text-red-500 flex items-center gap-2">
            <AlertTriangle className="size-5" /> Emergency Support
          </h3>
          <p className="text-sm font-semibold text-muted-foreground mt-1">24/7 dedicated assistance for international travellers</p>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {contacts.map((c) => (
          <button
            key={c.label}
            onClick={() => toast.success(`Connecting to ${c.label}`, { description: "Priority 24/7 support line initiated." })}
            className={`flex flex-col items-center justify-center text-center p-4 rounded-2xl border bg-card hover:shadow-md transition-all ${c.border} hover:bg-secondary/50`}
          >
            <div className={`size-12 rounded-xl grid place-items-center mb-3 ${c.bg} ${c.color}`}>
              <c.icon className="size-6" />
            </div>
            <p className="text-xs font-bold text-foreground">{c.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}