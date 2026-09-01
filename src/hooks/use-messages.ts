import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  subscribeToMessages,
  addMessage as addMessageService,
  type Message,
} from "@/lib/firebase-service";

export function useMessages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToMessages(user.uid, (msgs) => {
      setMessages(msgs);
      setLoading(false);
    });

    return () => unsub();
  }, [user?.uid]);

  const sendMessage = async (msg: Omit<Message, "id">) => {
    if (!user) throw new Error("Not authenticated");
    await addMessageService(user.uid, msg);
  };

  return { messages, loading, sendMessage };
}
