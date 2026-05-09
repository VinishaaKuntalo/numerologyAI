"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-40">
        <div className="absolute left-1/4 top-32 h-64 w-64 rounded-full bg-[#7c5cff]/30 blur-[100px]" />
        <div className="absolute right-1/4 top-48 h-72 w-72 rounded-full bg-[#36b7ff]/20 blur-[120px]" />
      </div>

      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-24 sm:px-6 lg:flex-row lg:items-end">
        <div className="flex-1 space-y-6">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--accent-2)]"
          >
            Spiritual technology · mathematically legible
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.05 }}
            className="font-[family-name:var(--font-instrument)] text-5xl leading-[1.05] text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
          >
            Where your numbers breathe with you.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="max-w-xl text-lg text-[var(--text-muted)]"
          >
            Lumen Arc unifies Pythagorean and Chaldean engines, cinematic dashboards, and an AI oracle
            that reads your chart as a living field — not a vending machine paragraph.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="flex flex-wrap gap-3"
          >
            <Button variant="primary" asChild>
              <Link href="/dashboard">
                Open destiny view <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/chat">Speak with the oracle</Link>
            </Button>
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="glass-panel relative mt-8 h-80 w-full max-w-md overflow-hidden rounded-3xl lg:mt-0"
        >
          <div className="cosmic-ring absolute -inset-16 opacity-60 blur-sm" />
          <div className="relative z-10 flex h-full flex-col justify-between p-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Tonight</p>
              <p className="mt-2 font-[family-name:var(--font-instrument)] text-4xl text-white">7</p>
              <p className="text-sm text-[var(--text-muted)]">Personal day under a visionary life path cadence.</p>
            </div>
            <div className="space-y-2 text-xs text-[var(--text-muted)]">
              <p>• Master numbers preserved in reduction ladder</p>
              <p>• Karmic debt auditing on every core integer</p>
              <p>• Redis chart cache + BullMQ reports</p>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
