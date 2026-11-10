import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, rm, utimes, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";

import {
  buildSnapshot,
  formatSnapshot,
} from "../plugins/edgeos-continuity/snapshot.mjs";

const exec = promisify(execFile);
const approvedTemp = join(
  process.env.LOCALAPPDATA ?? "C:/Users/Administrator/AppData/Local",
  "Temp",
  "opencode",
);

async function git(cwd, ...args) {
  return exec("git", args, { cwd, encoding: "utf8" });
}

async function fixture() {
  await mkdir(approvedTemp, { recursive: true });
  const root = await mkdtemp(join(approvedTemp, "edgeos-continuity-"));
  await git(root, "init", "-b", "main");
  await git(root, "config", "user.email", "continuity@example.invalid");
  await git(root, "config", "user.name", "Continuity Test");
  await mkdir(join(root, "docs"), { recursive: true });
  await mkdir(join(root, "js"), { recursive: true });
  await writeFile(
    join(root, "docs", "PROJECT-STATE.md"),
    "Current gate: Test gate\nNext authorized action: Test next\n",
  );
  await writeFile(join(root, "js", "app.js"), "export const value = 1;\n");
  await git(root, "add", ".");
  await git(root, "commit", "-m", "fixture");
  return root;
}

async function withFixture(run) {
  const root = await fixture();
  try {
    await run(root);
  } finally {
    await rm(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
  }
}

test("reports Git and untracked state without reading file contents", async () => {
  await withFixture(async (root) => {
    await writeFile(join(root, "private-note.txt"), "must-not-appear");

    const snapshot = await buildSnapshot({ root, maxChangedPaths: 10 });
    const formatted = formatSnapshot(snapshot);

    assert.equal(snapshot.branch, "main");
    assert.match(snapshot.head, /^[0-9a-f]{40}$/);
    assert.equal(snapshot.currentGate, "Test gate");
    assert.equal(snapshot.nextAction, "Test next");
    assert.deepEqual(snapshot.changedPaths, ["private-note.txt"]);
    assert.equal(snapshot.omittedChangedPaths, 0);
    assert.doesNotMatch(formatted, /must-not-appear/);
    assert.match(formatted, /<edgeos-live-state/);
  });
});

test("bounds changed paths and reports the omitted count", async () => {
  await withFixture(async (root) => {
    for (const name of ["a.txt", "b.txt", "c.txt"]) {
      await writeFile(join(root, name), name);
    }

    const snapshot = await buildSnapshot({ root, maxChangedPaths: 2 });

    assert.deepEqual(snapshot.changedPaths, ["a.txt", "b.txt"]);
    assert.equal(snapshot.omittedChangedPaths, 1);
  });
});

test("marks a missing or older graph stale and counts graph records", async () => {
  await withFixture(async (root) => {
    assert.equal((await buildSnapshot({ root })).graph.stale, true);

    await mkdir(join(root, "graphify-out"), { recursive: true });
    const graph = join(root, "graphify-out", "graph.json");
    await writeFile(
      graph,
      JSON.stringify({ nodes: [{ id: "a" }], links: [{ source: "a", target: "a" }] }),
    );
    await utimes(graph, new Date(0), new Date(0));

    const snapshot = await buildSnapshot({ root });

    assert.equal(snapshot.graph.present, true);
    assert.equal(snapshot.graph.nodes, 1);
    assert.equal(snapshot.graph.edges, 1);
    assert.equal(snapshot.graph.stale, true);
  });
});

test("accepts a graph newer than tracked code", async () => {
  await withFixture(async (root) => {
    await mkdir(join(root, "graphify-out"), { recursive: true });
    const code = join(root, "js", "app.js");
    const graph = join(root, "graphify-out", "graph.json");
    const old = new Date(Date.now() - 60_000);
    const fresh = new Date();
    await utimes(code, old, old);
    await writeFile(graph, JSON.stringify({ nodes: [{ id: "a" }], edges: [] }));
    await utimes(graph, fresh, fresh);

    const snapshot = await buildSnapshot({ root });

    assert.equal(snapshot.graph.stale, false);
  });
});

test("uses the successful health record as the refresh marker", async () => {
  await withFixture(async (root) => {
    await mkdir(join(root, "graphify-out"), { recursive: true });
    const code = join(root, "js", "app.js");
    const graph = join(root, "graphify-out", "graph.json");
    const health = join(root, "graphify-out", "health.json");
    const old = new Date(Date.now() - 120_000);
    const middle = new Date(Date.now() - 60_000);
    const fresh = new Date();
    await writeFile(graph, JSON.stringify({ nodes: [{ id: "a" }], edges: [] }));
    await writeFile(health, JSON.stringify({ summary: {} }));
    await utimes(graph, old, old);
    await utimes(code, middle, middle);
    await utimes(health, fresh, fresh);

    const snapshot = await buildSnapshot({ root });

    assert.equal(snapshot.graph.stale, false);
  });
});

test("surfaces malformed graph state without throwing", async () => {
  await withFixture(async (root) => {
    await mkdir(join(root, "graphify-out"), { recursive: true });
    await writeFile(join(root, "graphify-out", "graph.json"), "not json");

    const snapshot = await buildSnapshot({ root });

    assert.equal(snapshot.graph.stale, true);
    assert.ok(snapshot.warnings.some((warning) => warning.includes("Graphify")));
  });
});

test("surfaces persisted Graphify health warnings", async () => {
  await withFixture(async (root) => {
    await mkdir(join(root, "graphify-out"), { recursive: true });
    await writeFile(
      join(root, "graphify-out", "graph.json"),
      JSON.stringify({ nodes: [{ id: "a" }], edges: [] }),
    );
    await writeFile(
      join(root, "graphify-out", "health.json"),
      JSON.stringify({
        summary: {
          self_loop_edges: 2,
          directed_same_endpoint_collapsed_edges: 47,
          missing_endpoint_edges: 0,
          dangling_endpoint_edges: 0,
        },
      }),
    );

    const snapshot = await buildSnapshot({ root });

    assert.ok(
      snapshot.warnings.some((warning) =>
        warning.includes("2 self-loops; 47 directed same-endpoint collapses"),
      ),
    );
  });
});
