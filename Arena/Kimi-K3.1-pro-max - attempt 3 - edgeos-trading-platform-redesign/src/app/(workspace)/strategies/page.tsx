import type { Metadata } from "next";
import { LibraryWorkspace } from "@/components/LibraryWorkspace";
export const metadata: Metadata = { title: "Strategy library" };
export default function StrategiesPage() { return <LibraryWorkspace />; }
