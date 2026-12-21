# EdgeOS / Atlas

Independent Next.js App Router app. Extract the archive at the EdgeOS repository root; it only adds sample-edgeos-trading-landing-page/atlas/. This is a separate project from the Vite sample in its parent. Use Node 22+ and run these commands **in the new atlas folder**, not in its parent:

    npm init -y
    npm install next@16.4.6 react@19.2.6 react-dom@19.2.6
    npm install -D typescript@5 @types/node@22 @types/react@19 @types/react-dom@19
    npx next dev -p 3031

Visit http://localhost:3031. Production: `npx next build` then `npx next start -p 3031`. For optional generation set OPENAI_API_KEY and optionally OPENAI_MODEL in the server environment only. If enabled, draft requests send the idea to OpenAI. Keep this preview private and add authentication and usage limits before exposing a paid key. Without a key, rule editing, local TF-IDF profile matching and research tools remain available.

The home dashboard and #overview share a book selector. #strategies searches the normalized universe. #books combines 1–4 compatible sleeves and stores user mixes in this browser. #builder saves one editable text draft locally. No broker execution, real-time service or backtest of user-edited rules is connected.

## Data provenance

snapshot.json contains the two upstream commit IDs in refs (EdgeOS first). The Research page links to the pinned reports. The EdgeOS data/strategy-profiles.json profiles and masked fields from data/accounts.json are snapshots, not a live feed. The normalized universe comes from EricOsas/Portfolio-Research reports/normalized-live/{MT5,NT8}/reports: strategy_metrics.csv, normalized_trade_ledger.csv and category_book_metrics.csv. Weekday live_pnl is grouped by strategy and exit_date, matching the upstream business calendar. All 30 sleeve totals and all 21 published category book totals were reconciled within USD 0.01. No fabricated data fills missing profiles. Prop programs use account_rules.json and the first ten distinct sleeve mixes in book_rankings.csv, or addon_comparison.csv for Funded Trader Markets (70% split). All are simulations, not broker statements or promises of returns. Dates are reported as supplied.

Inter is distributed under the SIL Open Font License; see app/font-license.txt. Confirm permissions for redistribution of upstream research and account data before public hosting.
