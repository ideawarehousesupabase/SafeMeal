import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { Plane, Hotel, Train, Plus, MapPin, Clock, Sparkles, ArrowRight, Trash2, CheckCircle2, Calendar, Loader2, InboxIcon } from "lucide-react";
import { useItinerary } from "@/hooks/use-itinerary";
import type { ItineraryLeg } from "@/lib/firebase-service";
import { toast } from "sonner";

export const Route = createFileRoute("/itinerary")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Travel Itinerary Planner — SafeMeal" },
      { name: "description", content: "Add flights, hotels and trains. Our AI maps every safe meal." },
    ],
  }),
  component: ItineraryPage,
});

const ICONS = { flight: Plane, hotel: Hotel, train: Train };

function ItineraryPage() {
  const navigate = useNavigate();
  const { legs, loading, addLeg, deleteLeg } = useItinerary();

  const [draft, setDraft] = useState<{
    type: ItineraryLeg["type"];
    title: string;
    from: string;
    to: string;
    departDateTime: string;
    arriveDateTime: string;
  }>({
    type: "flight", title: "", from: "", to: "", departDateTime: "", arriveDateTime: ""
  });

  const [saving, setSaving] = useState(false);

  const remove = async (id: string) => {
    try {
      await deleteLeg(id);
      toast.success("Leg removed from itinerary.");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to remove leg.");
    }
  };

  const add = async () => {
    if (!draft.title.trim() || !draft.from.trim() || !draft.to.trim()) {
      toast.error("Please fill all location fields.");
      return;
    }
    if (!draft.departDateTime) {
      toast.error("Departure time is required.");
      return;
    }

    const d = new Date(draft.departDateTime);
    const departDate = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const departTime = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

    let arriveDate: string | undefined;
    let arriveTime: string | undefined;
    if (draft.arriveDateTime) {
      const a = new Date(draft.arriveDateTime);
      arriveDate = a.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      arriveTime = a.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    }

    setSaving(true);
    try {
      await addLeg({
        type: draft.type,
        title: draft.title,
        from: draft.from,
        to: draft.to,
        departDate,
        departTime,
        arriveDate,
        arriveTime,
      });
      setDraft({ type: draft.type, title: "", from: "", to: "", departDateTime: "", arriveDateTime: "" });
      toast.success(`${draft.type === "flight" ? "Flight" : draft.type === "hotel" ? "Hotel" : "Train"} added to itinerary.`);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save leg.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Trip Planner"
        title="Build your travel itinerary"
        description="Add every leg of your journey. Our AI analyzes locations, layovers, and travel times to ensure you never miss a safe meal."
      >
        <button
          onClick={() => navigate({ to: "/ai-analysis" })}
          disabled={legs.length === 0}
          className="rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground flex items-center gap-2 hover:opacity-90 transition-opacity shadow-elegant disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Sparkles className="size-4" /> Analyze Trip
        </button>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-6 py-10 grid lg:grid-cols-3 gap-8">

        {/* Timeline Visualization */}
        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-border bg-card/40 backdrop-blur-xl p-8 shadow-sm">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-foreground tracking-tight">Active Journey</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {loading ? "Loading..." : `${legs.length} leg${legs.length !== 1 ? "s" : ""} planned`}
                </p>
              </div>
              <div className="px-4 py-2 rounded-full bg-secondary text-xs font-bold text-foreground">
                {legs.length} legs
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="size-8 animate-spin text-primary" />
              </div>
            ) : legs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
                <div className="size-16 rounded-2xl bg-secondary grid place-items-center">
                  <InboxIcon className="size-8 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-bold text-foreground">No legs yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Add your first flight, hotel, or train below.</p>
                </div>
              </div>
            ) : (
              <div className="relative pl-8 space-y-8">
                {/* Vertical line */}
                <div className="absolute left-[15px] top-4 bottom-[80px] w-[2px] bg-gradient-to-b from-primary via-accent to-transparent rounded-full" />

                {legs.map((leg) => {
                  const Icon = ICONS[leg.type];
                  return (
                    <div key={leg.id} className="relative animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="absolute -left-[45px] top-4 size-8 rounded-full border-4 border-background bg-primary shadow-sm flex items-center justify-center">
                        <div className="size-2 rounded-full bg-primary-foreground" />
                      </div>

                      <div className="rounded-2xl border border-border bg-card/60 p-5 hover:border-primary/50 transition-all group shadow-sm hover:shadow-elegant">
                        <div className="flex flex-col sm:flex-row gap-5">
                          <div className="flex-1 flex flex-col justify-center">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="size-10 rounded-xl bg-primary/10 grid place-items-center text-primary shrink-0">
                                <Icon className="size-5" />
                              </div>
                              <div>
                                <h3 className="font-bold text-lg leading-none">{leg.title}</h3>
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{leg.type}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-2">
                              <div>
                                <p className="text-sm font-semibold text-foreground">{leg.from}</p>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                  <Calendar className="size-3.5" /> {leg.departDate} • {leg.departTime}
                                </div>
                              </div>
                              {leg.arriveTime ? (
                                <div>
                                  <p className="text-sm font-semibold text-foreground">{leg.to}</p>
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                    <Clock className="size-3.5" /> {leg.arriveDate} • {leg.arriveTime}
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  <p className="text-sm font-semibold text-foreground">{leg.to}</p>
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                                    <MapPin className="size-3.5" /> Arrival
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center sm:items-start justify-end">
                            <button
                              onClick={() => remove(leg.id)}
                              className="opacity-0 group-hover:opacity-100 p-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
                              title="Remove leg"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="relative pt-4">
                  <div className="absolute -left-[43px] top-9 size-6 rounded-full border-4 border-background bg-muted z-10" />
                  <button
                    onClick={() => {
                      const form = document.getElementById("add-leg-form");
                      form?.scrollIntoView({ behavior: "smooth" });
                      setTimeout(() => {
                        document.getElementById("leg-identifier-input")?.focus();
                      }, 500);
                    }}
                    className="w-full rounded-2xl border-2 border-dashed border-border p-5 text-sm font-bold text-muted-foreground hover:border-primary hover:text-primary flex items-center justify-center gap-2 transition-colors bg-card/20"
                  >
                    <Plus className="size-5" /> Add another leg
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add Form & AI Status */}
        <aside className="space-y-6">
          <div id="add-leg-form" className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display font-extrabold text-lg mb-5">Add Leg</h3>
            <div className="grid grid-cols-3 gap-2 mb-6">
              {(["flight", "hotel", "train"] as const).map((t) => {
                const Icon = ICONS[t];
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, type: t }))}
                    className={`rounded-xl border p-3 transition-all flex flex-col items-center gap-2 ${
                      draft.type === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/40 hover:bg-primary/5 text-muted-foreground"
                    }`}
                  >
                    <Icon className="size-5" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">{t}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Identifier</label>
                <input
                  id="leg-identifier-input"
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  placeholder={draft.type === "flight" ? "Flight No. (e.g. BA 112)" : draft.type === "hotel" ? "Hotel Name" : "Train No."}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">From</label>
                  <input
                    value={draft.from}
                    onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
                    placeholder="Departure"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">To</label>
                  <input
                    value={draft.to}
                    onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
                    placeholder="Arrival"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Departs</label>
                  <input
                    type="datetime-local"
                    value={draft.departDateTime}
                    onChange={(e) => setDraft((d) => ({ ...d, departDateTime: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                  />
                </div>
                {draft.type !== "hotel" && (
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Arrives</label>
                    <input
                      type="datetime-local"
                      value={draft.arriveDateTime}
                      onChange={(e) => setDraft((d) => ({ ...d, arriveDateTime: e.target.value }))}
                      className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                    />
                  </div>
                )}
              </div>

              <button
                onClick={add}
                disabled={saving}
                type="button"
                className="w-full rounded-xl bg-secondary text-foreground py-3.5 text-sm font-bold hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2 mt-2 border border-border disabled:opacity-60"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {saving ? "Saving..." : "Add to itinerary"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
            <Sparkles className="size-6 text-primary mb-3 relative z-10" />
            <h3 className="font-display font-extrabold text-lg relative z-10">
              {legs.length === 0 ? "Add legs to get started" : "AI Ready for Analysis"}
            </h3>
            <p className="text-sm text-muted-foreground mt-2 relative z-10 leading-relaxed">
              {legs.length === 0
                ? "Add at least one flight, hotel, or train leg above, then analyze your trip."
                : `${legs.length} leg${legs.length !== 1 ? "s" : ""} detected. Our AI can now scan for verified kitchens and calculate optimal delivery windows.`}
            </p>
            <button
              onClick={() => navigate({ to: "/ai-analysis" })}
              disabled={legs.length === 0}
              className="mt-5 w-full rounded-xl bg-primary text-primary-foreground py-3 text-sm font-bold shadow-elegant hover:opacity-90 transition-opacity flex items-center justify-center gap-2 relative z-10 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Analyze Trip <ArrowRight className="size-4" />
            </button>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}
