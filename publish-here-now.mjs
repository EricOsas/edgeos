#!/usr/bin/env node
// Publish reviewed runtime assets to the existing site. Credentials enter through environment only.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const BASE = "https://here.now";
const SITE_DIR = path.resolve(process.cwd());
const TARGET_SLUG = "keen-mango-7h4k";
const SITE_URL = `https://${TARGET_SLUG}.here.now/`;
const ENDPOINT = `${BASE}/api/v1/publish/${TARGET_SLUG}`;
const SLUG = process.argv[2] || TARGET_SLUG;
const API_KEY = process.env.HERENOW_API_KEY;
const BASE_VERSION_ID = process.env.HERENOW_BASE_VERSION_ID;
// Public asset allowlist. Default deny: a file is public only if it is listed here.
// Private account observations, exports, credentials and session data must never appear.
const CORE_FILES = ["index.html", "css/app.css", "css/design-tokens.css", "js/app.js", "js/attribution.js", "sw.js",
  "data/strategies.json", "data/strategy-trades.json", "data/strategy-profiles.json"];
// Assets an earlier release shipped by mistake. They may still appear in the live manifest as the
// baseline for this update, but are never part of a new release and must be gone after finalize.
const OBSOLETE_LIVE_FILES = ["data/accounts.json"];
const PRIVATE_PATTERNS = [
  /(^|\/)accounts?\.json$/i, /(^|\/)accounts?[-_.]/i, /(^|\/)private(\/|$)/i, /(^|\/)snapshots?(\/|$)/i,
  /(^|\/)exports?(\/|$)/i, /(^|\/)observations?(\/|$)/i, /(^|\/)\.env(\.|$)/i,
  /(^|\/)credentials?(\/|$|\.)/i, /(^|\/)secrets?(\/|$|\.)/i, /(^|\/)sessions?(\/|$|\.)/i,
  /(^|\/)tokens?(\/|$|\.)/i, /\.(sqlite|db|pem|key|p12|pfx)$/i
];
function privatePath(file) {
  return PRIVATE_PATTERNS.some(pattern => pattern.test(file));
}
for (const file of CORE_FILES) if (privatePath(file)) throw new Error(`Private data path must not be published: ${file}`);
for (const file of OBSOLETE_LIVE_FILES) {
  if (!privatePath(file) || CORE_FILES.includes(file)) throw new Error(`Obsolete live asset must be private and unpublished: ${file}`);
}

if (SLUG !== TARGET_SLUG) {
  console.error(`error: target slug must be ${TARGET_SLUG}, got ${SLUG}`);
  process.exit(1);
}
if (!API_KEY || !BASE_VERSION_ID) {
  console.error("error: publish requires HERENOW_API_KEY and verified HERENOW_BASE_VERSION_ID");
  process.exit(1);
}
if (process.env.HERENOW_PASSWORD) {
  console.error("error: release must preserve access; unset HERENOW_PASSWORD");
  process.exit(1);
}

function mime(file) {
  return { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".png": "image/png" }[path.extname(file)];
}

function collectFiles(dir) {
  const out = [];
  const directories = new Set(["css", "js", "data", "charts", "charts/MT5", "charts/NT8"]);
  function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      const rel = path.relative(dir, full).split(path.sep).join("/");
      if (privatePath(rel)) throw new Error(`Private data path must not be published: ${rel}`);
      if (entry.isSymbolicLink()) throw new Error(`Symbolic link is not an asset: ${rel}`);
      if (entry.isDirectory()) {
        if (!directories.has(rel)) throw new Error(`Unexpected asset directory: ${rel}`);
        walk(full);
      } else if (entry.isFile()) out.push(rel);
      else throw new Error(`Unexpected asset: ${rel}`);
    }
  }
  walk(dir);
  return out.sort();
}

function httpsUrl(value, label) {
  let url;
  try { url = new URL(value); } catch { throw new Error(`Invalid ${label} URL`); }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) throw new Error(`Invalid ${label} URL`);
  return url;
}

function siteManifest(site, required, complete = true) {
  if (site.slug !== TARGET_SLUG || site.siteUrl !== SITE_URL) throw new Error("Safety check failed: target slug or URL differs");
  if (!Array.isArray(site.manifest)) throw new Error("Invalid server manifest");
  const files = new Map();
  for (const file of site.manifest) {
    if (files.has(file.path) || !/^[a-f0-9]{64}$/.test(file.hash) ||
        !Number.isSafeInteger(file.size) || file.size < 0 || typeof file.contentType !== "string") {
      throw new Error("Invalid server manifest");
    }
    if (!required.has(file.path) && !OBSOLETE_LIVE_FILES.includes(file.path)) throw new Error("Invalid server manifest");
    files.set(file.path, file);
  }
  if (complete && files.size !== required.size) throw new Error("Incomplete server manifest");
  return files;
}

