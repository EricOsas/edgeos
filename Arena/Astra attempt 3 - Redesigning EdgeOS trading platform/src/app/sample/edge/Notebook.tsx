import { useEffect, useState } from "react";
import { I, Selector, strategies, url, saveFile, money } from "./ui";
export function useRecords<T extends { key: string }>(type: string) {
  const storage = "edge:v1:" + type;
  const [rows, set] = useState<T[]>([]),
    [status, msg] = useState("");
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem(storage) || "[]"));
    } catch {
      msg("Browser storage is unavailable. Export a copy instead.");
    }
  }, [storage]);
  function update(item: T, remove = false) {
    try {
      const current: T[] = JSON.parse(localStorage.getItem(storage) || "[]");
      const next = current.filter((x) => x.key !== item.key);
      if (!remove) next.unshift(item);
      localStorage.setItem(storage, JSON.stringify(next));
      set(next);
      msg(remove ? "Deleted." : "Saved in this browser.");
      return true;
    } catch {
      msg("Save failed. Export a copy before leaving.");
      return false;
    }
  }
  return { rows, status, msg, update };
}
function blank(id: number, builder: boolean) {
  const s = strategies[id];
  return {
    key: "",
    id,
    title: s ? `${s.name} · ${s.platform}${builder ? " copy" : ""}` : "",
    thesis: s?.profile.thesis || "",
    rules: builder && s ? s.profile.rules.join("\n") : "",
    params:
      builder && s
        ? s.profile.parameters.map((p) => `${p.name}: ${p.value}`).join("\n")
        : "",
    test: "",
    notes: "",
    review: "",
    saved: "",
  };
}
export default function Notebook({
  builder,
  start,
}: {
  builder: boolean;
  start: number;
}) {
  const [online, connect] = useState(false);
  useEffect(() => {
    fetch("/sample/edge/evidence?status")
      .then((r) => r.json())
      .then((x) => connect(x.available === true))
      .catch(() => connect(false));
  }, []);
  const init = builder ? start : start < 0 ? 6 : start;
  const [d, change] = useState(blank(init, builder)),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const { rows, status, msg, update } = useRecords<typeof d>(
    builder ? "drafts" : "cases",
  );
  const s = strategies[d.id];
  function open(x: typeof d) {
    change(x);
    msg("");
    warn("");
  }
  function save(copy = false) {
    if (!d.title.trim() || !d.thesis.trim() || (!builder && !d.test.trim()))
      return msg(
        "Enter a title and thesis" +
          (builder ? "." : " and a rejection criterion."),
      );
    const item = {
      ...d,
      saved: new Date().toISOString(),
      key: copy || !d.key ? crypto.randomUUID() : d.key,
    };
    if (update(item)) change(item);
  }
  async function review() {
    wait(true);
    warn("");
    try {
      const r = await fetch("/sample/edge/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: d.id,
          draft: JSON.stringify({ ...d, review: "" }),
        }),
      });
      const text = await r.text();
      if (!r.ok) warn(text);
      else change({ ...d, review: text });
    } catch {
      warn("Could not reach the review service.");
    } finally {
      wait(false);
    }
  }
  const fields = builder
    ? (["title", "thesis", "rules", "params", "test", "notes"] as const)
    : (["title", "thesis", "test", "notes"] as const);
  return (
    <>
      <div className="row head">
        <h2>{builder ? "AI Builder" : "Research"}</h2>
        <div className="spacer" />
        <button
          disabled={busy}
          className="btn"
          onClick={() => open(blank(builder ? -1 : 6, builder))}
        >
          <I n="plus" />
          New {builder ? "draft" : "case"}
        </button>
      </div>
      <div className="split">
        <section className="panel form">
          <fieldset disabled={busy}>
            <div className="row wrap">
              <h3>{builder ? "Strategy draft" : "Research case"}</h3>
              <Selector
                id={d.id}
                blank={builder}
                select={(id) => {
                  if (!d.key && !d.title && !d.thesis) open(blank(id, builder));
                  else if (
                    confirm(
                      "Start a fresh record for this strategy? Save your edits first.",
                    )
                  )
                    open(blank(id, builder));
                }}
              />
            </div>
            <p>
              {builder
                ? "Edits apply to your copy only. You’ll need a new backtest to measure their effect."
                : "Describe the idea and what would make you reject it."}
            </p>
            {fields.map((k) => (
              <label key={k}>
                {
                  {
                    title: "Title",
                    thesis: "Thesis",
                    rules: "Entry, exit and risk rules",
                    params: "Parameters",
                    test: "What would disprove the thesis?",
                    notes: "Notes",
                  }[k]
                }
                {k === "title" ? (
                  <input
                    value={d[k]}
                    onChange={(e) => open({ ...d, [k]: e.target.value })}
                  />
                ) : (
                  <textarea
                    rows={k === "params" || k === "rules" ? 5 : 3}
                    value={d[k]}
                    onChange={(e) => open({ ...d, [k]: e.target.value })}
                  />
                )}
              </label>
            ))}
            <div className="actions">
              <button className="btn blue" onClick={() => save()}>
                Save {builder ? "draft" : "case"}
              </button>
              {d.key && (
                <button className="btn" onClick={() => save(true)}>
                  Save revision
                </button>
              )}
              <button
                className="btn"
                onClick={() => saveFile(d.title || "EdgeOS", d)}
              >
                <I n="download" />
                Export
              </button>
              {d.key && (
                <button
                  aria-label="Delete"
                  onClick={() => {
                    if (confirm("Delete this record?") && update(d, true))
                      change(blank(init, builder));
                  }}
                >
                  <I n="trash-2" />
                </button>
              )}
            </div>
            <p role="status">{status}</p>
          </fieldset>
        </section>
        <div className="stack">
          <section className="panel">
            <h3>Saved {builder ? "drafts" : "cases"}</h3>
            <p>Stored in this browser only.</p>
            {rows.map((x) => (
              <button
                key={x.key}
                disabled={busy}
                className="listItem"
                onClick={() => open(x)}
              >
                {x.title}
                <small>{new Date(x.saved).toLocaleString()}</small>
              </button>
            ))}
          </section>
          {s && (
            <section className="panel">
              <small>Original backtest</small>
              <h3>
                {s.name} · {s.platform}
              </h3>
              <p>{s.profile.parameter_note}</p>
              <p>
                Net P&L: {money(s.total_net_pnl_usd)}
                <br />
                Drawdown: {money(s.max_drawdown_usd)}
              </p>
              <a className="textlink" href={url(0, s.id)}>
                Inspect results <I n="arrow-right" />
              </a>
            </section>
          )}
          <section className="panel">
            <h3>AI review</h3>
            {online ? (
              <>
                <p>
                  This sends your draft and reference strategy to OpenAI for
                  feedback on the rules and test design.
                </p>
                <button
                  className="btn"
                  disabled={busy || !d.thesis.trim()}
                  onClick={review}
                >
                  <I n="sparkles" />
                  {busy ? "Reviewing…" : "Review thesis"}
                </button>
              </>
            ) : (
              <>
                <p>
                  AI review is offline. You can still edit the rules and export
                  a review request. The server needs an OpenAI API key for
                  in-app review.
                </p>
                <button
                  className="btn"
                  onClick={() =>
                    saveFile("Review request", {
                      request:
                        "Review the strategy rules for ambiguity and propose a falsification test. Do not invent performance or give trading advice.",
                      draft: d,
                      reference: s,
                    })
                  }
                >
                  Export review request
                </button>
              </>
            )}
            <p role="status">{error}</p>
            {d.review && <p style={{ whiteSpace: "pre-line" }}>{d.review}</p>}
          </section>
        </div>
      </div>
    </>
  );
}
