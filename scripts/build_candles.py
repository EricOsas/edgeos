#!/usr/bin/env python3
"""Build compact 5-minute candle assets for the Charts tab from canonical M1 CSVs.

Output: data/candles/<SYMBOL>/<YYYY>.bin (gzipped EOC1 binary; the .bin extension keeps browsers from treating the fetch as a file download. Decoded and gunzipped in js/app.js detailChartDecodeBars.)
        data/candles/manifest.json

Clock: bars are grouped by the canonical ts_ny (New York wall clock) and written as
if that wall clock were UTC, so the browser plots the recorded New York clock
without timezone conversion. Prices are stored as int32 scaled by 1000.

Usage:
  python scripts/build_candles.py [--root <Portfolio Strategies root>] [--symbols XAUUSD,NQ]
"""
import argparse
import gzip
import json
import os
import struct
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
EDGEOS = HERE.parent
DEFAULT_ROOT = Path(r"C:\Users\Administrator\Documents\Portfolio\Strategies\Building & Testing")
DATA04 = Path(r"C:\Users\Administrator\Documents\Websites\portfolio-research\data\DATA-04\scripts")

# symbol -> (csv path relative to root, decimals, attribution)
SOURCES = {
    "XAUUSD": ("CFD data/OHLCV/XAUUSD/XAUUSD_1m_icmarkets.csv", 2,
               "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "USTEC": ("CFD data/OHLCV/USTEC/USTEC_1m_icmarkets.csv", 1,
              "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "DE40": ("CFD data/OHLCV/DE40/DE40_1m_icmarkets.csv", 1,
             "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "USDJPY": ("CFD data/OHLCV/USDJPY/USDJPY_1m_icmarkets.csv", 3,
               "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "EURJPY": ("CFD data/OHLCV/EURJPY/EURJPY_1m_icmarkets.csv", 3,
               "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "GBPJPY": ("CFD data/OHLCV/GBPJPY/GBPJPY_1m_icmarkets.csv", 3,
               "Market data: IC Markets (ICMarketsSC-Demo), M1 aggregated to 5-minute bars, New York clock."),
    "NQ": ("CME Data/OHLC/NQ/NQ_1m_continuous.csv", 2,
           "Market data: CME NQ continuous (NinjaTrader export), M1 aggregated to 5-minute bars, New York clock."),
    "GC": ("CME Data/OHLC/GC/GC_1m_continuous.csv", 1,
           "Market data: CME GC continuous (NinjaTrader export), M1 aggregated to 5-minute bars, New York clock."),
}

MIN_YEAR = 2018
MAX_YEAR = 2027  # last closed/most recent year present in data; missing years are skipped


def ts_ny_to_epoch_minutes(ts_ny: str) -> int:
    # ts_ny is "YYYY-MM-DDTHH:MM:SS"; treat the wall clock as UTC epoch for plotting.
    y = int(ts_ny[0:4]); mo = int(ts_ny[5:7]); d = int(ts_ny[8:10])
    h = int(ts_ny[11:13]); mi = int(ts_ny[14:16]); s = int(ts_ny[17:19]) if len(ts_ny) >= 19 else 0
    # days from civil (Howard Hinnant), valid for all years
    yy = y - (1 if mo <= 2 else 0)
    era = (yy if yy >= 0 else yy - 399) // 400
    yoe = yy - era * 400
    doy = (153 * (mo + (-3 if mo > 2 else 9)) + 2) // 5 + d - 1
    doe = yoe * 365 + yoe // 4 - yoe // 100 + doy
    days = era * 146097 + doe - 719468
    return days * 1440 + h * 60 + mi


