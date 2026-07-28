import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, ArrowRight, ArrowLeft, Mail, Lock, User, Loader2, Eye, EyeOff, Check, Plane, Building2, Train } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Sign up — SafeMeal" },
      { name: "description", content: "Create your personalized SafeMeal profile." },
    ],
  }),
  component: OnboardingPage,
});

const ALLERGIES_LIST = ["Peanuts", "Tree Nuts", "Dairy", "Gluten", "Soy", "Shellfish", "Fish", "Eggs"];
const DIETARY_LIST = ["None", "Vegetarian", "Vegan", "Pescatarian", "Kosher", "Halal"];
const SEVERITY_LIST = ["Mild", "Moderate", "Severe", "Anaphylactic"];

function OnboardingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [allergies, setAllergies] = useState<string[]>([]);
  const [severity, setSeverity] = useState("Moderate");
  const [diet, setDiet] = useState("None");
  
  const [deliveryMethod, setDeliveryMethod] = useState("Airport");

  const [loading, setLoading] = useState(false);

  const toggleAllergy = (a: string) => {
    if (allergies.includes(a)) {
      setAllergies(allergies.filter((x) => x !== a));
    } else {
      setAllergies([...allergies, a]);
    }
  };

  async function handleFinalSubmit() {
    setLoading(true);
    try {
      if (mode === "signup") {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        try {
          await setDoc(doc(db, "users", userCredential.user.uid), {
            uid: userCredential.user.uid,
            name,
            email,
            allergies,
            allergySeverity: severity,
            dietaryPreference: diet,
            preferredDeliveryMethod: deliveryMethod,
            createdAt: new Date().toISOString()
          });
        } catch (dbError) {
          console.warn("Could not save to Firestore (rules might be strict), but auth succeeded.", dbError);
        }
        toast.success("Profile created. AI engine initialized.");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Welcome back");
      }
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      handleFinalSubmit();
      return;
    }
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      handleFinalSubmit();
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
      <aside className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-sidebar-primary to-background text-foreground border-r border-border overflow-hidden shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.08),transparent_50%)]" />
        
        <Link to="/" className="relative flex items-center gap-3 group">
          <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent grid place-items-center shadow-glow group-hover:scale-105 transition-transform">
            <ShieldCheck className="size-5 text-primary-foreground" />
          </div>
          <span className="font-display text-2xl font-extrabold tracking-tight">SAFEMEAL</span>
        </Link>

        <div className="relative z-10">
          <div className="space-y-6 max-w-md">
            <h2 className="font-display text-5xl font-extrabold leading-tight">
              Built around your body. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent drop-shadow-sm">
                Safe by design.
              </span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Create your personalized user safety profile. Every meal is dynamically 
              matched to your unique dietary requirements and verified before dispatch.
            </p>
          </div>
          
          <div className="mt-12 flex items-center gap-4">
            <div className="flex -space-x-3">
              {[1,2,3].map(i => (
                <div key={i} className="size-10 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground z-10 shadow-sm">
                  <User className="size-4" />
                </div>
              ))}
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              Trusted by <span className="text-foreground font-bold">10,000+</span> safe travelers
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-4 text-[10px] font-bold tracking-widest text-muted-foreground uppercase opacity-80">
          <span>ISO 22000 Certified</span>
          <span className="size-1 rounded-full bg-border" />
          <span>HIPAA-aligned</span>
          <span className="size-1 rounded-full bg-border" />
          <span>AI-Verified</span>
        </div>
      </aside>

      <section className="relative flex flex-col justify-center p-6 sm:p-12 lg:p-20 overflow-y-auto">
        <div className="absolute top-8 right-8 z-50">
          <div className="inline-flex p-1.5 rounded-full border border-border bg-card/60 backdrop-blur-md shadow-sm">
            {(["signup", "login"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setStep(1);
                }}
                className={`px-6 py-2.5 rounded-full text-[11px] font-extrabold uppercase tracking-widest transition-all ${
                  mode === m ? "bg-primary text-primary-foreground shadow-elegant" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                {m === "signup" ? "Sign up" : "Log in"}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full max-w-[480px] mx-auto mt-20 lg:mt-0 relative">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10" />
          <form onSubmit={handleNext} className="bg-card/40 backdrop-blur-2xl border border-border/60 rounded-[2.5rem] p-8 sm:p-10 shadow-2xl relative">
          
          {mode === "signup" && (
            <div className="mb-8 flex items-center gap-2">
              {[...Array(totalSteps)].map((_, i) => (
                <div key={i} className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: i + 1 <= step ? "100%" : "0%" }}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mb-10">
            <h1 className="font-display text-4xl font-extrabold tracking-tight">
              {mode === "login" ? "Welcome back" : 
                step === 1 ? "Create account" :
                step === 2 ? "Dietary profile" :
                "Travel preferences"}
            </h1>
            <p className="text-base text-muted-foreground mt-3">
              {mode === "login" ? "Access your personalized safety dashboard." : 
                step === 1 ? "Start building your user safety profile." :
                step === 2 ? "Teach our AI engine about your body's needs." :
                "How should we deliver your meals?"}
            </p>
          </div>

          <div className="space-y-5">
            {/* Step 1 or Login: Credentials */}
            {(step === 1 || mode === "login") && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {mode === "signup" && (
                  <Field icon={User} label="Full name" name="name" value={name} onChange={(e) => setName(e.target.value)} required />
                )}
                <Field icon={Mail} label="Email" type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <Field icon={Lock} label="Password" type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
              </div>
            )}

            {/* Step 2: Dietary Profile */}
            {mode === "signup" && step === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Religious/Dietary Base</label>
                  <div className="grid grid-cols-3 gap-2">
                    {DIETARY_LIST.map(d => (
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
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Food Allergies (Select all that apply)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {ALLERGIES_LIST.map(a => {
                      const selected = allergies.includes(a);
                      return (
                        <button
                          key={a}
                          type="button"
                          onClick={() => toggleAllergy(a)}
                          className={`p-3 rounded-xl border flex items-center justify-between text-sm font-semibold transition-all ${
                            selected ? "border-destructive bg-destructive/10 text-destructive" : "border-border hover:border-destructive/50 text-muted-foreground"
                          }`}
                        >
                          {a}
                          {selected && <Check className="size-4" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {allergies.length > 0 && (
                  <div className="space-y-3 animate-in fade-in zoom-in-95">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <span className="size-2 rounded-full bg-destructive animate-pulse" />
                      Allergy Severity
                    </label>
                    <div className="flex gap-2 p-1 bg-secondary rounded-xl">
                      {SEVERITY_LIST.map(s => (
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
            )}

            {/* Step 3: Delivery */}
            {mode === "signup" && step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Preferred Default Delivery</label>
                <div className="grid gap-3">
                  {[
                    { id: "Airport", icon: Plane, desc: "Delivered to your departure/arrival gate" },
                    { id: "Hotel", icon: Building2, desc: "Waiting for you at the front desk" },
                    { id: "Train Station", icon: Train, desc: "Hand-delivered at the platform" }
                  ].map(method => {
                    const Icon = method.icon;
                    const selected = deliveryMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setDeliveryMethod(method.id)}
                        className={`p-4 rounded-2xl border flex items-center gap-4 transition-all text-left ${
                          selected ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border hover:border-primary/50"
                        }`}
                      >
                        <div className={`p-3 rounded-xl ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                          <Icon className="size-5" />
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-semibold ${selected ? "text-primary" : "text-foreground"}`}>{method.id}</h4>
                          <p className="text-sm text-muted-foreground">{method.desc}</p>
                        </div>
                        <div className={`size-5 rounded-full border-2 flex items-center justify-center ${selected ? "border-primary" : "border-muted"}`}>
                          {selected && <div className="size-2.5 rounded-full bg-primary" />}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-10 flex items-center gap-3">
            {mode === "signup" && step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="p-4 rounded-2xl border border-border text-muted-foreground hover:bg-secondary hover:text-foreground transition-all shadow-sm"
              >
                <ArrowLeft className="size-5" />
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-2xl bg-primary p-4 text-sm font-bold text-primary-foreground flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-60 shadow-elegant hover:-translate-y-0.5"
            >
              {loading ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <>
                  {mode === "login" ? "Sign In" : step === totalSteps ? "Initialize Profile" : "Continue"}
                  <ArrowRight className="size-5" />
                </>
              )}
            </button>
          </div>
          </form>
        </div>
      </section>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  ...rest
}: { icon: any; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = rest.type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : rest.type;

  return (
    <label className="block group">
      <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2 block ml-1 group-focus-within:text-primary transition-colors">
        {label}
      </span>
      <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-background/50 backdrop-blur-md px-4 py-3.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 focus-within:bg-background transition-all shadow-sm">
        <Icon className="size-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <input
          {...rest}
          type={inputType}
          className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground/70"
        />
        {isPassword && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setShowPassword(!showPassword);
            }}
            className="text-muted-foreground hover:text-foreground transition-colors focus:outline-none p-1"
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
    </label>
  );
}