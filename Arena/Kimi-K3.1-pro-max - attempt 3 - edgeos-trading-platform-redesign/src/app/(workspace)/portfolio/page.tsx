import type { Metadata } from "next";
import { PortfolioWorkspace } from "@/components/PortfolioWorkspace";
export const metadata: Metadata = { title: "Portfolio books" };
export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ book?: string; add?: string }> }) {
  const params = await searchParams;
  return <PortfolioWorkspace initialBook={params.book} initialAdd={params.add} />;
}
