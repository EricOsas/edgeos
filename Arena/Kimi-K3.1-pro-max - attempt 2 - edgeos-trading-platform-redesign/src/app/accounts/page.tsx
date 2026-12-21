import type { Metadata } from "next";
import { AccountsMonitor } from "@/components/accounts-monitor";

export const metadata: Metadata = { title: "Accounts & monitoring", description: "Review published account evidence, prop configurations and saved manual-import deployment plans." };

export default function AccountsPage() {
  return <AccountsMonitor />;
}
