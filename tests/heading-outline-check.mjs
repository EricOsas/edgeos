// [zai-assist] WEB-01 / UI-18 / head-hardening regression gate — added 2026-12-14.
// Provenance and revert guide: docs/research/ZAI-ASSIST-2026-12-14-web01-batch1.md
//
// Static invariants over index.html, mirroring what shipped in the zai-assist batch-1 release:
//  1. Exactly one h1 per top-level view (a div whose class list contains the token "section";
//     8 views: overview, strategy-library, builder, portfolio, research, accounts, settings, detail)
//     and exactly one h1 per heading-carrying <dialog> surface (6 of 7; chat-history-dialog is a
//     JS-populated container with no static heading). No stray h1 anywhere else.
//  2. The 16 card-heads promoted h3 -> h2 (WEB-01: no h1 -> h3 level skips) stay h2.
//  3. Buttons without an explicit type= exist only inside the strategy-detail lane
//     (owned by the OpenCode agent; list below is the recorded allowance).
//  4. The CSP <meta> pins sha256 hashes that recompute from the two inline <script> blocks,
//     and keeps the required origins (self assets, Google Fonts, the AI endpoint).
//     If you edit an inline script, recompute its hash and update the CSP meta in the same commit.
//  5. Both theme-color metas and the SVG favicon link stay present.
//  6. The .card-head h2 parity rule stays in index.html while the h2 promotions exist.
//
// Parser note: the tokenizer treats any <...> run as one tag; the two inline scripts today
// contain no raw "<" characters. If you add an inline script containing "<", keep it out of
// comparisons or this parser needs upgrading.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

/* 1 — one h1 per view section and per dialog surface. */
const tokens = html.split(/(<[^>]+>)/).filter(t => t.startsWith('<'));
let divDepth = 0;
const openSections = [];   // { depth, id, h1 }
const closedSections = [];
let dialogH1 = 0, dialogOpen = false, dialogId = null;
const dialogs = [];
let strayH1 = 0;
for (const tag of tokens) {
  if (/^<div\b/i.test(tag) && !/\/>$/.test(tag)) {
    divDepth += 1;
    const cls = tag.match(/class="([^"]*)"/)?.[1] || '';
    if (cls.split(/\s+/).includes('section')) {
      openSections.push({ depth: divDepth, id: tag.match(/id="([^"]*)"/)?.[1] || '(anonymous)', h1: 0 });
    }
  } else if (/^<\/div/i.test(tag)) {
    for (let i = openSections.length - 1; i >= 0; i -= 1) {
      if (openSections[i].depth === divDepth) { closedSections.push(openSections.splice(i, 1)[0]); }
    }
    divDepth -= 1;
  } else if (/^<dialog\b/i.test(tag)) {
    dialogOpen = true; dialogH1 = 0; dialogId = tag.match(/id="([^"]*)"/)?.[1] || '(anonymous)';
  } else if (/^<\/dialog/i.test(tag)) {
    dialogs.push({ id: dialogId, h1: dialogH1 }); dialogOpen = false;
  } else if (/^<h1\b/i.test(tag)) {
    if (dialogOpen) dialogH1 += 1;
    else if (openSections.length) openSections[openSections.length - 1].h1 += 1;
    else strayH1 += 1;
  }
}
assert.equal(openSections.length, 0, 'unbalanced section divs were left open');
assert.equal(strayH1, 0, 'found h1 outside any view section or dialog');
assert.equal(closedSections.length, 8, `expected 8 view sections, found ${closedSections.length}`);
for (const s of closedSections) {
  assert.equal(s.h1, 1, `view #${s.id} has ${s.h1} h1 elements, expected exactly 1`);
}
assert.equal(dialogs.length, 7, `expected 7 dialog surfaces, found ${dialogs.length}`);
const headinglessDialogs = new Set(['chat-history-dialog']); // JS-populated container dialog, no static heading.
for (const d of dialogs) {
  if (headinglessDialogs.has(d.id)) assert.equal(d.h1, 0, `dialog #${d.id} is a JS-populated container and must not carry a static h1`);
  else assert.equal(d.h1, 1, `dialog #${d.id} has ${d.h1} h1 elements, expected exactly 1`);
}

/* 2 — the 16 promoted card heads stay h2 (Accounts appears twice: Accounts view + Settings card). */
const promotedHeads = new Map([
  ['Portfolio equity', 1], ['Strategy monitor', 1], ['Needs attention', 1],
  ['Accounts', 3], ['Account growth', 1], ['Assets traded', 1],
  ['Open trades and orders', 1], ['Recent history', 1],
  ['Data &amp; Sync', 1], ['Timezone &amp; reporting', 1], ['Theme', 1], ['Display', 1],
  ['Myfxbook logins', 1], ['Native MT5 connector', 1], ['Connection details', 1],
]);
for (const [text, expected] of promotedHeads) {
  const found = (html.match(new RegExp(`<h2[^>]*>${text}</h2>`, 'g')) || []).length;
  assert.equal(found, expected, `card head "${text.replace(/&amp;/g, '&')}" must appear ${expected}x as h2, found ${found}`);
}

/* 3 — untyped buttons are allowed only in the strategy-detail lane. */
const detailLaneUntyped = ['detail-close', 'detail-results-tab', 'detail-chart-tab', 'detail-trades-tab',
  'detail-risk-tab', 'detail-prop-tab', 'detail-trades-retry', 'detail-trades-prev', 'detail-trades-next'];
const untyped = [...html.matchAll(/<button((?:(?!type=)[^>])*)>/g)].map(m => m[1]);
for (const attrs of untyped) {
  const id = attrs.match(/id="([^"]+)"/)?.[1];
  assert.ok(id && detailLaneUntyped.includes(id),
    `button without type= outside the detail lane: ${(id || '(no id)')} — add type="button" (or type="submit" for real form submits)`);
}

/* 4 — CSP meta: hashes recompute; required origins pinned; script-src stays strict. */
const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
assert.ok(csp, 'CSP meta tag missing');
const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.equal(inlineScripts.length, 2, 'expected exactly the two known inline scripts');
for (const code of inlineScripts) {
  const hash = 'sha256-' + createHash('sha256').update(code.replace(/\r\n/g, '\n'), 'utf8').digest('base64');
  assert.ok(csp.includes(`'${hash}'`), `CSP is missing the hash for the inline script starting: ${code.trim().slice(0, 48)}`);
}
for (const needle of ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data:",
  "connect-src 'self' https://edgeos-ai.osamwonyi10.workers.dev", "object-src 'none'"]) {
  assert.ok(csp.includes(needle), `CSP missing directive fragment: ${needle}`);
}
assert.ok(!/script-src[^;]*unsafe-(inline|eval)/.test(csp), 'script-src must never carry unsafe-inline or unsafe-eval');

/* 5 — theme-color metas and the SVG favicon link. */
assert.match(html, /<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content="#0b0d12">/);
assert.match(html, /<meta name="theme-color" media="\(prefers-color-scheme: light\)" content="#f5f7fb">/);
assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,/);

/* 6 — the h2 parity rule ships with the h2 promotions; removing either half breaks rendering. */
assert.match(html, /\.card-head h2:not\(\.acc-page-title\)/, 'the [zai-assist] .card-head h2 parity rule is missing');

console.log(`Heading outline: ${closedSections.length} views + ${dialogs.length} dialogs, each heading-carrying surface exactly one h1; ` +
  `17 card-head h2s pinned (16 promoted by WEB-01 + the pre-existing Portfolio Accounts book head); ` +
  `${untyped.length} untyped buttons (all detail-lane); CSP hashes verified; theme-color + favicon present.`);
