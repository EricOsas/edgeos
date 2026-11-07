# Market data Settings and upload guidance

Added 2026-11-07 from the user's local-data requirement and interval-replacement clarification. NQ, GC, ES and YM one-minute CME Group OHLC datasets are designated by the user as the reference futures source. MT5's existing broker feed is ICMarkets CFDs. Other brokers can replace selected intervals. Source quality is a declaration until the particular file/coverage/specification has been inspected; local source files remain unchanged.

Current batch records requirements, local inventory and storage design for review. Initial implementation is OHLC only. Uploader, revised Settings prototype and tick ingestion are queued; no upload or engine operation is implemented here.

## Settings layout

| Section | Required settings |
|---|---|
| Data sources | Futures/CFD asset class, provider/broker, platform/export format, native symbol and canonical instrument |
| Dataset | Platform/instrument timeline, file/revision/checksum, parser/version, timeframe, date coverage, active broker segments, OHLC/tick availability and validation state |
| Time | Timestamp format, original timezone/DST rule, session/calendar and display timezone |
| Price / volume | Last-trade/Bid/Ask meaning, price precision/tick size, contract multiplier, exchange volume versus tick volume, spread availability |
| Futures | Exchange/venue, individual expiry or continuous series, roll date/rule and adjustment method; execution prices cannot silently use a back-adjusted synthetic contract |
| CFD | Actual broker symbol, contract size/tick value, quote currency, broker session/timezone, spread/commission/swap assumptions |
| Research engine | Selected OHLC or tick representation, validated Python adapter/version, dataset revision/parameter set, cost/risk/execution assumptions, seed/job/result state |
| Display | Currency/R/% bases, USD/EUR/GBP/CHF/CAD/AUD/JPY/NGN, explicit FX history/source/time, source/display timezone |
| Upload help | Format examples, export steps, validation messages and private-storage/engine availability |

NQ/ES are CME futures, GC is COMEX, YM is CBOT; these are CME Group venues. ICMarkets index/gold CFDs retain their own symbols/specifications. A CFD price series is not relabelled as a CME contract. Names alone never establish feed, sizing or forward-test parity.

## Upload help shown in Settings

**Generic OHLC text:** declare delimiter and timestamp format; provide Timestamp, Open, High, Low, Close and optional Volume/Spread. Split Date/Time columns are supported by the planned ingestion adapter. Declare whether a timestamp denotes bar start or bar close and whether the bar is complete.

**NinjaTrader export:** use Historical Data > Export for the selected instrument and Minute/Last data. A common layout is timestamp;open;high;low;close;volume. Confirm the export's timezone, contract and roll/merge policy; do not infer them from a filename.

**MT5 export:** open Symbols (Ctrl+U), select the broker symbol, Bars and M1, request the desired interval and export. Common columns are DATE, TIME, OPEN, HIGH, LOW, CLOSE, TICKVOL, VOL and SPREAD. Preserve the broker-server timezone/DST and distinguish tick volume from exchange volume. Other brokers can use the same help with their own symbol/specification/session.

**Parquet/archives/native databases:** full conversion belongs to the ingestion service or local research connector. Preserve the original file; unsupported browser previews do not imply an invalid dataset. Export opaque native files to a documented text format when no validated adapter is available.

Validation reports duplicates/conflicts, chronology, invalid OHLC, missing rows/intervals, timezone/session ambiguities, price/volume semantics and rollover inconsistencies. Derived data records its converter and lineage. Preserve original source bytes; replace only the active interval after validation. Do not silently deduplicate/reorder source files or fill missing bars with invented prices.

## One active source per interval

The invariant belongs to the platform/instrument timeline, not a separate dataset for every broker or filename. Each instant has one active broker/source owner. Different platforms keep separate timelines; native CFD and futures instruments remain distinct.

For an existing January–February 2020 history, a later January 20–28 upload replaces only January 20–28. Earlier and later coverage remains; uploads can extend the timeline. Inclusive selected dates become a half-open interval in the declared source timezone: `[2020-01-20 00:00, 2020-01-29 00:00)`, then UTC. File sample bounds never silently broaden that replacement.

Identical content/metadata is an idempotent no-op. New content atomically replaces the declared interval; the active manifest retains unaffected segments and records the new source/checksum. Validation, upload, conversion or concurrent revision failures leave the previous active manifest intact. Historical run snapshots retain the exact old revision for reproducibility, without making it another active source.

Settings, charts and backtest reports show the broker for the selected dates. A history spanning several replaced intervals displays its broker segments and coverage; the latest broker label cannot describe the whole history.

## Tick and OHLC representations

Later tick ingestion preserves raw ticks and generates reusable OHLC under the same source revision. Derivation records Bid/Ask/Last basis, timestamp ordering, bar-start/end convention, timezone/session, volume semantics, timeframe and converter version. Completed bars use only ticks in their bucket; no future tick may alter an earlier bar.

Backtests select **OHLC** or **Ticks** explicitly. A missing selected representation or coverage blocks that run; no silent fallback or mixed-resolution replay. OHLC cannot reconstruct ticks. Replacing an interval from another source invalidates displaced ticks and derived bars in that interval; an OHLC-only replacement leaves ticks unavailable there. Retain both representations only when they share valid active provenance.

## What can work directly through the site

The browser can receive a user-selected File, preview bounded text, collect column/metadata choices and present validation/job status. It cannot read arbitrary machine paths or run ordinary server Python on the static here.now site.

