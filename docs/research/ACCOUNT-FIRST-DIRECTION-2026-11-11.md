# Account-first direction — 2026-11-11

## Latest user directive

> Ultimately, python in-site should produce the trades, not the broker exports, these are just to fit the display & engine, the moment OHLCv chart data is uploaded and accessible on-site, the python engine should recreate the trades, then the site will use direct on-site parsing for any newer modifications or new strategy or parameter adjustment tests, but that is just something to plan ahead for, I am more interested in the account / deployment engine for now. I want to start with MyFXBook linkage, since that is the easiest.

This supersedes the earlier Library/data → Overview → Accounts module order. Finish the already-approved NQ/Library release, then prioritize **Myfxbook read-only account linkage and deployment mapping** before further Library/Overview implementation. The standalone market workspace remains deferred.

## Immediate design work

[INT-02 #26](https://github.com/EricOsas/edgeos/issues/26) is the primary owner; [first-slice research/proposal](MYFXBOOK-FIRST-SLICE-2026-11-11.md) records official API limits and INF-01 #24's private-service dependency. The user subsequently chose **Store encrypted credentials** for unattended reconnection. This custody decision is settled; the complete connection design still needs review.

- Research the current official Myfxbook API, authentication, account/history coverage, freshness and attribution limitations.
- Identify the existing canonical account/deployment issues and propose the smallest useful account connection, read-only synchronization and explicit deployment-mapping slice.
- Retain the execution chain: Strategy → Implementation → Version → Deployment → Account → Executions. An account name, aggregate position or account P&L does not identify a strategy/version.
- Private account responses and credentials require a private authenticated boundary; they cannot become public static runtime assets. Authentication is performed directly by the user through the approved interface.
- This direction authorizes research/design. The bounded connection design and its concrete storage/authentication requirements precede connector implementation or account access.

## Future Python/OHLCV research pipeline

Broker exports currently fit and validate the display and engine interfaces. The intended research-trade producer is the in-site Python engine, consuming available uploaded OHLCV and the selected strategy implementation/version/parameters. New code, strategy or parameter changes should create new reproducible research runs from that data, rather than depend on another broker export.

Each run binds source/version, parameters, dataset revision and coverage, instrument/contract, timezone/session, data type, execution/fill assumptions, costs and engine version. Generated research trades and equity remain separate from Myfxbook's observed account activity. A later strict comparison needs explicit deployment/run mapping and compatible units and periods. OHLCV cannot establish a price-print or intrabar fill sequence that it does not contain; the engine must record its assumptions and availability limits rather than claim exact execution parity.

Dataset upload/provenance, private compute/storage and parsing/execution architecture remain planning-ahead work under ENG-01 #28, DATA-02 #37 and RPT-01 #29, with DATA-01/UI-21 contracts. No engine run, upload service or new backend is included in the NQ/Library release.

## Parallel work boundary

The authorized read-only Myfxbook investigation runs independently of the release. CTX-02's [implementation plan](../superpowers/plans/2026-11-11-project-isolated-shared-continuity.md) remains a separate handoff: code implementation and subsequent global installation retain distinct authorization gates.

**OpenCode — EdgeOS implementation agent**
