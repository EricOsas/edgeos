import type { Metadata } from "next";
import { AccountsWorkspace } from "@/components/AccountsWorkspace";
export const metadata: Metadata = { title: "Accounts and prop firms" };
export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ account?: string }> }) {
  const { account } = await searchParams;
  return <AccountsWorkspace initialAccount={account} />;
}
