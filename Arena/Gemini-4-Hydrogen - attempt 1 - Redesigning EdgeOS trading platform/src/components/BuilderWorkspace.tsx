"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Check,
  Loader2,
  Plus,
  Save,
  Sliders,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { StrategyDraftRow, StrategySpec } from "@/db/schema";
import { getStrategy, strategies } from "@/lib/edgeos-data";
import { PageIntro, Reveal } from "./ui";

type MatchItem = {
  strategyId: string;
  name: string;
  platform: string;
  instrument: string;
  score: number;
  overlapTerms: string[];
  dailySharpe: number;
  expectancyR: number;
};

const emptySpec: StrategySpec = {
  name: "Custom Intraday Opening-Range Draft",
  platform: "NT8",
  instrument: "NQ DEC26",
  family: "Opening range",
  session: "09:30-16:00 New York",
  timeframe: "5m",
  direction: "Long & Short",
  thesis: "Tests whether completed-bar breakouts with a trend-quality filter hold expectancy after modeled costs.",
  entryRules: [
    "Wait for completed 5m opening-range breakout after 09:30 New York.",
    "Require ADX(14) to confirm non-overextended trend expansion.",
  ],
  exitRules: [
    "Place 2.5 ATR protective stop at entry.",
    "Move to break-even at 1.0R and flatten at session close.",
  ],
  riskControls: [
    "Cap exposure to whole micro contracts or 0.01 lots.",
    "Halt signals after -2.5R closed daily loss.",
  ],
  parameters: [
    { name: "Signal timeframe", value: "5m" },
    { name: "Protective stop", value: "2.5 ATR" },
    { name: "Risk per trade", value: "$100" },
  ],
  falsification: "Reject if out-of-sample post-cost expectancy drops below 0.10R.",
};

const samplePrompts = [
  "Long and short USTEC 5m opening range breakout after 09:30 NY with non-rising ADX(14) and 2.5 ATR stop",
  "XAUUSD Tokyo-to-London range compression breakout with 0.6% stop and 5-minute USD news blackout",
  "Long-only NQ DEC26 30m close above session VWAP + 0.3x daily ATR with $500 cash risk",
];

