import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { useState } from "react";
import { MessageSquare, Hotel, ChefHat, ShieldCheck, Plane, Search, Send, Clock, MoreVertical, Phone } from "lucide-react";

export const Route = createFileRoute("/messages")({
  beforeLoad: () => requireAuth(),
  head: () => ({
    meta: [
      { title: "Communications — SafeMeal" },
      { name: "description", content: "Operational communication with hotels, kitchens, and support." },
    ],
  }),
  component: MessagesPage,
});

const CONVERSATIONS = [
  { id: 1, name: "The Edition NY (Concierge)", type: "hotel", unread: 1, time: "10:30 AM", msg: "We have received your meal safely. It is stored in our verified fridge.", icon: Hotel, tint: "bg-blue-500/10 text-blue-500" },
  { id: 2, name: "SafeMeal Kitchen (LHR)", type: "kitchen", unread: 0, time: "Yesterday", msg: "Your salmon bowl is being prepped. Allergy isolation protocols active.", icon: ChefHat, tint: "bg-emerald-500/10 text-emerald-500" },
  { id: 3, name: "Global Operations Desk", type: "system", unread: 2, time: "Yesterday", msg: "Flight BA112 delayed 20m. We have pushed delivery by 20m.", icon: ShieldCheck, tint: "bg-primary/10 text-primary" },
  { id: 4, name: "Driver: Alex M.", type: "driver", unread: 0, time: "Mar 12", msg: "I'll be at Terminal 5 departures in 5 minutes.", icon: Plane, tint: "bg-amber-500/10 text-amber-500" },
];

function MessagesPage() {
  const [activeChat, setActiveChat] = useState(CONVERSATIONS[0].id);
  const active = CONVERSATIONS.find(c => c.id === activeChat);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [sentMessages, setSentMessages] = useState<Record<number, {text: string, time: string}[]>>({
    1: [{ text: "Thank you! Will you keep it refrigerated until 5 PM?", time: "Just now" }]
  });

  const handleSend = () => {
    if (!active || !drafts[active.id]?.trim()) return;
    setSentMessages(prev => ({
      ...prev,
      [active.id]: [...(prev[active.id] || []), { text: drafts[active.id], time: "Just now" }]
    }));
    setDrafts(prev => ({ ...prev, [active.id]: "" }));
  };

  return (
    <AppLayout>
      <PageHeader 
        eyebrow="Communications" 
        title="Messages & Communication Center" 
        description="Direct line to kitchens, drivers, and hotels ensuring your safe travel."
      />

      <div className="mx-auto max-w-7xl px-6 py-10 h-[800px] max-h-[80vh]">
        <div className="flex h-full rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-500">
          
          {/* Sidebar */}
          <div className="w-full md:w-96 border-r border-border flex flex-col bg-card/50">
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-3 rounded-full border border-border bg-background px-4 py-3 focus-within:border-primary transition-all shadow-sm">
                <Search className="size-4 text-muted-foreground" />
                <input placeholder="Search conversations..." className="flex-1 bg-transparent text-sm outline-none" />
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
              {CONVERSATIONS.map(c => (
                <button 
                  key={c.id} 
                  onClick={() => setActiveChat(c.id)}
                  className={`w-full text-left p-4 rounded-2xl transition-all ${
                    activeChat === c.id 
                      ? "bg-secondary border border-border shadow-sm" 
                      : "hover:bg-secondary/50 border border-transparent"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`relative size-12 rounded-2xl ${c.tint} grid place-items-center shrink-0 shadow-sm border border-border/50`}>
                      <c.icon className="size-5" />
                      {c.unread > 0 && (
                         <div className="absolute -top-1 -right-1 size-4 rounded-full bg-destructive text-[9px] font-bold text-white grid place-items-center border-2 border-card">
                            {c.unread}
                         </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <p className={`text-sm truncate pr-2 ${activeChat === c.id || c.unread > 0 ? "font-bold text-foreground" : "font-semibold text-muted-foreground"}`}>
                          {c.name}
                        </p>
                        <span className="text-[10px] font-bold text-muted-foreground shrink-0">{c.time}</span>
                      </div>
                      <p className={`text-xs truncate ${c.unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                        {c.msg}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          {active && (
             <div className="hidden md:flex flex-1 flex-col bg-background/50 relative">
               
               {/* Chat Header */}
               <div className="h-20 px-8 border-b border-border flex items-center justify-between bg-card/80 backdrop-blur-md relative z-10">
                 <div className="flex items-center gap-4">
                    <div className={`size-12 rounded-2xl ${active.tint} grid place-items-center border border-border/50`}>
                       <active.icon className="size-5" />
                    </div>
                    <div>
                       <p className="font-bold text-lg text-foreground leading-tight">{active.name}</p>
                       <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-1.5 mt-1">
                          <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Support Active
                       </p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3 text-muted-foreground">
                    <button className="p-2 hover:bg-secondary rounded-xl transition-colors"><Phone className="size-5" /></button>
                    <button className="p-2 hover:bg-secondary rounded-xl transition-colors"><MoreVertical className="size-5" /></button>
                 </div>
               </div>

               {/* Chat Messages */}
               <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col justify-end pb-8">
                 <div className="text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-secondary text-muted-foreground px-3 py-1 rounded-full">
                       Today
                    </span>
                 </div>
                 
                 <div className="flex items-end gap-3 max-w-[80%]">
                   <div className={`size-8 rounded-full ${active.tint} grid place-items-center shrink-0`}>
                     <active.icon className="size-4" />
                   </div>
                   <div>
                      <div className="bg-card border border-border p-4 rounded-2xl rounded-bl-sm shadow-sm">
                         <p className="text-sm font-medium">{active.msg}</p>
                      </div>
                      <p className="text-[10px] font-semibold text-muted-foreground mt-1 ml-1 flex items-center gap-1">
                         <Clock className="size-3" /> {active.time}
                      </p>
                   </div>
                 </div>

                 {sentMessages[active.id]?.map((msg, i) => (
                   <div key={i} className="flex justify-end gap-3 max-w-[80%] ml-auto animate-in fade-in slide-in-from-bottom-2">
                     <div>
                        <div className="bg-primary text-primary-foreground p-4 rounded-2xl rounded-br-sm shadow-md">
                           <p className="text-sm font-medium">{msg.text}</p>
                        </div>
                        <p className="text-[10px] font-semibold text-muted-foreground mt-1 mr-1 text-right">
                           {msg.time}
                        </p>
                     </div>
                   </div>
                 ))}
               </div>

               {/* Input Area */}
               <div className="p-6 bg-card border-t border-border">
                  <div className="flex items-center gap-3 bg-secondary/50 border border-border rounded-2xl p-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all shadow-sm">
                     <input 
                       value={drafts[active.id] || ""}
                       onChange={(e) => setDrafts(prev => ({ ...prev, [active.id]: e.target.value }))}
                       onKeyDown={(e) => e.key === "Enter" && handleSend()}
                       placeholder="Type a message..." 
                       className="flex-1 bg-transparent px-4 py-2 outline-none text-sm font-medium" 
                     />
                     <button onClick={handleSend} className="size-10 rounded-xl bg-primary text-primary-foreground grid place-items-center hover:opacity-90 shadow-sm transition-opacity">
                        <Send className="size-4 ml-0.5" />
                     </button>
                  </div>
               </div>

             </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

