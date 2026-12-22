# Comparative implementation audit

## Sources reviewed

- EdgeOS root: static `index.html`, `js/app.js`, `css/app.css`, data builders, 29 strategy records and candle decoder.
- Gemini-4-Hydrogen: `Arena/Gemini-4-Hydrogen - attempt 1 - Redesigning EdgeOS trading platform`.
- Astra attempt 1: `Arena/Astra attempt 1 - edgeos-trading-landing-page`; later Astra iterations were also located under `Arena/`.
- Kimi K3.1-Pro-Max attempt 2: `Arena/Kimi-K3.1-pro-max - attempt 2 - edgeos-trading-platform-redesign`.
- Humanizer 5.0.2 guidance from `blader/humanizer`.

## Root implementation

**Strongest contributions:** factual strategy exports, data-quality metadata, normalized R ledgers, EOC1 candle format and decoder, account snapshots and an unusually careful evidence vocabulary.

**Weaknesses:** the 597 KB single `app.js` concentrates unrelated behavior, navigation reflects accumulated batches, and many features are difficult to discover. The UI is functional but not a coherent product system.

**Retained:** source data, EOC1 decoding approach, strategy identity keys, evidence caveats and candle attribution.
**Improved:** modular Next.js architecture, semantic theming, responsive navigation, progressive disclosure and server-side writes.
**Discarded:** monolithic DOM code and batch-specific UI accumulation.

## Gemini-4-Hydrogen

**Strongest contributions:** broad product coverage across Library, detail, Builder, Research, Portfolio, Accounts and APIs; chart components; Drizzle persistence; book and builder engines; genuine data files.

**Weaknesses:** the number of surfaces and API routes makes the product feel fragmented. Several experiences appear feature-complete before their integration is verified. Shared data contracts and capability status are not consistently visible.

**Retained:** the product areas, PostgreSQL persistence, strategy/research/book/draft concepts and evidence-first chart direction.
**Improved:** one shell and identity model, fewer competing panels, explicit unavailable states, page-level theming and a simpler Book workflow.
**Discarded:** duplicated endpoints and any presentation that could imply a connected integration without evidence.

## Astra attempt 1

**Strongest contributions:** a clear public landing narrative and a compact React/Vite implementation. It demonstrates the value of a confident hero and a simpler first impression.

**Weaknesses:** the landing and workspace are not backed by the same depth of verified data. Later Astra iterations add useful UI ideas, including notebook, evidence and portfolio panels, but do not provide a complete product architecture.

**Retained:** a focused public entry point and concise visual hierarchy.
**Improved:** the landing preview uses real strategy and candle data, and public pages share the workspace design system.
**Discarded:** decorative dashboards and isolated landing-only state.

## Kimi K3.1-Pro-Max attempt 2

**Strongest contributions:** a shared `WorkspaceProvider` for drafts, books and deployment plans; objective-weighted strategy ranking; practical lot/micro sizing with floors and overshoot; prop-firm rule checks; a polished component vocabulary.

**Weaknesses:** weighted fit scores can imply a precision the underlying evidence does not support, and sizing is tightly coupled to static strategy records. The broad provider and deployment surface increases integration risk.

**Retained:** the idea of a shared workspace context, explicit sizing constraints and objective-aware research. These appear here as server-side book calculations and account-specific caveats.
**Improved:** no opaque composite score is presented as truth; allocation assumptions and source evidence are shown directly.
**Deferred:** broker-specific lot/micro floor sizing and deployment-plan manifests should be implemented against verified account rules before use.

## Resulting direction

The rebuild keeps the root's factual discipline, Gemini's product breadth, Astra's public clarity and Kimi's practical sizing/workflow ideas. It does not copy any one interface. The main consolidation is a canonical strategy key shared by Library, Research, Books, Accounts and Deployments, with a single semantic theme system and honest capability states.

## Writing review

User-facing copy follows the Humanizer guidance: direct claims, specific details, no exaggerated AI marketing, no staged "not X but Y" constructions, and no invented social proof. Technical distinctions are preserved even when the sentence becomes longer.
