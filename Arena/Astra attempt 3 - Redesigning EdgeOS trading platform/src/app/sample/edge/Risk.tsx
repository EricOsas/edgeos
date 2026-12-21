import { useState } from "react";
import { money, saveFile, Strategy } from "./ui";
type Trade = { exit_timestamp: string; net_pnl: number };
function episodes(rows: Trade[]) {
  let equity = 0,
    peak = 0,
    start = "Start";
  let active:
    | { start: string; low: string; recovered: string; amount: number }
    | undefined;
  const list: NonNullable<typeof active>[] = [];
  for (const r of rows) {
    equity += Math.round(r.net_pnl * 100);
    if (equity >= peak) {
      if (active) {
        active.recovered = r.exit_timestamp;
        active = undefined;
      }
      peak = equity;
      start = r.exit_timestamp;
      continue;
    }
    if (!active) {
      active = {
        start,
        low: r.exit_timestamp,
        recovered: "Not recovered",
        amount: 0,
      };
      list.push(active);
    }
    if (peak - equity > active.amount) {
      active.amount = peak - equity;
      active.low = r.exit_timestamp;
    }
  }
  return list.sort((a, b) => b.amount - a.amount);
}
function simulate(rows: Trade[], seed: number) {
  let state = seed;
  const random = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const outcomes: number[] = [];
  const cents = rows.map((x) => Math.round(100 * x.net_pnl));
  for (let trial = 0; trial < 1000; trial++) {
    const trades = cents.slice();
    let peak = 0,
      equity = 0,
      dd = 0;
    for (let i = trades.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [trades[i], trades[j]] = [trades[j], trades[i]];
    }
    for (const amount of trades) {
      equity += amount;
      peak = Math.max(peak, equity);
      dd = Math.max(dd, peak - equity);
    }
    outcomes.push(dd / 100);
  }
  outcomes.sort((a, b) => a - b);
  return { seed, outcomes };
}
export function Risk({ rows, s }: { rows: Trade[]; s: Strategy }) {
  const [seed, set] = useState("42");
  const [results, run] = useState<ReturnType<typeof simulate>>();
  const worst = episodes(rows);
  return (
    <>
      <h2>Largest drawdowns at trade close</h2>
      <p>
        {rows.length.toLocaleString("en-US")} recorded trades, in export order.
        Closing a trade can reveal a loss that later trades offset before the
        daily snapshot.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Peak</th>
              <th>Trough</th>
              <th>Recovery</th>
              <th>Drawdown</th>
            </tr>
          </thead>
          <tbody>
            {worst.slice(0, 5).map((e, i) => (
              <tr key={i}>
                <td>{e.start}</td>
                <td>{e.low}</td>
                <td>{e.recovered}</td>
                <td>{money(-e.amount / 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2>Trade order stress test</h2>
      <p>
        Shuffle the recorded net outcomes 1,000 times without replacement. Each
        run keeps the same final profit and measures the largest decline from a
        peak. Shuffling removes timing and dependence between trades. This
        simulation can’t predict a live loss or a prop firm breach.
      </p>
      <form
        className="actions"
        onSubmit={(e) => {
          e.preventDefault();
          run(simulate(rows, Number(seed)));
        }}
      >
        <label>
          Seed{" "}
          <input
            type="number"
            min={0}
            max={4294967295}
            step={1}
            required
            value={seed}
            onChange={(e) => {
              run(undefined);
              set(e.target.value);
            }}
          />
        </label>
        <button className="btn blue">Run simulation</button>
      </form>
      {results && (
        <>
          <div className="paramGrid">
            {[50, 90, 95, 99].map((n) => (
              <div key={n}>
                <small>{n}th percentile loss</small>
                {money(results.outcomes[n * 10 - 1])}
              </div>
            ))}
          </div>
          <p>
            Simulated drawdown magnitudes · Seed {results.seed} · Nearest-rank
            percentiles
          </p>
          <button
            className="textlink"
            onClick={() =>
              saveFile(s.name + " stress test", {
                ...results,
                source: s.source_file,
                platform: s.platform,
                tradeCount: rows.length,
                measure: "Maximum trade-close drawdown magnitude, USD",
                method:
                  "LCG32 Fisher-Yates permutations without replacement, integer cents; sorted ascending",
              })
            }
          >
            Export simulation
          </button>
        </>
      )}
    </>
  );
}
