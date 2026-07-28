import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { useState } from "react";
import { User, ShieldCheck, Bell, CreditCard, Lock, Smartphone, Globe, Sparkles } from "lucide-react";
import { toast } from "sonner";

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
        
        {/* Navigation Sidebar */}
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

        {/* Content Area */}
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
   const [saved, setSaved] = useState(false);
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
               Our AI uses these settings to scan the marketplace and filter out any meals that don't match your exact dietary requirements with 100% certainty.
            </p>
         </div>

         <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
            <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Dietary Baseline</h4>
            <div className="space-y-4">
               <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-muted-foreground">Primary Preference</span>
                  <select className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm font-medium">
                     <option>None (Omnivore)</option>
                     <option>Vegetarian</option>
                     <option>Vegan</option>
                     <option>Pescatarian</option>
                  </select>
               </label>
               <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-muted-foreground">Religious / Cultural Restrictions</span>
                  <select className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm font-medium">
                     <option>None</option>
                     <option>Halal (Strict)</option>
                     <option>Kosher (Certified)</option>
                  </select>
               </label>
            </div>
         </div>

         <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
            <h4 className="font-bold text-lg mb-6 border-b border-border pb-4 flex items-center justify-between">
               Allergy Restrictions
               <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-1 rounded-md uppercase tracking-wider">Zero Tolerance</span>
            </h4>
            <div className="grid sm:grid-cols-2 gap-4">
               {["Peanuts", "Tree Nuts", "Dairy", "Eggs", "Soy", "Wheat/Gluten", "Fish", "Shellfish"].map(a => (
                  <label key={a} className="flex items-center gap-3 p-4 rounded-xl border border-border hover:border-primary/50 cursor-pointer transition-colors has-[:checked]:bg-primary/5 has-[:checked]:border-primary">
                     <input type="checkbox" defaultChecked={["Dairy", "Peanuts"].includes(a)} className="size-4 accent-primary" />
                     <span className="text-sm font-bold">{a}</span>
                  </label>
               ))}
            </div>
         </div>

         <div className="flex justify-end pt-4">
            <button 
               onClick={() => { setSaved(true); toast.success("AI Profile Updated"); setTimeout(() => setSaved(false), 2000); }}
               className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-elegant"
            >
               {saved ? "Saved!" : "Save Profile"}
            </button>
         </div>
      </div>
   )
}

function AccountSettings() {
   return (
      <div className="space-y-6">
         <div className="rounded-[2rem] border border-border bg-card p-8 shadow-sm">
            <h4 className="font-bold text-lg mb-6 border-b border-border pb-4">Personal Information</h4>
            <div className="grid sm:grid-cols-2 gap-6">
               <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-muted-foreground">Full Name</span>
                  <input defaultValue="Traveler" className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm font-medium" />
               </label>
               <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-muted-foreground">Email Address</span>
                  <input defaultValue="user@example.com" disabled className="bg-secondary/50 border border-border rounded-xl px-4 py-3 outline-none text-sm font-medium opacity-70 cursor-not-allowed" />
               </label>
               <label className="flex flex-col gap-2 sm:col-span-2">
                  <span className="text-sm font-bold text-muted-foreground">Phone Number (For Delivery SMS)</span>
                  <input defaultValue="+1 (555) 000-0000" className="bg-secondary border border-border rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm font-medium" />
               </label>
            </div>
         </div>
      </div>
   )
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
                  { title: "Delivery Hand-off", desc: "Confirmation of successful secure transfer." }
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
   )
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
   )
}

