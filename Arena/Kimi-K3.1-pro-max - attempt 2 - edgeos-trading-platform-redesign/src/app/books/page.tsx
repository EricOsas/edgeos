import type { Metadata } from "next";
import { Suspense } from "react";
import { BookComposer } from "@/components/book-composer";

export const metadata: Metadata = { title: "Portfolio books", description: "Compose, rank, size, save and export NT8 and MT5 strategy books with account-aware constraints." };

export default function BooksPage() {
  return <Suspense fallback={<div className="site-container pt-40 text-sm text-[var(--muted)]">Loading book engine…</div>}><BookComposer /></Suspense>;
}
