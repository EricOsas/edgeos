import type { SVGProps } from "react";

export function LogoMark({ size = 28, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d="M16 2.5 28.5 9.7v12.6L16 29.5 3.5 22.3V9.7L16 2.5Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="m9 11 7-4 7 4-7 4-7-4Zm0 5 7 4 7-4M9 21l7 4 7-4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m16 15v10" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
    </svg>
  );
}

export function Logo({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={compact ? 25 : 28} className="text-accent shrink-0" />
      {!compact && <span className="text-[15px] font-semibold tracking-[-.025em]">Edge<span className="text-accent">OS</span></span>}
    </span>
  );
}
