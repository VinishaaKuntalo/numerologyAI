"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function NumberOrb({
  value,
  label,
  sub,
  delay = 0,
  className,
}: {
  value: number;
  label: string;
  sub?: string;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn("glass-panel relative overflow-hidden rounded-2xl p-5", className)}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[var(--accent)]/15 blur-2xl" />
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
        {label}
      </p>
      <p className="mt-3 font-[family-name:var(--font-instrument)] text-4xl text-[var(--text-primary)]">
        {value}
        {sub ? <span className="ml-1 text-lg text-[var(--text-muted)]">{sub}</span> : null}
      </p>
    </motion.div>
  );
}
