import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/overlays";
import { themeInitScript } from "@/lib/settings";

export const metadata: Metadata = {
  title: { default: "EdgeOS — Trading research, with the evidence attached", template: "%s · EdgeOS" },
  description:
    "EdgeOS keeps systematic strategies, their historical evidence, portfolio research and account constraints in one workspace. MT5 and NinjaTrader 8, with sources attached.",
  applicationName: "EdgeOS",
  keywords: ["systematic trading", "strategy research", "portfolio construction", "MT5", "NinjaTrader", "prop firm research"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
