import { requireAuth } from "@/lib/auth-guard";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, ShieldCheck, Database, Map, UserCircle, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/ai-analysis")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "AI Trip Analysis — SafeMeal" },
      { name: "description", content: "Analyzing itinerary for safe meal placement." },
    ],
  }),
  component: AIAnalysisPage,
});

const STEPS = [
  { id: 1, text: "Scanning dietary profile & allergy severity...", icon: UserCircle },
  { id: 2, text: "Mapping travel itinerary nodes...", icon: Map },
  { id: 3, text: "Querying certified partner kitchens...", icon: Database },
  { id: 4, text: "Cross-referencing delivery logistics...", icon: Loader2 },
  { id: 5, text: "Generating 100% safe meal timeline.", icon: ShieldCheck },
];

function AIAnalysisPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    let step = 1;
    const interval = setInterval(() => {
      step++;
      if (step > STEPS.length) {
        clearInterval(interval);
        // After showing the final step for a moment, transition to meals
        setTimeout(() => navigate({ to: "/meals" }), 800);
      } else {
        setCurrentStep(step);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(var(--color-primary),0.08),transparent_70%)]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-primary/10 rounded-full animate-[spin_60s_linear_infinite]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-accent/10 rounded-full animate-[spin_40s_linear_infinite_reverse]" />
      
      <div className="relative z-10 w-full max-w-lg">
        <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4">
          <div className="relative inline-flex mb-6">
            <div className="absolute inset-0 bg-primary rounded-full blur-xl opacity-20 animate-pulse" />
            <div className="size-20 rounded-2xl bg-card border border-border flex items-center justify-center shadow-elegant relative z-10">
              <ShieldCheck className="size-10 text-primary animate-pulse" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Processing Itinerary
          </h1>
          <p className="text-muted-foreground mt-2">
            Our AI is constructing your personalized safety timeline.
          </p>
        </div>

        <div className="bg-card/50 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-sm">
          <div className="space-y-6">
            {STEPS.map((s, idx) => {
              const isActive = s.id === currentStep;
              const isCompleted = s.id < currentStep;
              const isPending = s.id > currentStep;
              const Icon = isCompleted ? CheckCircle2 : s.icon;

              return (
                <div 
                  key={s.id} 
                  className={`flex items-center gap-4 transition-all duration-500 ${
                    isActive ? "opacity-100 translate-x-2" : 
                    isCompleted ? "opacity-60" : "opacity-30"
                  }`}
                >
                  <div className={`
                    size-10 rounded-full flex items-center justify-center shrink-0 transition-colors
                    ${isActive ? "bg-primary text-primary-foreground shadow-glow" : 
                      isCompleted ? "bg-primary/10 text-primary" : 
                      "bg-secondary text-muted-foreground border border-border"}
                  `}>
                    <Icon className={`size-5 ${isActive && s.icon === Loader2 ? "animate-spin" : ""}`} />
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                      {s.text}
                    </p>
                    {isActive && (
                      <div className="h-1 mt-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary animate-[pulse_1s_ease-in-out_infinite] w-full origin-left scale-x-0 animate-[scale-x_1.2s_linear_forwards]" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scale-x {
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}


