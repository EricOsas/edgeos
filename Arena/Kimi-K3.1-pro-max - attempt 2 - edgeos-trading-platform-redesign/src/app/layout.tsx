import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { WorkspaceProvider } from "@/components/workspace-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "EdgeOS — Strategy to operating book", template: "%s · EdgeOS" },
  description: "Develop, research, combine and monitor systematic NT8 and MT5 trading strategies with evidence intact.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><WorkspaceProvider><SiteHeader /><main>{children}</main><SiteFooter /></WorkspaceProvider></body></html>;
}
