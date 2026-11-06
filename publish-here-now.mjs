#!/usr/bin/env node
/*
 * EdgeOS here.now publisher — run on the Frankfurt VPS where here.now is available.
 *
 * Three-step flow (matches heredotnow/skill publish.sh):
 *   1. POST /api/v1/publish  -> slug + presigned upload URLs + finalizeUrl
 *   2. PUT each file to its upload URL
 *   3. POST finalizeUrl      -> site live
 *
 * Access mode: password (EdgeOS brief §14 — private, not public static).
 * Auth: API key saved to ~/.herenow/credentials (obtained via agent code flow:
 *   POST /api/auth/agent/request-code  then  POST /api/auth/agent/verify-code
 *   with email osamwonyi10@gmail.com — code is emailed; enter it when prompted).
 *
 * Usage:
 *   HERENOW_API_KEY=<key> node publish-here-now.mjs [slug]
 *
 * Requires Node 18+. Reads the edgeos/ directory (index.html at root).
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const BASE = "https://here.now";
const SITE_DIR = path.resolve(process.cwd()); // edgeos/ when run from there
const TARGET_SLUG = "keen-mango-7h4k";
const SLUG = process.argv[2] || TARGET_SLUG;
if (SLUG !== TARGET_SLUG) {
  console.error(`error: target slug must be ${TARGET_SLUG}, got ${SLUG}`);
  process.exit(1);
}
const PASSWORD = process.env.HERENOW_PASSWORD || ""; // set on VPS, never committed
const API_KEY = process.env.HERENOW_API_KEY;
const BASE_VERSION_ID = process.env.HERENOW_BASE_VERSION_ID;
const CLIENT_HEADER = "claude-code/publish-sh";

if (!API_KEY || !BASE_VERSION_ID) {
  console.error("error: publish requires HERENOW_API_KEY and verified HERENOW_BASE_VERSION_ID");
  process.exit(1);
}

function mime(file) {
  const ext = path.extname(file).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
  };
  return map[ext] || "application/octet-stream";
}

const SKIP = new Set([".git", "node_modules", ".DS_Store", ".herenow"]);
function collectFiles(dir) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(p);
    }
  })(dir);
  return out.sort();
}

async function main() {
  const files = collectFiles(SITE_DIR);
  if (!files.length) throw new Error("no files to publish");

  const manifest = files.map((f) => {
    const buf = fs.readFileSync(f);
    const rel = path.relative(SITE_DIR, f).split(path.sep).join("/");
    return {
      path: rel,
      size: buf.length,
      contentType: mime(f),
      hash: crypto.createHash("sha256").update(buf).digest("hex"),
    };
  });

  const headers = {
    "content-type": "application/json",
    "authorization": `Bearer ${API_KEY}`,
    "x-herenow-client": CLIENT_HEADER,
  };

  // Step 1: create or update in place (PUT on known slug)
  const method = "PUT";
  const url = `${BASE}/api/v1/publish/${TARGET_SLUG}`;
  const createRes = await fetch(url, {
    method,
    headers,
    body: JSON.stringify({ files: manifest, slug: SLUG, baseVersionId: BASE_VERSION_ID }),
  });
  const createJson = await createRes.json();
  if (!createRes.ok || createJson.error) throw new Error(method.toLowerCase() + " failed: " + JSON.stringify(createJson));
  const slug = createJson.slug || SLUG;
  if (slug !== TARGET_SLUG) {
    throw new Error(`Safety check failed: target slug must be ${TARGET_SLUG}, got ${slug}`);
  }
  const upload = createJson.upload || {};
  const { versionId, finalizeUrl, siteUrl, uploads = [] } = upload;

  // Step 2: upload
  const uploadsByPath = Object.fromEntries(uploads.map((u) => [u.path, u]));
  let failed = 0;
  for (const f of files) {
    const rel = path.relative(SITE_DIR, f).split(path.sep).join("/");
    const u = uploadsByPath[rel];
    if (!u) { console.warn("no upload target for", rel, "(already on server)"); continue; }
    const putRes = await fetch(u.url, {
      method: "PUT",
      headers: { "content-type": u.headers?.["Content-Type"] || mime(f) },
      body: fs.readFileSync(f),
    });
    if (!putRes.ok) { console.warn("upload failed", rel, putRes.status); failed++; }
  }
  if (failed) throw new Error(`${failed} file(s) failed to upload; publish was not finalized`);
  // Step 3: finalize
  const finRes = await fetch(finalizeUrl, {
    method: "POST",
    headers,
    body: JSON.stringify({ versionId }),
  });
  const finJson = await finRes.json();
  if (!finRes.ok || finJson.error) throw new Error("finalize failed: " + JSON.stringify(finJson));

  console.log("EDGEOS_PUBLISH_OK");
  console.log("site_url=" + (finJson.siteUrl || createJson.siteUrl || siteUrl || `https://${slug}.here.now/`));
  console.log("slug=" + slug);
  console.log("live_version_id=" + (finJson.currentVersionId || versionId));
  if (PASSWORD) {
    try {
      const pwRes = await fetch(`${BASE}/api/v1/publish/${slug}/metadata`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ password: PASSWORD }),
      });
      const pwJson = await pwRes.json();
      if (pwJson.error) {
        console.warn("password set failed (site still public):", pwJson.error);
      } else {
        console.log("access_mode=password (server-enforced)");
      }
    } catch (e) {
      console.warn("password set skipped:", e.message);
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
