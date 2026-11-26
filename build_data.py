#!/usr/bin/env python3
"""Build EdgeOS Phase-1 data layer from portfolio-research export reports.

Reads NT8/ and MT5/ reports (strategy_metrics.csv, daily_pnl.csv,
strategy_manifest.csv, data_quality.json, summary.json) and writes a single
data/strategies.json for the static EdgeOS frontend.

Read-only analysis layer: never modifies source exports, never invents data.
"""
from __future__ import annotations

import csv
import json
import os
from datetime import date
from pathlib import Path


def source_root():
    """Locate the portfolio-research checkout without embedding a machine path."""
    configured = os.environ.get("PORTFOLIO_RESEARCH_ROOT")
    candidates = [
        Path(configured).expanduser() if configured else None,
        Path(__file__).resolve().parent.parent / "portfolio-research",
        Path(__file__).resolve().parent / "portfolio-research",
    ]
    for candidate in candidates:
        if candidate and (candidate / "reports").is_dir():
            return candidate
    raise SystemExit("Set PORTFOLIO_RESEARCH_ROOT to the portfolio-research checkout (it must contain reports/).")


ROOT = source_root()
OUT = Path(__file__).resolve().parent / "data"
OUT.mkdir(parents=True, exist_ok=True)

PLATFORMS = {
    "NT8": ROOT / "reports" / "nt8",
    "MT5": ROOT / "reports" / "mt5",
}