export function BuilderWorkspace() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"studio" | "drafts">("studio");
  const [prompt, setPrompt] = useState(samplePrompts[0]);
  const [preferredPlatform, setPreferredPlatform] = useState<"auto" | "NT8" | "MT5">("auto");
  const [compiling, setCompiling] = useState(false);
  const [compilerLabel, setCompilerLabel] = useState("manual");
  const [compileNote, setCompileNote] = useState("");
  const [spec, setSpec] = useState<StrategySpec>(emptySpec);
  const [baseStrategyId, setBaseStrategyId] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [drafts, setDrafts] = useState<StrategyDraftRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [tweakRiskUsd, setTweakRiskUsd] = useState(100);

  const loadDrafts = async () => {
    const res = await fetch("/api/drafts");
    const data = await res.json();
    setDrafts(data.drafts ?? []);
  };

  useEffect(() => {
    loadDrafts();
  }, []);

  const loadExistingToTweak = (sid: string) => {
    const s = getStrategy(sid);
    if (!s) return;
    setBaseStrategyId(s.id);
    setCompilerLabel("tweaked-existing");
    setCompileNote(`Loaded recorded parameters from ${s.platform} · ${s.name} for rule/sizing adjustment.`);
    setSpec({
      name: `${s.name} (Tweaked)`,
      platform: s.platform,
      instrument: s.instrument,
      family: s.family,
      session: s.session,
      timeframe: "5m",
      direction: "Long & Short",
      thesis: s.thesis,
      entryRules: [...s.rules],
      exitRules: ["Preserve original exit logic; adjust stop/trailing thresholds before replay."],
      riskControls: [
        s.platform === "MT5"
          ? `0.01-lot minimum 1R is $${(s.minRisk001 ?? s.meanLossRiskProxy / 100).toFixed(2)}.`
          : `1-micro minimum 1R is $${(s.meanLossRiskProxy * 0.1).toFixed(2)}.`,
      ],
      parameters: [
        { name: "Base Expectancy", value: `${s.expectancyR.toFixed(3)}R` },
        { name: "Base Max DD", value: `${s.riskUnitMaxDdR.toFixed(1)}R` },
        { name: "Target 1R Risk", value: `$${tweakRiskUsd}` },
      ],
      falsification: `Reject tweak if out-of-sample M1 replay underperforms baseline ${s.dailySharpe.toFixed(2)} Sharpe or exceeds ${s.riskUnitMaxDdR.toFixed(1)}R max DD.`,
    });
  };

  useEffect(() => {
    const tweakId = params.get("tweak");
    if (tweakId) loadExistingToTweak(tweakId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const handleCompile = async () => {
    if (!prompt.trim()) return;
    setCompiling(true);
    setSavedBanner("");
    try {
      const res = await fetch("/api/ai/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          preferredPlatform: preferredPlatform === "auto" ? undefined : preferredPlatform,
        }),
      });
      const data = await res.json();
      if (data.spec) {
        setSpec(data.spec);
        setCompilerLabel(data.compiler || "local");
        setCompileNote(data.notes || "");
        setMatches(data.matches ?? []);
        setBaseStrategyId(null);
      }
    } finally {
      setCompiling(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setSavedBanner("");
    try {
      const res = await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: spec.name,
          prompt,
          compiler: compilerLabel,
          baseStrategyId,
          spec,
        }),
      });
      if (res.ok) {
        await loadDrafts();
        setSavedBanner("Draft saved to PostgreSQL.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDraft = async (id: string) => {
    await fetch(`/api/drafts/${id}`, { method: "DELETE" });
    await loadDrafts();
  };

  const baseStrategy = baseStrategyId ? getStrategy(baseStrategyId) : null;

  return (
    <>
      <PageIntro
        eyebrow="AI Builder & Hypothesis Studio"
        title="Draft, tweak, and compare rules."
        copy="Start from plain language with AI assistance, edit rules manually, or load one of the 30 exported EdgeOS strategies to test sizing and parameter changes before running replay."
      >
        <div className="tab-list">
          <button
            onClick={() => setTab("studio")}
            className={`tab ${tab === "studio" ? "tab-active" : ""}`}
          >
            Rule Studio
          </button>
          <button
            onClick={() => setTab("drafts")}
            className={`tab ${tab === "drafts" ? "tab-active" : ""}`}
          >
            Saved Drafts ({drafts.length})
          </button>
        </div>
      </PageIntro>

      <div className="site-container py-8 md:py-10">
        {tab === "studio" ? (
          <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
            {/* Left column: AI prompt + Tweak existing + TF-IDF Matches */}
            <div className="space-y-5">
              <Reveal className="panel p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-[var(--signal)]" />
                    <p className="eyebrow">Compile from idea</p>
                  </div>
                  <select
                    value={preferredPlatform}
                    onChange={(e) =>
                      setPreferredPlatform(e.target.value as "auto" | "NT8" | "MT5")
                    }
                    className="field !w-auto !py-1 !text-[11px]"
                    aria-label="Target platform"
                  >
                    <option value="auto">Auto platform</option>
                    <option value="NT8">NT8 Futures</option>
                    <option value="MT5">MT5 CFDs</option>
                  </select>
                </div>

                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="field mt-4 resize-none leading-6"
                  placeholder="Describe entry trigger, session, instrument, stop, and exit rule..."
                />

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {samplePrompts.map((p, idx) => (
                    <button
                      key={p}
                      onClick={() => setPrompt(p)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-[var(--muted)] hover:text-white"
                    >
                      Example {idx + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCompile}
                  disabled={compiling}
                  className="btn btn-primary mt-4 w-full"
                >
                  {compiling ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Bot size={14} />
                  )}
                  Compile structured rule spec
                </button>

                {compileNote && (
                  <p className="mt-3 text-[11px] leading-5 text-[var(--muted)]">
                    {compileNote}
                  </p>
                )}
              </Reveal>

              {/* Tweak Existing Strategy */}
              <Reveal delay={0.05} className="panel p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <Sliders size={16} className="text-[var(--cyan)]" />
                  <p className="eyebrow">Tweak an existing strategy</p>
                </div>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Load any of the 30 registered export streams to adapt its rules or scale its 1R risk unit.
                </p>

                <select
                  value={baseStrategyId ?? ""}
                  onChange={(e) => e.target.value && loadExistingToTweak(e.target.value)}
                  className="field mt-3"
                  aria-label="Load existing strategy to tweak"
                >
                  <option value="">Select a registered strategy...</option>
                  {strategies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.platform} · {s.name} ({s.instrument})
                    </option>
                  ))}
                </select>

                {baseStrategy && (
                  <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-black/25 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--muted)]">Simulated 1R Risk ($)</span>
                      <span className="mono font-semibold text-[var(--signal)]">
                        ${tweakRiskUsd}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={tweakRiskUsd}
                      onChange={(e) => setTweakRiskUsd(Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                    <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-xs">
                      <div>
                        <p className="eyebrow !text-[8px]">Scaled Net</p>
                        <p className="mono mt-1 text-white">
                          ${Math.round(baseStrategy.riskUnitNetR * tweakRiskUsd).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Scaled Max DD</p>
                        <p className="mono mt-1 text-[var(--danger)]">
                          -${Math.round(baseStrategy.riskUnitMaxDdR * tweakRiskUsd).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Min Floor</p>
                        <p className="mono mt-1 text-[var(--cyan)]">
                          {baseStrategy.platform === "MT5"
                            ? `$${(baseStrategy.minRisk001 ?? baseStrategy.meanLossRiskProxy / 100).toFixed(2)}`
                            : `$${(baseStrategy.meanLossRiskProxy * 0.1).toFixed(2)}`}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </Reveal>

              {/* Closest Repo Profiles (TF-IDF) */}
              {matches.length > 0 && (
                <Reveal className="panel p-5 sm:p-6">
                  <p className="eyebrow">Closest EdgeOS profiles (TF-IDF)</p>
                  <div className="mt-4 space-y-2.5">
                    {matches.map((m) => (
                      <Link
                        key={m.strategyId}
                        href={`/strategies/${encodeURIComponent(m.strategyId)}`}
                        className="flex items-center justify-between rounded-xl border border-white/8 bg-black/25 px-3.5 py-3 hover:border-[var(--signal)]/35"
                      >
                        <div>
                          <p className="text-xs font-medium text-white">
                            {m.platform} · {m.name}
                          </p>
                          <p className="mono mt-1 text-[10px] text-[var(--dim)]">
                            {m.instrument} · Sharpe {m.dailySharpe.toFixed(2)} · Overlap:{" "}
                            {m.overlapTerms.join(", ") || "structure"}
                          </p>
                        </div>
                        <span className="tag tag-cyan">{m.score}% match</span>
                      </Link>
                    ))}
                  </div>
                </Reveal>
              )}
            </div>

            {/* Right column: Editable Structured Strategy Spec */}
            <Reveal delay={0.05} className="panel p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div>
                  <p className="eyebrow">Editable Strategy Specification</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    No fabricated backtest is generated. Save as a PostgreSQL draft or open a research case.
                  </p>
                </div>

                <button
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="btn btn-primary"
                >
                  {saving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Save size={14} />
                  )}
                  Save Draft
                </button>
              </div>

              {savedBanner && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-xs text-[var(--signal)]">
                  <Check size={14} />
                  {savedBanner}
                </div>
              )}

              <div className="mt-6 space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow !text-[9px]">Draft Name</span>
                    <input
                      value={spec.name}
                      onChange={(e) => setSpec({ ...spec, name: e.target.value })}
                      className="field mt-1.5"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="eyebrow !text-[9px]">Platform</span>
                      <select
                        value={spec.platform}
                        onChange={(e) =>
                          setSpec({ ...spec, platform: e.target.value as "NT8" | "MT5" })
                        }
                        className="field mt-1.5"
                      >
                        <option value="NT8">NT8</option>
                        <option value="MT5">MT5</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="eyebrow !text-[9px]">Instrument</span>
                      <input
                        value={spec.instrument}
                        onChange={(e) =>
                          setSpec({ ...spec, instrument: e.target.value })
                        }
                        className="field mt-1.5"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="eyebrow !text-[9px]">Session</span>
                    <input
                      value={spec.session}
                      onChange={(e) => setSpec({ ...spec, session: e.target.value })}
                      className="field mt-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="eyebrow !text-[9px]">Timeframe</span>
                    <input
                      value={spec.timeframe}
                      onChange={(e) => setSpec({ ...spec, timeframe: e.target.value })}
                      className="field mt-1.5"
                    />
                  </label>
                  <label className="block">
                    <span className="eyebrow !text-[9px]">Direction</span>
                    <select
                      value={spec.direction}
                      onChange={(e) =>
                        setSpec({
                          ...spec,
                          direction: e.target.value as StrategySpec["direction"],
                        })
                      }
                      className="field mt-1.5"
                    >
                      <option>Long & Short</option>
                      <option>Long only</option>
                      <option>Short only</option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="eyebrow !text-[9px]">Thesis</span>
                  <textarea
                    rows={2}
                    value={spec.thesis}
                    onChange={(e) => setSpec({ ...spec, thesis: e.target.value })}
                    className="field mt-1.5 resize-none"
                  />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <span className="eyebrow !text-[9px]">Entry Rules (one per line)</span>
                    <textarea
                      rows={4}
                      value={spec.entryRules.join("\n")}
                      onChange={(e) =>
                        setSpec({
                          ...spec,
                          entryRules: e.target.value.split("\n"),
                        })
                      }
                      className="field mt-1.5 resize-none leading-5"
                    />
                  </div>
                  <div>
                    <span className="eyebrow !text-[9px]">Exit Rules (one per line)</span>
                    <textarea
                      rows={4}
                      value={spec.exitRules.join("\n")}
                      onChange={(e) =>
                        setSpec({
                          ...spec,
                          exitRules: e.target.value.split("\n"),
                        })
                      }
                      className="field mt-1.5 resize-none leading-5"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="eyebrow !text-[9px]">Parameters</span>
                    <button
                      onClick={() =>
                        setSpec({
                          ...spec,
                          parameters: [
                            ...spec.parameters,
                            { name: "New parameter", value: "1.0" },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-[var(--signal)] hover:underline"
                    >
                      <Plus size={12} /> Add parameter
                    </button>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {spec.parameters.map((param, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          value={param.name}
                          onChange={(e) => {
                            const next = [...spec.parameters];
                            next[idx] = { ...param, name: e.target.value };
                            setSpec({ ...spec, parameters: next });
                          }}
                          className="field !py-1.5 !text-xs"
                          placeholder="Name"
                        />
                        <input
                          value={param.value}
                          onChange={(e) => {
                            const next = [...spec.parameters];
                            next[idx] = { ...param, value: e.target.value };
                            setSpec({ ...spec, parameters: next });
                          }}
                          className="field !py-1.5 !text-xs"
                          placeholder="Value"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="eyebrow !text-[9px]">Falsification Criterion</span>
                  <textarea
                    rows={2}
                    value={spec.falsification}
                    onChange={(e) =>
                      setSpec({ ...spec, falsification: e.target.value })
                    }
                    className="field mt-1.5 resize-none"
                  />
                </label>
              </div>
            </Reveal>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {drafts.map((d) => (
              <div key={d.id} className="panel flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="tag tag-cyan">{d.spec.platform}</span>
                    <span className="mono text-[10px] text-[var(--dim)]">
                      {d.compiler}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-white">
                    {d.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--muted)]">
                    {d.spec.thesis}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <button
                    onClick={() => {
                      setSpec(d.spec);
                      setPrompt(d.prompt);
                      setBaseStrategyId(d.baseStrategyId);
                      setTab("studio");
                    }}
                    className="btn btn-secondary !py-1.5 !text-xs"
                  >
                    Load into Studio
                    <ArrowRight size={12} />
                  </button>
                  <button
                    onClick={() => handleDeleteDraft(d.id)}
                    aria-label="Delete draft"
                    className="rounded-lg p-1.5 text-[var(--dim)] hover:text-[var(--danger)]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
