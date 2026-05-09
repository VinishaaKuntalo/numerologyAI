"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ForecastSlice } from "@/lib/numerology/cycles";

export function PersonalYearTimeline({ data }: { data: ForecastSlice[] }) {
  const chartData = data.map((d) => ({
    label: d.label.replace("Personal Year ", "PY "),
    year: d.personalYear,
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="pyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#36b7ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#9792b5", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#9792b5", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 11]}
          />
          <Tooltip
            contentStyle={{
              background: "rgba(12,10,22,0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              color: "#f4f0ff",
            }}
          />
          <Area
            type="monotone"
            dataKey="year"
            stroke="#c4a6ff"
            strokeWidth={2}
            fill="url(#pyGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