A real site upload streams through a private authenticated bridge. The [GitHub data bridge specification](GITHUB-DATA-BRIDGE.md) proposes private Release assets for large source/normalized chunks and small Git manifests for interval ownership. Git LFS also has a 10 GiB free storage ceiling; it does not solve the Here.now Drive capacity concern. Current Here.now live usage reports one empty Drive and a 10 GiB account ceiling; it remains an optional bounded cache, not the proposed canonical store.

A Python ingestion job validates/converts immutable chunks, then a versioned research job consumes them and returns result artifacts to the UI. Large files need streaming/chunking, bounded archive expansion and checksums; partial uploads/jobs never replace a successful dataset/result. Credentials remain in the bridge, never browser scripts or published assets.

A local engine connector is an alternative for machine-resident reference data: explicit allowlisted folders, authenticated local connection and job/result manifests. Site Settings must state which engine/data service is connected and which operations are unavailable. Hosting/provider and private-data access are decisions for the implementation stage, not invented capabilities of static hosting.

## Prototype and issue boundary

The existing review prototype predates these corrections and provides no implemented Settings uploader or market-data preview. Its old account-scope/drawer proposal is superseded. A revised isolated prototype is a separate next batch after user review. The current daily research export stays unchanged. Local source formats and coverage belong to the register below; availability/header inspection is not full quality validation.

DATA-01 owns manifests/metric contracts; [DATA-02](https://github.com/EricOsas/edgeos/issues/37) owns ingestion/Settings upload validation and interval replacement, INF-01 authenticated bridge infrastructure and ENG-01 converters/reproducible Python runs. Account execution imports remain INT-01. Market-data uploads do not create account executions.

One-minute OHLC supports bar-based research. Same-bar order/stop/target ambiguity requires a declared conservative rule or finer data, even for a clean reference feed. Data quality, strategy parity, backtest validation and live execution remain separate evidence.

## Local source register — inspected 2026-11-07

NinjaTrader minute root: `C:/Users/Administrator/Documents/NinjaTrader 8/db/minute`. Direct contract-folder/file metadata inspection found:

| Instrument | Contract folders | Native files | Bytes | Filename date bounds | Quote streams |
|---|---:|---:|---:|---|---|
| NQ | 68 | 16,626 `.ncd` | 122,699,029 | 2009-12-28–2026-10-30 | Ask 5,468; Bid 5,482; Last 5,676 |
| GC | 85 | 16,754 `.ncd` | 121,574,523 | 2009-12-28–2026-10-30 | Ask 5,518; Bid 5,517; Last 5,719 |
| ES | 67 | 16,517 `.ncd` | 123,603,196 | 2009-12-28–2026-09-16 | Ask 5,407; Bid 5,466; Last 5,644 |
| YM | 7 | 528 `.ncd` | 3,643,084 | 2025-01-01–2026-08-28 | Last 528 |

Examples: `NQ 03-10/20091228.Ask.ncd`, `GC 02-10/20091228.Ask.ncd`, `ES 03-10/20091228.Ask.ncd`, `YM 03-25/20250101.Last.ncd`. Actual extension is `.ncd`; the earlier `.ntd` candidate filter missed these files. Contract-folder/date names do not prove contiguous coverage, roll policy, timezone, complete bars or provider identity. CME Group quality remains the user's source designation. Futures research should explicitly select Last versus Bid/Ask and contract/roll policy.

MT5 history root: `C:/Users/Administrator/AppData/Roaming/MetaQuotes/Terminal/D0E8209F77C8CF37AD8BF550E51FF075/bases/ICMarketsSC-Demo/history`.

| Native broker symbol | Yearly `.hcc` files | Bytes | Filename year range |
|---|---:|---:|---|
| XAUUSD | 28 | 208,918,578 | 1999–2026 |
| USTEC | 15 | 206,166,852 | 2012–2026 |
| US500 | 13 | 201,446,328 | 2014–2026 |
| US30 | 13 | 201,902,244 | 2014–2026 |

Broker/server folder records `ICMarketsSC-Demo`; these remain native CFD histories, not CME contracts. Native `.hcc`/`.ncd` bytes were not decoded or changed. Platform export or a validated adapter is required before site ingestion. This measured native minute/history subset totals 1,189,953,834 bytes; full exports and tick corpus size remain unmeasured.

Usable bounded OHLC header example: `C:/Users/Administrator/AppData/Roaming/MetaQuotes/Terminal/Common/Files/RBE_Parity/XAUUSD_20260211_20260213_M1.csv`, 289,580 bytes, UTF-8 comma-delimited. Header: `server_time,time_epoch,open,high,low,close,tick_volume,spread_points`. First/tail timestamps: `2026.02.11 01:00:00` to `2026.02.13 23:56:00`. Header/tail inspection is not a full chronology/OHLC/coverage gate. A nearby `Venom_XAUUSD_PERIOD_M1_1763337600_82531531.csv` is an event/trade log and is excluded from market-data input.

Archive metadata only, no extraction:

- `C:/Users/Administrator/Documents/Cloud Session/Data/NQminute.7z`: 71,457,546 bytes; 16,622 `.ncd` file members, 122,661,077 uncompressed bytes; member dates 2009-12-28–2026-10-26. An older packaged NQ source, not automatically a second active dataset.
- `C:/Users/Administrator/Documents/Cloud Session/Data/BacktestDataPack_complete.zip`: 1,391,998,817 bytes; 268 file members, 1,412,388,842 uncompressed bytes; 264 Parquet files and one CSV. XAUUSD members include M5/M15 and higher periods; this listing does not establish the requested four instruments' M1 coverage or source broker.

NT8 `export`, `import` and `incoming` were empty at inspection. Account/outgoing records, browser caches, strategy source and tick databases were not used for this register. No dataset uploaded, extracted, repaired or backtested.
