import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Plane, Hotel, Train, Utensils, Calendar as CalIcon,
  MessageSquare, Settings, LogOut, Search, Bell, ChevronLeft, ChevronRight,
  TrendingUp, ShieldCheck, MapPin, Sparkles, Plus, Compass, Bookmark, Activity, Truck, QrCode, AlertTriangle, ShieldAlert, ChefHat, Stethoscope
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
} from "recharts";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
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
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate({ to: "/onboarding" });
      } else {
        setUserName(user.displayName || user.email?.split("@")[0] || "Traveler");
        setUserEmail(user.email ?? "");
        setReady(true);
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  async function logout() {
    await signOut(auth);
    toast.success("Logged out");
    navigate({ to: "/" });
  }

  if (!ready) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      {/* Subtle Background Effects */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(var(--color-primary),0.05),transparent_50%)]" />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_bottom_left,rgba(var(--color-accent),0.05),transparent_50%)]" />

      <div className="mx-auto max-w-[1600px] px-4 py-4 lg:px-6 lg:py-6 grid lg:grid-cols-[260px_1fr] gap-8 relative z-10">
        <Sidebar onLogout={logout} email={userEmail} name={userName} />
        <main className="min-w-0 space-y-8 pb-10">
          <TopBar name={userName} />
          
          {/* Active Operations Bar */}
          <ActiveOperations />

          <KPIRow />
          
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2"><SafetyAnalyticsCard /></div>
            <UpcomingTripsCard />
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <MealPackagesCard />
            <CalendarCard />
            <MessagesCard />
          </div>

          <EmergencySupportCard />
        </main>
      </div>
    </div>
  );
}

/* ------------- Sidebar ------------- */

