"use client";
import { useEffect, useState } from "react";
import Sky from "./Sky";
import Matcher from "./Matcher";
import { generate } from "./draft";
import {
  I,
  Line,
  Performance,
  systems,
  books,
  accounts,
  firms,
  date,
  refs,
  pct,
  usd,
  series,
  type System,
} from "./Performance";
const nav = {
  overview: "Overview",
  strategies: "Strategy Library",
  builder: "AI Builder",
  research: "Research",
  books: "Books",
  accounts: "Accounts",
  firms: "Prop Firms",
};
type Page = keyof typeof nav;
const pages = Object.keys(nav) as Page[];
const features = [
  [
    "grid",
    "Monitor a book",
    "Follow cumulative P&L and see what each strategy contributes.",
  ],
  [
    "layers",
    "Find a strategy",
    "Compare 30 exports across MT5 and NinjaTrader 8.",
  ],
  [
    "spark",
    "Develop your rules",
    "Start with an idea or adapt the rules behind an existing strategy.",
  ],
  [
    "chart",
    "Check the research",
    "Trace results back to sizing assumptions and source reports.",
  ],
  [
    "book",
    "Combine sleeves",
    "Test a custom mix against historical drawdown and daily profit factor.",
  ],
  [
    "wallet",
    "Review accounts",
    "Inspect reported balances and equity in their original currency.",
  ],
] as const;
const repo = "https://github.com/EricOsas/",
  report = repo + "Portfolio-Research/tree/" + refs[1] + "/reports/";
const sleeves = (p: string, names: string[]) =>
  names.map((n) => systems.find((s) => s.name === n && s.p === p)!);
