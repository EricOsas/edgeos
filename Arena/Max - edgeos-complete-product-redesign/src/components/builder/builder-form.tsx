"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

type Option = { key: string; slug: string; label: string; hasRows: boolean };

const HINTS = {
  thesis: "What do you expect to be true, and what mechanism makes it true?",
  falsification: "Which recorded result would make you drop the idea?",
};

export function BuilderForm({ strategies }: { strategies: Option[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [thesis, setThesis] = useState("");
  const [falsification, setFalsification] = useState("");
  const [impl, setImpl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          thesis,
          falsification,
          implementationKey: impl || undefined,
          strategySlug: impl ? strategies.find((s) => s.key === impl)?.slug : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong saving the case.");
        return;
      }
      router.push(`/workspace/research/${data.case.slug}`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Your text is still here.");
    } finally {
      setBusy(false);
    }
  };

  const ready = title.trim().length >= 3 && thesis.trim().length >= 10 && falsification.trim().length >= 10;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="builder-title" className="label">
          Working title
        </label>
        <input
          id="builder-title"
          className="field mt-1.5"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Opening drive survives a spread widening"
          maxLength={120}
        />
      </div>

      <div>
        <label htmlFor="builder-thesis" className="label">
          Thesis
        </label>
        <textarea
          id="builder-thesis"
          className="field mt-1.5"
          rows={4}
          value={thesis}
          onChange={(e) => setThesis(e.target.value)}
          placeholder={HINTS.thesis}
          maxLength={2000}
        />
        <div className="mt-1 flex justify-between text-[11.5px] text-faint">
          <span>At least 10 characters.</span>
          <span className="font-mono">{thesis.length}/2000</span>
        </div>
      </div>

      <div>
        <label htmlFor="builder-falsification" className="label">
          Falsification criterion
        </label>
        <textarea
          id="builder-falsification"
          className="field mt-1.5"
          rows={3}
          value={falsification}
          onChange={(e) => setFalsification(e.target.value)}
          placeholder={HINTS.falsification}
          maxLength={2000}
        />
        <div className="mt-1 flex justify-between text-[11.5px] text-faint">
          <span>At least 10 characters.</span>
          <span className="font-mono">{falsification.length}/2000</span>
        </div>
      </div>

      <div>
        <label htmlFor="builder-impl" className="label">
          Attach an implementation (optional)
        </label>
        <select
          id="builder-impl"
          className="field mt-1.5"
          value={impl}
          onChange={(e) => setImpl(e.target.value)}
        >
          <option value="">Not linked to a library strategy yet</option>
          {strategies.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
              {s.hasRows ? "" : " · no trade rows"}
            </option>
          ))}
        </select>
        <p className="mt-1 text-[11.5px] text-faint">
          Linking pulls that implementation's provenance into the case, so the result can be traced
          back to a source file and parser.
        </p>
      </div>

      {error ? (
        <div className="rounded-md border border-neg/40 bg-surface-2 px-3 py-2.5 text-[13px] text-neg" role="alert">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary" disabled={!ready || busy}>
          <Sparkles size={14} />
          {busy ? "Saving…" : "Create research case"}
        </button>
        <span className="text-[12.5px] text-faint">
          {ready ? "Ready to save." : "Fill in the title, thesis and falsification criterion."}
        </span>
      </div>
    </form>
  );
}
