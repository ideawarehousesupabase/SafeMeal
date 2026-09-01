import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { useState, useEffect } from "react";
import { User, ShieldCheck, Bell, Lock, Sparkles, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { useUserProfile } from "@/hooks/use-user-profile";
import { useAuth } from "@/lib/auth-context";
import { processUserData } from "@/lib/meal-engine";
import { getLegs, getOrders, saveAnalysis } from "@/lib/firebase-service";

export const Route = createFileRoute("/settings")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Settings & AI Profile — SafeMeal" },
      { name: "description", content: "Manage your personalized safety profile and account settings." },
    ],
  }),
  component: SettingsPage,
});

const TABS = [
  { id: "profile", label: "User Safety Profile", icon: Sparkles },
  { id: "account", label: "Account Details", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Privacy & Security", icon: Lock },
];

const ALLERGIES_LIST = ["Peanuts", "Tree Nuts", "Dairy", "Gluten", "Soy", "Shellfish", "Fish", "Eggs"];
const DIETARY_LIST = ["None", "Vegetarian", "Vegan", "Pescatarian", "Kosher", "Halal"];
const SEVERITY_LIST = ["Mild", "Moderate", "Severe", "Anaphylactic"];

function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Account Management"
        title="Settings & Preferences"
        description="Configure your safety profile and operational preferences."
      />

      <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col md:flex-row gap-8">

        <aside className="w-full md:w-72 shrink-0">
          <nav className="flex flex-col gap-2 sticky top-24">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all text-left ${
                  activeTab === t.id
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20 scale-[1.02]"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <t.icon className={`size-5 ${activeTab === t.id ? "text-primary-foreground" : "text-muted-foreground"}`} />
                {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 max-w-3xl animate-in fade-in slide-in-from-right-4 duration-500">
          {activeTab === "profile" && <ProfileSettings />}
          {activeTab === "account" && <AccountSettings />}
          {activeTab === "notifications" && <NotificationSettings />}
          {activeTab === "security" && <SecuritySettings />}
        </main>
      </div>
    </AppLayout>
  );
}

function ProfileSettings() {
  const { profile, loading, updateProfile } = useUserProfile();
  const { user } = useAuth();
  const [allergies, setAllergies] = useState<string[]>([]);
  const [severity, setSeverity] = useState("Moderate");
  const [diet, setDiet] = useState("None");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setAllergies(profile.allergies ?? []);
      setSeverity(profile.allergySeverity ?? "Moderate");
      setDiet(profile.dietaryPreference ?? "None");
    }
  }, [profile]);

  const toggleAllergy = (a: string) => {
    setAllergies((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile({ allergies, allergySeverity: severity, dietaryPreference: diet });
      // Re-run analysis with updated profile
      const [legs, orders] = await Promise.all([getLegs(user.uid), getOrders(user.uid)]);
      const updatedProfile = { ...profile!, allergies, allergySeverity: severity, dietaryPreference: diet };
      const result = processUserData(user.uid, updatedProfile, legs, orders.length);
      await saveAnalysis(user.uid, result);
      toast.success("AI Profile Updated — meals re-analyzed.");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-primary/20 bg-primary/5 p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-4 mb-4 relative z-10">
          <div className="size-12 rounded-xl bg-primary text-primary-foreground grid place-items-center shadow-glow">
            <Sparkles className="size-6" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-2xl text-foreground">User Safety Profile</h3>
            <p className="text-sm font-semibold text-primary mt-1 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" /> Actively matching meals
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground relative z-10 max-w-lg">
          Our AI uses these settings to scan the marketplace and filter out any meals that don't match your exact dietary requirements.
        </p>
      </div>

      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
        <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Dietary Baseline</h4>
        <div className="space-y-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-bold text-muted-foreground">Primary Preference</span>
            <div className="grid grid-cols-3 gap-2">
              {DIETARY_LIST.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiet(d)}
                  className={`p-3 rounded-xl border text-sm font-semibold transition-all ${
                    diet === d ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </label>
        </div>
      </div>

      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
        <h4 className="font-bold text-lg mb-6 border-b border-border pb-4 flex items-center justify-between">
          Allergy Restrictions
          <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-1 rounded-md uppercase tracking-wider">Zero Tolerance</span>
        </h4>
        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {ALLERGIES_LIST.map((a) => {
            const selected = allergies.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => toggleAllergy(a)}
                className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                  selected ? "bg-destructive/5 border-destructive" : "border-border hover:border-primary/50"
                }`}
              >
                <span className="text-sm font-bold">{a}</span>
                {selected && <Check className="size-4 text-destructive" />}
              </button>
            );
          })}
        </div>

        {allergies.length > 0 && (
          <div className="space-y-3 animate-in fade-in zoom-in-95">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <span className="size-2 rounded-full bg-destructive animate-pulse" />
              Allergy Severity
            </label>
            <div className="flex gap-2 p-1 bg-secondary rounded-xl">
              {SEVERITY_LIST.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeverity(s)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    severity === s ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-elegant disabled:opacity-60 flex items-center gap-2"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {saving ? "Saving & re-analyzing..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}

function AccountSettings() {
  const { profile, loading } = useUserProfile();
  const { user } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="size-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
        <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Personal Information</h4>
        <div className="grid sm:grid-cols-2 gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-bold text-muted-foreground">Full Name</span>
            <input
              defaultValue={profile?.name ?? user?.displayName ?? ""}
              className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm font-medium"
              readOnly
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-bold text-muted-foreground">Email Address</span>
            <input
              defaultValue={profile?.email ?? user?.email ?? ""}
              disabled
              className="bg-secondary/50 border border-border rounded-xl px-4 py-3 outline-none text-sm font-medium opacity-70 cursor-not-allowed"
            />
          </label>
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-bold text-muted-foreground">Preferred Delivery Method</span>
            <input
              defaultValue={profile?.preferredDeliveryMethod ?? "Airport"}
              readOnly
              className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none text-sm font-medium"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
        <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Delivery Alerts</h4>
        <div className="space-y-6">
          {[
            { title: "Kitchen Dispatch", desc: "When your meal leaves the certified kitchen." },
            { title: "Approaching Gate", desc: "When the driver is 5 minutes from your terminal." },
            { title: "Delivery Hand-off", desc: "Confirmation of successful secure transfer." },
          ].map((n) => (
            <div key={n.title} className="flex items-center justify-between">
              <div>
                <p className="font-bold text-sm">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{n.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-secondary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
        <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Data Privacy</h4>
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-secondary/50">
            <ShieldCheck className="size-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Privacy Settings</p>
              <p className="text-muted-foreground mt-1 leading-relaxed">
                Your dietary and allergy information is encrypted at rest and in transit. We only share anonymized requirements with kitchens, never your personal identity.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6">
          <button className="text-sm font-bold text-destructive hover:underline">
            Delete Account & All Data
          </button>
        </div>
      </div>
    </div>
  );
}
