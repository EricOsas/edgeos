# GitHub market-data bridge specification

Design batch, 2026-11-07. Requested after the Here.now Drive capacity check. No bridge, repository, Release, upload, storage credential or deployment is created by this document. Review precedes implementation.

## Verified free storage limits

Official GitHub documentation checked on 2026-11-07:

| Storage surface | Published limit | Fit for EdgeOS |
|---|---|---|
| Regular Git repository | Files larger than 100 MiB blocked; browser additions at most 25 MiB; push limit 2 GB | Code and small manifests only |
| Repository size guidance | Ideally below 1 GB, below 5 GB strongly recommended; separate repository-limits page lists 10 GB on-disk guidance | Guidance is not a fixed free cloud-storage allocation |
| Git LFS, GitHub Free | 10 GiB storage and 10 GiB download bandwidth per billing cycle; whole changed file versions consume storage | Same capacity concern as the Here.now Drive, plus download quota |
| Release assets | Each file under 2 GiB; up to 1,000 assets per release; no stated total release-size or bandwidth limit | Preferred initial large-data store, outside Git history |
| Here.now Drive, current live usage | One existing Drive; 0 bytes used; account ceiling 10 GiB | Optional small cache/artifacts; not the proposed canonical corpus store |

Release limits do not remove GitHub authorization, API throttling or repository-health rules. They are not a promise of unlimited database or research compute. No paid capacity is enabled by this specification.

