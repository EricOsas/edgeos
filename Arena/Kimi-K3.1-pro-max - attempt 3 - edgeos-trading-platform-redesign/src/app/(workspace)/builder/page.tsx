import type { Metadata } from "next";
import { BuilderWorkspace } from "@/components/BuilderWorkspace";
export const metadata: Metadata = { title: "AI Builder" };
export default function BuilderPage() { return <BuilderWorkspace />; }
