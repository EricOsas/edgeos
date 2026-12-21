import type { Metadata } from "next";
import { ResearchCenter } from "@/components/research-center";

export const metadata: Metadata = { title: "Research & evidence", description: "Inspect EdgeOS methodology, raw and normalized evidence, NQ data audit and live parity hierarchy." };

export default function ResearchPage() {
  return <ResearchCenter />;
}
