"""Export verified completed trades; never reconstruct trades from MT5 deal cashflows."""
import csv
import hashlib
import json
import os
from datetime import date, datetime, timedelta
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def source_root():
    configured = os.environ.get("PORTFOLIO_RESEARCH_ROOT")
    candidates = [
        Path(configured).expanduser() if configured else None,
        ROOT.parent / "portfolio-research",
        ROOT / "portfolio-research",
    ]
    for candidate in candidates:
        if candidate and (candidate / "reports").is_dir():
            return candidate
    raise SystemExit("Set PORTFOLIO_RESEARCH_ROOT to the portfolio-research checkout (it must contain reports/).")

STRATEGIES_ROOT = source_root()
strategies = json.loads((ROOT / "data/strategies.json").read_text(encoding="utf-8"))["strategies"]
export = {f"{s['platform']}::{s['name']}": {"platform": s["platform"], "strategy": s["name"], "available": False, "rows": [], "daily_activity": []} for s in strategies}
daily = {key: {} for key in export}
sources = []
for platform in ("MT5", "NT8"):
    source = STRATEGIES_ROOT / "reports" / platform.lower() / "reports/normalized_event_ledger.csv"
    sources.append({"platform": platform, "ledger": f"portfolio-research/reports/{platform.lower()}/reports/normalized_event_ledger.csv", "sha256": hashlib.sha256(source.read_bytes()).hexdigest()})
    with source.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            key = f"{row['platform']}::{row['strategy']}"
            if key not in export:
                raise ValueError(f"Unknown strategy: {key}")
            if row["platform"] != platform:
                raise ValueError("Ledger platform mismatch")
            net = Decimal(row["net_pnl"])
            if not net.is_finite():
                raise ValueError(f"Invalid net P&L: {key}")
            event_date = datetime.fromisoformat(row["timestamp"]).date().isoformat()
            bucket = daily[key].setdefault(event_date, {"net_pnl": Decimal(0), "source_events": 0, "closed_rows": 0})
            bucket["net_pnl"] += net
            bucket["source_events"] += 1
            if row["is_closed_trade"].strip().lower() == "true":
                bucket["closed_rows"] += 1
            if row["event_type"] not in ("closed_trade", "completed_trade"):
                continue
            entry, exit_time = row["entry_timestamp"], row["timestamp"]
            if datetime.fromisoformat(entry) > datetime.fromisoformat(exit_time):
                raise ValueError(f"Trade exits before entry: {key}")
            quantity = Decimal(row["quantity"])
            if not quantity.is_finite() or quantity <= 0:
                raise ValueError(f"Invalid numeric trade value: {key}")
            export[key]["available"] = True
            export[key]["rows"].append({"entry_timestamp": entry, "exit_timestamp": exit_time, "instrument": row["instrument"], "side": row["side"].upper(), "quantity": float(quantity), "net_pnl": float(net)})

reconciliation = []
for strategy in strategies:
    key = f"{strategy['platform']}::{strategy['name']}"
    entry = export[key]
    buckets = daily[key]
    if not buckets:
        raise ValueError(f"Missing daily activity: {key}")
    day, last_day = date.fromisoformat(min(buckets)), date.fromisoformat(max(buckets))
    while day <= last_day:
        day_key = day.isoformat()
        if day.weekday() < 5 or day_key in buckets:
            bucket = buckets.get(day_key, {"net_pnl": Decimal(0), "source_events": 0, "closed_rows": 0})
            entry["daily_activity"].append({"date": day_key, "net_pnl": float(bucket["net_pnl"]), "source_events": bucket["source_events"], "closed_rows": bucket["closed_rows"]})
        day += timedelta(days=1)
    entry["rows"].sort(key=lambda row: (row["exit_timestamp"], row["entry_timestamp"]))
    activity_total = sum((Decimal(str(row["net_pnl"])) for row in entry["daily_activity"]), Decimal(0))
    source_events = sum(row["source_events"] for row in entry["daily_activity"])
    closed_rows = sum(row["closed_rows"] for row in entry["daily_activity"])
    if source_events != strategy["trades"] or closed_rows != strategy["closed_trades"] or activity_total.quantize(Decimal(".01")) != Decimal(str(strategy["total_net_pnl_usd"])).quantize(Decimal(".01")):
        raise ValueError(f"Daily activity failed reconciliation: {key}")
    if not entry["available"]:
        if strategy["platform"] != "MT5":
            raise ValueError(f"Missing completed trades: {key}")
    else:
        total = sum((Decimal(str(row["net_pnl"])) for row in entry["rows"]), Decimal(0))
        if len(entry["rows"]) != strategy["closed_trades"] or len(entry["rows"]) != strategy["trades"] or total.quantize(Decimal(".01")) != Decimal(str(strategy["total_net_pnl_usd"])).quantize(Decimal(".01")):
            raise ValueError(f"Trade count or net P&L failed reconciliation: {key}")
    reconciliation.append({"strategy": key, "completed_trade_rows": len(entry["rows"]), "source_events": source_events, "closed_rows": closed_rows, "net_pnl": str(activity_total)})

payload = json.dumps(export, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"
(ROOT / "data/strategy-trades.json").write_text(payload, encoding="utf-8", newline="\n")
proof = {"sources": sources, "reconciliation": reconciliation, "export_sha256": hashlib.sha256(payload.encode()).hexdigest(), "daily_activity": "Per-strategy business-day calendar unioned with actual event dates. net_pnl sums every normalized source event by exit/cashflow date; source_events counts all ledger rows; closed_rows counts is_closed_trade rows.", "excluded": "Raw source filenames, account identifiers, deal IDs, balances and private metadata. MT5 deal cashflows are not paired into trades.", "timestamps": "As exported; no timezone conversion."}
(ROOT / "docs/research/STRATEGY-TRADES-PROVENANCE-2026-11-09.json").write_text(json.dumps(proof, indent=2) + "\n", encoding="utf-8", newline="\n")
print(f"Exported {sum(len(v['rows']) for v in export.values())} completed trades and daily activity across {len(reconciliation)} strategies; count/net reconciliation passed.")
