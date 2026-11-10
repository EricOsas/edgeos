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

console.log("Context tracked-contract check passed.");
