import { cookies } from "next/headers";
import { DEFAULT_PREFS, PREFS_COOKIE, parsePrefs, type Prefs } from "@/lib/prefs";

/** Server-side read of the preferences cookie, so SSR matches the client theme. */
export async function getPrefs(): Promise<Prefs> {
  try {
    const jar = await cookies();
    const raw = jar.get(PREFS_COOKIE)?.value;
    if (!raw) return DEFAULT_PREFS;
    return parsePrefs(decodeURIComponent(raw));
  } catch {
    return DEFAULT_PREFS;
  }
}
