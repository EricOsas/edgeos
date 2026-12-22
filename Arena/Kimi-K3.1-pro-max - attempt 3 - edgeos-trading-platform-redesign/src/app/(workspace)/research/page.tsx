import type { Metadata } from "next";
import { ResearchWorkspace } from "@/components/ResearchWorkspace";
export const metadata: Metadata = { title: "Research cases" };
export default async function ResearchPage({ searchParams }: { searchParams: Promise<{ strategy?: string }> }) {
  const { strategy } = await searchParams;
  return <ResearchWorkspace initialStrategy={strategy} />;
}
