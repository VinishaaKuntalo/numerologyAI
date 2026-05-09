import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Origin" },
  { href: "/dashboard", label: "Destiny" },
  { href: "/forecast", label: "Forecast" },
  { href: "/compatibility", label: "Bonds" },
  { href: "/chat", label: "Oracle" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-10 min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[var(--bg-deep)]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-6">
          <Link href="/" className="group flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full cosmic-ring">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            </span>
            <span className="font-[family-name:var(--font-instrument)] text-lg tracking-tight text-[var(--text-primary)]">
              Lumen Arc
            </span>
          </Link>
          <nav className="hidden flex-1 justify-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm text-[var(--text-muted)] transition",
                  "hover:bg-white/[0.06] hover:text-[var(--text-primary)]"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/dashboard"
            className="rounded-full bg-white/[0.08] px-4 py-2 text-sm font-medium text-[var(--text-primary)] ring-1 ring-white/10 transition hover:bg-white/[0.12]"
          >
            Enter
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
