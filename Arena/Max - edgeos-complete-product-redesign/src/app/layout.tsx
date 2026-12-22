import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PreferencesProvider, INLINE_THEME_SCRIPT } from "@/components/theme/preferences-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://edgeos.local"),
  title: {
    default: "EdgeOS — trading research and portfolio operating system",
    template: "%s · EdgeOS",
  },
  description:
    "EdgeOS keeps strategy research, historical results, portfolio construction, account constraints and deployment planning in one evidence-first workspace.",
  openGraph: {
    title: "EdgeOS — trading research and portfolio operating system",
    description:
      "Strategy library, research cases, books, accounts and deployment planning, with every figure traceable to its source export.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f3f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
  ],
  width: "device-width",
  initialScale: 1,
};

const FONT_LINKS = (
  <>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Serif:ital,wght@0,400;1,400&display=swap"
      rel="stylesheet"
    />
  </>
);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {FONT_LINKS}
        <script dangerouslySetInnerHTML={{ __html: INLINE_THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas text-ink antialiased">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