async function main() {
  const files = collectFiles(SITE_DIR);
  for (const file of CORE_FILES) if (!files.includes(file)) throw new Error(`Missing asset: ${file}`);
  const bytes = new Map(CORE_FILES.map(file => [file, fs.readFileSync(path.join(SITE_DIR, file))]));
  const data = JSON.parse(bytes.get("data/strategies.json").toString("utf8"));
  const strategies = Array.isArray(data) ? data : data.strategies;
  if (!Array.isArray(strategies) || !strategies.length) throw new Error("Invalid strategy asset list");
  const required = new Set(CORE_FILES);
  for (const strategy of strategies) {
    if (typeof strategy?.chart_png !== "string" || !/^charts\/(MT5|NT8)\/[a-z0-9-]+\.png$/.test(strategy.chart_png)) {
      throw new Error("Invalid chart path");
    }
    required.add(strategy.chart_png);
  }
  for (const file of files) if (privatePath(file) || !required.has(file)) throw new Error(`Unexpected asset: ${file}`);
  for (const file of required) if (!files.includes(file)) throw new Error(`Missing asset: ${file}`);
  for (const match of bytes.get("index.html").toString("utf8").matchAll(/<(?:link|script|img|source)\b[^>]*\b(?:href|src)=["']([^"']+)["']/gi)) {
    const url = new URL(match[1], SITE_URL);
    if (url.origin === new URL(SITE_URL).origin && !required.has(decodeURIComponent(url.pathname.slice(1)))) {
      throw new Error(`Unlisted HTML asset: ${match[1]}`);
    }
  }
  for (const file of files) if (!bytes.has(file)) bytes.set(file, fs.readFileSync(path.join(SITE_DIR, file)));
  const manifest = files.map(file => ({ path: file, size: bytes.get(file).length, contentType: mime(file),
    hash: crypto.createHash("sha256").update(bytes.get(file)).digest("hex") }));
  const headers = { "content-type": "application/json", "authorization": `Bearer ${API_KEY}`,
    "x-herenow-client": "codex/edgeos" };
  async function request(label, url, options) {
    const response = await fetch(url, { ...options, redirect: "error" });
    if (!response.ok) throw new Error(`${label} failed (HTTP ${response.status})`);
    const body = await response.json();
    if (body.error) throw new Error(`${label} failed`);
    return body;
  }

  const live = await request("site read", ENDPOINT, { method: "GET", headers });
  if (live.currentVersionId !== BASE_VERSION_ID) throw new Error("Safety check failed: stale base version");
  const previous = siteManifest(live, required, false);
  const unchanged = file => {
    const old = previous.get(file.path);
    return !!old && old.hash === file.hash && old.size === file.size && old.contentType === file.contentType;
  };
  const created = await request("update", ENDPOINT, { method: "PUT", headers,
    body: JSON.stringify({ files: manifest, slug: SLUG, baseVersionId: BASE_VERSION_ID }) });
  if (created.slug !== TARGET_SLUG || (created.siteUrl !== undefined && created.siteUrl !== SITE_URL)) throw new Error("Safety check failed: target slug or URL differs");
  const { versionId, finalizeUrl, uploads } = created.upload || {};
  if (typeof versionId !== "string" || !versionId) throw new Error("Invalid pending version");
  const finalize = httpsUrl(finalizeUrl, "finalize");
  if (finalize.origin !== BASE || finalize.pathname !== `/api/v1/publish/${TARGET_SLUG}/finalize`) throw new Error("Invalid finalize URL");
  if (!Array.isArray(uploads)) throw new Error("Invalid upload manifest");
  const targets = new Map();
  for (const upload of uploads) {
    if (!required.has(upload.path)) throw new Error(`Unexpected upload path: ${upload.path}`);
    if (targets.has(upload.path)) throw new Error(`Duplicate upload path: ${upload.path}`);
    httpsUrl(upload.url, "upload");
    targets.set(upload.path, upload);
  }
  for (const file of manifest) {
    if (!targets.has(file.path) && !unchanged(file)) throw new Error(`Missing upload target: ${file.path}`);
  }
  for (const file of manifest) {
    const upload = targets.get(file.path);
    if (!upload) continue;
    const response = await fetch(upload.url, { method: "PUT", redirect: "error",
      headers: { "content-type": upload.headers?.["Content-Type"] || file.contentType }, body: bytes.get(file.path) });
    if (!response.ok) throw new Error(`upload failed: ${file.path} (HTTP ${response.status}); publish was not finalized`);
  }
  const result = await request("finalize", finalizeUrl, { method: "POST", headers, body: JSON.stringify({ versionId }) });
  if (result.slug && result.slug !== TARGET_SLUG) throw new Error("Safety check failed: target slug differs");
  if (result.currentVersionId !== versionId && !(result.currentVersionId === BASE_VERSION_ID && manifest.every(unchanged))) {
    throw new Error("Unexpected finalized version");
  }
  const confirmed = await request("site read", ENDPOINT, { method: "GET", headers });
  if (confirmed.currentVersionId !== result.currentVersionId) throw new Error("Live version changed after finalization");
  const published = siteManifest(confirmed, required);
  for (const file of manifest) {
    const actual = published.get(file.path);
    if (actual.hash !== file.hash || actual.size !== file.size || actual.contentType !== file.contentType) {
      throw new Error(`Live manifest mismatch: ${file.path}`);
    }
  }
  console.log("EDGEOS_PUBLISH_OK");
  console.log("site_url=" + confirmed.siteUrl);
  console.log("slug=" + confirmed.slug);
  console.log("live_version_id=" + confirmed.currentVersionId);
  console.log("asset_count=" + manifest.length);
  console.log("unchanged_files=" + (manifest.length - targets.size));
}

main().catch(error => { console.error("error:", error.message); process.exit(1); });
