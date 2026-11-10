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

const continuity = read("docs/CONTEXT-CONTINUITY.md");
for (const phrase of [
  "ctx_resume",
  "ctx_search",
  "Azure cross-resource recovery",
  "Caveman response contract",
  "design-taste-frontend",
  "ui-ux-pro-max",
  "Raw account data",
]) {
  assert.ok(continuity.includes(phrase), `missing protocol phrase: ${phrase}`);
}

const config = JSON.parse(read("opencode.json"));
assert.equal(config.$schema, "https://opencode.ai/config.json");
assert.deepEqual(config.instructions, [
  "docs/PROJECT-STATE.md",
  "docs/CONTEXT-CONTINUITY.md",
  "docs/research/ROBOQUANT-EDGEOS-ADAPTATION-PLAN-2026-11-10.md",
]);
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

console.log("Context tracked-contract check passed.");
