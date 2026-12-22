import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppLoader } from "@/components/AppLoader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "EdgeOS — Trading research, connected", template: "%s · EdgeOS" },
  description: "Inspect systematic strategies, build evidence-backed books, and monitor accounts without losing the source record.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-accent="mint" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          {children}
          <AppLoader />
        </ThemeProvider>
      </body>
    </html>
  );
}
