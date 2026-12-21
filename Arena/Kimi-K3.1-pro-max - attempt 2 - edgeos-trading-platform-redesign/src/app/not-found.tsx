import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return <section className="grid-bg flex min-h-[80vh] items-center pt-24"><div className="narrow-container py-20"><p className="eyebrow">404 / Outside the research universe</p><h1 className="display mt-6 text-[clamp(4rem,10vw,9rem)]">No signal here.</h1><p className="mt-6 max-w-lg text-sm leading-7 text-[var(--muted)]">This route is not registered. Return to the operating picture or inspect the 30 strategy streams that are.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/overview" className="btn btn-primary"><ArrowLeft size={14} />Back to overview</Link><Link href="/strategies" className="btn btn-secondary">Strategy library<ArrowUpRight size={14} /></Link></div></div></section>;
}
