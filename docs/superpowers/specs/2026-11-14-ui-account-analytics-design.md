# Comprehensive Multi-Correction Design: UI Fixes & Account Sub-Page Analytics

**Date**: 2026-11-14  
**Scope**: 
1. Strategy "Read more" Details Card typography, formatting, inset subcard, bullet styling, mechanics caption.
2. Time range reset to "All" on page navigation, including active button state reset.
3. Automatic cache-busting (anti-caching headers + Service Worker auto-update).
4. Mobile sidebar tap shield / backdrop overlay to prevent accidental click-throughs.
5. Accounts section navigation reset to accounts overview sub-page whenever leaving Accounts.
6. Sub-account redesign: Concurrent Multi-Strategy Equity Curve with Magic/Comment/Symbol breakdown, Cumulative total curve, and read-only color-coded legend.
7. Myfxbook ingestion contract update: extract `magic` / `magicNumber` / `comment` / `commentary` fields in `normalizeRows()` in `services/myfxbook/contracts.mjs`.

---

## 1. Strategy "Read more" Details Formatting

### Architecture & Typography
- `#profile-details .profile-detail-body`:
  - `background: var(--surface);`
  - `border: 1px solid var(--rule);`
  - `border-radius: 8px;`
  - `padding: 16px 18px;`
  - `margin-top: 12px;`
  - `margin-bottom: 12px;`
- Main paragraph:
  - `font-size: 13px;`
  - `line-height: 1.6;`
  - `color: var(--text);`
  - `margin: 0 0 12px;`
- Unordered list (`ul`):
  - `margin: 12px 0 16px;`
  - `padding-left: 20px;`
  - `list-style-type: disc;`
- List items (`li`):
  - `font-size: 13px;`
  - `line-height: 1.5;`
  - `color: var(--text);`
  - `margin-bottom: 8px;`
  - `::marker { color: var(--accent-muted); }`
- Mechanics / Provenance note (`#profile-source-note`):
  - `border-top: 1px solid var(--rule);`
  - `padding-top: 10px;`
  - `margin-top: 14px;`
  - `font-size: 11px;`
  - `line-height: 1.5;`
  - `color: var(--muted);`

---

## 2. Navigation Time Range Reset

### Logic in `setSection()`
- When switching sections (e.g. Overview -> Detail or Library -> Accounts):
  - `STATE.timeRange = "all";`
  - `localStorage.setItem("edgeos:timeRange", "all");`
  - Update all `.time-btn[data-range]` buttons in the DOM across Overview and Strategy Detail:
    - Only `btn.dataset.range === "all"` receives `setButtonSelected(btn, true)`.
    - All other buttons receive `setButtonSelected(btn, false)`.
  - Update range labels (`updateRangeLabel()`).

---

## 3. Automatic Cache Refresh (SW + Meta Tags)

### In `<head>` (`index.html`)
- Meta tags for no-cache:
  ```html
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  ```
- Inline Service Worker registration:
  - Registers `sw.js` with scope `/`.
  - On update found / state change, triggers immediate `skipWaiting()` and `clients.claim()`.
  - When SW activates, clients reload or fetch fresh HTML immediately without requiring Ctrl+F5 or mobile browser cache wiping.

---

## 4. Mobile Sidebar Touch Shield (Backdrop Overlay)

### Architecture
- Inject or maintain `#sidebar-backdrop` in DOM:
  - `position: fixed; inset: 0; z-index: 99;`
  - `background: rgba(0, 0, 0, 0.4);`
  - `backdrop-filter: blur(2px);`
  - Only visible on mobile/phone when sidebar is expanded (`.shell.sidebar-expanded`).
  - Event listener on `#sidebar-backdrop`:
    - `e.preventDefault()`, `e.stopPropagation()`.
    - Closes sidebar (`isHovered = false; updateSidebar();`).
    - Traps and consumes the touch gesture completely so no underlying button, row, or chart is clicked.

---

## 5. Account Sub-Page Navigation Reset

### Logic in `setSection()`
- In `setSection(id)`:
  - If `id !== "accounts"` and `ACC_SELECTED !== null`:
    - Call `closeAccount()` internally.
    - Resets `ACC_SELECTED = null`.
    - Hides `#acc-detail-body`, shows `#acc-list-view`, hides `#acc-back`.
    - Restores header `#acc-title` to "Accounts" and `#acc-subtitle` to "Myfxbook EA Publisher linkage — read-only observations".

---

## 6. Sub-Account Multi-Strategy Concurrent Equity Curve & Redesign

### Data Ingestion Update
- In `services/myfxbook/contracts.mjs`:
  - Enhance `normalizeRows(rows, kind)` to extract:
    - `magic: finite(row.magic ?? row.magicNumber ?? row.magicId),`
    - `comment: typeof (row.comment ?? row.commentary) === 'string' ? (row.comment ?? row.commentary).trim() : null,`
  - Fallback strategy key identification:
    `trade.magic ? 'Magic #' + trade.magic : (trade.comment ? trade.comment : (trade.symbol || 'Unassigned'))`

### UI Redesign in `#acc-detail-body`
- Layout:
  1. **Header & Summary Stats**: Balance, Equity, Realized P&L, Provider sync status, Demo/Live badge.
  2. **Multi-Strategy Equity Curve Card**:
     - HTML5 Canvas `#acc-equity-canvas` (high-DPI DPR scaled).
     - Calculates cumulative equity series across time for:
       - **Cumulative Total Curve** (bold accent line, e.g. blue `#3b82f6` or white).
       - **Per-Strategy Curves** (distinct color palette: teal, amber, purple, emerald, rose, cyan).
     - **Strategy Legend / Read-only Key**:
       - Visual badge for each deployed strategy (Key name, total trades, net P&L, color dot indicator).
       - Interactive hover / crosshair highlighting points on the curves.
  3. **Open Trades & Orders Card**.
  4. **Recent History Table**: includes Magic/Comment/Symbol column, side, volume, price, net P&L, broker-local time.

---

## Verification & Testing
- Unit & syntax checks (`node --check js/app.js`, `node --check services/myfxbook/contracts.mjs`).
- DevTools headless assertions on local `http://127.0.0.1:8771/`:
  - Strategy "Read more" padding, typography, list indent, caption styling.
  - Time range button reset on section switch.
  - Sidebar backdrop shield active on mobile expansion and consumes outside touch.
  - Account sub-page reset when switching to Overview, Library, or Builder.
  - Multi-strategy equity curve canvas renders with legend keys and cumulative curve.
