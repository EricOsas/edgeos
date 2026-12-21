import { useState } from "react";
import raw from "./snapshot.json";
export type System = {
  name: string;
  p: string;
  market: string;
  trades: number;
  win: number;
  pf: number;
  sharpe: number;
  summary: string;
  rules: string[];
  days: Record<string, number>;
};
export const systems: System[] = raw.systems as unknown as System[];
export const { books, accounts, firms, date, refs } = raw;
export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export const pct = (n: number) => (n * 100).toFixed(1) + "%";
export const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  up: "M5 19 19 5M6 5h13v13",
  layers: "m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  down: "m6 9 6 6 6-6",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19 19 5",
  chart: "M3 3v18h18M7 15l5-6 4 3 5-8",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  spark: "M10 4q1 9 9 9-8 1-9 9-1-8-8-9 8-1 8-9ZM19 2v6M16 5h6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  book: "M3 5q4-3 9 0 5-3 9 0v15q-4-3-9 0-5-3-9 0zM12 5v15",
  wallet: "M21 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h16V8m0 4h-6v4h6",
  gold: "M3 19l3-8h12l3 8zM8 8l2-4h4l2 4",
  coin: "M12 2v20M17 7q-1-2-5-2c-7 0-7 7 0 7s7 7 0 7q-4 0-6-2",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2",
};
export function I({ n, s = 18 }: { n: keyof typeof paths; s?: number }) {
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[n]} />
    </svg>
  );
}
export function series(list: System[], range = "All") {
  const data: Record<string, number> = {};
  for (const sys of list)
    for (const [d, v] of Object.entries(sys.days)) data[d] = (data[d] || 0) + v;
  const dates = Object.keys(data).sort(),
    end = new Date(dates.at(-1)!);
  end.setUTCMonth(
    end.getUTCMonth() -
      ({ "1M": 1, "3M": 3, "6M": 6, "1Y": 12 }[range] || 1200),
  );
  const start = end.toISOString().slice(0, 10);
  let total = 0,
    dd = 0,
    peak = 0,
    pos = 0,
    loss = 0;
  const points = dates
    .filter((d) => d > start)
    .map((d) => {
      const v = data[d];
      total += v;
      peak = Math.max(peak, total);
      dd = Math.max(dd, peak - total);
      if (v > 0) pos += v;
      else loss -= v;
      return { d, v: total };
    });
  return { points, total, dd, pf: loss ? (pos / loss).toFixed(2) : "—", start };
}
export function Line({
  points,
  mini = false,
}: {
  points: { d: string; v: number }[];
  mini?: boolean;
}) {
  const [hover, set] = useState(-1);
  const vs = points.map((x) => x.v),
    low = Math.min(...vs, 0),
    high = Math.max(...vs, 0),
    h = mini ? 34 : 184,
    w = mini ? 108 : 700;
  const x = (i: number) => (i * w) / Math.max(1, vs.length - 1),
    y = (v: number) => h - 5 - ((h - 10) * (v - low)) / (high - low || 1);
  const line = vs
    .map((v, i) =>
      mini && i % Math.max(1, Math.floor(vs.length / 70)) && i !== vs.length - 1
        ? ""
        : `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(2)}`,
    )
    .join("");
  const i = points[hover] ? hover : vs.length - 1;
  if (!vs.length) return <small>No closes</small>;
  return (
    <div
      className={mini ? "mini" : "graph"}
      onPointerMove={(e) => {
        if (mini) return;
        const r = e.currentTarget.getBoundingClientRect();
        set(Math.round(((vs.length - 1) * (e.clientX - r.left)) / r.width));
      }}
      onPointerLeave={() => set(-1)}
    >
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        {!mini && (
          <>
            <defs>
              <linearGradient id="fill" x2="0" y2="1">
                <stop stopColor="#177aff" stopOpacity=".45" />
                <stop offset="1" stopColor="#106cff" stopOpacity=".01" />
              </linearGradient>
            </defs>
            {[0.03, 0.26, 0.49, 0.72, 0.95].map((a) => (
              <path
                key={a}
                d={`M0 ${h * a}H700`}
                stroke="#243042"
                strokeDasharray="4 5"
              />
            ))}
            <path d={line + "L700 184H0  Z"} fill="url(#fill)" />
          </>
        )}
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={mini ? 1.5 : 2.1}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {!mini && (
          <>
            <path
              d={`M${x(i)} ${y(vs[i])}V184`}
              stroke="currentColor"
              strokeDasharray="3 4"
            />
            <circle
              cx={x(i)}
              cy={y(vs[i])}
              r="5"
              fill="#58adff"
              stroke="#acdeff"
              strokeWidth="2"
            />
          </>
        )}
      </svg>
      {!mini && (
        <>
          <div className="axis">
            <span>{points[0].d}</span>
            <span>{points.at(-1)!.d}</span>
          </div>
          {hover >= 0 && (
            <output
              style={{ left: `${Math.max(16, Math.min(84, x(i) / 7))}%` }}
            >
              {points[i].d}
              <br />
              {usd(vs[i])}
            </output>
          )}
        </>
      )}
    </div>
  );
}
export function Performance({
  list,
  open,
  choose,
}: {
  list: System[];
  open?: (s: System) => void;
  choose?: React.ReactNode;
}) {
  const [range, change] = useState("All");
  const result = series(list, range);
  return (
    <section className="frame">
      <div className="panel">
        <div className="plot">
          <div className="between">
            <div className="row">
              <I n="chart" s={21} />
              <strong>Book performance</strong>
            </div>
            {choose}
          </div>
          <div className="between value">
            <div>
              <small>Net P&L</small>
              <h3>{usd(result.total)}</h3>
            </div>
            <div className="ranges">
              {["1M", "3M", "6M", "1Y", "All"].map((r) => (
                <button
                  className={r === range ? "active" : ""}
                  key={r}
                  onClick={() => change(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <Line points={result.points} />
          <div className="between note">
            <span>
              Historical ·{" "}
              {list[0].p === "MT5" ? "$100 risk proxy" : "1 contract"} / trade
            </span>
            <span>
              Max DD <b>{usd(result.dd)}</b>
            </span>
            <span>
              Daily PF <b>{result.pf}</b>
            </span>
          </div>
        </div>
        <aside>
          <div className="between">
            <div className="row">
              <I n="layers" s={21} />
              <strong>Strategy sleeves</strong>
            </div>
            <a className="blue row" href="#strategies">
              View all <I n="arrow" s={15} />
            </a>
          </div>
          {list.map((s, j) => {
            let total = 0;
            const points = Object.entries(s.days)
              .filter(([d]) => d > result.start)
              .map(([d, v]) => ({ d, v: (total += v) }));
            return (
              <button
                key={s.name}
                className={"sleeve c" + j}
                onClick={() => open?.(s)}
              >
                <i>
                  <I
                    n={
                      s.name.includes("Gold")
                        ? "gold"
                        : j % 2
                          ? "pulse"
                          : "coin"
                    }
                    s={20}
                  />
                </i>
                <div>
                  <b>{s.name}</b>
                  <small>
                    {s.market} · {s.p}
                  </small>
                </div>
                <Line points={points} mini />
                <span className={total < 0 ? "red" : "green"}>
                  {total > 0 ? "+" : ""}
                  {usd(total)}
                </span>
              </button>
            );
          })}
        </aside>
      </div>
    </section>
  );
}
