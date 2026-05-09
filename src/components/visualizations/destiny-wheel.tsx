"use client";

import { motion } from "framer-motion";
import type { NumerologyChart } from "@/lib/numerology";

const labels = ["P1", "P2", "P3", "P4"];

export function DestinyWheel({ chart }: { chart: NumerologyChart }) {
  const values = [
    chart.pinnacles.p1.value,
    chart.pinnacles.p2.value,
    chart.pinnacles.p3.value,
    chart.pinnacles.p4.value,
  ];
  const angle = 360 / values.length;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <motion.div
        className="cosmic-ring absolute inset-2 rounded-full opacity-80"
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
      />
      <svg viewBox="0 0 200 200" className="relative z-10 h-full w-full">
        <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        {values.map((v, i) => {
          const a = ((angle * i - 90) * Math.PI) / 180;
          const x = 100 + 58 * Math.cos(a);
          const y = 100 + 58 * Math.sin(a);
          return (
            <g key={i}>
              <motion.circle
                cx={x}
                cy={y}
                r="22"
                fill="rgba(18,14,32,0.9)"
                stroke="rgba(196,166,255,0.35)"
                strokeWidth="1"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.08 * i, type: "spring", stiffness: 220, damping: 18 }}
              />
              <text
                x={x}
                y={y - 4}
                textAnchor="middle"
                fill="#9792b5"
                fontSize="9"
                fontFamily="var(--font-geist-sans), sans-serif"
              >
                {labels[i]}
              </text>
              <text
                x={x}
                y={y + 10}
                textAnchor="middle"
                fill="#f4f0ff"
                fontSize="14"
                fontFamily="var(--font-instrument), serif"
              >
                {v}
              </text>
            </g>
          );
        })}
        <text
          x="100"
          y="102"
          textAnchor="middle"
          fill="#f4f0ff"
          fontSize="22"
          fontFamily="var(--font-instrument), serif"
        >
          {chart.lifePath.value}
        </text>
        <text x="100" y="118" textAnchor="middle" fill="#9792b5" fontSize="8">
          life path
        </text>
      </svg>
    </div>
  );
}
