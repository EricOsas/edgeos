import { systems, type System } from "./Performance";

// Local term-frequency / inverse-document-frequency retrieval. Only source rules are returned.
const terms = (text: string) =>
  text
    .toLowerCase()
    .replace(/nasdaq|ustec/g, "nq")
    .replace(/xauusd/g, "gold")
    .replace(/\borb\b/g, "opening range breakout")
    .match(/[a-z0-9]{2,}/g)
    ?.filter(
      (t) =>
        ![
          "the",
          "and",
          "for",
          "with",
          "want",
          "strategy",
          "trade",
          "trading",
          "from",
          "this",
          "into",
          "using",
          "that",
          "only",
          "when",
        ].includes(t),
    ) || [];
const documents = systems
  .filter((s) => s.rules.length)
  .map((s) => ({
    s,
    tokens: terms(
      `${s.p} ${s.market} ${s.name} ${s.name} ${s.summary} ${s.rules.join(" ")}`,
    ),
  }));
export default function Matcher({
  idea,
  load,
}: {
  idea: string;
  load: (s: System) => void;
}) {
  const q = Array.from(new Set(terms(idea))).slice(0, 40);
  if (!q.length) return null;
  const weights = q.map((t) =>
    Math.log(
      (documents.length + 1) /
        (1 + documents.filter((d) => d.tokens.includes(t)).length),
    ),
  );
  const matches = documents
    .map(({ s, tokens }) => ({
      s,
      score: q.reduce(
        (sum, t, j) =>
          sum + weights[j] * Math.log(1 + tokens.filter((v) => v === t).length),
        0,
      ),
    }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  return (
    <div>
      <p>
        {matches.length
          ? "Local matches · Load published rules"
          : "No profile matches yet. Try an instrument or setup."}
      </p>
      {matches.map(({ s }) => (
        <button
          className="blue stat"
          style={{
            display: "block",
            width: "100%",
            textAlign: "left",
            textTransform: "none",
          }}
          key={s.p + s.name}
          onClick={() => load(s)}
        >
          {s.name} · {s.p} →
        </button>
      ))}
    </div>
  );
}
