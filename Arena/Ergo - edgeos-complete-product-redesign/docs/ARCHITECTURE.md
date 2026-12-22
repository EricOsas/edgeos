# Architecture

## Principles

1. One strategy identity across the product. Research cases and books store the canonical key such as `NT8::Sigma ORB`.
2. Evidence stays read-only. Source exports are transformed into a typed bundle; user-created research records live in PostgreSQL.
3. Calculations stay out of presentation code. Portfolio combination runs in a server route, and chart components render supplied series.
4. Unavailable is a first-class state. Missing ledgers, AI providers and terminal connections are described rather than simulated.

## Application structure

- `src/app/page.tsx` is the public landing page.
- `src/app/(workspace)/layout.tsx` wraps workspace routes in the responsive shell.
- `src/app/api/` contains validated route handlers for search, research, books and drafts.
- `src/components/ui.tsx`, `overlays.tsx` and `charts.tsx` form the shared component layer.
- `src/components/shell.tsx` owns navigation, page-level accent application, the command palette and keyboard shortcuts.
- `src/lib/data.ts` is the server-only access layer for the evidence bundle.
- `src/lib/analytics.ts` contains deterministic curve, drawdown, monthly, correlation and book-combination functions.
- `src/lib/settings.ts` and `components/theme-provider.tsx` own theme state, persistence and pre-paint initialization.

## Data relationships

```text
Strategy (platform + name)
  ├── platform implementation / instrument / source file
  ├── raw daily curve and normalized daily R
  ├── completed trades (when available)
  ├── OHLC window + exact markers (when available)
  ├── research cases (strategy_key)
  └── book sleeves (books.sleeves JSON)

Book (research configuration)
  └── optional future deployment plan (not implied by saving)

Prop-firm rule model
  └── suitability context for a book, separate from deployment
```

`books.sleeves` stores canonical keys and dollar-per-R allocations. `research_cases.strategy_key` stores the same canonical identity. No strategy names are duplicated into research or deployment records.

## PostgreSQL schema

- `research_cases`: title, strategy key, thesis, falsification, dataset note, status, conclusion, limitations and timestamps.
- `research_notes`: case-owned chronological notes with cascade delete.
- `books`: name, description, platform, risk budget and JSON sleeves.
- `strategy_drafts`: builder name, thesis, falsification, JSON specification and status.

All write routes validate input lengths, strategy keys and numeric bounds. SQL is handled by Drizzle.

## Evidence bundle

`scripts/prepare-data.mjs` reads the public source exports and writes:

- `catalog.json` — 29 strategy records with quality and profile metadata.
- `series/<slug>.json` — raw cumulative cash and normalized daily R.
- `trades/<slug>.json` — 14 completed-trade ledgers.
- `candles/<slug>.json` — 14 genuine 2026 OHLC windows with recorded markers.
- `accounts.json` — masked historical publisher snapshots.
- `prop-firms.json`, `research-books.json`, `deployments.json` — rule models, research assignments and deployment evidence.
- `provenance.json` — source timestamps, counts and evidence caveats.

Typed index modules make the bundle safe for server imports without runtime filesystem assumptions.

## Theming and dark mode

Semantic CSS variables describe background, raised surface, muted surface, text, muted text, borders, accent, positive, negative and warning. Components use those tokens rather than hard-coded slate palettes.

Dark mode uses a neutral charcoal ramp with small elevation steps. Borders and muted text have explicit contrast values, and charts use the same semantic tokens. A pre-paint script applies the stored theme before React hydrates, preventing a light flash.

The workspace shell resolves a page key from the pathname and applies the page accent as scoped CSS variables. `inherit` falls back to the workspace accent. Settings persist under `edgeos-settings-v1`.

## Charts and calculations

- Raw curves are cumulative exported cash PnL.
- Normalized curves accumulate daily R from the Portfolio Research normalized trade ledgers.
- Drawdown is measured from the running peak of the selected series.
- Monthly results group daily values by calendar month.
- Book combination unions daily dates, sums `R × allocation`, then computes equity, drawdown, Sharpe, profit factor and pairwise daily-R correlation. The calculation runs in `/api/books/preview` or on the server for saved books.
- EOC1 candle binaries are gzip-decoded during data preparation. Bars store `[epochMinute, open, high, low, close, volume]`; values are decoded from the source scale.
- Entry and exit markers are matched by timestamp to bars. Trades outside the visible window are not drawn at the nearest edge.

## API summary

| Route | Methods | Purpose |
|---|---|---|
| `/api/health` | GET | Database health |
| `/api/search` | GET, POST | Strategy search / full series lookup |
| `/api/research` | GET, POST | List / create research cases |
| `/api/research/[id]` | GET, PATCH, POST, DELETE | Case, notes and deletion |
| `/api/books` | GET, POST, DELETE | List, save and delete books |
| `/api/books/preview` | POST | Server-side combined-book analysis |
| `/api/drafts` | GET, POST, PATCH, DELETE | Builder draft persistence |

## Quality decisions

- No chart library dependency: the SVG charts are small, theme-aware and specific to the evidence model.
- No AI SDK or paid service: the current Builder makes no unsupported provider claims.
- No global client data store: server components load evidence, while local state handles interaction and server routes handle writes.
- `lucide-react` is the only added runtime dependency.
