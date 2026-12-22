import type { ClockChoice, NumberChoice, Prefs } from "@/lib/prefs";

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const full0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Money is displayed in the workspace currency of the source export (USD). */
export function money(n: number | null | undefined, numbers: NumberChoice = "compact", currency = "USD"): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (numbers === "compact" && abs >= 100_000) {
    return `${sign}$${compact.format(abs)}`;
  }
  const formatted = numbers === "compact" && abs >= 1000 ? full0.format(abs) : full.format(abs);
  return `${sign}$${formatted}`;
}

export function signedMoney(n: number | null | undefined, numbers: NumberChoice = "compact"): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  const body = money(Math.abs(n), numbers);
  return n > 0 ? `+${body}` : n < 0 ? `-${body.replace("$", "$")}` : body;
}

export function count(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return full0.format(n);
}

export function ratio(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return n.toFixed(digits);
}

export function percent(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return `${n.toFixed(digits)}%`;
}

export function signedPercent(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  return `${n > 0 ? "+" : ""}${n.toFixed(digits)}%`;
}

/** Trade or export timestamps carry no offset: they are shown in their source clock. */
export function sourceDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value.replace(" ", "T")) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function sourceDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value.replace(" ", "T")) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

/** ISO-8601 values in the exports are true UTC and may be shown in either clock. */
export function utcStamp(value: string | null | undefined, clock: ClockChoice): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  if (clock === "local") {
    return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} local`;
  }
  return `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

export function relativeTime(value: string | null | undefined, clock: ClockChoice): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d ago`;
  return utcStamp(value, clock);
}

export function fromPrefs(p: Prefs) {
  return {
    money: (n: number | null | undefined) => money(n, p.numbers),
    signedMoney: (n: number | null | undefined) => signedMoney(n, p.numbers),
    utcStamp: (v: string | null | undefined) => utcStamp(v, p.clock),
    relativeTime: (v: string | null | undefined) => relativeTime(v, p.clock),
  };
}
