"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ForecastPage() {
  const [displayName, setDisplayName] = useState("Avery Vale");
  const [birthDate, setBirthDate] = useState("1991-07-14");
  const [birthName, setBirthName] = useState("Avery Vale");
  const [system, setSystem] = useState<"pythagorean" | "chaldean">("pythagorean");
  const [data, setData] = useState<{
    timeline: { label: string; theme: string }[];
    ai: { weekly: string | null; daily: string | null };
  } | null>(null);

  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch("/api/forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, birthDate, birthName, system, horizonDays: 90 }),
      });
      const text = await res.text();
      if (!res.ok) {
        let message = text.trim().slice(0, 280) || `Request failed (${res.status})`;
        try {
          const errBody = JSON.parse(text) as { error?: string };
          if (errBody.error) message = errBody.error;
        } catch {
          /* gateway may return HTML/text */
        }
        throw new Error(message);
      }
      const json = JSON.parse(text) as {
        timeline?: { label: string; theme: string }[];
        ai: { weekly: string | null; daily: string | null };
      };
      setData({ timeline: json.timeline ?? [], ai: json.ai });
    } catch (e) {
      setData(null);
      setLoadError(e instanceof Error ? e.message : "Request failed");
    }
  }, [birthDate, birthName, displayName, system]);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Badge>Forecasting</Badge>
        <h1 className="mt-3 font-[family-name:var(--font-instrument)] text-4xl">Temporal weather</h1>
        <p className="mt-2 text-[var(--text-muted)]">
          Personal year transitions plus AI-layered weekly and daily copy when OPENAI is configured.
        </p>
      </motion.div>

      <Card>
        <CardHeader>
          <CardTitle>Parameters</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          <Input value={birthName} onChange={(e) => setBirthName(e.target.value)} className="sm:col-span-2" />
          <select
            value={system}
            onChange={(e) => setSystem(e.target.value as typeof system)}
            className="flex h-10 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm sm:col-span-2"
          >
            <option value="pythagorean">Pythagorean</option>
            <option value="chaldean">Chaldean</option>
          </select>
          <Button variant="primary" onClick={() => void load()} className="sm:col-span-2">
            Generate window
          </Button>
          {loadError ? (
            <p className="text-sm text-red-400/90 sm:col-span-2" role="alert">
              {loadError}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {data ? (
        <div className="space-y-4">
          {(data.timeline ?? []).map((t) => (
            <Card key={t.label}>
              <CardHeader>
                <CardTitle className="text-lg">{t.label}</CardTitle>
                <CardDescription>{t.theme}</CardDescription>
              </CardHeader>
            </Card>
          ))}
          {data.ai.weekly ? (
            <Card>
              <CardHeader>
                <CardTitle>Weekly insight</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-[var(--text-muted)]">{data.ai.weekly}</p>
              </CardContent>
            </Card>
          ) : null}
          {data.ai.daily ? (
            <Card>
              <CardHeader>
                <CardTitle>Daily pulse</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-[var(--text-muted)]">{data.ai.daily}</p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