function Sidebar({ onLogout, email, name }: { onLogout: () => void; email: string; name: string }) {
  const items: { icon: any; label: string; to: string; active?: boolean }[] = [
    { icon: LayoutDashboard, label: "Travel Dashboard", to: "/dashboard", active: true },
    { icon: Compass, label: "Itinerary Builder", to: "/itinerary" },
    { icon: Sparkles, label: "AI Match Engine", to: "/ai-analysis" },
    { icon: Utensils, label: "Meal Marketplace", to: "/meals" },
    { icon: MapPin, label: "Live Tracking", to: "/tracking" },
    { icon: MessageSquare, label: "Communications", to: "/messages" },
  ];

  return (
    <aside className="hidden lg:flex flex-col rounded-[2rem] border border-border bg-card/40 backdrop-blur-2xl p-6 sticky top-6 h-[calc(100vh-3rem)] shadow-sm">
      <Link to="/" className="flex items-center gap-3 mb-10 px-2">
        <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center shadow-glow">
          <ShieldCheck className="size-5 text-primary-foreground" />
        </div>
        <span className="font-display text-2xl font-extrabold tracking-tight">
          SAFE<span className="text-primary">MEAL</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1.5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Main Menu</p>
        {items.map((it) => (
          <Link
            key={it.label}
            to={it.to}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
              it.active
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20 scale-105"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <it.icon className="size-4.5" />
            {it.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-border pt-6 space-y-1.5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Preferences</p>
        <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground">
          <Settings className="size-4.5" /> Settings
        </Link>
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors">
          <LogOut className="size-4.5" /> Logout
        </button>
        <div className="mt-6 flex items-center gap-3 px-3 py-3 rounded-2xl bg-secondary/50 border border-border">
          <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center font-bold text-base shadow-sm">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold truncate text-foreground">{name}</p>
            <p className="text-[10px] font-semibold text-muted-foreground truncate flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" /> Profile Active
            </p>
          </div>
        </div>
      </div>
    </aside>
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

function ActiveOperations() {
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
            <p className="font-display font-extrabold text-lg text-foreground">Transatlantic Salmon</p>
          </div>
        </div>
        
        <div className="flex-1 w-full">
           <div className="flex justify-between text-xs font-bold mb-2">
             <span className="text-muted-foreground">Kitchen Prep</span>
             <span className="text-primary flex items-center gap-1"><span className="size-1.5 rounded-full bg-primary animate-pulse"/> In Transit (LHR T5)</span>
             <span className="text-muted-foreground">Gate Hand-off</span>
           </div>
           <div className="h-2 w-full bg-primary/10 rounded-full overflow-hidden">
             <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: '65%' }} />
           </div>
        </div>

        <Link to="/tracking" className="shrink-0 px-6 py-3 rounded-2xl bg-primary text-primary-foreground text-sm font-bold shadow-sm hover:opacity-90 transition-opacity flex items-center gap-2">
          Track Live <QrCode className="size-4" />
        </Link>
      </div>
    </div>
  )
}

/* ------------- KPI ------------- */

function KPIRow() {
  const stats = [
    { label: "Active Itineraries", val: "3", trend: "On schedule", icon: Plane, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
    { label: "Safe Meals Delivered", val: "24", trend: "+2 this trip", icon: Utensils, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
    { label: "AI Safety Score", val: "99.9%", trend: "Optimal", icon: ShieldCheck, color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
    { label: "Allergen Scans", val: "142", trend: "0 breaches", icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      {stats.map((s, idx) => (
        <div key={s.label} className={`relative overflow-hidden rounded-[2rem] border ${s.border} bg-card/40 backdrop-blur-md p-6 shadow-sm hover:shadow-elegant transition-all hover:-translate-y-1`} style={{ animationDelay: `${idx * 100}ms` }}>
          <div className="flex items-start justify-between">
            <div className={`size-12 rounded-2xl ${s.bg} ${s.color} grid place-items-center`}>
              <s.icon className="size-6" />
            </div>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${s.bg} ${s.color}`}>
              {s.trend}
            </span>
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">{s.label}</p>
          <p className="font-display text-4xl font-extrabold tracking-tight mt-1 text-foreground">{s.val}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------- Revenue / Meals chart ------------- */

const chartData = [
  { d: "Mon", v: 2 }, { d: "Tue", v: 1 }, { d: "Wed", v: 3 },
  { d: "Thu", v: 0 }, { d: "Fri", v: 4 }, { d: "Sat", v: 2 }, { d: "Sun", v: 5 },
];

function SafetyAnalyticsCard() {
  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="font-display font-extrabold text-2xl">Safety Compliance</h3>
          <p className="text-sm font-semibold text-muted-foreground mt-1">Verified safe meals delivered in the last 7 days</p>
        </div>
        <div className="inline-flex p-1 rounded-xl border border-border bg-secondary/50 text-xs font-bold">
          {["Weekly", "Monthly"].map((t, i) => (
            <button key={t} className={`px-4 py-2 rounded-lg transition-all ${i === 0 ? "bg-card border border-border shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="h-64 w-full">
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
              contentStyle={{ borderRadius: 16, border: "1px solid var(--color-border)", backgroundColor: "var(--color-card)", fontSize: 12, fontWeight: 'bold' }} 
              itemStyle={{ color: 'var(--color-primary)' }}
            />
            <Area type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={4} fill="url(#g1)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ------------- Upcoming Trips ------------- */

function UpcomingTripsCard() {
  const trips = [
    { route: "LHR → JFK (Active)", date: "Today · BA112", icon: Plane, tint: "bg-primary/10 text-primary border-primary/20", active: true },
    { route: "The Edition NY", date: "Tomorrow · Check-in", icon: Hotel, tint: "bg-secondary text-foreground border-border", active: false },
    { route: "Penn Station → BOS", date: "Sun, Mar 16 · Acela", icon: Train, tint: "bg-secondary text-foreground border-border", active: false },
  ];
  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-2xl">Journey</h3>
        <Link to="/itinerary" className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full">Manage</Link>
      </div>
      <div className="space-y-4">
        {trips.map((t) => (
          <div key={t.route} className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${t.active ? "bg-primary/5 border-primary/20" : "bg-card border-border hover:border-primary/50"}`}>
            <div className={`size-12 rounded-xl ${t.tint} border grid place-items-center shrink-0`}>
               <t.icon className="size-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-base text-foreground truncate">{t.route}</p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5 flex items-center gap-2">
                 {t.active && <span className="size-1.5 rounded-full bg-primary animate-pulse" />}
                 {t.date}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


/* ------------- Calendar ------------- */

function CalendarCard() {
  const [month, setMonth] = useState(new Date(2026, 6, 1)); // July 2026
  const today = 12;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const monthName = month.toLocaleString("en", { month: "long", year: "numeric" });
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
            c === today ? "bg-primary text-primary-foreground shadow-md shadow-primary/30" :
            c && [14, 15, 16].includes(c) ? "bg-primary/10 text-primary border border-primary/20" :
            c ? "hover:bg-secondary border border-transparent hover:border-border text-foreground cursor-pointer" : ""
          }`}>{c ?? ""}</div>
        ))}
      </div>
    </div>
  );
}

/* ------------- Meal Packages ------------- */

function MealPackagesCard() {
  const packs = [
    { name: "Altitude Zen Bowl", tag: "Vegan · Nut-Free", match: 96 },
    { name: "Hydration Plus", tag: "Electrolyte rich", match: 88 },
  ];
  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-extrabold text-xl">AI Recommendations</h3>
        </div>
        <Link to="/meals" className="text-xs font-bold text-primary">See all</Link>
      </div>
      <div className="space-y-4">
        {packs.map((p) => (
          <Link to="/meals" key={p.name} className="group block p-5 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all hover:shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="font-bold text-foreground">{p.name}</p>
              <span className="text-[10px] font-extrabold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-md flex items-center gap-1"><Sparkles className="size-3"/> {p.match}% Match</span>
            </div>
            <p className="text-xs font-semibold text-muted-foreground">{p.tag}</p>
          </Link>
        ))}
        <Link to="/meals" className="block w-full py-4 text-center rounded-2xl border-2 border-dashed border-border text-sm font-bold text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors">
          <Plus className="size-4 inline-block mr-1" /> Add Meal
        </Link>
      </div>
    </div>
  );
}

/* ------------- Messages ------------- */

function MessagesCard() {
  const msgs = [
    { from: "The Edition NY", text: "Your check-in meal is secured.", time: "10:30", type: "hotel" },
    { from: "System", text: "Flight BA112 delayed 20m. Meals adjusted.", time: "09:15", type: "system" },
    { from: "Driver (Alex)", text: "Approaching Terminal 5.", time: "Just now", type: "driver" },
  ];
  return (
    <div className="rounded-[2rem] border border-border bg-card/50 backdrop-blur-xl p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-extrabold text-xl">Comms Center</h3>
        <Link to="/messages" className="text-xs font-bold text-primary">Inbox</Link>
      </div>
      <div className="space-y-4">
        {msgs.map((m, i) => (
          <div key={i} className="flex items-start gap-4 p-4 rounded-2xl border border-border bg-card hover:bg-secondary/50 transition-colors cursor-pointer">
            <div className={`size-10 rounded-xl grid place-items-center shrink-0 font-bold text-sm ${
              m.type === "hotel" ? "bg-blue-500/10 text-blue-500" :
              m.type === "system" ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"
            }`}>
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
        ))}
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
          <button key={c.label} className={`flex flex-col items-center justify-center text-center p-4 rounded-2xl border bg-card hover:shadow-md transition-all ${c.border} hover:bg-secondary/50`}>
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