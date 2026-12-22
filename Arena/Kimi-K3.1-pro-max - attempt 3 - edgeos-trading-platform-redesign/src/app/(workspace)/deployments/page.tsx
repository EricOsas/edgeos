import type { Metadata } from "next";
import { DeploymentsWorkspace } from "@/components/DeploymentsWorkspace";
export const metadata: Metadata = { title: "Deployment and monitoring" };
export default async function DeploymentsPage({ searchParams }: { searchParams: Promise<{ account?: string }> }) {
  const { account } = await searchParams;
  return <DeploymentsWorkspace initialAccount={account} />;
}
