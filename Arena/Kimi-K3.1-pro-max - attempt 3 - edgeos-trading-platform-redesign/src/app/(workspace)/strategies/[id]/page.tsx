import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StrategyDetailWorkspace } from "@/components/StrategyDetailWorkspace";
import { getStrategy } from "@/lib/strategies";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getStrategy(id)?.name ?? "Strategy" };
}
export default async function StrategyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const strategy = getStrategy(id);
  if (!strategy) notFound();
  return <StrategyDetailWorkspace strategy={strategy} />;
}
