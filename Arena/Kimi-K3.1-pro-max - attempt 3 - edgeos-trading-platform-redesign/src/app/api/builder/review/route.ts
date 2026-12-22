type ReviewRequest = { hypothesis?: string; falsification?: string; entry?: string; exit?: string; risk?: string; instrument?: string; timeframe?: string };
export async function POST(request: Request) {
  const body = await request.json() as ReviewRequest;
  const checks = [
    { label: "Testable hypothesis", pass: Boolean(body.hypothesis && body.hypothesis.trim().length >= 45 && /(when|after|if|because|during)/i.test(body.hypothesis)), advice: "Name the market condition, the expected behavior and when it should occur." },
    { label: "Falsification criterion", pass: Boolean(body.falsification && /(reject|fail|increase|decrease|worse|below|above|sample|drawdown|expectancy)/i.test(body.falsification)), advice: "State the observed result that would make you reject or revise the idea." },
    { label: "Unambiguous entry", pass: Boolean(body.entry && body.entry.trim().length >= 25 && /(close|break|cross|above|below|minute|bar|session)/i.test(body.entry)), advice: "Use completed bars, exact session times and a measurable trigger." },
    { label: "Exit and invalidation", pass: Boolean(body.exit && body.exit.trim().length >= 20 && /(stop|target|exit|time|session|trail)/i.test(body.exit)), advice: "Record protective, profit-taking and time exits separately." },
    { label: "Risk can be reproduced", pass: Boolean(body.risk && /(\d|fixed|percent|%|contract|lot)/i.test(body.risk)), advice: "Add sizing, cost assumptions and the maximum permitted exposure." },
    { label: "Instrument and timeframe fixed", pass: Boolean(body.instrument && body.timeframe), advice: "Keep the data source, instrument identity and bar timeframe explicit." },
  ];
  const score = Math.round(checks.filter((check) => check.pass).length / checks.length * 100);
  return Response.json({ mode: "deterministic", score, checks, summary: score === 100 ? "The specification is ready to save as a research case. No performance claim has been made." : "The draft needs more detail before a reproducible backtest can be specified.", disclaimer: "This is a rule-based completeness review, not an AI profitability assessment or a backtest." });
}
