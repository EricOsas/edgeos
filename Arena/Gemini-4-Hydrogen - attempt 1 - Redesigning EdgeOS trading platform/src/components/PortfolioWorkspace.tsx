"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Download,
  FileInput,
  Layers3,
  Loader2,
  Plus,
  Radio,
  Save,
  Trash2,
  Wallet,
  XCircle,
} from "lucide-react";
import type {
  AccountSnapshotRow,
  DeploymentPlanRow,
  SavedBookRow,
} from "@/db/schema";
import {
  buildManifest,
  defaultWeights,
  evaluateBook,
  rankStrategies,
  type FitWeights,
  type Objective,
} from "@/lib/book-engine";
import {
  formatCompactMoney,
  formatPercent,
  ftmAddonComparison,
  getStrategy,
  propFirms,
  researchBooks,
  the5ersCadenceFrontier,
  type Platform,
} from "@/lib/edgeos-data";
import { CadenceFrontierChart } from "./charts/CadenceFrontierChart";
import { EquityCurveChart, type EquityPoint } from "./charts/EquityCurveChart";
import { Modal, PageIntro, SourceLink } from "./ui";

type PortfolioTab = "composer" | "firms" | "accounts";

export function PortfolioWorkspace() {
  const params = useSearchParams();
  const initialTab = (params.get("tab") as PortfolioTab) || "composer";
  const [tab, setTab] = useState<PortfolioTab>(
    ["composer", "firms", "accounts"].includes(initialTab) ? initialTab : "composer"
  );

  // Composer state
  const [bookName, setBookName] = useState("Custom Operating Book");
  const [platform, setPlatform] = useState<Platform>("MT5");
  const [objective, setObjective] = useState<Objective>("Challenge");
  const [accountId, setAccountId] = useState("the5ers");
  const [targetRisk, setTargetRisk] = useState(50);
  const [weights, setWeights] = useState<FitWeights>(defaultWeights.Challenge);
  const [selectedIds, setSelectedIds] = useState<string[]>(propFirms[0].sleeveIds);

  // Joint curve state
  const [jointCurve, setJointCurve] = useState<EquityPoint[]>([]);
  const [jointStats, setJointStats] = useState({
    totalPnl: 0,
    maxDrawdown: 0,
    dailyPf: 0,
    dailySharpe: 0,
  });
  const [loadingCurve, setLoadingCurve] = useState(false);

  // Postgres state
  const [savedBooks, setSavedBooks] = useState<SavedBookRow[]>([]);
  const [plans, setPlans] = useState<DeploymentPlanRow[]>([]);
  const [accounts, setAccounts] = useState<AccountSnapshotRow[]>([]);
  const [savingBook, setSavingBook] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [banner, setBanner] = useState("");

  // Prop firm explorer state
  const [selectedFirmId, setSelectedFirmId] = useState(
    params.get("firm") || "the5ers"
  );

  // Log account modal
  const [logOpen, setLogOpen] = useState(false);
  const [acctNum, setAcctNum] = useState("");
  const [acctFirm, setAcctFirm] = useState("");
  const [acctPlatform, setAcctPlatform] = useState<Platform>("MT5");
  const [acctCurrency, setAcctCurrency] = useState("USD");
  const [acctBalance, setAcctBalance] = useState("10000");
  const [acctNote, setAcctNote] = useState("");

  const loadWorkspaceData = async () => {
    const [b, p, a] = await Promise.all([
      fetch("/api/books").then((r) => r.json()),
      fetch("/api/deployments").then((r) => r.json()),
      fetch("/api/accounts").then((r) => r.json()),
    ]);
    setSavedBooks(b.books ?? []);
    setPlans(p.plans ?? []);
    setAccounts(a.accounts ?? []);
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  useEffect(() => {
    const t = params.get("tab") as PortfolioTab | null;
    if (t && ["composer", "firms", "accounts"].includes(t)) setTab(t);
    const f = params.get("firm");
    if (f) setSelectedFirmId(f);
    const addId = params.get("add");
    if (addId) {
      const s = getStrategy(addId);
      if (s) {
        setPlatform(s.platform);
        setAccountId(s.platform === "NT8" ? "tradeify" : "standard");
        setTargetRisk(s.platform === "NT8" ? 500 : 50);
        setSelectedIds((cur) =>
          cur.some((id) => getStrategy(id)?.platform !== s.platform)
            ? [s.id]
            : cur.includes(s.id)
            ? cur
            : [...cur, s.id]
        );
        setTab("composer");
      }
    }
  }, [params]);

  // Recompute real joint daily equity curve whenever selected sleeves change
  useEffect(() => {
    if (!selectedIds.length) {
      setJointCurve([]);
      return;
    }
    let cancelled = false;
    setLoadingCurve(true);
    fetch("/api/books/equity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sleeveIds: selectedIds, range: "ALL" }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setJointCurve(data.points ?? []);
        setJointStats({
          totalPnl: data.totalPnl ?? 0,
          maxDrawdown: data.maxDrawdown ?? 0,
          dailyPf: data.dailyPf ?? 0,
          dailySharpe: data.dailySharpe ?? 0,
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingCurve(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedIds]);

  const ranked = useMemo(
    () => rankStrategies(platform, weights),
    [platform, weights]
  );

  const evaluation = useMemo(
    () => evaluateBook(selectedIds, platform, accountId, targetRisk),
    [selectedIds, platform, accountId, targetRisk]
  );

  const handlePlatformSwitch = (next: Platform) => {
    setPlatform(next);
    if (next === "NT8") {
      setAccountId("tradeify");
      setTargetRisk(500);
      setSelectedIds(researchBooks[0].sleeveIds);
    } else {
      setAccountId("the5ers");
      setTargetRisk(50);
      setSelectedIds(propFirms[0].sleeveIds);
    }
  };

  const toggleSleeve = (id: string) => {
    setSelectedIds((cur) =>
      cur.includes(id)
        ? cur.filter((x) => x !== id)
        : cur.length < 7
        ? [...cur, id]
        : cur
    );
  };

  const handleSaveBook = async () => {
    if (!selectedIds.length) return;
    setSavingBook(true);
    setBanner("");
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: bookName,
          platform,
          objective,
          accountId,
          targetRisk,
          sleeveIds: selectedIds,
          weights,
        }),
      });
      if (res.ok) {
        await loadWorkspaceData();
        setBanner("Book saved to PostgreSQL.");
      }
    } finally {
      setSavingBook(false);
    }
  };

  const handleCreatePlan = async () => {
    if (!selectedIds.length) return;
    setSavingPlan(true);
    setBanner("");
    try {
      const manifest = buildManifest({
        bookName,
        platform,
        objective,
        accountId,
        targetRisk,
        sizing: evaluation.sizing,
        checks: evaluation.checks,
      });
      const res = await fetch("/api/deployments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookId: "custom",
          bookName,
          accountId,
          requestedRisk: targetRisk,
          actualRisk: evaluation.sizing.actualRisk,
          sleeveCount: selectedIds.length,
          manifest,
        }),
      });
      if (res.ok) {
        await loadWorkspaceData();
        setBanner("Manual-import deployment manifest created in PostgreSQL.");
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const downloadJson = (obj: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountNumber: acctNum,
        firm: acctFirm,
        platform: acctPlatform,
        currency: acctCurrency,
        balance: Number(acctBalance) || 0,
        equity: Number(acctBalance) || 0,
        note: acctNote,
      }),
    });
    if (res.ok) {
      setAcctNum("");
      setAcctFirm("");
      setAcctNote("");
      setLogOpen(false);
      await loadWorkspaceData();
    }
  };

  const activeFirm =
    propFirms.find((f) => f.id === selectedFirmId) ?? propFirms[0];

  return (
    <>
      <PageIntro
        eyebrow="Portfolio · Books, Prop Firms & Accounts"
        title="Size books, verify rules, monitor accounts."
        copy="Portfolio owns your strategy books, prop-firm rule models, and read-only account snapshots in one unified place. All deployment manifests remain manual-import only."
      >
        <div className="tab-list">
          <button
            onClick={() => setTab("composer")}
            className={`tab inline-flex items-center gap-1.5 ${
              tab === "composer" ? "tab-active" : ""
            }`}
          >
            <Layers3 size={13} />
            Book Composer
          </button>
          <button
            onClick={() => setTab("firms")}
            className={`tab inline-flex items-center gap-1.5 ${
              tab === "firms" ? "tab-active" : ""
            }`}
          >
            <Building2 size={13} />
            Prop Firms
          </button>
          <button
            onClick={() => setTab("accounts")}
            className={`tab inline-flex items-center gap-1.5 ${
              tab === "accounts" ? "tab-active" : ""
            }`}
          >
            <Wallet size={13} />
            Accounts & Plans ({plans.length})
          </button>
        </div>
      </PageIntro>

      <div className="site-container py-8 md:py-10">
        {/* TAB 1: BOOK COMPOSER */}
        {tab === "composer" && (
          <div className="space-y-6">
            {banner && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-xs text-[var(--signal)]">
                <CheckCircle2 size={14} />
                {banner}
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
              {/* Left: Controls & Ranked Sleeves */}
              <div className="space-y-5">
                <div className="panel p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block sm:col-span-2">
                      <span className="eyebrow !text-[9px]">Book Name</span>
                      <input
                        value={bookName}
                        onChange={(e) => setBookName(e.target.value)}
                        className="field mt-1.5"
                      />
                    </label>

                    <label className="block">
                      <span className="eyebrow !text-[9px]">Platform</span>
                      <select
                        value={platform}
                        onChange={(e) =>
                          handlePlatformSwitch(e.target.value as Platform)
                        }
                        className="field mt-1.5"
                      >
                        <option value="MT5">MT5 CFDs</option>
                        <option value="NT8">NT8 Futures</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="eyebrow !text-[9px]">Account Rules</span>
                      <select
                        value={accountId}
                        onChange={(e) => setAccountId(e.target.value)}
                        className="field mt-1.5"
                      >
                        <option value="standard">Standard Live Account</option>
                        {propFirms
                          .filter((f) => f.platform === platform)
                          .map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.firm} ({f.account})
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="eyebrow !text-[9px]">Objective</span>
                      <select
                        value={objective}
                        onChange={(e) => {
                          const obj = e.target.value as Objective;
                          setObjective(obj);
                          setWeights(defaultWeights[obj]);
                        }}
                        className="field mt-1.5"
                      >
                        <option value="Live">Live</option>
                        <option value="Challenge">Challenge</option>
                        <option value="Funded">Funded</option>
                        <option value="Recovery">Recovery</option>
                      </select>
                    </label>

                    <label className="block">
                      <span className="eyebrow !text-[9px]">
                        Target Book 1R ($)
                      </span>
                      <input
                        type="number"
                        min={5}
                        max={10000}
                        value={targetRisk}
                        onChange={(e) =>
                          setTargetRisk(Math.max(1, Number(e.target.value) || 0))
                        }
                        className="field mt-1.5"
                      />
                    </label>
                  </div>

                  {/* Fit Weights */}
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <p className="eyebrow !text-[9px]">Fit-Scoring Weights</p>
                    <div className="mt-2.5 grid grid-cols-2 gap-3 text-xs">
                      {(
                        [
                          ["sharpe", "Sharpe"],
                          ["expectancy", "Expectancy"],
                          ["consistency", "Consistency"],
                          ["drawdown", "Low DD"],
                        ] as const
                      ).map(([k, label]) => (
                        <label key={k} className="block">
                          <div className="flex justify-between text-[11px] text-[var(--muted)]">
                            <span>{label}</span>
                            <span className="mono">{weights[k]}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={60}
                            value={weights[k]}
                            onChange={(e) =>
                              setWeights({
                                ...weights,
                                [k]: Number(e.target.value),
                              })
                            }
                            className="mt-1 w-full accent-emerald-400"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Ranked Sleeve Picker */}
                <div className="panel p-5">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">
                      {platform} Sleeves ({selectedIds.length}/7 selected)
                    </p>
                    <span className="mono text-[10px] text-[var(--dim)]">
                      Ranked by Fit Score
                    </span>
                  </div>

                  <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                    {ranked.map((s) => {
                      const active = selectedIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          onClick={() => toggleSleeve(s.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? "border-[var(--signal)]/50 bg-emerald-400/10"
                              : "border-white/8 bg-black/20 hover:border-white/20"
                          }`}
                        >
                          <div className="min-w-0 pr-3">
                            <p className="truncate text-xs font-medium text-white">
                              {s.name}
                            </p>
                            <p className="mono mt-0.5 text-[10px] text-[var(--dim)]">
                              {s.instrument} · {s.dailySharpe.toFixed(2)} SR ·{" "}
                              {s.riskUnitMaxDdR.toFixed(1)}R DD
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="mono text-xs font-semibold text-[var(--cyan)]">
                              {s.fitScore}
                            </span>
                            <span
                              className={`h-4 w-4 rounded border flex items-center justify-center ${
                                active
                                  ? "border-[var(--signal)] bg-[var(--signal)] text-black"
                                  : "border-white/25"
                              }`}
                            >
                              {active && <Plus size={11} className="rotate-45" />}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Saved Books List */}
                {savedBooks.length > 0 && (
                  <div className="panel p-5">
                    <p className="eyebrow">Saved Books (PostgreSQL)</p>
                    <div className="mt-3 space-y-2">
                      {savedBooks.map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between rounded-xl border border-white/8 bg-black/25 px-3.5 py-2.5"
                        >
                          <button
                            onClick={() => {
                              setBookName(b.name);
                              setPlatform(b.platform as Platform);
                              setObjective(b.objective as Objective);
                              setAccountId(b.accountId);
                              setTargetRisk(b.targetRisk);
                              setSelectedIds(b.sleeveIds);
                              if (b.weights) setWeights(b.weights);
                            }}
                            className="text-left"
                          >
                            <p className="text-xs font-medium text-white hover:text-[var(--signal)]">
                              {b.name}
                            </p>
                            <p className="mono mt-0.5 text-[10px] text-[var(--dim)]">
                              {b.platform} · {b.sleeveIds.length} sleeves · $
                              {b.targetRisk}
                            </p>
                          </button>
                          <button
                            onClick={async () => {
                              await fetch(`/api/books/${b.id}`, {
                                method: "DELETE",
                              });
                              await loadWorkspaceData();
                            }}
                            aria-label="Delete saved book"
                            className="text-[var(--dim)] hover:text-[var(--danger)]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Live Joint Curve + Sizing Table + Rule Preflight */}
              <div className="space-y-5">
                <div className="relative">
                  {loadingCurve && (
                    <div className="absolute right-6 top-6 z-10">
                      <Loader2
                        size={16}
                        className="animate-spin text-[var(--signal)]"
                      />
                    </div>
                  )}
                  <EquityCurveChart
                    points={jointCurve}
                    title={`Joint Normalized Book Preview (${selectedIds.length} sleeves)`}
                    subtitle={`Daily PF ${jointStats.dailyPf.toFixed(
                      2
                    )} · Daily Sharpe ${jointStats.dailySharpe.toFixed(
                      2
                    )} · Max DD ${formatCompactMoney(jointStats.maxDrawdown)}`}
                    height={300}
                  />
                </div>

                {/* Sizing Allocations */}
                <div className="panel overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <div>
                      <p className="eyebrow">Broker-Floor Sizing Output</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Actual book 1R:{" "}
                        <span className="mono font-semibold text-white">
                          ${evaluation.sizing.actualRisk.toFixed(2)}
                        </span>{" "}
                        vs ${targetRisk.toFixed(2)} requested
                        {evaluation.sizing.overshoot > 0 && (
                          <span className="ml-2 text-[var(--amber)]">
                            (+${evaluation.sizing.overshoot.toFixed(2)} floor overshoot)
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={handleSaveBook}
                        disabled={savingBook || !selectedIds.length}
                        className="btn btn-secondary"
                      >
                        <Save size={13} />
                        Save Book
                      </button>
                      <button
                        onClick={handleCreatePlan}
                        disabled={
                          savingPlan || evaluation.hasErrors || !selectedIds.length
                        }
                        className="btn btn-primary"
                      >
                        <FileInput size={13} />
                        Save Manifest
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Sleeve</th>
                          <th>Instrument</th>
                          <th>Size</th>
                          <th>Requested</th>
                          <th>Actual 1R</th>
                          <th>Share</th>
                        </tr>
                      </thead>
                      <tbody>
                        {evaluation.sizing.allocations.map((a) => (
                          <tr key={a.strategyId}>
                            <td className="font-medium text-white">{a.name}</td>
                            <td className="mono text-[var(--muted)]">
                              {a.instrument}
                            </td>
                            <td className="mono text-[var(--signal)]">
                              {a.quantity} {a.unit}
                              {a.floorApplied && (
                                <span className="ml-1.5 text-[9px] text-[var(--amber)]">
                                  (floor)
                                </span>
                              )}
                            </td>
                            <td className="mono">${a.requestedRisk.toFixed(2)}</td>
                            <td className="mono text-white">
                              ${a.actualRisk.toFixed(2)}
                            </td>
                            <td className="mono text-[var(--muted)]">
                              {formatPercent(a.riskShare)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Rule Preflight */}
                <div className="panel p-5">
                  <p className="eyebrow">Account Rule Preflight</p>
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {evaluation.checks.map((c) => (
                      <div
                        key={c.id}
                        className={`rounded-xl border p-3.5 ${
                          c.state === "error"
                            ? "border-rose-400/35 bg-rose-400/10"
                            : c.state === "warning"
                            ? "border-amber-400/25 bg-amber-400/5"
                            : "border-emerald-400/25 bg-emerald-400/5"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {c.state === "error" ? (
                            <XCircle size={14} className="text-[var(--danger)]" />
                          ) : c.state === "warning" ? (
                            <AlertTriangle
                              size={14}
                              className="text-[var(--amber)]"
                            />
                          ) : (
                            <CheckCircle2
                              size={14}
                              className="text-[var(--signal)]"
                            />
                          )}
                          <span className="text-xs font-semibold text-white">
                            {c.label}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] leading-5 text-[var(--muted)]">
                          {c.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROP FIRMS & LIVE PARITY */}
        {tab === "firms" && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {propFirms.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFirmId(f.id)}
                  className={`panel p-5 text-left transition-colors ${
                    activeFirm.id === f.id
                      ? "border-[var(--signal)]/50 bg-emerald-400/8"
                      : "hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow">{f.firm}</span>
                    <span
                      className={`tag ${
                        f.status === "Live" ? "tag-signal" : "tag-warn"
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                  <p className="mt-2.5 text-base font-semibold text-white">
                    {f.account}
                  </p>
                  <p className="mono mt-1 text-[10px] text-[var(--dim)]">
                    {f.platform} · {f.accountIdLabel}
                  </p>
                </button>
              ))}
            </div>

            <div className="panel p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag tag-cyan">{activeFirm.platform}</span>
                    <span className="tag">{activeFirm.stage}</span>
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
                    {activeFirm.firm} · {activeFirm.account}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {activeFirm.riskModel}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setBookName(`${activeFirm.firm} Recommended Book`);
                      setPlatform(activeFirm.platform);
                      setAccountId(activeFirm.id);
                      setTargetRisk(activeFirm.platform === "NT8" ? 250 : 50);
                      setSelectedIds(activeFirm.sleeveIds);
                      setTab("composer");
                    }}
                    className="btn btn-primary"
                  >
                    Load Book into Composer
                  </button>
                  <SourceLink href={activeFirm.source}>Firm Report</SourceLink>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {activeFirm.headline.map((h) => (
                  <div key={h.label} className="panel-flat p-4">
                    <p className="eyebrow !text-[9px]">{h.label}</p>
                    <p className="mono mt-2 text-xl font-semibold text-white">
                      {h.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="panel-flat p-5">
                  <p className="eyebrow">Account Rules</p>
                  <div className="mt-3 divide-y divide-white/8">
                    {activeFirm.rules.map((r) => (
                      <div
                        key={r.label}
                        className="flex items-center justify-between gap-4 py-2.5 text-xs"
                      >
                        <span className="text-[var(--muted)]">{r.label}</span>
                        <span className="mono text-right text-white">
                          {r.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel-flat p-5">
                  <p className="eyebrow">Live Deployment & Parity Notes</p>
                  <ul className="mt-3 space-y-2.5">
                    {activeFirm.liveNotes.map((n) => (
                      <li
                        key={n}
                        className="rounded-lg border border-white/8 bg-black/25 p-3 text-xs leading-5 text-white"
                      >
                        {n}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 space-y-2">
                    {activeFirm.limitations.map((l) => (
                      <div key={l} className="warning-note">
                        {l}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Special Evidence Modules per Firm */}
              {activeFirm.id === "the5ers" && (
                <div className="mt-6 space-y-4">
                  <CadenceFrontierChart rows={the5ersCadenceFrontier} />
                  <div className="panel-flat overflow-x-auto">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Eval % / Sleeve</th>
                          <th>Reach Funded</th>
                          <th>Eval Breach</th>
                          <th>First Payout</th>
                          <th>Median Days</th>
                          <th>Expected 1st Payout</th>
                        </tr>
                      </thead>
                      <tbody>
                        {the5ersCadenceFrontier.map((row) => (
                          <tr key={row.evalPct}>
                            <td className="mono font-semibold text-[var(--signal)]">
                              {row.evalPct.toFixed(2)}%
                            </td>
                            <td className="mono">{formatPercent(row.reachFunded)}</td>
                            <td className="mono text-[var(--danger)]">
                              {formatPercent(row.evalBreach)}
                            </td>
                            <td className="mono">{formatPercent(row.payout)}</td>
                            <td className="mono">{row.medianDays}d</td>
                            <td className="mono">
                              ${row.expectedFirstPayoutUsd.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeFirm.id === "ftm" && (
                <div className="mt-6 panel-flat overflow-x-auto">
                  <div className="border-b border-white/10 px-5 py-4">
                    <p className="eyebrow">
                      FTM 70% Default vs 90% Shield Add-On Study
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Why Account 386370 declined the 90% add-on: evaluation Shield floating-loss rules cause 64.8%-72.5% failure.
                    </p>
                  </div>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Book 1R</th>
                        <th>70% Eval Pass</th>
                        <th>90% Eval Pass</th>
                        <th>90% Shield Fail</th>
                        <th>70% 12m Payout</th>
                        <th>90% 12m Payout</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ftmAddonComparison.map((row) => (
                        <tr key={row.book}>
                          <td className="font-medium text-white">{row.book}</td>
                          <td className="mono">${row.book1R.toFixed(2)}</td>
                          <td className="mono text-[var(--signal)]">
                            {formatPercent(row.pass70)}
                          </td>
                          <td className="mono text-[var(--danger)]">
                            {formatPercent(row.pass90)}
                          </td>
                          <td className="mono text-[var(--danger)]">
                            {formatPercent(row.shieldFail90)}
                          </td>
                          <td className="mono text-[var(--signal)]">
                            ${row.payout12_70}
                          </td>
                          <td className="mono text-[var(--muted)]">
                            ${row.payout12_90}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ACCOUNTS & DEPLOYMENTS */}
        {tab === "accounts" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Read-Only Account Monitor</p>
                <h2 className="mt-1 text-xl font-semibold text-white">
                  Publisher Snapshots & Live Prop Terminals
                </h2>
              </div>
              <button
                onClick={() => setLogOpen(true)}
                className="btn btn-secondary"
              >
                <Plus size={14} />
                Log Account Snapshot
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {accounts.map((acct) => {
                const payload = acct.payload as {
                  note?: string;
                  riskDial?: string;
                  timezoneNote?: string;
                  openOrders?: {
                    symbol: string;
                    action: string;
                    price: number;
                    comment: string;
                    timeText: string;
                  }[];
                  recentHistory?: {
                    symbol: string;
                    action: string;
                    price: number;
                    profit: number;
                    comment: string;
                    timeText: string;
                  }[];
                };

                return (
                  <div key={acct.id} className="panel p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Radio size={13} className="text-[var(--signal)]" />
                          <span className="eyebrow">{acct.firm}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-semibold text-white">
                          {acct.label}
                        </h3>
                        <p className="mono mt-0.5 text-[10px] text-[var(--dim)]">
                          Account {acct.accountNumber} · {acct.platform} ·{" "}
                          {acct.sourceMethod}
                        </p>
                      </div>
                      <span
                        className={`tag ${
                          acct.status.startsWith("live")
                            ? "tag-signal"
                            : "tag-warn"
                        }`}
                      >
                        {acct.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-white/8 bg-black/25 p-3.5">
                      <div>
                        <p className="eyebrow !text-[8px]">Balance</p>
                        <p className="mono mt-1 text-sm font-semibold text-white">
                          {acct.balance.toLocaleString()} {acct.currency}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Equity</p>
                        <p className="mono mt-1 text-sm font-semibold text-white">
                          {acct.equity.toLocaleString()} {acct.currency}
                        </p>
                      </div>
                      <div>
                        <p className="eyebrow !text-[8px]">Reported P&L</p>
                        <p className="mono mt-1 text-sm font-semibold text-[var(--signal)]">
                          {acct.profit >= 0 ? "+" : ""}
                          {acct.profit.toLocaleString()} {acct.currency}
                        </p>
                      </div>
                    </div>

                    {(payload.riskDial || payload.note) && (
                      <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                        {payload.riskDial ? `${payload.riskDial}. ` : ""}
                        {payload.note}
                      </p>
                    )}

                    {payload.timezoneNote && (
                      <div className="warning-note mt-3">
                        {payload.timezoneNote} Captured{" "}
                        {acct.fetchedAt.slice(0, 16).replace("T", " ")} UTC.
                      </div>
                    )}

                    {Array.isArray(payload.openOrders) &&
                      payload.openOrders.length > 0 && (
                        <details className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
                          <summary className="mono cursor-pointer text-[11px] text-[var(--cyan)]">
                            Inspect {payload.openOrders.length} open pending orders &{" "}
                            {payload.recentHistory?.length ?? 0} recent deals
                          </summary>
                          <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto text-[11px]">
                            {payload.openOrders.slice(0, 12).map((o, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between border-b border-white/5 pb-1"
                              >
                                <span className="mono text-white">
                                  {o.symbol} {o.action} @ {o.price}
                                </span>
                                <span className="text-[var(--dim)]">
                                  {o.comment}
                                </span>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                  </div>
                );
              })}
            </div>

            {/* Deployment Manifests */}
            <div className="panel overflow-hidden">
              <div className="border-b border-white/10 px-6 py-4">
                <p className="eyebrow">Manual-Import Deployment Manifests</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Saved in PostgreSQL. Export JSON to configure MetaTrader 5 or NinjaTrader 8 manually after human review.
                </p>
              </div>
              {plans.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--muted)]">
                  No manifests saved yet. Compose a book and click Save Manifest.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Account</th>
                        <th>Sleeves</th>
                        <th>Requested 1R</th>
                        <th>Actual 1R</th>
                        <th>Status</th>
                        <th>Export</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plans.map((p) => (
                        <tr key={p.id}>
                          <td className="font-medium text-white">{p.bookName}</td>
                          <td className="mono">{p.accountId}</td>
                          <td className="mono">{p.sleeveCount}</td>
                          <td className="mono">${p.requestedRisk.toFixed(2)}</td>
                          <td className="mono text-[var(--signal)]">
                            ${p.actualRisk.toFixed(2)}
                          </td>
                          <td>
                            <span className="tag tag-signal">{p.status}</span>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  downloadJson(
                                    p.manifest,
                                    `edgeos-manifest-${p.accountId}.json`
                                  )
                                }
                                className="btn btn-secondary !px-2.5 !py-1 !text-[10px]"
                              >
                                <Download size={12} />
                                JSON
                              </button>
                              <button
                                onClick={async () => {
                                  await fetch(`/api/deployments?id=${p.id}`, {
                                    method: "DELETE",
                                  });
                                  await loadWorkspaceData();
                                }}
                                aria-label="Delete manifest"
                                className="text-[var(--dim)] hover:text-[var(--danger)]"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Log Account Snapshot Modal */}
      <Modal
        open={logOpen}
        onClose={() => setLogOpen(false)}
        title="Log Read-Only Account Snapshot"
      >
        <form onSubmit={handleLogAccount} className="space-y-4 p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="eyebrow !text-[9px]">Account Number</span>
              <input
                required
                value={acctNum}
                onChange={(e) => setAcctNum(e.target.value)}
                placeholder="e.g. 26899008"
                className="field mt-1.5"
              />
            </label>
            <label className="block">
              <span className="eyebrow !text-[9px]">Firm / Broker</span>
              <input
                required
                value={acctFirm}
                onChange={(e) => setAcctFirm(e.target.value)}
                placeholder="e.g. The5ers"
                className="field mt-1.5"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="eyebrow !text-[9px]">Platform</span>
              <select
                value={acctPlatform}
                onChange={(e) => setAcctPlatform(e.target.value as Platform)}
                className="field mt-1.5"
              >
                <option value="MT5">MT5</option>
                <option value="NT8">NT8</option>
              </select>
            </label>
            <label className="block">
              <span className="eyebrow !text-[9px]">Currency</span>
              <input
                value={acctCurrency}
                onChange={(e) => setAcctCurrency(e.target.value)}
                className="field mt-1.5"
              />
            </label>
            <label className="block">
              <span className="eyebrow !text-[9px]">Balance</span>
              <input
                type="number"
                step="0.01"
                value={acctBalance}
                onChange={(e) => setAcctBalance(e.target.value)}
                className="field mt-1.5"
              />
            </label>
          </div>

          <label className="block">
            <span className="eyebrow !text-[9px]">Note</span>
            <textarea
              rows={2}
              value={acctNote}
              onChange={(e) => setAcctNote(e.target.value)}
              placeholder="Stage, risk dial, or parity observation..."
              className="field mt-1.5 resize-none"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLogOpen(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Snapshot
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
