"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/components/theme-provider";

export default function WorkspaceEntryPage() {
  const router = useRouter();
  const { settings } = useSettings();
  useEffect(() => {
    router.replace(settings.defaultPage);
  }, [router, settings.defaultPage]);
  return <div className="grid min-h-[50vh] place-items-center text-xs text-muted-foreground">Opening your workspace…</div>;
}