Sources: [large files](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github), [repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits), [Git LFS billing](https://docs.github.com/en/billing/concepts/product-billing/git-lfs), [Release quotas](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases), [Release assets API](https://docs.github.com/en/rest/releases/assets).

## Smallest architecture

Reuse private `EricOsas/edgeos` initially. Large immutable source/normalized chunks are private Release assets. Small versioned manifests live outside the public runtime `data/` export tree. Existing site remains at `https://keen-mango-7h4k.here.now/`; static publishing excludes private datasets and manifests.

```mermaid
flowchart LR
    UI[Here.now Settings and charts] <--> API[Authenticated data bridge]
    API <--> Manifest[Private Git manifests]
    API <--> Assets[Private GitHub Release assets]
    Engine[Python ingestion and research] <--> API
    Engine --> Results[Versioned result artifacts]
    Results --> API
```

The bridge owns site authorization, allowlisted repository/asset access, bounded upload/download streams and manifest activation. It cannot accept arbitrary remote URLs or arbitrary filesystem paths. GitHub credentials remain server-side, scoped to the existing repository. A GitHub App installation credential is preferred for scoped, renewable access; no GitHub token enters browser code, URLs, logs or public files.

Site authorization is separate from trading accounts. Research users need no broker-account mapping. Private asset access still requires an authorized site session. Here.now static hosting supplies the frontend, while a separately reviewed bridge host supplies runtime, secrets and upload limits; no host or paid plan is provisioned now.

## Storage and dataset ownership

The [dataset contract](DATA-SETTINGS-AND-UPLOADS.md) defines one active broker/source per platform/instrument interval, targeted replacement, coverage expansion and selectable OHLC/tick representations. Broker names do not create overlapping parallel histories.

Store immutable, checksummed source and normalized chunks. Chunk boundaries follow instrument/time coverage and the measured bridge/API upload ceiling; every Release asset remains below 2 GiB. Local NT8 files are `.ncd`; MT5 histories are `.hcc`. These and other opaque native formats require platform export or a validated adapter. No speculative binary parser. [Local register](DATA-SETTINGS-AND-UPLOADS.md) records the measured subset; full OHLC exports/tick corpus size is not inferred from compressed native bytes.

A manifest identifies platform/native instrument, canonical instrument, source revision, broker/provider, timezone/session, price/volume basis, bar convention, coverage segments, original/normalized asset IDs and SHA-256, converter/version and available representations. It binds segment ranges to asset row ranges so replacing January 20–28 preserves January 1–19 and January 29 onward without copying an entire history. Its Git commit supplies an immutable run snapshot.

The bridge resolves stable GitHub asset IDs, not user-controlled download URLs. GitHub may return binary data with HTTP 200 or redirect with HTTP 302; the bridge validates the destination and never forwards its GitHub Authorization header to redirected storage hosts. Stream through the bridge by default; range delivery is enabled only after confirming upstream support. Responses containing private data cannot use shared public caching.

## Upload and activation flow

1. Settings selects platform, instrument, broker/provider, OHLC format, timeframe, source timezone and exact replacement interval. The bridge returns current revision and affected source segments.
2. Upload streams to staged private Release assets. Validate size, filename/content type, checksum, parsing, chronological coverage, duplicate/conflicting observations and OHLC/volume semantics. Bound archive expansion before enabling archives. Failed validation leaves active data untouched.
3. Normalize once into immutable chunks. For the later tick slice, retain raw ticks and derive OHLC using the recorded price basis/session/converter; both share one source revision.
4. Build a new manifest retaining every unaffected interval. Replace only the declared range; deactivate incompatible old representations in that range. Identical content and metadata is a no-op.
5. Activate with the GitHub Contents API using the previously read manifest blob SHA. Stale/conflicting revisions return a conflict and require a fresh view; never force-write over another upload. Serialize updates to each timeline. The single manifest change activates source and representations together.
6. Settings and charts read the new revision. Backtests bind the manifest commit, asset hashes, data type and broker segments. Existing runs keep their pinned revision. Orphaned staging assets are recorded for later cleanup; no automatic deletion of referenced data.

Activation changes the current dataset pointer, not the immutable original source. Upload completion is not full-dataset validation until the complete stream/converter check passes.

## Bridge surface

| Operation | Required behavior |
|---|---|
| List current datasets | Return authorized platform/instrument timelines, coverage, broker segments and available representations |
| Prepare/upload | Accept exact interval and expected revision; stage streamed assets; return validation state |
| Activate | Commit only a fully validated manifest with conflict protection; return immutable revision |
| Read market data | Select timeline, revision, interval, representation and timeframe; return requested normalized chunks/rows with provenance |
| Read/run research | Bind existing validated engine job to revision/type/parameters; report unavailable engine honestly until ENG-01 exists |

Cache manifest metadata with GitHub ETags and immutable chunk hashes; avoid a repository clone or full-history download per chart request. Handle authentication failures, missing assets, throttling and network interruptions without changing active data. Show actual source broker per selected interval. A run requesting ticks where only OHLC exists is unavailable; no fallback, synthetic ticks or silent broker mixture.

## Review-sized implementation sequence

Current batch: storage findings, dataset inventory, contracts and backlog updates only.

Next reviewed slice: authenticated bridge read path, one real OHLC dataset and truthful Settings source/coverage display. Then a separately reviewed upload/atomic interval-replacement slice. Tick conversion and selectable replay follow after OHLC works. Chart/Library redesign and UI-04/UI-05 remain distinct implementation tasks; UI-22 waits for implemented, user-verified Library redesign.

Owners: [INF-01](https://github.com/EricOsas/edgeos/issues/24) bridge runtime/auth; [DATA-02](https://github.com/EricOsas/edgeos/issues/37) upload/interval validation; [DATA-01](https://github.com/EricOsas/edgeos/issues/23) manifests/metrics; [ENG-01](https://github.com/EricOsas/edgeos/issues/28) conversion/research; [UI-21](https://github.com/EricOsas/edgeos/issues/21) chart selection/provenance.

Implementation proof must cover unauthorized access, large/invalid uploads, failed/conflicting activation, duplicate no-op, exact interval preservation, segmented brokers, asset checksum failures and missing representations. Tick-to-bar checks belong to the later tick slice. This batch verifies documentation and existing logo behavior; it does not claim those bridge tests have run.