def money(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def fmt_usd(v, sign=True):
    v = money(v)
    if v >= 0:
        return f"+${v:,.2f}" if sign else f"${v:,.2f}"
    return f"-${abs(v):,.2f}"


def fmt_pct(v):
    v = money(v)
    return f"{v:+.2f}%" if v >= 0 else f"{v:.2f}%"


def read_csv(path):
    if not path.exists():
        return []
    with path.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def build_daily_series(platform_dir):
    """Return {date_str: net_pnl} summed across all strategies for a platform."""
    daily = read_csv(platform_dir / "reports" / "daily_pnl.csv")
    series = {}
    for row in daily:
        d = row.get("date", "").strip()
        if not d:
            continue
        # daily_pnl.csv columns: date + one column per strategy + ALL_STRATEGIES + RECOMMENDED
        all_strat = row.get("ALL_STRATEGIES", "0").strip()
        series[d] = money(all_strat)
    return series


def chart_png_for(platform, name):
    """Return relative chart PNG path for a strategy, or empty string if none."""
    chart_dir = PLATFORMS[platform] / "charts" / "individual"
    if not chart_dir.exists():
        return ""
    key = name.lower().replace(" ", "-").replace("(", "").replace(")", "")
    exact = chart_dir / (key + ".png")
    if exact.exists():
        return f"charts/{platform}/{exact.name}"
    for p in sorted(chart_dir.glob("*.png")):
        if p.stem.lower() == key:
            return f"charts/{platform}/{p.name}"
    return ""


def build_strategies():
    strategies = []
    for platform, pdir in PLATFORMS.items():
        metrics = read_csv(pdir / "reports" / "strategy_metrics.csv")
        manifest = {r["strategy"]: r for r in read_csv(pdir / "reports" / "strategy_manifest.csv")}
        quality = {q["strategy"]: q for q in _read_json(pdir / "reports" / "data_quality.json") or []}
        per_strategy_daily = read_csv(pdir / "reports" / "daily_pnl.csv")

        for row in metrics:
            name = row.get("strategy", "").strip()
            if not name:
                continue
            total_net = money(row.get("total_net_pnl_usd"))
            max_dd = money(row.get("max_drawdown_usd"))
            pf = money(row.get("daily_profit_factor"))
            sharpe = money(row.get("daily_sharpe_252"))
            trades = int(money(row.get("event_count")))
            active_days = int(money(row.get("active_days")))
            first_date = row.get("first_date", "")
            last_date = row.get("last_date", "")
            instrument = row.get("instruments", "")

            # Equity curve from daily series
            curve = []
            running = 0.0
            for drow in per_strategy_daily:
                d = drow.get("date", "").strip()
                if not d or name not in drow:
                    continue
                running += money(drow.get(name, "0"))
                curve.append({"d": d, "v": round(running, 2)})

            strategies.append({
                "name": name,
                "platform": platform,
                "instrument": instrument,
                "chart_png": chart_png_for(platform, name),
                "source_file": row.get("source_file", ""),
                "status": (manifest.get(name) or {}).get("status", "parsed"),
                "trades": trades,
                "closed_trades": int(money(row.get("closed_trade_or_exit_deal_count"))),
                "active_days": active_days,
                "first_date": first_date,
                "last_date": last_date,
                "calendar_span_days": int(money(row.get("calendar_span_days"))),
                "total_net_pnl_usd": round(total_net, 2),
                "average_event_net_pnl_usd": round(money(row.get("average_event_net_pnl_usd")), 2),
                "daily_profit_factor": round(pf, 2),
                "daily_sharpe_252": round(sharpe, 2),
                "max_drawdown_usd": round(max_dd, 2),
                "net_profit_to_max_drawdown": round(money(row.get("net_profit_to_max_drawdown")), 2),
                "positive_active_month_share": round(money(row.get("positive_active_month_share")) * 100, 1),
                "positive_days_share": round(money(row.get("positive_days_share")) * 100, 1),
                "best_day_usd": round(money(row.get("best_day_usd")), 2),
                "worst_day_usd": round(money(row.get("worst_day_usd")), 2),
                "daily_pnl_std_usd": round(money(row.get("daily_pnl_std_usd")), 2),
                "commission_cashflow_sum_usd": round(money(row.get("commission_cashflow_sum_usd")), 2),
                "curve": curve,
                "quality": quality.get(name, {}),
            })

    strategies.sort(key=lambda s: s["total_net_pnl_usd"], reverse=True)
    return strategies


def series_keys(rows):
    return {r.get("date", "").strip() for r in rows if r.get("date", "").strip()}


def _read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def copy_charts():
    """Copy strategy chart PNGs from portfolio-research into edgeos/charts/."""
    dest = Path(__file__).resolve().parent / "charts"
    dest.mkdir(parents=True, exist_ok=True)
    copied = 0
    for platform in PLATFORMS:
        src_dir = PLATFORMS[platform] / "charts" / "individual"
        if not src_dir.exists():
            continue
        for p in src_dir.glob("*.png"):
            if p.name == "strategy_dashboard.png":
                continue
            (dest / platform).mkdir(parents=True, exist_ok=True)
            (dest / platform / p.name).write_bytes(p.read_bytes())
            copied += 1
    return copied


def main():
    import sys
    strategies = build_strategies()
    # Platform rollups
    rollups = {}
    for s in strategies:
        p = s["platform"]
        r = rollups.setdefault(p, {"strategies": 0, "total_net_pnl_usd": 0.0,
                                   "max_drawdown_usd": 0.0, "trades": 0})
        r["strategies"] += 1
        r["total_net_pnl_usd"] += s["total_net_pnl_usd"]
        r["trades"] += s["trades"]
        r["max_drawdown_usd"] = max(r["max_drawdown_usd"], s["max_drawdown_usd"])

    payload = {
        "generated_utc": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(timespec="seconds"),
        "source": "EricOsas/Portfolio-Research export reports",
        "strategies": strategies,
        "platforms": rollups,
    }
    (OUT / "strategies.json").write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps({
        "strategies": len(strategies),
        "platforms": {k: v["strategies"] for k, v in rollups.items()},
    }, indent=2))

    if "--copy" in sys.argv:
        n = copy_charts()
        print(f"charts copied: {n} -> {OUT.parent / 'charts'}")


if __name__ == "__main__":
    main()
