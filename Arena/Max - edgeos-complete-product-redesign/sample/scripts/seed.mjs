/**
 * EdgeOS seed.
 *
 * Reads the original EdgeOS / Portfolio-Research exports that live in
 * sample/source-data/ and loads them into PostgreSQL unchanged.
 *
 *   node sample/scripts/seed.mjs
 *
 * Nothing in this script invents a number. Metrics are copied from the export,
 * curves are copied point-for-point, trades are copied row-for-row. The only
 * values the script derives are grouping keys (canonical strategy slug) and an
 * editorial classification label, both of which are recorded in the row.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", "source-data");
const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const read = (name) => JSON.parse(readFileSync(join(dataDir, name), "utf8"));

const strategiesExport = read("strategies.json");
const profilesExport = read("strategy-profiles.json");
const tradesExport = read("strategy-trades.json");
const accountsExport = read("accounts.json");

/** Canonical grouping: risk tiers and per-currency variants share one identity. */
function canonical(name) {
  const tier = name.match(/^(.*) \((Extremely low|Low|Moderate|High|Very high)\)$/);
  if (tier && tier[1] === "Gold X9") return { canonical: "Gold X9", variant: tier[2] };
  const gotobi = name.match(/^GotobiFix (EURJPY|GBPJPY|USDJPY)$/);
  if (gotobi) return { canonical: "GotobiFix", variant: gotobi[1] };
  return { canonical: name, variant: null };
}

/** Editorial classification. Source: strategy profile summaries in the export. */
const CLASSIFICATION = {
  "Gold X9": "Pre-breakout momentum trap",
  "Tokyo Coil": "Session compression breakout",
  "Sigma ORB": "Opening range breakout",
  "FVG Duo": "Fair value gap",
  "Gold ORB (RBE)": "Evening range breakout",
  "Open Drive": "Opening drive momentum",
  "Noise Band Momentum": "Volatility band momentum",
  "Overnight Bias ORB": "Overnight range breakout",
  "Vault Break": "Session breakout",
  "VWAP Pullback": "Pullback",
  "Flash ORB": "Opening range breakout",
  "Opening-Shock Continuation": "Opening continuation",
  "NQ Precision Bot": "Opening range breakout",
  GotobiFix: "Session fix reversal",
};

