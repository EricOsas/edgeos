import type { Metadata } from "next";
import { OverviewWorkspace } from "@/components/OverviewWorkspace";
export const metadata: Metadata = { title: "Overview" };
export default function OverviewPage() { return <OverviewWorkspace />; }
