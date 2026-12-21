import Link from "next/link";
import { EdgeLogo } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#06080b] py-12">
      <div className="site-container flex flex-col justify-between gap-8 md:flex-row md:items-center">
        <div>
          <EdgeLogo />
          <p className="mt-3 max-w-md text-xs leading-5 text-[var(--dim)]">
            Trading research operating system. Historical exports, normalized simulations, prop-firm Monte Carlo estimates, and terminal snapshots remain separated by evidence basis. EdgeOS monitors risk and prepares manifests; human approval governs every live order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--muted)]">
          <Link href="/overview" className="hover:text-white">
            Overview
          </Link>
          <Link href="/strategies" className="hover:text-white">
            Strategies
          </Link>
          <Link href="/builder" className="hover:text-white">
            AI Builder
          </Link>
          <Link href="/research" className="hover:text-white">
            Research
          </Link>
          <Link href="/portfolio" className="hover:text-white">
            Portfolio
          </Link>
          <a
            href="https://github.com/EricOsas/Portfolio-Research"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--signal)]"
          >
            Portfolio-Research
          </a>
          <a
            href="https://github.com/EricOsas/edgeos"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--signal)]"
          >
            EdgeOS Repo
          </a>
        </div>
      </div>
    </footer>
  );
}
