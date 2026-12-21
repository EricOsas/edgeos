import { LandingExperience } from "@/components/LandingExperience";
import { researchBooks } from "@/lib/edgeos-data";
import { computeJointBookSeries } from "@/lib/server-data";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const nt8Book = researchBooks.find((b) => b.id === "nt8-live-1")!;
  const mt5Book = researchBooks.find((b) => b.id === "mt5-live-1")!;

  const nt8Curve = computeJointBookSeries(nt8Book.sleeveIds).points;
  const mt5Curve = computeJointBookSeries(mt5Book.sleeveIds).points;

  return <LandingExperience nt8LiveCurve={nt8Curve} mt5LiveCurve={mt5Curve} />;
}
