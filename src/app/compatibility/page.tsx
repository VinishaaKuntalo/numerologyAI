"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function CompatibilityPage() {
  const [kind, setKind] = useState<"romantic" | "friendship" | "business">("romantic");
  const [system, setSystem] = useState<"pythagorean" | "chaldean">("pythagorean");
  const [a, setA] = useState({ displayName: "River North", birthDate: "1989-03-21", birthName: "River North" });
  const [b, setB] = useState({ displayName: "Sage Rowan", birthDate: "1994-11-02", birthName: "Sage Rowan" });
  const [result, setResult] = useState<{
    score: number;
    facets: Record<string, number>;
    narrativeHooks: string[];
  } | null>(null);

  const run = async () => {
    const res = await fetch("/api/compatibility", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, system, a, b }),
    });
    const json = await res.json();
    if (json.result) setResult(json.result);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Badge>Compatibility matrix</Badge>
        <h1 className="mt-3 font-[family-name:var(--font-instrument)] text-4xl">Resonance fields</h1>
        <p className="mt-2 text-[var(--text-muted)]">
          Weighted blends shift by relationship archetype. Scores are heuristic guides to pair with AI.
        </p>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Person A</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Input value={a.displayName} onChange={(e) => setA({ ...a, displayName: e.target.value })} />
            <Input type="date" value={a.birthDate} onChange={(e) => setA({ ...a, birthDate: e.target.value })} />
            <Input value={a.birthName} onChange={(e) => setA({ ...a, birthName: e.target.value })} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Person B</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Input value={b.displayName} onChange={(e) => setB({ ...b, displayName: e.target.value })} />
            <Input type="date" value={b.birthDate} onChange={(e) => setB({ ...b, birthDate: e.target.value })} />
            <Input value={b.birthName} onChange={(e) => setB({ ...b, birthName: e.target.value })} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vectors</CardTitle>
          <CardDescription>Business compatibility weights destiny higher; friendship elevates soul urge.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {(["romantic", "friendship", "business"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full px-4 py-2 text-sm capitalize ring-1 transition ${
                kind === k
                  ? "bg-white/[0.12] text-white ring-[var(--accent)]/40"
                  : "bg-white/[0.04] text-[var(--text-muted)] ring-white/10"
              }`}
            >
              {k}
            </button>
          ))}
          <select
            value={system}
            onChange={(e) => setSystem(e.target.value as typeof system)}
            className="ml-auto flex h-10 rounded-full border border-white/10 bg-white/[0.04] px-3 text-sm"
          >
            <option value="pythagorean">Pythagorean</option>
            <option value="chaldean">Chaldean</option>
          </select>
        </CardContent>
      </Card>

      <Button variant="primary" onClick={() => void run()}>
        Compute matrix
      </Button>

      {result ? (
        <Card className="border-[var(--gold)]/25">
          <CardHeader>
            <CardTitle>Composite score · {result.score}</CardTitle>
            <CardDescription>Facet-level resonance (0–100).</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {Object.entries(result.facets).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/[0.04] p-3 text-sm ring-1 ring-white/5">
                <span className="text-[var(--text-muted)]">{k}</span>
                <div className="text-2xl text-[var(--text-primary)]">{v}</div>
              </div>
            ))}
            <div className="sm:col-span-2 space-y-2 text-sm text-[var(--text-muted)]">
              {result.narrativeHooks.map((h, i) => (
                <p key={i}>• {h}</p>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
