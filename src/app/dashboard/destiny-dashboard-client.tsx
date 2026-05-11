"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NumberOrb } from "@/components/dashboard/number-orb";
import { DestinyWheel } from "@/components/visualizations/destiny-wheel";
import { PersonalYearTimeline } from "@/components/visualizations/personal-year-timeline";
import { NumberRelationGraph } from "@/components/visualizations/number-relation-graph";
import type { NumerologyChart } from "@/lib/numerology";
import type { ForecastSlice } from "@/lib/numerology/cycles";

async function readJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!res.ok) {
    let message = text.trim().slice(0, 280) || `Request failed (${res.status})`;
    try {
      const errBody = JSON.parse(text) as { error?: string };
      if (errBody.error) message = errBody.error;
    } catch {
      /* use plain text from gateway / edge */
    }
    throw new Error(message);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(text.trim().slice(0, 200) || "Server returned non-JSON");
  }
}

export function DestinyDashboardClient() {
  const [displayName, setDisplayName] = useState("Avery Vale");
  const [birthDate, setBirthDate] = useState("1991-07-14");
  const [birthName, setBirthName] = useState("Avery Vale");
  const [system, setSystem] = useState<"pythagorean" | "chaldean">("pythagorean");
  const [chart, setChart] = useState<NumerologyChart | null>(null);
  const [timeline, setTimeline] = useState<ForecastSlice[]>([]);
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forecastWarning, setForecastWarning] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setForecastWarning(null);
    try {
      const chartRes = await readJsonResponse<{ chart?: NumerologyChart; error?: string }>(
        await fetch("/api/chart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName, birthDate, birthName, system }),
        })
      );
      if (chartRes.chart) setChart(chartRes.chart);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
      return;
    }

    try {
      const forecastRes = await readJsonResponse<{
        timeline?: ForecastSlice[];
        ai?: { weekly?: string | null };
        error?: string;
      }>(
        await fetch("/api/forecast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            displayName,
            birthDate,
            birthName,
            system,
            horizonDays: 60,
            aiMode: "weekly_only",
          }),
        })
      );
      if (forecastRes.timeline) setTimeline(forecastRes.timeline);
      else setTimeline([]);
      if (forecastRes.ai?.weekly) setInsight(forecastRes.ai.weekly);
      else setInsight(null);
    } catch (e) {
      setTimeline([]);
      setInsight(null);
      setForecastWarning(
        e instanceof Error ? e.message : "Forecast or insight could not be loaded (chart is still valid)."
      );
    } finally {
      setLoading(false);
    }
  }, [birthDate, birthName, displayName, system]);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only: defaults seed first chart
  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-4"
      >
        <Badge>Destiny dashboard</Badge>
        <h1 className="font-[family-name:var(--font-instrument)] text-4xl sm:text-5xl text-[var(--text-primary)]">
          Decode the pattern beneath your name.
        </h1>
        <p className="max-w-2xl text-[var(--text-muted)]">
          Mathematics first — then language that honors your complexity. Adjust the birth
          signature and watch the architecture reshape in real time.
        </p>
      </motion.div>

      <Card className="border border-white/[0.08]">
        <CardHeader>
          <CardTitle>Birth signature</CardTitle>
          <CardDescription>All dates are interpreted as UTC calendar days (YYYY-MM-DD).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Name</label>
            <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--text-muted)]">Birth date</label>
            <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--text-muted)]">
              Full birth name
            </label>
            <Input value={birthName} onChange={(e) => setBirthName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide text-[var(--text-muted)]">System</label>
            <select
              value={system}
              onChange={(e) => setSystem(e.target.value as typeof system)}
              className="flex h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="pythagorean">Pythagorean</option>
              <option value="chaldean">Chaldean</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4 space-y-2">
            <Button variant="primary" className="w-full sm:w-auto" onClick={() => void load()} disabled={loading}>
              {loading ? "Synthesizing…" : "Render chart"}
            </Button>
            {error ? (
              <p className="text-sm text-red-400/90" role="alert">
                {error}
              </p>
            ) : null}
            {forecastWarning && !error ? (
              <p className="text-sm text-amber-200/90" role="status">
                {forecastWarning}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {chart ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <NumberOrb value={chart.lifePath.value} label="Life Path" sub={chart.lifePath.isMaster ? "master" : undefined} delay={0} />
            <NumberOrb value={chart.destiny.value} label="Destiny" delay={0.05} />
            <NumberOrb value={chart.soulUrge.value} label="Soul Urge" delay={0.1} />
            <NumberOrb value={chart.personality.value} label="Personality" delay={0.15} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Destiny wheel</CardTitle>
                <CardDescription>Pinnacle cycle mirrored against your life path axis.</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-8">
                <DestinyWheel chart={chart} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Relationship graph</CardTitle>
                <CardDescription>How core integers pull tension and harmony — drag-free force layout.</CardDescription>
              </CardHeader>
              <CardContent>
                <NumberRelationGraph chart={chart} />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Personal year runway</CardTitle>
                <CardDescription>Upcoming personal year corridors (UTC).</CardDescription>
              </CardHeader>
              <CardContent>
                <PersonalYearTimeline data={timeline} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Challenges</CardTitle>
                <CardDescription>Friction gradients to integrate, not to fear.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm text-[var(--text-muted)]">
                <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  C1 <span className="text-[var(--text-primary)]">{chart.challenges.c1}</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  C2 <span className="text-[var(--text-primary)]">{chart.challenges.c2}</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  C3 <span className="text-[var(--text-primary)]">{chart.challenges.c3}</span>
                </div>
                <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  C4 <span className="text-[var(--text-primary)]">{chart.challenges.c4}</span>
                </div>
                <div className="col-span-2 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/5">
                  Karmic debts:{" "}
                  <span className="text-[var(--text-primary)]">
                    {chart.karmicDebts.length ? chart.karmicDebts.join(", ") : "none surfaced"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {insight ? (
            <Card className="border-[var(--accent)]/25">
              <CardHeader>
                <CardTitle>AI insight feed</CardTitle>
                <CardDescription>Structured synthesis — not generic horoscope copy.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-muted)]">{insight}</p>
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
