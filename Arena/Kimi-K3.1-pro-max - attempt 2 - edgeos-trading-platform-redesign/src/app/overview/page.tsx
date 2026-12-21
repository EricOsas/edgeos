import type { Metadata } from "next";
import { OverviewDashboard } from "@/components/overview-dashboard";

export const metadata: Metadata = { title: "Overview", description: "The EdgeOS operating picture: deployments, strategy behavior, evidence and account status." };

export default function OverviewPage() {
  return <OverviewDashboard />;
}
