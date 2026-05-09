"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

type Msg = { role: "user" | "assistant"; content: string };

export function OracleChatClient() {
  const [displayName, setDisplayName] = useState("Avery Vale");
  const [birthDate, setBirthDate] = useState("1991-07-14");
  const [birthName, setBirthName] = useState("Avery Vale");
  const [system, setSystem] = useState<"pythagorean" | "chaldean">("pythagorean");
  const [message, setMessage] = useState("How do my destiny and soul urge negotiate with each other?");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const send = async () => {
    setBusy(true);
    setStreaming("");
    const userMsg = message.trim();
    if (!userMsg) return;
    setMessage("");
    setMessages((m) => [...m, { role: "user", content: userMsg }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          birthDate,
          birthName,
          system,
          message: userMsg,
          sessionId: sessionId ?? undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setMessages((m) => [
          ...m,
          { role: "assistant", content: err.error ?? "Oracle unavailable — check OPENAI_API_KEY and database." },
        ]);
        return;
      }

      const sid = res.headers.get("X-Session-Id");
      if (sid) setSessionId(sid);

      const reader = res.body?.getReader();
      const dec = new TextDecoder();
      let acc = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          setStreaming(acc);
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
      }
      setMessages((m) => [...m, { role: "assistant", content: acc }]);
      setStreaming("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[320px_1fr] sm:px-6">
      <Card className="h-fit border border-white/[0.08]">
        <CardHeader>
          <CardTitle>Context</CardTitle>
          <CardDescription>Memory-aware sessions persist to PostgreSQL.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Name" />
          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          <Input value={birthName} onChange={(e) => setBirthName(e.target.value)} placeholder="Birth name" />
          <select
            value={system}
            onChange={(e) => setSystem(e.target.value as typeof system)}
            className="flex h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm"
          >
            <option value="pythagorean">Pythagorean</option>
            <option value="chaldean">Chaldean</option>
          </select>
          {sessionId ? <p className="text-xs text-[var(--text-muted)]">Session: {sessionId.slice(0, 8)}…</p> : null}
        </CardContent>
      </Card>

      <Card className="flex min-h-[560px] flex-col border border-white/[0.08]">
        <CardHeader>
          <CardTitle>Oracle</CardTitle>
          <CardDescription>Streaming interpretations grounded in your computed chart JSON.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-4">
          <ScrollArea className="min-h-[360px] flex-1 rounded-xl border border-white/5 bg-black/20 p-4">
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={
                      m.role === "user"
                        ? "ml-auto max-w-[85%] rounded-2xl bg-white/[0.08] px-4 py-3 text-sm"
                        : "mr-auto max-w-[90%] rounded-2xl bg-[#1b1430]/90 px-4 py-3 text-sm text-[var(--text-muted)] ring-1 ring-white/10"
                    }
                  >
                    {m.content}
                  </motion.div>
                ))}
              </AnimatePresence>
              {streaming ? (
                <div className="mr-auto max-w-[90%] rounded-2xl bg-[#1b1430]/90 px-4 py-3 text-sm text-[var(--text-muted)] ring-1 ring-[var(--accent)]/25">
                  {streaming}
                  <span className="ml-1 inline-block h-3 w-1 animate-pulse bg-[var(--accent)] align-middle" />
                </div>
              ) : null}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask in plain language…"
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), void send())}
            />
            <Button variant="primary" disabled={busy} onClick={() => void send()}>
              {busy ? "Receiving…" : "Send"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
