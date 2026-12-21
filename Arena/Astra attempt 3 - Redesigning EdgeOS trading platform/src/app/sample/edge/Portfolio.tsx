import { useState } from "react";
import books from "./books.json";
import accounts from "./accounts.json";
import { useRecords } from "./Notebook";
import {
  I,
  pages,
  Source,
  portfolio,
  repo,
  saveFile,
  money,
  strategies,
  url,
} from "./ui";
const firmNames = [
  "The5ers · $20,000 Bootcamp",
  "Moneta · $10,000 2-Step Standard",
  "Funded Trader Markets · $5,000 2-Step Plus",
  "Tradeify · $50,000 Growth",
];
const paths = [
  "The5ers-20K-Bootcamp",
  "Moneta-2Step-10K",
  "FundedTraderMarkets-5K-2Step",
  "Tradeify-50K-Growth",
];
const futures: Record<string, string[]> = {
  Challenge: ["FVG Duo", "Flash ORB", "Gold ORB (RBE)", "Sigma ORB"],
  Funded: [
    "Flash ORB",
    "Gold ORB (RBE)",
    "Opening-Shock Continuation",
    "Sigma ORB",
  ],
  "Lower risk": ["Flash ORB", "Overnight Bias ORB"],
};
function Accounts() {
  const [filter, set] = useState("All");
  return (
    <div className="panel">
      <div className="row wrap">
        <h3>November 24, 2026 snapshot</h3>
        <select onChange={(e) => set(e.target.value)}>
          {["All", "Demo", "Non-demo"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <p>
        Read-only publisher records. The source limits history to the last 50
        transactions per account. No broker connection is active here.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Account",
                "Source label",
                "Currency",
                "Balance",
                "Equity",
                "Profit",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {accounts
              .filter((x) => filter === "All" || x.demo === (filter === "Demo"))
              .map((a) => (
                <tr key={a.maskedBrokerId}>
                  <td>{a.maskedBrokerId}</td>
                  <td>{a.demo ? "Demo" : "Non-demo"}</td>
                  <td>{a.currency}</td>
                  {[a.balance, a.equity, a.profit].map((v, i) => (
                    <td key={i}>
                      {v.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <Source
        href={
          repo +
          "/blob/a0c0e743b9018a1f063a0c57f3ba2229585a841b/data/accounts.json"
        }
      >
        Source snapshot
      </Source>
    </div>
  );
}
export default function Portfolio({ page }: { page: number }) {
  const [firm, choose] = useState(0),
    [stage, set] = useState("Phase-1"),
    [off, omit] = useState<string[]>([]),
    [budget, cap] = useState("");
  const mt = firm !== 3;
  const path = paths[firm];
  const stages: Record<
    string,
    (typeof books)["The5ers-20K-Bootcamp"]["Funded"]
  > = books[path as keyof typeof books];
  const sleeves = mt
    ? stages[stage]
    : futures[stage].map((ea) => ({
        ea,
        symbol: ea.startsWith("Gold") ? "MGC" : "MNQ",
        lots: "1 micro",
        magic: "",
        risk_usd: "",
        file: "",
        source: "",
        stage,
        trade_comment: "",
      }));
  const selected = sleeves.filter((x) => !off.includes(x.ea)),
    sum = selected.reduce((a, x) => a + Number(x.risk_usd), 0);
  const draft = {
    key: "",
    name: "",
    firm,
    stage,
    off,
    sleeves: selected,
    budget,
  };
  const { rows, status, msg, update } = useRecords<typeof draft>("books");
  const [name, title] = useState("");
  const log = useRecords<{
    key: string;
    book: typeof draft;
    account: string;
    mode: string;
    date: string;
    note: string;
  }>("deployments");
  function change(i: number) {
    choose(i);
    set(i === 3 ? "Challenge" : "Phase-1");
    omit([]);
    cap("");
    title("");
    msg("");
  }
  return (
    <>
      <div className="row head">
        <h2>{pages[page]}</h2>
      </div>
      <div className="tabs portfolioTabs">
        {pages.slice(4).map((x, i) => (
          <a key={x} className={page === i + 4 ? "on" : ""} href={url(i + 4)}>
            {x}
          </a>
        ))}
      </div>
      {page === 5 ? (
        <Accounts />
      ) : page === 7 ? (
        <div className="stack">
          <div className="panel">
            <small>Recorded audit · November 30 to December 4, 2026</small>
            <h2>The5ers Bootcamp · Step 1</h2>
            <p>
              The audit found two days at the four-sleeve plan sizes, then a
              switch to seven-sleeve preset sizes. It also flagged a missing
              money cap and daily guard in the Open Drive preset. The sizing in
              this audit predates the current manifest.
            </p>
            <Source
              href={portfolio.replace(
                "set-files/",
                "live-evidence/The5ers-20K-Bootcamp/week1-20261206/WEEK1-PROP-MODEL-AUDIT.md",
              )}
            >
              Read the audit
            </Source>
          </div>
          <section className="panel">
            <h3>Manual deployment log</h3>
            <p>
              Record a setup you’ve already deployed. This log doesn’t connect
              to a terminal or place orders.
            </p>
            {!rows.length ? (
              <a className="textlink" href={url(4)}>
                Save a book first <I n="arrow-right" />
              </a>
            ) : (
              <form
                className="form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const get = (k: string) => String(data.get(k));
                  const book = rows.find((b) => b.key === get("book"));
                  if (
                    book &&
                    log.update({
                      key: crypto.randomUUID(),
                      book,
                      account: get("account"),
                      mode: get("mode"),
                      note: get("note"),
                      date: get("date"),
                    })
                  )
                    e.currentTarget.reset();
                }}
              >
                <label>
                  Book
                  <select name="book">
                    {rows.map((b) => (
                      <option key={b.key} value={b.key}>
                        {b.name} · {b.stage}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Account alias
                  <input required name="account" />
                </label>
                <label>
                  Environment
                  <select name="mode">
                    <option>Demo</option>
                    <option>Live</option>
                  </select>
                </label>
                <label>
                  Deployment date
                  <input type="date" required name="date" />
                </label>
                <label>
                  Notes
                  <textarea name="note" />
                </label>
                <button className="btn blue">Record deployment</button>
                <p>{log.status}</p>
              </form>
            )}
            {log.rows.map((x) => (
              <div className="listItem" key={x.key}>
                <div className="row">
                  <b>
                    {x.book.name} · {x.account} · {x.mode}
                  </b>
                  <button
                    onClick={() =>
                      confirm("Delete entry?") && log.update(x, true)
                    }
                  >
                    <I n="trash-2" />
                  </button>
                </div>
                <p>
                  {x.date} · Self-reported · {x.note}
                </p>
                <button
                  className="textlink"
                  onClick={() => saveFile("Deployment", x)}
                >
                  Export record
                </button>
              </div>
            ))}
          </section>
        </div>
      ) : (
        <>
          <div className="cards firms">
            {firmNames.map((n, i) => (
              <button
                className={"panel " + (i === firm ? "chosen" : "")}
                key={n}
                onClick={() => change(i)}
              >
                <small>{i === 3 ? "NinjaTrader 8" : "MetaTrader 5"}</small>
                <h3>{n}</h3>
              </button>
            ))}
          </div>
          <div className="split">
            <div className="panel">
              <div className="row wrap">
                <h3>{firmNames[firm]}</h3>
                <select
                  value={stage}
                  onChange={(e) => {
                    set(e.target.value);
                    omit([]);
                    msg("");
                  }}
                >
                  {Object.keys(mt ? stages : futures)
                    .sort((a, b) =>
                      mt
                        ? a === "Funded"
                          ? 1
                          : b === "Funded"
                            ? -1
                            : a.localeCompare(b)
                        : 0,
                    )
                    .map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                </select>
              </div>
              <p>
                {mt
                  ? "MT5 manifest. Dollar risk estimates one unit of risk at the listed lots. Actual losses can exceed it."
                  : "NT8 settings. Use fixed contracts, one micro per sleeve. The research model uses a $2,000 trailing drawdown and a $1,250 daily loss clip."}
              </p>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Sleeve</th>
                      <th>Symbol</th>
                      <th>{mt ? "Lots" : "Size"}</th>
                      {mt && (
                        <>
                          <th>1R</th>
                          <th>Magic</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {sleeves.map((x) => {
                      const ref = strategies.find(
                        (s) =>
                          s.platform === (mt ? "MT5" : "NT8") &&
                          s.name === x.ea,
                      );
                      return (
                        <tr key={x.ea}>
                          <td>
                            {page === 4 && (
                              <input
                                aria-label={x.ea}
                                type="checkbox"
                                checked={!off.includes(x.ea)}
                                onChange={(e) => {
                                  omit(
                                    e.target.checked
                                      ? off.filter((a) => a !== x.ea)
                                      : [...off, x.ea],
                                  );
                                  msg("");
                                }}
                              />
                            )}
                            {ref ? (
                              <a className="textlink" href={url(0, ref.id)}>
                                {x.ea}
                              </a>
                            ) : (
                              x.ea
                            )}
                          </td>
                          <td>{x.symbol}</td>
                          <td>{x.lots}</td>
                          {mt && (
                            <>
                              <td>${x.risk_usd}</td>
                              <td>{x.magic}</td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <Source href={portfolio + path}>
                Stage instructions and settings
              </Source>
              <p>
                Strategy links show original backtests. Broker symbols and
                contract sizes may differ from this book. Check the current firm
                rules before deployment.
              </p>
            </div>
            {page === 4 ? (
              <div className="stack">
                <div className="panel form">
                  <h3>
                    {selected.length} sleeves{" "}
                    {mt && "· " + money(sum) + " total 1R"}
                  </h3>
                  {mt && (
                    <>
                      <label>
                        Combined risk budget (USD)
                        <input
                          type="number"
                          min="0"
                          value={budget}
                          onChange={(e) => cap(e.target.value)}
                        />
                      </label>
                      {budget && (
                        <p>
                          {money(Math.abs(+budget - sum))}{" "}
                          {sum > +budget ? "above" : "within"} budget. This sum
                          doesn’t model joint drawdown.
                        </p>
                      )}
                    </>
                  )}
                  <label>
                    Book name
                    <input
                      value={name}
                      onChange={(e) => {
                        title(e.target.value);
                        msg("");
                      }}
                    />
                  </label>
                  <button
                    className="btn blue"
                    disabled={!selected.length || !name.trim()}
                    onClick={() =>
                      update({ ...draft, key: crypto.randomUUID(), name })
                    }
                  >
                    Save book
                  </button>
                  <p>{status}</p>
                </div>
                <div className="panel">
                  <h3>Saved books</h3>
                  <p>Stored in this browser.</p>
                  {rows.map((x) => (
                    <div className="listItem" key={x.key}>
                      <button
                        onClick={() => {
                          choose(x.firm);
                          set(x.stage);
                          omit(x.off);
                          cap(x.budget);
                          title(x.name);
                          msg("");
                        }}
                      >
                        {x.name} · {x.stage}
                      </button>
                      <div className="actions">
                        <button
                          className="textlink"
                          onClick={() => saveFile(x.name, x)}
                        >
                          Export
                        </button>
                        <button
                          onClick={() =>
                            confirm("Delete book?") && update(x, true)
                          }
                        >
                          <I n="trash-2" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="panel">
                <h3>Deployment checklist</h3>
                <p>
                  {mt
                    ? "Match each chart to its stage and magic number. Enable the news feed in WebRequest. The news guard was inactive in the tester, so live entries may differ."
                    : "Set UseFixedContracts to true and FixedContracts to 1. Save the settings in your NinjaTrader workspace."}
                </p>
                <a className="textlink" href={url(4)}>
                  Build a book <I n="arrow-right" />
                </a>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
