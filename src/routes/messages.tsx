import { createFileRoute } from "@tanstack/react-router";
import { requireAuth } from "@/lib/auth-guard";
import { PageHeader } from "@/components/site-shell";
import { AppLayout } from "@/components/app-layout";
import { useState, useMemo } from "react";
import { MessageSquare, Hotel, ChefHat, ShieldCheck, Plane, Search, Send, Clock, MoreVertical, Phone, Loader2, InboxIcon } from "lucide-react";
import { useMessages } from "@/hooks/use-messages";
import { useAuth } from "@/lib/auth-context";
import type { Message } from "@/lib/firebase-service";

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

const CONVERSATION_META: Record<string, { name: string; icon: any; tint: string }> = {
  hotel: { name: "Hotel Concierge", icon: Hotel, tint: "bg-blue-500/10 text-blue-500" },
  kitchen: { name: "SafeMeal Kitchen (LHR)", icon: ChefHat, tint: "bg-emerald-500/10 text-emerald-500" },
  system: { name: "Global Operations Desk", icon: ShieldCheck, tint: "bg-primary/10 text-primary" },
  driver: { name: "Delivery Driver", icon: Plane, tint: "bg-amber-500/10 text-amber-500" },
};

function MessagesPage() {
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useMessages();
  const [activeConvo, setActiveConvo] = useState<string>("system");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");

  // Group messages by conversationId
  const grouped = useMemo(() => {
    const map: Record<string, Message[]> = {};
    for (const msg of messages) {
      if (!map[msg.conversationId]) map[msg.conversationId] = [];
      map[msg.conversationId].push(msg);
    }
    return map;
  }, [messages]);

  // Unique conversation IDs that have messages
  const conversationIds = useMemo(() => {
    const ids = [...new Set(messages.map((m) => m.conversationId))];
    // Always show all 4 types
    for (const type of ["system", "kitchen", "hotel", "driver"]) {
      if (!ids.includes(type)) ids.push(type);
    }
    return ids;
  }, [messages]);

  const filteredConvoIds = conversationIds.filter((id) => {
    if (!search) return true;
    const meta = CONVERSATION_META[id];
    return meta?.name.toLowerCase().includes(search.toLowerCase());
  });

  const activeMessages = grouped[activeConvo] ?? [];
  const activeMeta = CONVERSATION_META[activeConvo] ?? { name: activeConvo, icon: MessageSquare, tint: "bg-secondary text-foreground" };

  const handleSend = async () => {
    if (!draft.trim() || !user) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    await sendMessage({
      from: "You",
      type: activeConvo as Message["type"],
      text: draft,
      time: timeStr,
      conversationId: activeConvo,
      isUser: true,
      createdAt: new Date().toISOString(),
    });
    setDraft("");
  };

  const getUnreadCount = (convoId: string) => {
    return (grouped[convoId] ?? []).filter((m) => !m.isUser).length;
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
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
              {loading ? (
                <div className="flex justify-center py-10"><Loader2 className="size-6 animate-spin text-primary" /></div>
              ) : (
                filteredConvoIds.map((convoId) => {
                  const meta = CONVERSATION_META[convoId] ?? { name: convoId, icon: MessageSquare, tint: "bg-secondary text-foreground" };
                  const lastMsg = (grouped[convoId] ?? []).at(-1);
                  const unread = (grouped[convoId] ?? []).filter((m) => !m.isUser).length;
                  return (
                    <button
                      key={convoId}
                      onClick={() => setActiveConvo(convoId)}
                      className={`w-full text-left p-4 rounded-2xl transition-all ${
                        activeConvo === convoId
                          ? "bg-secondary border border-border shadow-sm"
                          : "hover:bg-secondary/50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`relative size-12 rounded-2xl ${meta.tint} grid place-items-center shrink-0 shadow-sm border border-border/50`}>
                          <meta.icon className="size-5" />
                          {unread > 0 && (
                            <div className="absolute -top-1 -right-1 size-4 rounded-full bg-destructive text-[9px] font-bold text-white grid place-items-center border-2 border-card">
                              {unread}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <p className={`text-sm truncate pr-2 ${activeConvo === convoId || unread > 0 ? "font-bold text-foreground" : "font-semibold text-muted-foreground"}`}>
                              {meta.name}
                            </p>
                            <span className="text-[10px] font-bold text-muted-foreground shrink-0">
                              {lastMsg?.time ?? ""}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${unread > 0 ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                            {lastMsg?.text ?? "No messages yet"}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="hidden md:flex flex-1 flex-col bg-background/50 relative">

            {/* Chat Header */}
            <div className="h-20 px-8 border-b border-border flex items-center justify-between bg-card/80 backdrop-blur-md relative z-10">
              <div className="flex items-center gap-4">
                <div className={`size-12 rounded-2xl ${activeMeta.tint} grid place-items-center border border-border/50`}>
                  <activeMeta.icon className="size-5" />
                </div>
                <div>
                  <p className="font-bold text-lg text-foreground leading-tight">{activeMeta.name}</p>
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

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 flex flex-col justify-end pb-8 scrollbar-hide">
              {loading ? (
                <div className="flex justify-center"><Loader2 className="size-6 animate-spin text-primary" /></div>
              ) : activeMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <div className="size-16 rounded-2xl bg-secondary grid place-items-center">
                    <InboxIcon className="size-8 text-muted-foreground" />
                  </div>
                  <p className="font-semibold text-muted-foreground">No messages yet</p>
                  <p className="text-xs text-muted-foreground">Messages will appear here when you place an order or add itinerary legs.</p>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-secondary text-muted-foreground px-3 py-1 rounded-full">
                      Today
                    </span>
                  </div>
                  {activeMessages.map((msg) =>
                    msg.isUser ? (
                      <div key={msg.id} className="flex justify-end gap-3 max-w-[80%] ml-auto animate-in fade-in slide-in-from-bottom-2">
                        <div>
                          <div className="bg-primary text-primary-foreground p-4 rounded-2xl rounded-br-sm shadow-md">
                            <p className="text-sm font-medium">{msg.text}</p>
                          </div>
                          <p className="text-[10px] font-semibold text-muted-foreground mt-1 mr-1 text-right">{msg.time}</p>
                        </div>
                      </div>
                    ) : (
                      <div key={msg.id} className="flex items-end gap-3 max-w-[80%]">
                        <div className={`size-8 rounded-full ${activeMeta.tint} grid place-items-center shrink-0`}>
                          <activeMeta.icon className="size-4" />
                        </div>
                        <div>
                          <div className="bg-card border border-border p-4 rounded-2xl rounded-bl-sm shadow-sm">
                            <p className="text-sm font-medium">{msg.text}</p>
                          </div>
                          <p className="text-[10px] font-semibold text-muted-foreground mt-1 ml-1 flex items-center gap-1">
                            <Clock className="size-3" /> {msg.time}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-card border-t border-border">
              <div className="flex items-center gap-3 bg-secondary/50 border border-border rounded-2xl p-2 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all shadow-sm">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent px-4 py-2 outline-none text-sm font-medium"
                />
                <button
                  onClick={handleSend}
                  className="size-10 rounded-xl bg-primary text-primary-foreground grid place-items-center hover:opacity-90 shadow-sm transition-opacity"
                >
                  <Send className="size-4 ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
