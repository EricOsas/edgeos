import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const DEFAULT_MAX_PATHS = 80;

async function git(root, args) {
  const { stdout } = await exec("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 1024 * 1024,
    windowsHide: true,
  });
  return stdout.trimEnd();
}

function stateValue(text, key) {
  const line = text
    .split(/\r?\n/)
    .find((candidate) => candidate.startsWith(`${key}:`));
  return line ? line.slice(key.length + 1).trim() : "Not recorded";
}

function statusPath(line) {
  const value = line.slice(3).trim();
  return value.includes(" -> ") ? value.split(" -> ").at(-1) : value;
}

async function newestTrackedCodeMtime(root) {
  const output = await git(root, [
    "ls-files",
    "-z",
    "--",
    "index.html",
    "js",
    "plugins",
    "scripts",
    "tests",
  ]);
  const paths = output.split("\0").filter(Boolean);
  const times = await Promise.all(
    paths.map(async (path) => {
      try {
        return (await stat(join(root, path))).mtimeMs;
      } catch {
        return 0;
      }
    }),
  );
  return Math.max(0, ...times);
}

async function graphState(root, graphFile, warnings) {
  const path = join(root, graphFile);
  try {
    const [fileStat, sourceMtime, text] = await Promise.all([
      stat(path),
      newestTrackedCodeMtime(root),
      readFile(path, "utf8"),
    ]);
    const graph = JSON.parse(text);
    const nodes = Array.isArray(graph.nodes) ? graph.nodes.length : 0;
    const relationships = Array.isArray(graph.links)
      ? graph.links
      : Array.isArray(graph.edges)
        ? graph.edges
        : [];
    let refreshMtime = fileStat.mtimeMs;
    try {
      const healthPath = join(dirname(path), "health.json");
      const [healthText, healthStat] = await Promise.all([
        readFile(healthPath, "utf8"),
        stat(healthPath),
      ]);
      const health = JSON.parse(healthText);
      refreshMtime = Math.max(refreshMtime, healthStat.mtimeMs);
      const summary = health.summary ?? {};
      const selfLoops = Number(summary.self_loop_edges ?? 0);
      const collapsed = Number(summary.directed_same_endpoint_collapsed_edges ?? 0);
      const missing = Number(summary.missing_endpoint_edges ?? 0);
      const dangling = Number(summary.dangling_endpoint_edges ?? 0);
      if (selfLoops || collapsed) {
        warnings.push(
          `Graphify health: ${selfLoops} self-loops; ${collapsed} directed same-endpoint collapses.`,
        );
      }
      if (missing || dangling) {
        warnings.push(
          `Graphify health is invalid: ${missing} missing-endpoint edges; ${dangling} dangling-endpoint edges.`,
        );
      }
    } catch (error) {
      if (error?.code !== "ENOENT") {
        warnings.push(
          `Graphify health record is unreadable: ${error instanceof Error ? error.message : "unknown error"}`,
        );
      }
    }
    if (nodes === 0) warnings.push("Graphify graph has no nodes.");
    return {
      present: true,
      stale: nodes === 0 || refreshMtime < sourceMtime,
      nodes,
      edges: relationships.length,
      modifiedAt: new Date(refreshMtime).toISOString(),
    };
  } catch (error) {
    if (error?.code !== "ENOENT") {
      warnings.push(
        `Graphify graph is unreadable: ${error instanceof Error ? error.message : "unknown error"}`,
      );
    }
    return {
      present: false,
      stale: true,
      nodes: 0,
      edges: 0,
      modifiedAt: null,
    };
  }
}

export async function buildSnapshot({
  root,
  stateFile = "docs/PROJECT-STATE.md",
  graphFile = "graphify-out/graph.json",
  maxChangedPaths = DEFAULT_MAX_PATHS,
} = {}) {
  if (!root) throw new Error("EdgeOS continuity snapshot requires a project root.");
  const limit = Number.isInteger(maxChangedPaths) && maxChangedPaths > 0
    ? maxChangedPaths
    : DEFAULT_MAX_PATHS;
  const warnings = [];

  const [branch, head, latestCommit, porcelain] = await Promise.all([
    git(root, ["rev-parse", "--abbrev-ref", "HEAD"]),
    git(root, ["rev-parse", "HEAD"]),
    git(root, ["log", "-1", "--format=%h%x09%ad%x09%s", "--date=iso-strict"]),
    git(root, ["status", "--porcelain=v1", "-uall"]),
  ]);

  const allChangedPaths = porcelain
    .split(/\r?\n/)
    .filter(Boolean)
    .map(statusPath)
    .sort((left, right) => left.localeCompare(right));

  let stateText = "";
  let stateHash = null;
  let stateModifiedAt = null;
  try {
    const statePath = join(root, stateFile);
    const [text, fileStat] = await Promise.all([
      readFile(statePath, "utf8"),
      stat(statePath),
    ]);
    stateText = text;
    stateHash = createHash("sha256").update(text).digest("hex");
    stateModifiedAt = fileStat.mtime.toISOString();
  } catch (error) {
    warnings.push(
      `Project state is unavailable: ${error instanceof Error ? error.message : "unknown error"}`,
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    root,
    branch,
    head,
    latestCommit,
    changedPaths: allChangedPaths.slice(0, limit),
    omittedChangedPaths: Math.max(0, allChangedPaths.length - limit),
    stateFile,
    stateHash,
    stateModifiedAt,
    currentGate: stateValue(stateText, "Current gate"),
    nextAction: stateValue(stateText, "Next authorized action"),
    graph: await graphState(root, graphFile, warnings),
    warnings,
  };
}

function escapeText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function formatSnapshot(snapshot) {
  const paths = snapshot.changedPaths.length
    ? snapshot.changedPaths.map((path) => `- ${escapeText(path)}`)
    : ["- Working tree clean"];
  if (snapshot.omittedChangedPaths) {
    paths.push(`- … ${snapshot.omittedChangedPaths} additional paths omitted`);
  }
  const warnings = snapshot.warnings.length
    ? snapshot.warnings.map((warning) => `- ${escapeText(warning)}`)
    : ["- None"];

  return [
    `<edgeos-live-state generated-at="${escapeText(snapshot.generatedAt)}">`,
    "Outcome",
    `- Branch ${escapeText(snapshot.branch)} at ${escapeText(snapshot.head)}`,
    `- Latest commit: ${escapeText(snapshot.latestCommit)}`,
    "Files",
    ...paths,
    "Verification",
    `- State ledger SHA-256: ${escapeText(snapshot.stateHash ?? "unavailable")}`,
    `- Graphify: ${snapshot.graph.nodes} nodes / ${snapshot.graph.edges} edges; ${snapshot.graph.stale ? "stale" : "current"}`,
    "Blocker / uncertainty",
    ...warnings,
    "Next gate",
    `- Current gate: ${escapeText(snapshot.currentGate)}`,
    `- Next authorized action: ${escapeText(snapshot.nextAction)}`,
    "</edgeos-live-state>",
  ].join("\n");
}
