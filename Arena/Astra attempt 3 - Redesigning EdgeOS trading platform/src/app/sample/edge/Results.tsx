import { Risk } from "./Risk";
import { useState, useEffect, useId } from "react";
import {
  I,
  Point,
  Selector,
  strategies,
  Strategy,
  money,
  short,
  url,
  Source,
  repo,
  saveFile,
} from "./ui";
import mini from "./mini.json";
const colors = ["#225ffe", "#009e77", "#f24d66", "#8653fa"];
function Plot({
  values,
  color = colors[0],
  large = false,
  lo = Math.min(...values),
  hi = Math.max(...values),
}: {
  values: number[];
  color?: string;
  large?: boolean;
  lo?: number;
  hi?: number;
}) {
  const id = useId();
  const w = large ? 800 : 100,
    h = large ? 226 : 36;
  const path = values
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${((i * w) / (values.length - 1)).toFixed(2)},${((h * (hi - v)) / (hi - lo || 1)).toFixed(2)}`,
    )
    .join("");
  return (
    <svg
      className={large ? "plot" : "spark"}
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".22" />
          <stop offset="1" stopColor={color} stopOpacity=".01" />
        </linearGradient>
      </defs>
      <path fill={`url(#${id})`} d={path + `L${w},${h}H0Z`} />
      <path
        fill="none"
        stroke={color}
        strokeWidth={large ? 1.8 : 1.45}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        d={path}
      />
    </svg>
  );
}
function series(points: Point[]) {
  let peak = 0,
    gain = 0,
    loss = 0,
    squares = 0;
  const draw: number[] = [],
    factor: number[] = [],
    sharp: number[] = [];
  points.forEach(([, v], i) => {
    const delta = v - (points[i - 1]?.[1] || 0);
    peak = Math.max(peak, v);
    draw.push(v - peak);
    gain += Math.max(delta, 0);
    loss -= Math.min(delta, 0);
    factor.push(loss ? gain / loss : 0);
    squares += delta ** 2;
    const m = v / (i + 1),
      sd = Math.sqrt(Math.max(0, squares / (i + 1) - m * m));
    sharp.push(sd ? (Math.sqrt(252) * m) / sd : 0);
  });
  return [points.map((p) => p[1]), factor, draw, sharp];
}
function Chart({ points, values }: { points: Point[]; values: number[][] }) {
  const [range, set] = useState(0),
    [dd, show] = useState(false),
    [hover, focus] = useState(-1);
  const end = new Date(points.at(-1)![0]);
  end.setUTCMonth(end.getUTCMonth() - range);
  const start = range
    ? points.findIndex((p) => p[0] >= end.toISOString().slice(0, 10))
    : 0;
  const v = values[dd ? 2 : 0].slice(start),
    hi = Math.max(...v),
    lo = Math.min(...v),
    pos = (hover / (v.length - 1)) * 100;
  return (
    <div className="panel chart">
      <div className="row">
        <button
          className="chartName"
          onClick={() => show(!dd)}
          title="Switch between net equity and drawdown"
        >
          {dd ? "Drawdown" : "Equity curve"} <I n="chevron-down" s={15} />
        </button>
        <div className="segments">
          {[1, 3, 6, 12, 0].map((r) => (
            <button
              className={r === range ? "on" : ""}
              key={r}
              onClick={() => set(r)}
            >
              {r === 12 ? "1Y" : r ? r + "M" : "All"}
            </button>
          ))}
        </div>
      </div>
      <div
        className="graph"
        onPointerLeave={() => focus(-1)}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          focus(
            Math.round(
              Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) *
                (v.length - 1),
            ),
          );
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="gridline" style={{ top: i * 25 + "%" }}>
            <span>{short(hi - (i * (hi - lo)) / 4)}</span>
          </div>
        ))}
        <Plot large values={v} color={colors[dd ? 2 : 0]} />
        {v[hover] != null && (
          <div className="cross" style={{ left: pos + "%" }}>
            <i
              style={{ top: (100 * (hi - v[hover])) / (hi - lo || 1) + "%" }}
            />
            <b style={pos > 54 ? { right: 5 } : { left: 5 }}>
              {points[hover + start][0]}
              <br />
              P&L {money(values[0][start + hover])}
              <br />
              Drawdown {money(values[2][start + hover])}
            </b>
          </div>
        )}
      </div>
      <div className="ticks">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i}>
            {new Date(
              points[start + Math.round((i * (v.length - 1)) / 4)][0],
            ).toLocaleString("en-US", {
              month: "short",
              ...(range && range <= 3
                ? { day: "numeric" }
                : { year: "2-digit" }),
              timeZone: "UTC",
            })}
          </span>
        ))}
      </div>
      <div className="legend">
        <i className="blueDot" />
        {dd ? "Drawdown from peak" : "Cumulative net P&L"} · USD
      </div>
    </div>
  );
}
function Monitor({ id, select }: { id: number; select: (i: number) => void }) {
  return (
    <div className="panel monitor">
      <div className="row">
        <h3>Strategy monitor</h3>
        <a aria-label="All strategies" href={url(1)}>
          <I n="arrow-up-right" />
        </a>
      </div>
      {[id, ...[6, 8, 5, 11, 7].filter((i) => i !== id)]
        .slice(0, 5)
        .map((i, j) => {
          const s = strategies[i];
          return (
            <button key={i} onClick={() => select(i)}>
              <span className={"symbol c" + j}>
                <I
                  n={
                    [
                      "activity",
                      "layers",
                      "target",
                      "chart-no-axes-combined",
                      "sparkles",
                    ][j]
                  }
                  s={16}
                />
              </span>
              <span>
                {s.name}
                <small>
                  {s.platform} · {s.instrument}
                </small>
              </span>
              <Plot values={mini[i]} color={colors[1]} />
              <b>{short(s.total_net_pnl_usd)}</b>
            </button>
          );
        })}
      <small>Backtest net P&L · Original sizing</small>
    </div>
  );
}
function Details({ s }: { s: Strategy }) {
  const [tab, set] = useState(0),
    [limit, more] = useState(20);
  const [rows, load] = useState<
    {
      side: string;
      quantity: number;
      net_pnl: number;
      entry_timestamp: string;
      exit_timestamp: string;
    }[]
  >([]);
  const [error, fail] = useState(false);
  useEffect(() => {
    if ((tab === 1 || tab === 3) && s.rowCount && !rows.length)
      fetch(`/sample/edge/evidence?id=${s.id}&rows`)
        .then((r) => r.json())
        .then(load)
        .catch(() => fail(true));
  }, [tab, s, rows.length]);
  return (
    <div className="panel detail">
      <div className="row wrap">
        <div className="tabs">
          {["Strategy", "Trades", "Sources", "Risk"].map((x, i) => (
            <button
              key={x}
              className={tab === i ? "on" : ""}
              onClick={() => set(i)}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="actions">
          <a href={url(3, s.id)} className="btn">
            Research <I n="flask-conical" />
          </a>
          <a href={url(2, s.id)} className="btn blue">
            Edit a copy <I n="sparkles" />
          </a>
        </div>
      </div>
      {tab === 3 ? (
        !s.rowCount ? (
          <p>
            No completed-trade rows are available. A trade-order simulation
            needs each trade’s net result.
          </p>
        ) : rows.length ? (
          <Risk s={s} rows={rows} />
        ) : (
          <p>
            {error
              ? "Could not load trades. Reload to retry."
              : "Loading trades…"}
          </p>
        )
      ) : !tab ? (
        <>
          <h2>
            {s.name} · {s.instrument}
          </h2>
          <p>{s.profile.thesis}</p>
          <ul>
            {s.profile.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <h3>Parameters</h3>
          <p>{s.profile.parameter_note}</p>
          <div className="paramGrid">
            {s.profile.parameters.map((p) => (
              <div key={p.name}>
                <small>{p.name}</small>
                {p.value}
              </div>
            ))}
          </div>
          {strategies
            .filter((x) => x.name === s.name && x.id !== s.id)
            .map((x) => (
              <a className="textlink" key={x.id} href={url(0, x.id)}>
                View {x.platform} implementation <I n="arrow-right" />
              </a>
            ))}
        </>
      ) : tab === 1 ? (
        <>
          {!s.rowCount ? (
            <p>
              The export reports {s.closed_trades.toLocaleString("en-US")}{" "}
              closed trades. Individual rows aren’t available.
            </p>
          ) : !rows.length ? (
            <p>
              {error
                ? "Could not load trades. Reload to retry."
                : "Loading trade records…"}
            </p>
          ) : (
            <>
              <div className="row">
                <p>{rows.length} records · Export timestamps</p>
                <button
                  className="textlink"
                  onClick={() => saveFile(s.name, rows)}
                >
                  Export <I n="download" />
                </button>
              </div>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Entry",
                        "Exit",
                        "Direction",
                        "Quantity",
                        "Net P&L",
                      ].map((x) => (
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows
                      .slice(-limit)
                      .reverse()
                      .map((t, i) => (
                        <tr key={i}>
                          <td>{t.entry_timestamp}</td>
                          <td>{t.exit_timestamp}</td>
                          <td>{t.side}</td>
                          <td>{t.quantity}</td>
                          <td>{money(t.net_pnl)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              {limit < rows.length && (
                <button className="btn" onClick={() => more(limit + 50)}>
                  Load more
                </button>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <h2>{s.source_file}</h2>
          <p>
            {s.profile.source_note} {s.method}
          </p>
          <p>
            EdgeOS export · November 26, 2026. Headline metrics cover the full
            backtest. Small charts track cumulative P&L, running daily profit
            factor, drawdown and annualized daily Sharpe over the last 480
            observations. Time filters change only the main chart.
          </p>
          <Source
            href={repo + "/tree/a0c0e743b9018a1f063a0c57f3ba2229585a841b/data"}
          >
            View source files
          </Source>
        </>
      )}
    </div>
  );
}
export function Overview({
  id,
  select,
  preview,
  initial,
}: {
  id: number;
  select: (i: number) => void;
  preview: boolean;
  initial: Point[];
}) {
  const s = strategies[id];
  const [points, set] = useState(id === 6 ? initial : []);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (id !== 6)
      fetch("/sample/edge/evidence?id=" + id)
        .then((r) => r.json())
        .then(set)
        .catch(() => fail(true));
  }, [id]);
  const values = series(points);
  return (
    <>
      <div className="row head">
        <h2>Overview</h2>
        <span className="badge">Backtest</span>
        <div className="spacer" />
        <Selector id={id} select={select} />
        {preview ? (
          <a href={url(0, id)} title="Expand workspace" className="square">
            <I n="maximize-2" s={16} />
          </a>
        ) : (
          <a href={url(1)} className="square" title="Search library">
            <I n="search" />
          </a>
        )}
      </div>
      <div className="metrics">
        {["Net profit", "Profit factor", "Max drawdown", "Sharpe ratio"].map(
          (label, i) => {
            const v = values[i].slice(-480);
            return (
              <div
                key={i}
                className="panel metric"
                title={
                  [
                    "Net USD result from the export, at original sizing.",
                    "Sum of profitable days divided by absolute sum of losing days.",
                    "Largest recorded loss from a prior equity peak.",
                    "Daily Sharpe ratio annualized over 252 trading days.",
                  ][i]
                }
              >
                <span>{label}</span>
                <strong>
                  {
                    [
                      money(s.total_net_pnl_usd),
                      s.daily_profit_factor.toFixed(2),
                      money(-s.max_drawdown_usd),
                      s.daily_sharpe_252.toFixed(2),
                    ][i]
                  }
                </strong>
                {v.length > 0 && (
                  <Plot
                    values={v.filter((_, i) => i % 6 === 5)}
                    color={colors[i]}
                  />
                )}
              </div>
            );
          },
        )}
      </div>
      <div className="charts">
        {points.length ? (
          <Chart values={values} points={points} />
        ) : (
          <div className="panel">
            {failed
              ? "Could not load series. Reload to retry."
              : "Loading export…"}
          </div>
        )}
        <Monitor id={id} select={select} />
      </div>
      <div className="row muted">
        <I n="calendar-days" s={15} /> {s.first_date} to {s.last_date} ·
        Historical backtest
        {preview && (
          <a className="textlink" href={url(0, id)}>
            View details <I n="arrow-right" s={15} />
          </a>
        )}
      </div>
      {!preview && <Details s={s} />}
    </>
  );
}
export function Library() {
  const [q, search] = useState(""),
    [platform, set] = useState("All platforms"),
    [sort, order] = useState("Name");
  const list = strategies
    .filter(
      (x) =>
        (platform === "All platforms" || x.platform === platform) &&
        `${x.name} ${x.instrument} ${x.platform}`
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Profit factor"
          ? b.daily_profit_factor - a.daily_profit_factor
          : sort === "Sharpe ratio"
            ? b.daily_sharpe_252 - a.daily_sharpe_252
            : b.total_net_pnl_usd - a.total_net_pnl_usd,
    );
  return (
    <>
      <div className="row head">
        <h2>Strategy Library</h2>
        <div className="spacer" />
        <a className="btn blue" href={url(2)}>
          <I n="plus" />
          New strategy
        </a>
      </div>
      <div className="row wrap filters">
        <label>
          <I n="search" />
          <input
            placeholder="Search name or instrument"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          aria-label="Platform"
          value={platform}
          onChange={(e) => set(e.target.value)}
        >
          {["All platforms", "MT5", "NT8"].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Name", "Sharpe ratio", "Profit factor", "Net profit"].map((p) => (
            <option key={p} value={p}>
              Sort: {p}
            </option>
          ))}
        </select>
      </div>
      <p>
        {list.length} historical backtests · Original sizing varies. Compare the
        assumptions before comparing profits.
      </p>
      <div className="cards">
        {list.map((s) => (
          <a key={s.id} className="panel" href={url(0, s.id)}>
            <div className="row">
              <h3>{s.name}</h3>
              <I n="arrow-up-right" />
            </div>
            <small>
              {s.platform} · {s.instrument}
            </small>
            <Plot values={mini[s.id]} />
            <div className="row">
              <span>
                <small>Net profit</small>
                {money(s.total_net_pnl_usd)}
              </span>
              <span>
                <small>Daily PF</small>
                {s.daily_profit_factor}
              </span>
              <span>
                <small>Sharpe</small>
                {s.daily_sharpe_252}
              </span>
            </div>
          </a>
        ))}
      </div>
      {!list.length && (
        <button
          className="btn"
          onClick={() => {
            search("");
            set("All platforms");
          }}
        >
          Reset filters
        </button>
      )}
    </>
  );
}