def build_symbol(sym, rel, decimals, out_root):
    csv_path = Path(rel)
    if not csv_path.is_absolute():
        csv_path = Path(ARGS.root) / rel
    if not csv_path.exists():
        print(f"[{sym}] MISSING {csv_path}", flush=True)
        return None
    years = {}
    total = 0
    first = None
    last = None
    bar_ms = 5
    scale = 1000
    cur_bucket = None
    cur_key = None
    def flush():
        nonlocal cur_bucket, cur_key, total, first, last
        if cur_bucket is None:
            return
        t = cur_key
        o, h, l, c, v = cur_bucket
        rec = struct.pack("<IiiiiI", t, int(round(o * scale)), int(round(h * scale)), int(round(l * scale)), int(round(c * scale)), min(0xffffffff, int(round(v))))
        year = cur_bucket_year
        years.setdefault(year, []).append(rec)
        total += 1
        if first is None:
            first = t
        last = t
        cur_bucket = None
    cur_bucket_year = None
    with open(csv_path, "r", encoding="utf-8", errors="replace", newline="") as f:
        header = f.readline()
        if not header.startswith("ts_utc,ts_ny,"):
            print(f"[{sym}] BAD HEADER {header[:60]!r}", flush=True)
            return None
        for line in f:
            # Fast year cut: ts_ny starts at index 21 (23 chars ts_utc + comma)
            if len(line) < 60:
                continue
            year = int(line[21:25])
            if year < MIN_YEAR or year > MAX_YEAR:
                continue
            p = line.split(",")
            if len(p) < 8:
                continue
            ts_ny = p[1]
            try:
                o = float(p[2]); h = float(p[3]); l = float(p[4]); c = float(p[5]); v = float(p[6])
            except ValueError:
                continue
            if not (o > 0 and h > 0 and l > 0 and c > 0 and h >= l):
                continue
            minute = ts_ny_to_epoch_minutes(ts_ny)
            bucket_t = (minute // bar_ms) * bar_ms
            if cur_bucket is not None and bucket_t != cur_key:
                flush()
            if cur_bucket is None:
                cur_key = bucket_t
                cur_bucket_year = year
                cur_bucket = [o, h, l, c, v]
            else:
                if h > cur_bucket[1]: cur_bucket[1] = h
                if l < cur_bucket[2]: cur_bucket[2] = l
                cur_bucket[3] = c
                cur_bucket[4] += v
    flush()
    sym_dir = Path(out_root) / sym
    sym_dir.mkdir(parents=True, exist_ok=True)
    # remove stale year files outside current set
    for old in sym_dir.glob("*.bin"):
        old.unlink()
    
    per_year = {}
    for y, recs in sorted(years.items()):
        data = b"EOC1" + struct.pack("<BBHI", decimals, 0, bar_ms, len(recs)) + b"\x00\x00\x00\x00"
        data += b"".join(recs)
        with gzip.open(sym_dir / f"{y}.bin", "wb", compresslevel=6) as gz:
            gz.write(data)
        per_year[str(y)] = len(recs)
    print(f"[{sym}] rows={total} years={sorted(years)} bytes={sum(p.stat().st_size for p in sym_dir.glob('*.bin'))}", flush=True)
    return {
        "decimals": decimals,
        "timeframe": "5m",
        "total_bars": total,
        "first_minute": first,
        "last_minute": last,
        "years": per_year,
        "attribution": {"XAUUSD": SOURCES["XAUUSD"][2], "USTEC": SOURCES["USTEC"][2], "DE40": SOURCES["DE40"][2],
                         "USDJPY": SOURCES["USDJPY"][2], "EURJPY": SOURCES["EURJPY"][2], "GBPJPY": SOURCES["GBPJPY"][2],
                         "NQ": SOURCES["NQ"][2], "GC": SOURCES["GC"][2]}[sym],
    }


def minute_to_iso(m):
    # inverse of ts_ny_to_epoch_minutes (wall clock pseudo-UTC)
    days, rem = divmod(m, 1440)
    h, mi = divmod(rem, 60)
    z = days + 719468
    era = (z if z >= 0 else z - 146096) // 146097
    doe = z - era * 146097
    yoe = (doe - doe // 1460 + doe // 36524 - doe // 146096) // 365
    y = yoe + era * 400
    doy = doe - (365 * yoe + yoe // 4 - yoe // 100)
    mp = (5 * doy + 2) // 153
    d = doy - (153 * mp + 2) // 5 + 1
    mo = mp + (3 if mp < 10 else -9)
    y += 1 if mo <= 2 else 0
    return f"{y:04d}-{mo:02d}-{d:02d}T{h:02d}:{mi:02d}:00"


def main():
    out_root = EDGEOS / "data" / "candles"
    out_root.mkdir(parents=True, exist_ok=True)
    manifest = {"format": "EOC1", "timeframe": "5m", "scale": 1000, "clock": "New York wall clock stored as pseudo-UTC minutes",
                "built_from": "canonical M1 CSVs", "symbols": {}}
    want = [s.strip() for s in ARGS.symbols.split(",") if s.strip()] if ARGS.symbols else list(SOURCES)
    for sym in want:
        rel, decimals, _attr = SOURCES[sym]
        info = build_symbol(sym, rel, decimals, out_root)
        if info:
            info["clock"] = "New York wall clock"
            info["bar_minutes"] = 5
            info["first"] = minute_to_iso(info["first_minute"])
            info["last"] = minute_to_iso(info["last_minute"])
            manifest["symbols"][sym] = info
    (out_root / "manifest.json").write_text(json.dumps(manifest, indent=1), encoding="utf-8")
    print("manifest", (out_root / "manifest.json").stat().st_size)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(DEFAULT_ROOT))
    ap.add_argument("--symbols", default="")
    ARGS = ap.parse_args()
    main()
