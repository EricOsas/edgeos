"use client";

import { useState } from "react";
import {
  ACCENT_LABELS,
  ACCENT_SWATCHES,
  DEFAULT_PREFS,
  type AccentChoice,
  type Prefs,
} from "@/lib/prefs";
import { usePreferences } from "@/components/theme/preferences-provider";
import { Segmented } from "@/components/ui/kit";

type Info = {
  strategies?: number;
  implementations?: number;
  trades?: number;
  accounts?: number;
  generated?: string | null;
  books?: number;
  cases?: number;
};

const SECTIONS = [
  { id: "appearance", label: "Appearance" },
  { id: "display", label: "Data display" },
  { id: "behaviour", label: "Workspace behaviour" },
  { id: "shortcuts", label: "Keyboard" },
  { id: "data", label: "Data and provenance" },
];

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
      <div className="max-w-md">
        <div className="text-sm font-medium">{title}</div>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="label border-b border-line pb-2">{title}</h2>
      <div className="px-1">{children}</div>
    </section>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full border transition-colors ${
        checked ? "border-accent bg-accent" : "border-line-strong bg-surface-2"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-[left] ${
          checked ? "left-[1.375rem]" : "left-0.5"
        }`}
        style={{ height: "1.05rem", width: "1.05rem" }}
      />
    </button>
  );
}

export function SettingsForm({ info }: { info?: Info }) {
  const { prefs, setPref, reset } = usePreferences();
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPref(key, value);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[180px_minmax(0,1fr)]">
      <nav className="hidden lg:block" aria-label="Settings sections">
        <ul className="sticky top-24 space-y-1">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="block rounded-md px-2.5 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-9">
        <Section id="appearance" title="Appearance">
          <Row
            title="Theme"
            description="Light and dark are separate palettes tuned for their own surface, not one palette flipped. System follows your operating system and updates live."
          >
            <Segmented
              label="Theme"
              value={prefs.theme}
              onChange={(v) => update("theme", v)}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ]}
            />
          </Row>

          <Row
            title="Accent"
            description="Used for links, active navigation, the equity line and selection. Each accent ships with a light and a dark variant so contrast holds in both."
          >
            <div className="flex gap-2">
              {(Object.keys(ACCENT_LABELS) as AccentChoice[]).map((choice) => {
                const active = prefs.accent === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => update("accent", choice)}
                    aria-pressed={active}
                    title={ACCENT_LABELS[choice]}
                    className={`flex flex-col items-center gap-1.5 rounded-md border px-2.5 py-2 transition-colors ${
                      active ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"
                    }`}
                  >
                    <span className="flex gap-1">
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ background: ACCENT_SWATCHES[choice].light }}
                      />
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ background: ACCENT_SWATCHES[choice].dark }}
                      />
                    </span>
                    <span className="text-[11px] font-medium">{ACCENT_LABELS[choice]}</span>
                  </button>
                );
              })}
            </div>
          </Row>

          <Row
            title="Density"
            description="Compact tightens table rows, panel padding and section gaps for larger screens."
          >
            <Segmented
              label="Density"
              value={prefs.density}
              onChange={(v) => update("density", v)}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </Row>

          <Row
            title="Text size"
            description="Scales the whole interface, including tables and charts, from 90% to 125%."
          >
            <Segmented
              label="Text size"
              value={prefs.fontScale}
              onChange={(v) => update("fontScale", v)}
              options={[
                { value: "90", label: "90%" },
                { value: "100", label: "100%" },
                { value: "110", label: "110%" },
                { value: "125", label: "125%" },
              ]}
            />
          </Row>

          <Row title="Corner radius" description="Tight for a denser terminal look, soft for a calmer one.">
            <Segmented
              label="Corner radius"
              value={prefs.radius}
              onChange={(v) => update("radius", v)}
              options={[
                { value: "tight", label: "Tight" },
                { value: "soft", label: "Soft" },
              ]}
            />
          </Row>

          <Row
            title="Motion"
            description="Reduced removes transitions and entrance animation. Your operating system setting is always respected as well."
          >
            <Segmented
              label="Motion"
              value={prefs.motion}
              onChange={(v) => update("motion", v)}
              options={[
                { value: "auto", label: "Follow system" },
                { value: "reduced", label: "Reduced" },
              ]}
            />
          </Row>
        </Section>

        <Section id="display" title="Data display">
          <Row
            title="Number format"
            description="Compact rounds large sums to $85.1M so columns stay aligned. Full prints every digit from the export, which matters when you are checking a figure against the source."
          >
            <Segmented
              label="Number format"
              value={prefs.numbers}
              onChange={(v) => update("numbers", v)}
              options={[
                { value: "compact", label: "Compact" },
                { value: "full", label: "Full" },
              ]}
            />
          </Row>

          <Row
            title="Timestamps"
            description="Account sync times are true UTC in the export, so they can be shown in UTC or in your local clock. Strategy trade times carry no offset at all and are always shown as exported, labelled as the source clock."
          >
            <Segmented
              label="Timestamps"
              value={prefs.clock}
              onChange={(v) => update("clock", v)}
              options={[
                { value: "utc", label: "UTC" },
                { value: "local", label: "Local" },
              ]}
            />
          </Row>

          <Row
            title="Default chart range"
            description="The starting range for equity curves and price charts. Every chart still has its own range control."
          >
            <Segmented
              label="Default chart range"
              value={prefs.range}
              onChange={(v) => update("range", v)}
              options={[
                { value: "1m", label: "1M" },
                { value: "3m", label: "3M" },
                { value: "ytd", label: "YTD" },
                { value: "all", label: "All" },
              ]}
            />
          </Row>

          <Row
            title="Evidence notice"
            description="The line at the top of the workspace that reminds you which kind of evidence you are looking at."
          >
            <Switch
              checked={prefs.evidence}
              onChange={(v) => update("evidence", v)}
              label="Show evidence notice"
            />
          </Row>
        </Section>

        <Section id="behaviour" title="Workspace behaviour">
          <Row
            title="Sidebar"
            description="Collapsed keeps icons only and gives charts more width. The choice is remembered."
          >
            <Segmented
              label="Sidebar"
              value={prefs.sidebar}
              onChange={(v) => update("sidebar", v)}
              options={[
                { value: "expanded", label: "Expanded" },
                { value: "collapsed", label: "Collapsed" },
              ]}
            />
          </Row>

          <Row
            title="Keyboard shortcuts"
            description="Turn off the single-key shortcuts if they conflict with your own setup. The command palette keeps working either way."
          >
            <Switch
              checked={prefs.shortcuts}
              onChange={(v) => update("shortcuts", v)}
              label="Enable keyboard shortcuts"
            />
          </Row>

          <Row
            title="Reset"
            description={`Return every setting to its default (${DEFAULT_PREFS.theme} theme, ${DEFAULT_PREFS.accent} accent, ${DEFAULT_PREFS.numbers} numbers).`}
          >
            <button type="button" className="btn" onClick={reset}>
              Reset to defaults
            </button>
          </Row>
        </Section>

        <Section id="shortcuts" title="Keyboard">
          <dl className="divide-y divide-[var(--line)]">
            {[
              { keys: ["⌘", "K"], what: "Open the command palette: jump to a page or a strategy" },
              { keys: ["T"], what: "Switch between light and dark" },
              { keys: ["?"], what: "Open the palette with shortcuts visible" },
              { keys: ["Esc"], what: "Close the palette or a dialog" },
              { keys: ["↑", "↓"], what: "Move through palette results, ↵ opens" },
            ].map((row) => (
              <div key={row.what} className="flex items-center gap-4 py-2.5">
                <div className="flex gap-1">
                  {row.keys.map((k) => (
                    <kbd key={k} className="kbd">
                      {k}
                    </kbd>
                  ))}
                </div>
                <dd className="text-sm text-muted">{row.what}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="data" title="Data and provenance">
          <div className="rounded-lg border border-line bg-surface-2 p-4">
            <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Strategies</dt>
                <dd className="font-mono tabular-nums">{info?.strategies ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Platform implementations</dt>
                <dd className="font-mono tabular-nums">{info?.implementations ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Closed trade records</dt>
                <dd className="font-mono tabular-nums">{info?.trades ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Connected account snapshots</dt>
                <dd className="font-mono tabular-nums">{info?.accounts ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Books you have built</dt>
                <dd className="font-mono tabular-nums">{info?.books ?? 0}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Research cases you have written</dt>
                <dd className="font-mono tabular-nums">{info?.cases ?? 0}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">
              Source: <span className="font-mono">EricOsas/edgeos</span> data exports (
              <span className="font-mono">strategies.json</span>,{" "}
              <span className="font-mono">strategy-trades.json</span>,{" "}
              <span className="font-mono">strategy-profiles.json</span>,{" "}
              <span className="font-mono">accounts.json</span>,{" "}
              <span className="font-mono">data/candles</span>). Strategy export generated{" "}
              <span className="font-mono">{info?.generated ?? "—"}</span>.
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-faint">
              Books, research cases and deployment plans are yours and start empty. The workspace
              does not seed them with examples, because an example would be indistinguishable from
              a record you actually made.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span
              className={`text-[13px] transition-opacity duration-300 ${saved ? "opacity-100 text-pos" : "opacity-0"}`}
              aria-live="polite"
            >
              Saved
            </span>
          </div>
        </Section>
      </div>
    </div>
  );
}
