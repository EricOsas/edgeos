import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");

const state = read("docs/PROJECT-STATE.md");
for (const key of [
  "Current authority:",
  "Current recorded release:",
  "Active issue:",
  "Current gate:",
  "Next authorized action:",
  "Last verified checkpoint:",
  "Explicitly unauthorized:",
]) {
  assert.ok(state.includes(key), `missing state key: ${key}`);
}
const bootstrap = "Continue EdgeOS. Reply exactly OK; do not call tools.";
assert.ok(state.includes(bootstrap), "state file must carry the proven bootstrap prompt");

const continuity = read("docs/CONTEXT-CONTINUITY.md");
for (const phrase of [
  "ctx_resume",
  "ctx_search",
  "ctx_purge",
  "Azure cross-resource recovery",
  "Caveman response contract",
  "design-taste-frontend",
  "ui-ux-pro-max",
  "Raw account data",
]) {
  assert.ok(continuity.includes(phrase), `missing protocol phrase: ${phrase}`);
}
assert.match(continuity, /Continue EdgeOS/);
assert.ok(continuity.includes(bootstrap), "protocol must carry the proven bootstrap prompt");
assert.doesNotMatch(continuity, /should need to say only: \*\*Resume EdgeOS/);
assert.doesNotMatch(continuity, /^> Resume EdgeOS/m);

const config = JSON.parse(read("opencode.json"));
assert.equal(config.$schema, "https://opencode.ai/config.json");
assert.deepEqual(config.instructions, [
  "docs/PROJECT-STATE.md",
  "docs/CONTEXT-CONTINUITY.md",
]);
assert.match(state, /ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10\.md/);
assert.deepEqual(config.plugins, [
  {
    package: "./plugins/edgeos-continuity",
    options: {
      stateFile: "docs/PROJECT-STATE.md",
      graphFile: "graphify-out/graph.json",
      maxChangedPaths: 80,
    },
  },
]);
assert.equal(
  config.commands?.["refresh-context"]?.description,
  "Refresh EdgeOS Git, issue, Context-mode and Graphify state without runtime changes",
);
assert.match(config.commands["refresh-context"].template, /ctx_resume/);
assert.match(config.commands["refresh-context"].template, /ctx_search/);
assert.match(config.commands["refresh-context"].template, /ctx_purge/);
for (const forbidden of ["providers", "mcp", "model"]) {
  assert.equal(forbidden in config, false, `project config must not define ${forbidden}`);
}

const plugin = read("plugins/edgeos-continuity/index.ts");
for (const phrase of [
  'id: "edgeos.context-continuity"',
  'ctx.session.hook("context"',
  'ctx.tool.hook("execute.after"',
  "event.system.push",
  "contextHook.dispose()",
  "toolHook.dispose()",
]) {
  assert.ok(plugin.includes(phrase), `missing plugin behavior: ${phrase}`);
}

const ignoreLines = read(".gitignore").split(/\r?\n/);
assert.ok(ignoreLines.includes("graphify-out/"), "graphify-out/ must be ignored");

const refreshGraph = read("scripts/refresh-graph.ps1");
for (const phrase of [
  "graphify extract . --code-only --no-cluster --out .",
  "graphify update . --no-cluster",
  "graphify diagnose multigraph --graph graphify-out/graph.json --json",
  "Copy-Item",
  "Move-Item",
  "[switch]$Check",
]) {
  assert.ok(refreshGraph.includes(phrase), `missing graph refresh behavior: ${phrase}`);
}
assert.match(refreshGraph, /\$nativeErrorPreference = \$ErrorActionPreference/);
assert.match(refreshGraph, /\$ErrorActionPreference = 'Continue'/);
assert.match(refreshGraph, /\$ErrorActionPreference = \$nativeErrorPreference/);
assert.match(refreshGraph, /PSObject\.Properties\.Name -contains 'links'/);
assert.match(refreshGraph, /PSObject\.Properties\.Name -contains 'edges'/);
assert.match(refreshGraph, /graphify-out\\health\.json/);
assert.match(refreshGraph, /missing_endpoint_edges/);
assert.match(refreshGraph, /dangling_endpoint_edges/);

const installHooks = read("scripts/install-context-hooks.ps1");
assert.match(installHooks, /core\.hooksPath/);
assert.match(installHooks, /\.githooks/);
assert.match(installHooks, /Refusing to replace/);
assert.doesNotMatch(installHooks, /--global/);

const postCommit = read(".githooks/post-commit");
assert.match(postCommit, /scripts\/refresh-graph\.ps1/);
assert.match(postCommit, /last known-good graph was restored/);
assert.match(postCommit, /exit 0/);

const workflow = read(".github/workflows/checks.yml");
for (const phrase of [
  "Check context continuity tooling",
  "node --check plugins/edgeos-continuity/snapshot.mjs",
  "node --experimental-strip-types --check plugins/edgeos-continuity/index.ts",
  "node --test tests/context-continuity.test.mjs",
  "node tests/context-config-check.mjs",
  "sh -n .githooks/post-commit",
  "scripts/refresh-graph.ps1",
]) {
  assert.ok(workflow.includes(phrase), `missing CI behavior: ${phrase}`);
}

const agents = read("AGENTS.md");
assert.match(agents, /docs\/PROJECT-STATE\.md/);
assert.match(agents, /docs\/CONTEXT-CONTINUITY\.md/);
assert.match(agents, /ctx_resume/);
assert.match(agents, /OpenCode — EdgeOS implementation agent/);

for (const path of [
  "docs/ROADMAP.md",
  "docs/BACKLOG.md",
  "docs/DECISIONS.md",
  "docs/ARCHITECTURE.md",
  "docs/INTEGRATIONS.md",
  "docs/PROJECT-INDEX.md",
  "docs/CHANGELOG.md",
]) {
  assert.match(read(path), /CTX-01|PROJECT-STATE|context continuity/i, `missing CTX-01 record: ${path}`);
}

for (const path of [
  "docs/PROJECT-STATE.md",
  "docs/ARCHITECTURE.md",
  "docs/INTEGRATIONS.md",
  "docs/PROJECT-INDEX.md",
  "docs/CHANGELOG.md",
]) {
  assert.doesNotMatch(
    read(path),
    /Context-mode[^\n]*\d+ sources\s*\/\s*\d+ chunks/i,
    `volatile Context-mode counts must not be canonicalized: ${path}`,
  );
}

console.log("Context tracked-contract check passed.");
