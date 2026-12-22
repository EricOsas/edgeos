import Link from "next/link";
import { listStrategies } from "@/lib/queries";
import { BuilderForm } from "@/components/builder/builder-form";
import { EvidenceTag, SectionHeading } from "@/components/ui/kit";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Builder",
  description: "Turn a trading hypothesis into a structured research case.",
};

const STEPS = [
  {
    n: "01",
    title: "State the idea as a claim",
    body: "Write what you expect to be true about the market, in one sentence. “The first 15 minutes after the cash open contain enough directional information to cover costs” is a claim. “A profitable opening strategy” is not.",
  },
  {
    n: "02",
    title: "Say what would prove you wrong",
    body: "A falsification criterion you can measure against a recorded result: a profit factor below 1.2 over the sample, or a drawdown deeper than you could hold. If you cannot state it, you are not ready to test.",
  },
  {
    n: "03",
    title: "Attach an exact implementation",
    body: "Link the case to a strategy in the library and, where there is one, to a specific platform implementation. The case then inherits that implementation's provenance instead of floating free.",
  },
  {
    n: "04",
    title: "Record the result and the limits",
    body: "When the evidence comes back, write the conclusion and what it does not cover: sample period, instrument, data source, anything that would change the answer.",
  },
];

export default async function BuilderPage() {
  const strategies = await listStrategies();

  const options = strategies.flatMap((s) =>
    s.implementations.map((i) => ({
      key: i.key,
      slug: s.slug,
      label: `${s.name} · ${i.platform}${i.variantLabel ? ` · ${i.variantLabel}` : ""} · ${i.instrument}`,
      hasRows: i.tradesAvailable,
    })),
  );

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Builder</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            A structured way to write a strategy idea down before you test it. The output is a
            research case with a thesis, a falsification criterion and an exact link into the
            library — not a chat log.
          </p>
        </div>
        <EvidenceTag kind="user" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="panel px-4 py-4 sm:px-5">
          <SectionHeading
            title="New research case"
            description="Everything here is stored as your record. Nothing is sent anywhere."
          />
          <div className="mt-4">
            <BuilderForm strategies={options} />
          </div>
        </section>

        <div className="space-y-5">
          <section className="panel px-4 py-4 sm:px-5">
            <SectionHeading
              title="What makes a case testable"
              description="Four things EdgeOS asks for, and why."
            />
            <ol className="mt-4 space-y-4">
              {STEPS.map((step) => (
                <li key={step.n} className="flex gap-3.5">
                  <span className="font-mono text-[11px] text-faint">{step.n}</span>
                  <div>
                    <div className="text-sm font-medium">{step.title}</div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="panel px-4 py-4 sm:px-5">
            <SectionHeading
              title="AI assistance"
              description="Where a model helps, and where it is not allowed to operate."
            />
            <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-muted">
              <p>
                A model can help you sharpen a thesis, find the weak part of a falsification
                criterion, or explain a recorded result in plain language. It cannot supply the
                result: every figure in this workspace comes from a stored export.
              </p>
              <div className="rounded-md border border-line bg-surface-2 px-3 py-2.5">
                <div className="label mb-1">Provider status</div>
                <p className="text-[12.5px]">
                  No AI provider is configured in this deployment. The builder therefore runs
                  entirely on deterministic rules. To enable assisted drafting, set{" "}
                  <span className="font-mono">AI_PROVIDER</span> and{" "}
                  <span className="font-mono">AI_API_KEY</span> in the server environment; the
                  client never sees a key.
                </p>
              </div>
              <p className="text-[12.5px] text-faint">
                EdgeOS monitors and records. It does not place orders, and no screen in this
                workspace can send one.
              </p>
            </div>
          </section>

          <section className="panel px-4 py-4 sm:px-5">
            <SectionHeading title="Already written" description="Cases waiting for a conclusion." />
            <Link href="/workspace/research" className="mt-3 inline-block text-sm link">
              Open the research workspace →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
