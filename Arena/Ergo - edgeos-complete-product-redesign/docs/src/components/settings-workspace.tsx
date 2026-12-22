"use client";

import { useRef } from "react";
import { Check, Download, Monitor, Moon, RotateCcw, Sun, Upload } from "lucide-react";
import { ACCENTS, PAGE_LABELS, type Accent, type PageKey } from "@/lib/settings";
import { useSettings } from "@/components/theme-provider";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Select } from "@/components/ui";
import { useToast } from "@/components/overlays";
import { downloadText } from "@/lib/utils";

export function SettingsWorkspace() {
  const { settings, update, reset, resolvedMode } = useSettings();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  function importSettings(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid settings file");
        update(parsed);
        notify({ title: "Settings imported", description: "Your workspace preferences have been applied.", tone: "success" });
      } catch {
        notify({ title: "Import failed", description: "Choose a valid EdgeOS settings JSON file.", tone: "error" });
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <Card>
          <CardHeader><div><CardTitle>Appearance</CardTitle><CardDescription>Dark mode uses neutral surfaces with clearer elevation, text contrast and borders.</CardDescription></div></CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label>Theme</Label>
              <div className="grid grid-cols-3 gap-3">
                {([
                  ["light", "Light", Sun],
                  ["dark", "Dark", Moon],
                  ["system", "System", Monitor],
                ] as const).map(([value, label, Icon]) => (
                  <button
                    key={value}
                    onClick={() => update({ mode: value })}
                    className={`rounded-xl border p-3 text-left transition ${settings.mode === value ? "border-accent bg-accent-soft" : "border-border bg-surface hover:border-border-strong"}`}
                  >
                    <div className={`mb-3 h-16 overflow-hidden rounded-lg border ${value === "light" ? "border-slate-200 bg-[#f6f7f6]" : value === "dark" ? "border-[#2b322d] bg-[#0b0d0c]" : "border-border bg-gradient-to-br from-[#f6f7f6] to-[#0b0d0c]"}`}>
                      <div className={`m-2 h-3 w-1/2 rounded ${value === "light" ? "bg-slate-300" : value === "dark" ? "bg-[#2b322d]" : "bg-slate-400"}`} />
                      <div className={`mx-2 h-6 rounded ${value === "light" ? "bg-white" : value === "dark" ? "bg-[#161a17]" : "bg-[#8b948e]"}`} />
                    </div>
                    <div className="flex items-center justify-between"><span className="inline-flex items-center gap-2 text-xs font-medium"><Icon className="size-3.5" /> {label}</span>{settings.mode === value ? <Check className="size-3.5 text-accent" /> : null}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Accent</Label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ACCENTS) as Accent[]).map((accent) => (
                  <button
                    key={accent}
                    onClick={() => update({ accent })}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${settings.accent === accent ? "border-accent bg-accent-soft text-accent" : "border-border hover:border-border-strong"}`}
                  >
                    <span className="size-3.5 rounded-full" style={{ background: ACCENTS[accent].swatch }} />
                    {ACCENTS[accent].label}
                    {settings.accent === accent ? <Check className="size-3 text-accent" /> : null}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="font-scale">Text size</Label>
                <Select id="font-scale" value={settings.fontScale} onChange={(event) => update({ fontScale: event.target.value as typeof settings.fontScale })}>
                  <option value="default">Default</option>
                  <option value="large">Large</option>
                  <option value="xlarge">Extra large</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="density">Workspace density</Label>
                <Select id="density" value={settings.density} onChange={(event) => update({ density: event.target.value as typeof settings.density })}>
                  <option value="comfortable">Comfortable</option>
                  <option value="compact">Compact</option>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <ToggleRow label="High contrast" description="Strengthen muted text and borders in both themes." checked={settings.highContrast} onChange={(value) => update({ highContrast: value })} />
              <ToggleRow label="Reduce motion" description="Disable non-essential transitions and smooth scrolling." checked={settings.reduceMotion} onChange={(value) => update({ reduceMotion: value })} />
              <ToggleRow label="Show sparklines" description="Display compact curves in the Strategy Library and Overview." checked={settings.showSparklines} onChange={(value) => update({ showSparklines: value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Page themes</CardTitle><CardDescription>Give each workspace area its own accent. The page theme applies to buttons, links, charts and selection states.</CardDescription></div></CardHeader>
          <CardContent className="space-y-4">
            {(Object.keys(PAGE_LABELS) as PageKey[]).map((page) => (
              <div key={page} className="flex flex-col gap-2 border-b border-border pb-4 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs font-medium">{PAGE_LABELS[page]}</div>
                  <div className="text-[11px] text-subtle-foreground">{settings.pageAccents[page] === "inherit" ? `Uses workspace accent (${ACCENTS[settings.accent].label})` : `Uses ${ACCENTS[settings.pageAccents[page] as Accent].label}`}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => update({ pageAccents: { ...settings.pageAccents, [page]: "inherit" } })}
                    className={`rounded-md border px-2.5 py-1.5 text-[11px] ${settings.pageAccents[page] === "inherit" ? "border-accent bg-accent-soft text-accent" : "border-border text-muted-foreground hover:text-foreground"}`}
                  >
                    Inherit
                  </button>
                  {(Object.keys(ACCENTS) as Accent[]).map((accent) => (
                    <button
                      key={accent}
                      onClick={() => update({ pageAccents: { ...settings.pageAccents, [page]: accent } })}
                      className={`grid size-7 place-items-center rounded-md border ${settings.pageAccents[page] === accent ? "border-accent" : "border-border"}`}
                      aria-label={`${PAGE_LABELS[page]}: ${ACCENTS[accent].label}`}
                      title={ACCENTS[accent].label}
                    >
                      <span className="size-3 rounded-full" style={{ background: ACCENTS[accent].swatch }} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Data display</CardTitle><CardDescription>Formatting preferences apply across tables, metrics and charts.</CardDescription></div></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="number-format">Large numbers</Label>
              <Select id="number-format" value={settings.numberFormat} onChange={(event) => update({ numberFormat: event.target.value as typeof settings.numberFormat })}>
                <option value="compact">Compact (1.2M)</option>
                <option value="full">Full (1,200,000)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="date-format">Date style</Label>
              <Select id="date-format" value={settings.dateStyle} onChange={(event) => update({ dateStyle: event.target.value as typeof settings.dateStyle })}>
                <option value="iso">ISO (2026-12-21)</option>
                <option value="local">Readable (21 Dec 2026)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="chart-style">Equity chart style</Label>
              <Select id="chart-style" value={settings.chartStyle} onChange={(event) => update({ chartStyle: event.target.value as typeof settings.chartStyle })}>
                <option value="area">Area fill</option>
                <option value="line">Line only</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="default-page">Workspace start page</Label>
              <Select id="default-page" value={settings.defaultPage} onChange={(event) => update({ defaultPage: event.target.value as typeof settings.defaultPage })}>
                <option value="/overview">Overview</option>
                <option value="/strategies">Strategy Library</option>
                <option value="/research">Research</option>
                <option value="/portfolio">Portfolio & Books</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Workspace and storage</CardTitle><CardDescription>Preferences are stored in this browser. Research cases, books and drafts are stored in PostgreSQL.</CardDescription></div></CardHeader>
          <CardContent className="space-y-3">
            <ToggleRow label="Collapsed sidebar" description="Keep more room for tables and charts on desktop." checked={settings.sidebarCollapsed} onChange={(value) => update({ sidebarCollapsed: value })} />
            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <Button variant="secondary" size="sm" onClick={() => downloadText("edgeos-settings.json", JSON.stringify(settings, null, 2), "application/json")}><Download className="size-3.5" /> Export settings</Button>
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}><Upload className="size-3.5" /> Import settings</Button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) importSettings(file); event.target.value = ""; }} />
              <Button variant="ghost" size="sm" onClick={() => { reset(); notify({ title: "Defaults restored", description: "Appearance and workspace preferences were reset.", tone: "success" }); }}><RotateCcw className="size-3.5" /> Reset defaults</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="sticky top-24">
          <CardHeader><div><CardTitle>Live preview</CardTitle><CardDescription>{resolvedMode === "dark" ? "Dark" : "Light"} · {ACCENTS[settings.accent].label} workspace accent</CardDescription></div></CardHeader>
          <CardContent>
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold">Portfolio monitor</div>
                <Badge tone="positive">Verified</Badge>
              </div>
              <div className="mt-4 text-2xl font-semibold tracking-[-0.03em] tabular">$128,420.16</div>
              <div className="mt-1 text-[11px] text-positive">+2.4% this month</div>
              <div className="mt-4 flex h-16 items-end gap-1">
                {[35, 48, 42, 60, 55, 72, 66, 82, 78, 90].map((height, index) => <div key={index} className="flex-1 rounded-sm bg-accent/70" style={{ height: `${height}%` }} />)}
              </div>
              <div className="mt-4 flex gap-2"><Button size="sm" variant="primary">Review</Button><Button size="sm" variant="secondary">Details</Button></div>
              <p className="mt-3 text-[11px] leading-4 text-muted-foreground">This preview uses the active theme tokens, accent and surface elevation.</p>
            </div>
            <div className="mt-4 space-y-2 text-[11px] text-muted-foreground">
              <div className="flex justify-between"><span>Theme</span><span className="text-foreground">{settings.mode}</span></div>
              <div className="flex justify-between"><span>Density</span><span className="text-foreground">{settings.density}</span></div>
              <div className="flex justify-between"><span>Text size</span><span className="text-foreground">{settings.fontScale}</span></div>
              <div className="flex justify-between"><span>Motion</span><span className="text-foreground">{settings.reduceMotion ? "Reduced" : "Standard"}</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div><div className="text-xs font-medium">{label}</div><div className="mt-0.5 text-[11px] leading-4 text-subtle-foreground">{description}</div></div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-accent" : "bg-border-strong"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}
