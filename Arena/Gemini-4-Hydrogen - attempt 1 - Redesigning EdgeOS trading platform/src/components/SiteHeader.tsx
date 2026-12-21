"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const navItems = [
  { href: "/overview", label: "Overview" },
  { href: "/strategies", label: "Strategies" },
  { href: "/builder", label: "AI Builder" },
  { href: "/research", label: "Research" },
  { href: "/portfolio", label: "Portfolio" },
];

export function EdgeLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-white">
      <svg width="28" height="24" viewBox="0 0 40 34" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="edgeos-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <path
          d="M11 2h29l-5.5 7H5.5zM6 13.5h27l-5.5 7H.5zM6 25h24l-5.5 7H.5z"
          fill="url(#edgeos-mark)"
        />
      </svg>
      <span className="text-base font-semibold tracking-[-0.03em]">EdgeOS</span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090d]/85 backdrop-blur-xl">
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <EdgeLogo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-emerald-400/12 text-[var(--signal)]"
                    : "text-[var(--muted)] hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="tag">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal)]" />
            Monitor only · 30 streams
          </span>
          <Link href="/portfolio" className="btn btn-primary !py-2">
            Open Portfolio
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-white/10 p-2 text-[var(--muted)] hover:text-white md:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#090c11] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-emerald-400/12 text-[var(--signal)]"
                      : "text-[var(--muted)] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
