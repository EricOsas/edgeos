# [UI Corrections & Sub-Account Analytics] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement 6 approved UI & account analytics enhancements: strategy "Read more" card typography/padding, time range reset on navigation, SW + meta anti-caching, mobile sidebar backdrop touch shield, account sub-page reset on section switch, sub-account concurrent strategy equity curve canvas with legend keys, and Myfxbook magic/comment field extraction.

**Architecture:** Modifies `css/app.css` for card typography and backdrop, `index.html` for meta tags, SW registration, backdrop element, and account detail markup, `js/app.js` for navigation resets, backdrop handlers, and canvas multi-strategy renderer, `services/myfxbook/contracts.mjs` for magic/comment extraction, and creates `sw.js` for auto-refresh.

**Tech Stack:** Vanilla JS, HTML5 Canvas 2D, CSS custom properties, Service Worker API.

---

### Task 1: Update Myfxbook Ingestion Contract (`contracts.mjs`)

**Files:**
- Modify: `services/myfxbook/contracts.mjs:50-65`

- [ ] **Step 1: Update `normalizeRows` to extract `magic` and `comment`**

```javascript
function normalizeRows(rows, kind) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && typeof row === 'object').map(row => ({
    symbol: typeof row.symbol === 'string' ? row.symbol : null,
    action: typeof row.action === 'string' ? row.action : null,
    volume: finite(row.sVolumes ?? row.sSize ?? row.volume),
    price: finite(row.sOpenPrice ?? row.sPrice ?? row.price),
    profit: finite(row.profit),
    magic: finite(row.magic ?? row.magicNumber ?? row.magicId),
    comment: typeof (row.comment ?? row.commentary) === 'string' ? (row.comment ?? row.commentary).trim() : null,
    timeText: typeof row.openTime === 'string' ? row.openTime : (typeof row.time === 'string' ? row.time : null),
    kind
  }));
}
```

- [ ] **Step 2: Run syntax check**

Run: `node --check services/myfxbook/contracts.mjs`

- [ ] **Step 3: Commit**

```bash
git add services/myfxbook/contracts.mjs
git commit -m "feat(accounts): extract magic and comment fields in Myfxbook normalization"
```

---

### Task 2: Service Worker & Anti-Caching Setup (`sw.js` & `index.html`)

**Files:**
- Create: `sw.js`
- Modify: `index.html:1-25`

- [ ] **Step 1: Create `sw.js`**

```javascript
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(clients.claim());
});
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request));
});
```

- [ ] **Step 2: Add anti-caching meta tags and SW registration to `index.html`**

Add in `<head>`:
```html
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const inst = reg.installing;
          if (inst) {
            inst.addEventListener('statechange', () => {
              if (inst.state === 'installed' && navigator.serviceWorker.controller) {
                location.reload();
              }
            });
          }
        });
      }).catch(() => {});
    }
  </script>
```

- [ ] **Step 3: Run syntax check**

Run: `node --check index.html` (or `node --check sw.js`)

- [ ] **Step 4: Commit**

```bash
git add sw.js index.html
git commit -m "feat(pwa): add service worker auto-update and anti-caching meta tags"
```

---

### Task 3: CSS Refinements — Strategy Details, Backdrop & Account Analytics (`css/app.css`)

**Files:**
- Modify: `css/app.css`

- [ ] **Step 1: Add `.profile-detail-body`, `#sidebar-backdrop`, and `#acc-legend` styles**

In `css/app.css`:
```css
/* Strategy details formatting card */
.profile-detail-body {
  margin-top: 12px;
  padding: 16px 18px;
  background: var(--surface);
  border: 1px solid var(--rule);
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text);
}
.profile-detail-body p { margin: 0 0 12px; }
.profile-detail-body ul { margin: 12px 0 16px; padding-left: 20px; list-style-type: disc; }
.profile-detail-body li { font-size: 13px; line-height: 1.5; color: var(--text); margin-bottom: 8px; }
.profile-detail-body li::marker { color: var(--accent-muted); }
#profile-source-note {
  border-top: 1px solid var(--rule);
  padding-top: 10px;
  margin-top: 14px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--muted);
}

/* Mobile sidebar backdrop shield */
#sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
```

- [ ] **Step 2: Commit**

```bash
git add css/app.css
git commit -m "style(ui): refine strategy detail card, mobile sidebar backdrop, and account analytics"
```

---

### Task 4: Navigation Resets & Mobile Backdrop Shield in JS (`js/app.js`)

**Files:**
- Modify: `js/app.js`

- [ ] **Step 1: Add backdrop element to `index.html` and update `updateSidebar()` & `setSection()` in `js/app.js`**

In `setSection(id)`:
```javascript
    // Reset time range and selected overview strategy on section change
    STATE.overviewStrategy = null;
    STATE.timeRange = "all";
    $$(".time-btn[data-range]").forEach((b) => setButtonSelected(b, b.dataset.range === "all"));
    updateRangeLabel();

    // Reset account sub-page when leaving accounts section
    if (id !== "accounts" && typeof closeAccount === "function" && typeof ACC_SELECTED !== "undefined" && ACC_SELECTED) {
      closeAccount();
    }
```

In `updateSidebar()`:
```javascript
    const backdrop = $("#sidebar-backdrop");
    if (backdrop) backdrop.hidden = !(PHONE && isExpanded);
```

Add backdrop touch/click handlers:
```javascript
  const backdrop = $("#sidebar-backdrop");
  if (backdrop) {
    const dismissSidebar = (e) => {
      e.preventDefault();
      e.stopPropagation();
      cancelHover();
      dragAwaitingReentry = false;
      isHovered = false;
      updateSidebar();
    };
    backdrop.addEventListener("click", dismissSidebar, true);
    backdrop.addEventListener("touchstart", dismissSidebar, { passive: false, capture: true });
  }
```

- [ ] **Step 2: Run syntax check**

Run: `node --check js/app.js`

- [ ] **Step 3: Commit**

```bash
git add js/app.js
git commit -m "feat(nav): reset time range & sub-account on section switch; add mobile sidebar touch shield"
```

---

### Task 5: Sub-Account Multi-Strategy Concurrent Equity Canvas (`index.html` & `js/app.js`)

**Files:**
- Modify: `index.html`
- Modify: `js/app.js`

- [ ] **Step 1: Add Account Analytics card markup to `index.html` inside `#acc-detail-body`**

In `index.html`:
```html
        <div class="card" style="margin-bottom:16px;">
          <div class="card-head">
            <h3>Deployed strategy analytics &amp; equity curve</h3>
            <span class="pill neu" id="acc-strat-count">0 strategies</span>
          </div>
          <div id="acc-legend" class="profile-facts" style="margin-bottom:16px;"></div>
          <div class="chart-wrap" style="height:260px;width:100%;min-width:0;">
            <canvas id="acc-equity-canvas"></canvas>
          </div>
        </div>
```

- [ ] **Step 2: Implement multi-strategy curve drawing function in `js/app.js`**

Implement `renderAccountAnalytics(account)` in `js/app.js`:
- Groups trades by magic number -> comment -> symbol.
- Calculates cumulative equity series per strategy and total.
- Draws high-DPI Canvas curves with distinct color palette.
- Populates `#acc-legend` with read-only strategy badges.
- Updates history table header to include Strategy/ID column.

- [ ] **Step 3: Run syntax check**

Run: `node --check js/app.js`

- [ ] **Step 4: Execute Chrome DevTools headless test assertions**

- [ ] **Step 5: Commit**

```bash
git add index.html js/app.js
git commit -m "feat(accounts): add multi-strategy concurrent equity curve and strategy legend"
```

---
