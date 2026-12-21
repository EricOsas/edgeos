"use client";
import { useEffect, useState } from "react";
import {
  I,
  Brand,
  marks,
  pages,
  Point,
  url,
  strategies,
  repo,
  Source,
} from "./ui";
import { Overview, Library } from "./Results";
import Notebook from "./Notebook";
import Portfolio from "./Portfolio";

function Waves() {
  return (
    <div className="waves" aria-hidden>
      <svg viewBox="0 0 1500 620" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ink">
            <stop stopColor="#145bff" />
            <stop offset=".25" stopColor="#4b9aff" />
            <stop offset=".48" stopColor="#9acaff" />
            <stop offset=".68" stopColor="#7cb6ff" />
            <stop offset="1" stopColor="#0451ff" />
          </linearGradient>
          <pattern
            id="dots"
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r=".9" fill="#377fff" />
          </pattern>
          <linearGradient id="fade" x2="0" y2="1">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".5" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="veil">
            <rect width="1500" height="620" fill="url(#fade)" />
          </mask>
        </defs>
        <rect
          width="1500"
          height="620"
          fill="url(#dots)"
          opacity=".28"
          mask="url(#veil)"
        />
        <g stroke="url(#ink)" fill="none" strokeWidth="1.1">
          {Array.from({ length: 84 }, (_, i) => {
            const t = i / 83;
            return (
              <path
                key={i}
                opacity={0.23 + 0.4 * Math.sin(t * Math.PI)}
                d={`M-60 ${105 + t * 310} C${144 + t * 130} ${80 + t * 355} ${184 + t * 40} ${528 - t * 230} 520 ${430 + t * 94} S930 ${464 - t * 120} 1090 ${380 + t * 95} S${1375 - t * 90} ${86 + t * 340} 1560 ${123 + t * 235}`}
              />
            );
          })}
        </g>
        <g stroke="url(#ink)" fill="none" strokeWidth=".85" opacity=".36">
          {Array.from({ length: 46 }, (_, i) => (
            <path
              key={i}
              d={`M-10 ${248 + i * 4} Q140 ${400 - i * 4} 342 ${363 + i * 4} T970 435 Q1260 ${490 - i * 6} 1510 ${208 + i * 5}`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
const features = [
  [
    "Strategy Library",
    "Compare MT5 and NinjaTrader 8 results. Check the rules and see which trades the export includes.",
  ],
  [
    "AI Builder",
    "Start with your own idea or edit an existing strategy. Save the rules and request a review when AI is connected.",
  ],
  [
    "Research",
    "Write down what would change your mind. Keep that test beside the exact strategy you studied.",
  ],
  [
    "Portfolio",
    "Check the sizing for each prop firm stage and keep a record of the setups you deploy.",
  ],
];
function Nav() {
  const [open, toggle] = useState(false),
    [mobile, menu] = useState(false);
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          toggle(false);
          menu(false);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          toggle(false);
          menu(false);
        }
      }}
    >
      <Brand />
      <nav
        className={mobile ? "mobile" : ""}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            toggle(false);
            menu(false);
          }
        }}
      >
        <div className="drop">
          <button onClick={() => toggle(!open)} aria-expanded={open}>
            Platform <I n="chevron-down" s={15} />
          </button>
          {open && (
            <div className="popover">
              <a href="#features">
                <I n="panel-left" />
                Features
              </a>
              {pages.map((p, i) => (
                <a key={p} href={url(i)}>
                  <I n={marks[i]} />
                  {p}
                </a>
              ))}
            </div>
          )}
        </div>
        <a href={url(1)}>Strategies</a>
        <a href={url(3)}>Research</a>
        <a href={url(4)}>Portfolio</a>
      </nav>
      <a className="btn dark" href={url(0)}>
        Open workspace <I n="arrow-up-right" s={17} />
      </a>
      <button
        className="mobileBtn"
        aria-label="Menu"
        onClick={() => menu(!mobile)}
      >
        <I n={mobile ? "x" : "menu"} />
      </button>
    </header>
  );
}
function Side({ page, preview }: { page: number; preview: boolean }) {
  return (
    <aside>
      <div className="asideHead">
        <Brand />
        <a
          href={preview ? url(0) : "#home"}
          title={preview ? "Open workspace" : "Back to home"}
        >
          <I n={preview ? "panel-left" : "arrow-left"} />
        </a>
      </div>
      {pages.map((p, i) => (
        <div key={p}>
          {(i === 0 || i === 4) && (
            <small>{i ? "Portfolio" : "Workspace"}</small>
          )}
          <a title={p} className={page === i ? "active" : ""} href={url(i)}>
            <I n={marks[i]} />
            <span>{p}</span>
          </a>
        </div>
      ))}
      <a className="back" href="#home">
        <I n="arrow-left" />
        <span>Back to home</span>
      </a>
    </aside>
  );
}
export default function Edge({ initial }: { initial: Point[] }) {
  const [hash, set] = useState("");
  const [choice, choose] = useState(6);
  useEffect(() => {
    function route() {
      set(location.hash);
      if (location.hash === "#features")
        requestAnimationFrame(() =>
          document
            .getElementById("features")
            ?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            }),
        );
      else window.scrollTo({ top: 0, behavior: "instant" });
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  const [slug, arg] = hash.split("/");
  const page = pages.findIndex((_, i) => url(i) === slug);
  const preview = page < 0;
  const id = strategies[+arg] ? +arg : choice;
  useEffect(() => {
    if (!preview) return;
    const o = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("shown");
      }),
    );
    document.querySelectorAll(".reveal").forEach((e) => o.observe(e));
    return () => o.disconnect();
  }, [preview]);
  const workspace = (
    <div className={"shell " + (preview ? "preview" : "full")}>
      <Side page={preview ? 0 : page} preview={preview} />
      <main>
        {preview || page === 0 ? (
          <Overview
            key={id}
            initial={initial}
            id={id}
            preview={preview}
            select={(v) => {
              choose(v);
              if (!preview) location.hash = url(0, v);
            }}
          />
        ) : page === 1 ? (
          <Library />
        ) : page < 4 ? (
          <Notebook
            key={hash}
            builder={page === 2}
            start={strategies[+arg] ? +arg : -1}
          />
        ) : (
          <Portfolio key={hash} page={page} />
        )}
      </main>
    </div>
  );
  return (
    <div className="edge">
      {!preview ? (
        workspace
      ) : (
        <>
          <div className="landing">
            <Waves />
            <Nav />
            <section className="hero">
              <h1>
                The operating system
                <br />
                for <em>systematic trading.</em>
              </h1>
              <p>
                Build strategies, analyze backtests, and manage your trading
                <br className="wide" /> portfolio in one research workspace.
              </p>
              <div className="actions">
                <a className="btn blue" href={url(0, id)}>
                  Open workspace <I n="arrow-right" s={19} />
                </a>
                <a href={url(1)} className="btn">
                  <I n="layers" />
                  Explore strategies
                </a>
              </div>
            </section>
            <div className="frame">{workspace}</div>
          </div>
          <section id="features" className="features reveal">
            <small>Inside EdgeOS</small>
            <h2>From a trading idea to a book.</h2>
            <div>
              {features.map(([name, text], i) => (
                <a key={name} href={url(i + 1)}>
                  <I n={marks[i + 1]} s={26} />
                  <h3>
                    {name}
                    <I n="arrow-up-right" />
                  </h3>
                  <p>{text}</p>
                </a>
              ))}
            </div>
          </section>
          <footer>
            <Brand />
            <span>Historical results don’t predict future returns.</span>
            <Source href={repo}>View sources</Source>
          </footer>
        </>
      )}
    </div>
  );
}