function Logo() {
  return (
    <a href="#home" className="brand">
      <svg width="37" height="34" viewBox="0 0 40 34" fill="none">
        <defs>
          <linearGradient id="logo" x2=".7" y2="1">
            <stop stopColor="#82d6ff" />
            <stop offset="1" stopColor="#1766ff" />
          </linearGradient>
        </defs>
        <path
          d="M11 2h29l-5.5 7H5.5zM6 13.5h27l-5.5 7H.5zM6 25h24l-5.5 7H.5z"
          fill="url(#logo)"
        />
      </svg>
      EdgeOS
    </a>
  );
}
export default function Atlas({ ai }: { ai: boolean }) {
  const [page, go] = useState<Page | "home">("home"),
    [drop, toggle] = useState(false),
    [menu, show] = useState(false),
    [idx, pick] = useState(0),
    [sys, inspect] = useState<System>(),
    [filter, query] = useState(""),
    [platform, filterBy] = useState("All"),
    [sort, order] = useState("Name"),
    [idea, prompt] = useState(""),
    [draft, edit] = useState(""),
    [msg, say] = useState(""),
    [busy, wait] = useState(false),
    [firm, select] = useState(0),
    [custom, mix] = useState<System[]>(sleeves(books[0].p, books[0].names)),
    [saved, save] = useState<{ p: string; names: string[] }[]>([]),
    [limit, cap] = useState(""),
    [watch, monitor] = useState<number | null>(null);
  useEffect(() => {
    function sync() {
      const hash = location.hash.slice(1) as Page;
      go(pages.includes(hash) ? hash : "home");
      toggle(false);
      show(false);
      inspect(undefined);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        toggle(false);
        show(false);
        inspect(undefined);
      }
    }
    sync();
    try {
      edit(localStorage.atlasDraft || "");
      save(JSON.parse(localStorage.atlasBooks || "[]"));
    } catch {}
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (a) =>
        a.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("shown");
        }),
      { threshold: 0.05 },
    );
    document.querySelectorAll(".reveal").forEach((e) => observer.observe(e));
    return () => observer.disconnect();
  }, [page]);
  const b = books[idx],
    f = firms[firm],
    home = page === "home",
    selected = watch !== null ? saved[watch] : null;
  const dashboard = (
    <Performance
      list={sleeves(selected?.p || b.p, selected?.names || b.names)}
      open={inspect}
      choose={
        <select
          aria-label="Select performance book"
          value={watch === null ? idx : books.length + watch}
          onChange={(e) => {
            const i = +e.target.value;
            if (i < books.length) {
              pick(i);
              monitor(null);
            } else monitor(i - books.length);
          }}
        >
          {books.map((a, i) => (
            <option key={a.title} value={i}>
              {a.title}
            </option>
          ))}
          {saved.map((a, i) => (
            <option key={i} value={books.length + i}>
              {a.p} · My book {i + 1}
            </option>
          ))}
        </select>
      }
    />
  );
  const link = (key: Page) => (
    <a
      key={key}
      className={page === key ? "current" : ""}
      href={"#" + key}
      onClick={() => {
        toggle(false);
        show(false);
      }}
    >
      {nav[key]}
    </a>
  );
  function view(i: number) {
    pick(i);
    monitor(null);
    location.hash = "overview";
  }
  function useProfile(s: System) {
    edit(
      [s.name + " · " + s.market + " · " + s.p, s.summary, ...s.rules]
        .filter(Boolean)
        .join("\n\n"),
    );
    say("Source profile loaded. Edits are untested.");
    inspect(undefined);
    location.hash = "builder";
  }
  function store(list: typeof saved) {
    localStorage.atlasBooks = JSON.stringify(list);
    save(list);
    monitor(null);
  }
  const matches = systems
    .filter(
      (s) =>
        (platform === "All" || platform === s.p) &&
        [s.name, s.market, s.p]
          .join(" ")
          .toLowerCase()
          .includes(filter.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Win rate"
          ? b.win - a.win
          : sort === "Sharpe"
            ? b.sharpe - a.sharpe
            : b.pf - a.pf,
    );
  return (
    <main
      className="atlas"
      onClick={() => {
        if (drop) toggle(false);
      }}
    >
      <header>
        <div className="bar wrap">
          <Logo />
          <nav className={menu ? "opened" : ""}>
            {pages.slice(0, 4).map(link)}
            <div className="dropdown">
              <button
                className={
                  ["accounts", "books", "firms"].includes(page)
                    ? "current row"
                    : "row"
                }
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(!drop);
                }}
                aria-expanded={drop}
              >
                Portfolio <I n="down" s={14} />
              </button>
              {drop && <div>{pages.slice(4).map(link)}</div>}
            </div>
          </nav>
          <div className="row">
            <a className="btn small" href={home ? "#overview" : "#home"}>
              {home ? "Launch app" : "Home"}
              <I n={home ? "up" : "arrow"} s={16} />
            </a>
            <button
              className="menu"
              aria-label="Menu"
              onClick={() => show(!menu)}
            >
              <I n={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      {home ? (
        <>
          <section className="hero">
            <Sky />
            <div className="gridlines" />
            <div className="copy">
              <div className="badge">
                <em />
                Trading operating system
              </div>
              <h1>
                Your trading edge,
                <br />
                <span>all in one place.</span>
              </h1>
              <p>
                Discover strategies, build with AI, and manage portfolios
                <br className="wide" /> across accounts and prop firms.
              </p>
              <div className="actions">
                <a className="btn" href="#overview">
                  Open workspace <I n="arrow" />
                </a>
                <a className="btn secondary" href="#strategies">
                  <I n="layers" />
                  Explore strategies
                </a>
              </div>
            </div>
          </section>
          <div className="wrap content">
            {dashboard}
            <section className="features reveal">
              <small className="kicker">The workspace</small>
              <h2>From strategy to portfolio.</h2>
              <div className="cards">
                {features.map(([icon, title, text], i) => (
                  <a key={title} href={"#" + pages[i]}>
                    <I n={icon} s={26} />
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <span className="row blue">
                      {nav[pages[i]]} <I n="arrow" />
                    </span>
                  </a>
                ))}
              </div>
            </section>
            <a href="#firms" className="banner reveal">
              <div>
                <small className="kicker">Prop firm research</small>
                <h2>Which books fit the rules?</h2>
                <p>
                  Compare simulation results across four evaluation programs.
                </p>
              </div>
              <span className="btn">
                Compare programs <I n="arrow" />
              </span>
            </a>
          </div>
        </>
      ) : (
        <section className="wrap work">
          <small className="kicker">EdgeOS / Workspace</small>
          <h2>{nav[page]}</h2>
          {pages.indexOf(page) >= 4 && (
            <div className="tabs row">{pages.slice(4).map(link)}</div>
          )}
          {page === "overview" && (
            <>
              <p>
                Explore normalized historical performance. “Live” is a research
                category, not a connected feed.
              </p>
              {dashboard}
              <div className="cards">
                {[
                  ["21", "Research books", "books"],
                  [accounts.length, "Account snapshots", "accounts"],
                  [firms.length, "Prop simulations", "firms"],
                ].map(([v, l, k]) => (
                  <a key={k} href={"#" + k}>
                    <h2>{v}</h2>
                    <span className="row">
                      {l} <I n="arrow" />
                    </span>
                  </a>
                ))}
              </div>
            </>
          )}
          {page === "strategies" && (
            <>
              <p>
                Normalized historical results · Select a sleeve to inspect its
                rules and performance.
              </p>
              <div className="tools">
                <input
                  type="search"
                  placeholder="Search strategy or instrument"
                  value={filter}
                  onChange={(e) => query(e.target.value)}
                />
                <select
                  aria-label="Platform"
                  value={platform}
                  onChange={(e) => filterBy(e.target.value)}
                >
                  {["All", "MT5", "NT8"].map((t) => (
                    <option key={t} value={t}>
                      {t === "All" ? "All platforms" : t}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Sort strategies"
                  value={sort}
                  onChange={(e) => order(e.target.value)}
                >
                  {["Name", "Daily PF", "Win rate", "Sharpe"].map((t) => (
                    <option key={t} value={t}>
                      Sort: {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="table">
                {matches.map((s) => (
                  <button key={s.name + s.p} onClick={() => inspect(s)}>
                    <div>
                      <b>{s.name}</b>
                      <small>
                        {s.market} · {s.p}
                      </small>
                    </div>
                    <Line mini points={series([s]).points} />
                    <div>
                      <small>Win rate</small>
                      {pct(s.win)}
                    </div>
                    <div>
                      <small>Daily PF</small>
                      {s.pf.toFixed(2)}
                    </div>
                    <div>
                      <small>Sharpe</small>
                      {s.sharpe.toFixed(2)}
                    </div>
                    <I n="up" />
                  </button>
                ))}
                {!matches.length && (
                  <p>No matching strategies. Try another market or platform.</p>
                )}
              </div>
            </>
          )}
          {page === "builder" && (
            <>
              <p>
                Develop a research draft. Changes to rules are not backtested or
                sent to a broker.
              </p>
              <div className="split">
                <article>
                  <h3>Strategy idea</h3>
                  <textarea
                    placeholder="Describe your market, setup and risk limits…"
                    value={idea}
                    onChange={(e) => prompt(e.target.value)}
                    maxLength={3000}
                  />
                  {ai ? (
                    <button
                      className="btn"
                      disabled={busy || !idea.trim()}
                      onClick={async () => {
                        wait(true);
                        const text = await generate(idea);
                        wait(false);
                        if (text) edit(text);
                        say(
                          text
                            ? "AI draft · Verify assumptions before use."
                            : "Draft unavailable. Your work is unchanged.",
                        );
                      }}
                    >
                      <I n="spark" />
                      {busy ? "Drafting…" : "Draft with AI"}
                    </button>
                  ) : (
                    <>
                      <button
                        className="btn"
                        disabled={!idea.trim()}
                        onClick={() => {
                          edit(
                            `${idea}\n\nMarket and timeframe:\n\nEntry conditions:\n\nExit and invalidation:\n\nRisk limit:\n\nValidation period:`,
                          );
                          say("Manual template loaded.");
                        }}
                      >
                        Create manual draft
                      </button>
                      <p>
                        AI generation requires OPENAI_API_KEY on the server.
                        Manual editing and source profiles are available.
                      </p>
                    </>
                  )}
                  <Matcher idea={idea} load={useProfile} />
                  <hr />
                  <label>
                    Or adapt a source profile
                    <select
                      value=""
                      onChange={(e) => useProfile(systems[+e.target.value])}
                    >
                      <option disabled value="">
                        Choose strategy
                      </option>
                      {systems.map(
                        (s, i) =>
                          s.rules.length > 0 && (
                            <option key={i} value={i}>
                              {s.name} · {s.p}
                            </option>
                          ),
                      )}
                    </select>
                  </label>
                </article>
                <article>
                  <h3>Editable rules</h3>
                  <textarea
                    className="editor"
                    value={draft}
                    onChange={(e) => {
                      edit(e.target.value);
                      say("");
                    }}
                    placeholder="Write rules manually or start from a source profile."
                  />
                  <div className="tools">
                    <button
                      className="btn"
                      onClick={() => {
                        localStorage.atlasDraft = draft;
                        say("Saved in this browser.");
                      }}
                    >
                      Save draft
                    </button>
                    <a
                      className="btn secondary"
                      download="edgeos-rules.txt"
                      href={
                        "data:text/plain;charset=utf-8," +
                        encodeURIComponent(draft)
                      }
                    >
                      Export .txt
                    </a>
                  </div>
                  <p role="status">{msg}</p>
                </article>
              </div>
            </>
          )}
          {page === "research" && (
            <>
              <p>
                Historical simulations exclude execution conflicts and margin
                requirements. They do not predict future results.
              </p>
              <div className="cards">
                {[
                  [
                    "Sizing & validation",
                    "MT5 uses a $100 risk proxy. NT8 uses one contract equivalent. The engine uses a 60/40 chronological split.",
                    "normalized-live/methodology.md",
                  ],
                  [
                    "Sleeve suitability",
                    "Review individual strategy roles, risks and combinations.",
                    "strategy_suitability.md",
                  ],
                  [
                    "Prop simulations",
                    "Review evaluation assumptions, payout rules and model limitations.",
                    "prop-firms/methodology.md",
                  ],
                  [
                    "NT8 exports",
                    "Raw futures research, before book construction.",
                    "nt8",
                  ],
                  [
                    "MT5 exports",
                    "Original CFD results before risk normalization.",
                    "mt5",
                  ],
                  [
                    "NQ minute archive",
                    "Data coverage, quality checks and limitations.",
                    "nq_minute_data_audit.md",
                  ],
                ].map(([title, text, path]) => (
                  <a
                    key={title}
                    href={report + path}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <h3>{title}</h3>
                    <p>{text}</p>
                    <span className="row blue">
                      Read report <I n="up" />
                    </span>
                  </a>
                ))}
              </div>
              <article>
                <h3>Snapshot provenance</h3>
                <p>
                  Weekday exits from the normalized ledgers are summed by day.
                  Book P&L starts at zero. Strategy profiles and masked account
                  values are from EdgeOS. Report dates are as supplied.
                </p>
                <div className="tools">
                  <a
                    className="blue"
                    href={repo + "edgeos/tree/" + refs[0] + "/data"}
                  >
                    EdgeOS · {refs[0].slice(0, 8)}
                  </a>
                  <a className="blue" href={report}>
                    Portfolio Research · {refs[1].slice(0, 8)}
                  </a>
                </div>
              </article>
            </>
          )}
          {page === "accounts" && (
            <>
              <p>
                EA publisher snapshot · {date.slice(0, 10)} at{" "}
                {date.slice(11, 16)} UTC. Not a live connection.
              </p>
              <div className="cards">
                {accounts.map((a) => (
                  <article key={a.maskedBrokerId}>
                    <h3>
                      {a.maskedBrokerId} · {a.demo ? "Demo" : "Real"}
                    </h3>
                    {(["balance", "equity", "profit"] as const).map((k) => (
                      <div key={k} className="between stat">
                        <span>{k}</span>
                        <b>
                          {a[k].toFixed(2)} {a.currency}
                        </b>
                      </div>
                    ))}
                  </article>
                ))}
              </div>
            </>
          )}
          {page === "firms" && (
            <>
              <p>
                Simulation only · Source scenarios, not owned accounts or
                current firm terms.
              </p>
              <select
                value={firm}
                aria-label="Prop program"
                onChange={(e) => select(+e.target.value)}
              >
                {firms.map((item, i) => (
                  <option key={i} value={i}>
                    {item.title}
                  </option>
                ))}
              </select>
              <article>
                <h3>{f.title}</h3>
                <details>
                  <summary>Account rules and assumptions</summary>
                  {f.rules.map((r) => (
                    <p key={r}>{r}</p>
                  ))}
                </details>
                <p>
                  First 10 distinct source mixes ·{" "}
                  {firm === 0
                    ? "70% split scenario · Book 1R and first payout rate"
                    : "Book risk and challenge-to-first-payout rate"}
                </p>
                {f.scores.map((s) => (
                  <div key={s.n} className="firmrow">
                    <span>{s.n}</span>
                    <b>{usd(s.risk)}</b>
                    <b className="blue">{pct(s.rate)}</b>
                  </div>
                ))}
                <a className="row blue" href={report + "prop-firms/" + f.key}>
                  Full simulation and rules <I n="up" />
                </a>
              </article>
            </>
          )}
          {page === "books" && (
            <>
              <p>
                Combine up to four sleeves on one platform. Gold X9 presets are
                mutually exclusive.
              </p>
              <article>
                <div className="tools">
                  <select
                    aria-label="Book platform"
                    value={custom[0].p}
                    onChange={(e) =>
                      mix([systems.find((s) => s.p === e.target.value)!])
                    }
                  >
                    <option>MT5</option>
                    <option>NT8</option>
                  </select>
                  <select
                    aria-label="Add a sleeve"
                    value=""
                    disabled={custom.length >= 4}
                    onChange={(e) => mix([...custom, systems[+e.target.value]])}
                  >
                    <option value="" disabled>
                      {custom.length >= 4
                        ? "Four sleeves selected"
                        : "Add sleeve"}
                    </option>
                    {systems.map(
                      (s, i) =>
                        s.p === custom[0].p &&
                        !custom.includes(s) &&
                        !(
                          s.name.startsWith("Gold X9") &&
                          custom.some((t) => t.name.startsWith("Gold X9"))
                        ) && (
                          <option value={i} key={i}>
                            {s.name}
                          </option>
                        ),
                    )}
                  </select>
                  <button
                    className="btn small"
                    onClick={() => {
                      const item = {
                        p: custom[0].p,
                        names: custom.map((s) => s.name),
                      };
                      const next = [...saved, item];
                      store(next);
                      monitor(saved.length);
                      location.hash = "overview";
                    }}
                  >
                    Save to overview <I n="arrow" />
                  </button>
                </div>
                <div className="tools">
                  {custom.map((s) => (
                    <button
                      className="chip row"
                      key={s.name}
                      disabled={custom.length === 1}
                      onClick={() => mix(custom.filter((x) => x !== s))}
                    >
                      {s.name}
                      {custom.length > 1 && <I n="close" s={14} />}
                    </button>
                  ))}
                </div>
                <p>
                  Saved books stay in this browser. Results are historical, not
                  order execution.
                </p>
              </article>
              <Performance list={custom} open={inspect} />
              {saved.map((s, i) => (
                <article key={i}>
                  <div className="between">
                    <b>
                      My book {i + 1} · {s.p}
                    </b>
                    <div className="row">
                      <button
                        onClick={() => {
                          mix(sleeves(s.p, s.names));
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Load
                      </button>
                      <button
                        className="red"
                        onClick={() => store(saved.filter((_, j) => i !== j))}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p>{s.names.join(" + ")}</p>
                </article>
              ))}
              <h3>Research books</h3>
              <div className="tools">
                <input
                  type="number"
                  min="0"
                  placeholder="Max drawdown ($)"
                  value={limit}
                  onChange={(e) => cap(e.target.value)}
                />
              </div>
              {books.map(
                (a, i) =>
                  (!limit || a.dd <= +limit) && (
                    <article key={i}>
                      <div className="between">
                        <b>{a.title}</b>
                        <button className="blue row" onClick={() => view(i)}>
                          Inspect <I n="arrow" />
                        </button>
                      </div>
                      <p>{a.names.join(" + ")}</p>
                      <div className="tools">
                        <span>Net {usd(a.pnl)}</span>
                        <span>Max DD {usd(a.dd)}</span>
                        <span>Daily PF {a.pf.toFixed(2)}</span>
                        <button
                          className="blue"
                          onClick={() => {
                            mix(sleeves(a.p, a.names));
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          Edit mix
                        </button>
                      </div>
                    </article>
                  ),
              )}
              {limit && books.every((a) => a.dd > +limit) && (
                <p>No research books within this drawdown limit.</p>
              )}
            </>
          )}
        </section>
      )}
      <footer className="wrap between">
        <Logo />
        <a href="#research">Research & sources</a>
        <small>Historical results only</small>
      </footer>
      {sys && (
        <div className="overlay" onClick={() => inspect(undefined)}>
          <article
            role="dialog"
            aria-modal="true"
            aria-label={sys.name}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="between">
              <small className="kicker">
                {sys.p} · {sys.market}
              </small>
              <button aria-label="Close" onClick={() => inspect(undefined)}>
                <I n="close" />
              </button>
            </div>
            <h3>{sys.name}</h3>
            <p>{sys.summary}</p>
            <div className="tools">
              <b>Historical P&L {usd(series([sys]).total)}</b>
              <span>{sys.trades} trades</span>
              <span>{pct(sys.win)} wins</span>
            </div>
            <Line points={series([sys]).points} />
            {sys.rules.map((r, i) => (
              <p key={i}>
                {i + 1}. {r}
              </p>
            ))}
            <div className="tools">
              {sys.rules.length > 0 && (
                <button className="btn" onClick={() => useProfile(sys)}>
                  Edit rules <I n="spark" />
                </button>
              )}
              <button
                className="btn secondary"
                onClick={() => {
                  mix([sys]);
                  inspect(undefined);
                  location.hash = "books";
                  window.scrollTo(0, 0);
                }}
              >
                Start a book
              </button>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