/** Instrument identity. Futures, CFD and FX sources are never merged. */
function instrumentMeta(label) {
  if (/^NQ /.test(label)) return { kind: "futures", candle: "NQ", venue: "CME" };
  if (/^GC /.test(label)) return { kind: "futures", candle: "GC", venue: "CME" };
  if (label === "USTEC") return { kind: "cfd", candle: "USTEC", venue: "IC Markets" };
  if (label === "XAUUSD") return { kind: "cfd", candle: "XAUUSD", venue: "IC Markets" };
  if (label === "DE40") return { kind: "cfd", candle: "DE40", venue: "IC Markets" };
  if (/JPY$/.test(label)) return { kind: "fx", candle: label, venue: "IC Markets" };
  return { kind: "unknown", candle: null, venue: "unresolved" };
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Imported tables only. Operator-authored rows (books, research, plans) survive.
    await client.query(
      "TRUNCATE strategy_trades, strategy_profiles, strategy_implementations, strategies, accounts RESTART IDENTITY CASCADE",
    );

    // --- strategies (canonical identity) --------------------------------
    const byCanonical = new Map();
    for (const row of strategiesExport.strategies) {
      const { canonical: canon, variant } = canonical(row.name);
      if (!byCanonical.has(canon)) byCanonical.set(canon, []);
      byCanonical.get(canon).push({ row, variant });
    }

    const strategyIdBySlug = new Map();
    for (const [canon, entries] of byCanonical) {
      const slug = slugify(canon);
      const impls = entries.map(({ row }) => row);
      const instruments = [...new Set(impls.map((r) => r.instrument))];
      const platforms = [...new Set(impls.map((r) => r.platform))].sort();
      const profile = profilesExport[`${impls[0].platform}::${impls[0].name}`];
      const res = await client.query(
        `INSERT INTO strategies (slug, name, classification, summary, thesis, instruments, tags)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
        [
          slug,
          canon,
          CLASSIFICATION[canon] ?? null,
          profile?.summary ?? null,
          profile?.thesis ?? null,
          JSON.stringify(instruments),
          JSON.stringify(platforms),
        ],
      );
      strategyIdBySlug.set(slug, res.rows[0].id);
    }

    // --- implementations + profiles + trades ---------------------------
    let implCount = 0;
    let profileCount = 0;
    let tradeCount = 0;

    for (const row of strategiesExport.strategies) {
      const { canonical: canon } = canonical(row.name);
      const strategyId = strategyIdBySlug.get(slugify(canon));
      const key = `${row.platform}::${row.name}`;
      const meta = instrumentMeta(row.instrument);
      const quality = row.quality ?? {};
      const res = await client.query(
        `INSERT INTO strategy_implementations (
           strategy_id, key, platform, variant_label, instrument, instrument_kind, candle_symbol,
           evidence_type, source_file, chart_png, status, timezone, profit_semantics, trades_available,
           event_trades, closed_trades, active_days, first_date, last_date, calendar_span_days,
           total_net_pnl_usd, average_event_net_pnl_usd, daily_profit_factor, daily_sharpe_252,
           max_drawdown_usd, net_profit_to_max_drawdown, positive_active_month_share, positive_days_share,
           best_day_usd, worst_day_usd, daily_pnl_std_usd, commission_cashflow_sum_usd,
           curve, daily_activity, quality, report_settings, reconciliation, provenance, generated_utc
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
                   $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39)
         RETURNING id`,
        [
          strategyId,
          key,
          row.platform,
          row.name === canon ? null : row.name.slice(canon.length + 1),
          row.instrument,
          meta.kind,
          meta.candle,
          "historical_export",
          row.source_file ?? null,
          row.chart_png ?? null,
          row.status ?? null,
          quality.timezone ?? null,
          quality.profit_semantics ?? null,
          Boolean(tradesExport[key]?.available),
          row.trades ?? null,
          row.closed_trades ?? null,
          row.active_days ?? null,
          row.first_date ?? null,
          row.last_date ?? null,
          row.calendar_span_days ?? null,
          row.total_net_pnl_usd ?? null,
          row.average_event_net_pnl_usd ?? null,
          row.daily_profit_factor ?? null,
          row.daily_sharpe_252 ?? null,
          row.max_drawdown_usd ?? null,
          row.net_profit_to_max_drawdown ?? null,
          row.positive_active_month_share ?? null,
          row.positive_days_share ?? null,
          row.best_day_usd ?? null,
          row.worst_day_usd ?? null,
          row.daily_pnl_std_usd ?? null,
          row.commission_cashflow_sum_usd ?? null,
          JSON.stringify(row.curve ?? []),
          JSON.stringify(tradesExport[key]?.daily_activity ?? []),
          JSON.stringify(quality),
          JSON.stringify(quality.settings ?? {}),
          quality.balance_reconciliation ?? quality.cumulative_net_profit_check
            ? JSON.stringify(
                quality.balance_reconciliation ?? quality.cumulative_net_profit_check,
              )
            : null,
          JSON.stringify({
            source: strategiesExport.source,
            generated_utc: strategiesExport.generated_utc,
            parser: quality.parser ?? null,
            venue: meta.venue,
            data_source_note:
              meta.kind === "futures"
                ? "CME futures instrument. Candle history for this instrument comes from the CME continuous export, not from any CFD feed."
                : meta.kind === "fx"
                  ? "FX instrument from the IC Markets feed."
                  : "CFD instrument from the IC Markets feed.",
          }),
          strategiesExport.generated_utc,
        ],
      );
      implCount += 1;
      const implId = res.rows[0].id;

      const profile = profilesExport[key];
      if (profile) {
        await client.query(
          `INSERT INTO strategy_profiles (
             implementation_id, summary, thesis, rules, parameters, parameter_basis, variant,
             source_note, parameter_note, source_reference, sections
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          [
            implId,
            profile.summary ?? null,
            profile.thesis ?? null,
            JSON.stringify(profile.rules ?? []),
            JSON.stringify(profile.parameters ?? []),
            profile.parameter_basis ?? null,
            profile.variant ?? null,
            profile.source_note ?? null,
            profile.parameter_note ?? null,
            profile.source_reference ?? null,
            profile.sections ? JSON.stringify(profile.sections) : null,
          ],
        );
        profileCount += 1;
      }

      const trades = tradesExport[key];
      if (trades?.available && Array.isArray(trades.rows)) {
        // Literal values: this is a one-shot import of a fixed export, and the
        // statement is rebuilt per chunk so the string escaping stays obvious.
        const lit = (v) => {
          if (v === null || v === undefined) return "NULL";
          if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
          return `'${String(v).replace(/'/g, "''")}'`;
        };
        const rows = trades.rows.map(
          (t) =>
            `(${implId},${lit(t.entry_timestamp)},${lit(t.exit_timestamp)},${lit(t.instrument ?? null)},${lit(t.side)},${lit(t.quantity ?? null)},${lit(t.net_pnl)})`,
        );
        for (let i = 0; i < rows.length; i += 500) {
          const chunk = rows.slice(i, i + 500);
          await client.query(
            `INSERT INTO strategy_trades
               (implementation_id, entry_ts, exit_ts, instrument, side, quantity, net_pnl)
             VALUES ${chunk.join(",")}`,
          );
          tradeCount += chunk.length;
        }
      }
    }

    // --- accounts ------------------------------------------------------
    let accountCount = 0;
    for (const a of accountsExport.accounts) {
      await client.query(
        `INSERT INTO accounts (
           id, platform, currency, masked_broker_id, source_method, source_method_provenance,
           expected_publisher_minutes, balance, equity, profit, demo, provider_last_update_text,
           broker_tz_status, broker_tz_zone, fetched_at_utc, last_successful_sync_utc,
           history_coverage, possible_gap, attribution, open_trades, open_orders, recent_history,
           daily_observations
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)`,
        [
          a.id,
          a.platform ?? null,
          a.currency ?? null,
          a.maskedBrokerId ?? null,
          a.sourceMethod ?? null,
          a.sourceMethodProvenance ?? null,
          a.expectedPublisherMinutes ?? null,
          a.balance ?? null,
          a.equity ?? null,
          a.profit ?? null,
          Boolean(a.demo),
          a.providerLastUpdateText ?? null,
          a.brokerTimezone?.status ?? null,
          a.brokerTimezone?.zone ?? null,
          a.fetchedAtUtc ?? null,
          a.lastSuccessfulSyncUtc ?? null,
          a.historyCoverage ?? null,
          Boolean(a.possibleGap),
          a.attribution ?? null,
          JSON.stringify(a.openTrades ?? []),
          JSON.stringify(a.openOrders ?? []),
          JSON.stringify(a.recentHistory ?? []),
          JSON.stringify(a.dailyObservations ?? []),
        ],
      );
      accountCount += 1;
    }

    await client.query("COMMIT");
    console.log(
      `seeded: ${strategyIdBySlug.size} strategies, ${implCount} implementations, ${profileCount} profiles, ${tradeCount} trades, ${accountCount} accounts`,
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
