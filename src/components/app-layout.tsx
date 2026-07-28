import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Utensils,
  MapPin,
  MessageSquare,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const userName = user?.displayName || user?.email?.split("@")[0] || "Traveler";
  const userEmail = user?.email ?? "";

  async function handleLogout() {
    await logout();
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground flex flex-col">
      {/* Subtle Background Effects */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(var(--color-primary),0.05),transparent_50%)]" />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_bottom_left,rgba(var(--color-accent),0.05),transparent_50%)]" />

      <div className="mx-auto w-full max-w-[1600px] px-4 py-4 lg:px-6 lg:py-6 grid lg:grid-cols-[260px_1fr] gap-8 relative z-10 flex-1">
        <Sidebar onLogout={handleLogout} name={userName} />
        <main className="min-w-0 space-y-8 pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({ onLogout, name }: { onLogout: () => void; name: string }) {
  const location = useLocation();
  const pathname = location.pathname;

  const items = [
    { icon: LayoutDashboard, label: "Travel Dashboard", to: "/dashboard" },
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
        {items.map((it) => {
          const isActive = pathname.startsWith(it.to);
          return (
            <Link
              key={it.label}
              to={it.to}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20 scale-105"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <it.icon className="size-4.5" />
              {it.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border pt-6 space-y-1.5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Preferences</p>
        <Link to="/settings" className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${pathname.startsWith('/settings') ? 'bg-primary text-primary-foreground scale-105 shadow-sm' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}>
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
