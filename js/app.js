/* EdgeOS — data-terminal app (dark). Real data from portfolio-research export reports. */
(function () {
  const savedRange = localStorage.getItem("edgeos:timeRange") || "all";
const VALID_RANGES = ["all", "1y", "1q", "1m", "1w", "1d"];
if (!VALID_RANGES.includes(savedRange)) localStorage.removeItem("edgeos:timeRange");
const STATE = { strategies: [], platforms: {}, active: "overview", sort: { key: "pnl", dir: -1 }, detail: null, libSubTab: "library", pin: false, expanded: false, timeRange: savedRange };

  /* chart resize management — per-container ResizeObserver */
  const CHART_OBSERVERS = new WeakMap();
  function detachChartObserver(canvas) {
    const ro = CHART_OBSERVERS.get(canvas);
    if (ro) { ro.disconnect(); CHART_OBSERVERS.delete(canvas); }
  }
  function attachChartObserver(canvas, redraw, continuousResize = false) {
    detachChartObserver(canvas);
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
          requestAnimationFrame(() => {
            /* Equity resizes its cached plot; other charts wait for the final grid size. */
            if (continuousResize || !shellEl?.getAnimations().some(animation => animation.transitionProperty === "grid-template-columns")) redraw();
          });
        }
      }
    });
    ro.observe(canvas.parentElement);
    CHART_OBSERVERS.set(canvas, ro);
  }

  window.addEventListener("resize", () => {
    requestAnimationFrame(() => {
      if (STATE.active === "overview") renderEquityCurve();
      if (STATE.active === "detail" && STATE.detail && !STATE.detail.chart_png) renderStrategyCurve(STATE.detail);
    });
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      if (STATE.active === "overview") renderEquityCurve();
      if (STATE.active === "detail" && STATE.detail && !STATE.detail.chart_png) renderStrategyCurve(STATE.detail);
    }, 200);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      requestAnimationFrame(() => {
        if (STATE.active === "overview") renderEquityCurve();
        if (STATE.active === "detail" && STATE.detail && !STATE.detail.chart_png) renderStrategyCurve(STATE.detail);
      });
    }
  });
  const shellEl = document.querySelector(".shell");
  if (shellEl) {
    shellEl.addEventListener("transitionend", (e) => {
      if (e.propertyName === "grid-template-columns") {
        requestAnimationFrame(() => {
          if (STATE.active === "overview") renderEquityCurve();
          if (STATE.active === "detail" && STATE.detail && !STATE.detail.chart_png) renderStrategyCurve(STATE.detail);
        });
      }
    });
  }

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  function setButtonSelected(button, selected) {
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  document.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const group = e.target.closest(".time-range, .tabs");
    if (!group) return;
    const buttons = $$("button:not(:disabled)", group);
    const index = buttons.indexOf(e.target.closest("button"));
    if (index < 0) return;
    e.preventDefault();
    const next = buttons[(index + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.click();
  });

  const RAIL = $(".rail");
  const PIN_BTN = $("#pin-toggle");
  const RAIL_EDGE = $(".rail-edge");
  RAIL.classList.add("nav-scroll");
  $$("#detail-metrics").forEach((el) => el.classList.add("nav-scroll"));
  $$("#library-table tbody, #monitor-table tbody").forEach((el) => el.classList.add("nav-scroll"));
  $$("div.tablewrap").forEach((el) => {
    el.tabIndex = 0;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Scrollable trading table");
  });

  /* sidebar expand/collapse */
  /* Presentation is independent of viewport width and the currently used pointer. */
  const MOBILE = navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  document.documentElement.dataset.presentation = MOBILE ? "mobile" : "desktop";
  const widerMobile = window.matchMedia("(min-width: 600px)");
  const PHONE_NAV = $("#phone-nav"), MORE_BTN = $("#phone-more");
  let PHONE = false;
  let isHovered = false;
  let hoverTimer;
  let drag = null;
  let emptyTap = null;
  let dragAwaitingReentry = false;
  let railWidth = 55;
  let expandedWidth = 220;
  const brand = $("#brand");
  function measureLogoWidth() {
    const sample = $(".brand-word", brand).cloneNode(true);
    sample.setAttribute("aria-hidden", "true");
    sample.style.cssText = "position:absolute;visibility:hidden;display:flex!important;width:max-content!important";
    $(".brand-home", brand).appendChild(sample);
    const width = sample.getBoundingClientRect().width;
    sample.remove();
    const brandStyle = getComputedStyle(brand);
    const railStyle = getComputedStyle(RAIL);
    return width + parseFloat(brandStyle.paddingLeft) + parseFloat(brandStyle.paddingRight)
      + parseFloat(getComputedStyle(PIN_BTN).width) + (parseFloat(brandStyle.columnGap) || 0)
      + parseFloat(railStyle.borderLeftWidth) + parseFloat(railStyle.borderRightWidth);
  }
  let logoWidth = measureLogoWidth();
  function updateLogo(width) { RAIL.classList.toggle("rail-logo-expanded", width >= logoWidth); }
  new ResizeObserver(() => updateLogo(RAIL.getBoundingClientRect().width)).observe(RAIL);
  document.fonts.ready.then(() => { logoWidth = measureLogoWidth(); updateLogo(RAIL.getBoundingClientRect().width); });
  function cancelHover() { clearTimeout(hoverTimer); }

  function updateSidebar() {
    PHONE = MOBILE && (innerWidth < 768 || Math.min(screen.width || innerWidth, screen.height || innerHeight) < 768);
    railWidth = PHONE ? 0 : 55;
    expandedWidth = PHONE ? Math.min(280, Math.floor(innerWidth * .75)) : 220;
    document.documentElement.dataset.navigation = PHONE ? "phone" : "sidebar";
    shellEl.style.setProperty("--phone-panel-width", expandedWidth + "px");
    const isPinned = !MOBILE && !!STATE.pin;
    const isExpanded = isPinned || isHovered;
    STATE.expanded = isExpanded;
    shellEl.classList.toggle("mobile-shift", MOBILE && !PHONE && widerMobile.matches && isExpanded);
    PHONE_NAV.hidden = !PHONE;
    RAIL.inert = PHONE && !isExpanded;
    RAIL.setAttribute("aria-hidden", String(PHONE && !isExpanded));
    $(".canvas").inert = PHONE && isExpanded;
    MORE_BTN.setAttribute("aria-expanded", String(PHONE && isExpanded));
    RAIL_EDGE.setAttribute("aria-valuemin", String(railWidth));
    RAIL_EDGE.setAttribute("aria-valuemax", String(expandedWidth));
    RAIL_EDGE.setAttribute("aria-label", PHONE ? "Slide menu" : "Resize sidebar");
    if (PHONE && !isExpanded && RAIL.contains(document.activeElement)) MORE_BTN.focus({ preventScroll: true });
    PIN_BTN.hidden = MOBILE;
    const shell = document.querySelector(".shell");
    if (shell) shell.classList.toggle("rail-pinned", isPinned);
    RAIL.classList.toggle("rail-hover", isHovered && !isPinned);
    RAIL.classList.toggle("rail-expanded", isExpanded);
    RAIL.classList.toggle("rail-collapsed", !isHovered && !isPinned);
    updateLogo(RAIL.getBoundingClientRect().width);
    PIN_BTN.setAttribute("aria-expanded", String(isPinned));
    PIN_BTN.setAttribute("aria-pressed", String(isPinned));
    RAIL_EDGE.setAttribute("aria-valuenow", String(isExpanded ? expandedWidth : railWidth));
    PIN_BTN.title = isPinned ? "Unpin sidebar" : "Pin sidebar";
    PIN_BTN.setAttribute("aria-label", PIN_BTN.title);
  }

  /* A passing mouse must not start the opening animation. */
  RAIL.addEventListener("pointerenter", (e) => {
    if (PHONE) return;
    if (e.pointerType !== "mouse" || e.buttons || drag) return;
    cancelHover();
    dragAwaitingReentry = false;
    if (STATE.expanded) { isHovered = true; return; }
    hoverTimer = setTimeout(() => { isHovered = true; updateSidebar(); }, 500);
  });
  RAIL.addEventListener("pointerleave", (e) => {
    if (PHONE) return;
    if (e.pointerType !== "mouse" || drag || dragAwaitingReentry) return;
    cancelHover();
    isHovered = false;
    updateSidebar();
  });
  document.addEventListener("pointerdown", (e) => {
    cancelHover();
    if (e.pointerType === "touch") RAIL.classList.add("rail-touch");
    if (!RAIL.contains(e.target) && !MORE_BTN.contains(e.target)) { dragAwaitingReentry = false; isHovered = false; updateSidebar(); }
  }, { passive: true });
  function isEmptyRailSpace(target) { return !target.closest("a, button, input, select, textarea, .rail-edge"); }
  RAIL.addEventListener("click", (e) => {
    if (e.pointerType === "touch" || e.sourceCapabilities?.firesTouchEvents) return;
    if (!isEmptyRailSpace(e.target)) return;
    isHovered = !PHONE;
    updateSidebar();
  });
  RAIL.addEventListener("pointerdown", (e) => {
    emptyTap = e.pointerType === "touch" && e.isPrimary && !drag && isEmptyRailSpace(e.target)
      ? { pointerId: e.pointerId, x: e.clientX, y: e.clientY } : null;
  }, { passive: true });
  RAIL.addEventListener("pointermove", (e) => {
    if (emptyTap && emptyTap.pointerId === e.pointerId
      && (Math.abs(e.clientX - emptyTap.x) > 8 || Math.abs(e.clientY - emptyTap.y) > 8)) emptyTap = null;
  }, { passive: true });
  RAIL.addEventListener("pointerup", (e) => {
    if (!emptyTap || emptyTap.pointerId !== e.pointerId) return;
    emptyTap = null;
    if (isEmptyRailSpace(e.target)) { isHovered = !PHONE; updateSidebar(); }
  }, { passive: true });
  RAIL.addEventListener("pointercancel", () => { emptyTap = null; }, { passive: true });

  RAIL_EDGE.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    cancelHover();
    drag = { pointerId: e.pointerId, x: e.clientX, width: RAIL.getBoundingClientRect().width,
      expanded: STATE.expanded, pinned: STATE.pin, awaitingReentry: dragAwaitingReentry };
    RAIL_EDGE.setPointerCapture(e.pointerId);
    RAIL.classList.add("rail-dragging");
    shellEl.classList.add("rail-dragging");
    RAIL.style.setProperty("--rail-drag-width", drag.width + "px");
    e.preventDefault();
  });
  RAIL_EDGE.addEventListener("pointermove", (e) => {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const width = Math.max(railWidth, Math.min(expandedWidth, drag.width + e.clientX - drag.x));
    RAIL.style.setProperty("--rail-drag-width", width + "px");
    updateLogo(width);
    RAIL_EDGE.setAttribute("aria-valuenow", String(Math.round(width)));
    if (drag.pinned || (MOBILE && !PHONE && widerMobile.matches)) shellEl.style.setProperty("--rail-width", width + "px");
  });
  function finishDrag(e) {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const previous = drag;
    const width = PHONE ? parseFloat(RAIL.style.getPropertyValue("--rail-drag-width")) : RAIL.getBoundingClientRect().width;
    const expanded = e.type === "pointerup" ? width >= (railWidth + expandedWidth) / 2 : previous.expanded;
    /* A full drag stays open until a fresh mouse entry followed by a leave. */
    dragAwaitingReentry = e.type === "pointerup" ? expanded && width >= expandedWidth : previous.awaitingReentry;
    drag = null;
    isHovered = expanded;
    STATE.pin = previous.pinned && expanded;
    if (!MOBILE) localStorage.setItem("edgeos:sidebar:pinned", String(STATE.pin));
    RAIL.classList.remove("rail-dragging");
    shellEl.classList.remove("rail-dragging");
    RAIL.style.removeProperty("--rail-drag-width");
    shellEl.style.removeProperty("--rail-width");
    updateSidebar();
    if (RAIL_EDGE.hasPointerCapture(e.pointerId)) RAIL_EDGE.releasePointerCapture(e.pointerId);
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) RAIL_EDGE.addEventListener(type, finishDrag);
  RAIL_EDGE.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    cancelHover();
    dragAwaitingReentry = false;
    isHovered = e.key === "ArrowRight" || e.key === "End";
    if (!isHovered && STATE.pin) {
      STATE.pin = false;
      localStorage.setItem("edgeos:sidebar:pinned", "false");
    }
    updateSidebar();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (drag) finishDrag({ type: "pointercancel", pointerId: drag.pointerId });
      cancelHover(); dragAwaitingReentry = false; isHovered = false; updateSidebar();
    }
  });

  MORE_BTN.addEventListener("click", () => {
    cancelHover(); dragAwaitingReentry = false; isHovered = !STATE.expanded; updateSidebar();
    if (STATE.expanded) $(".rail-link", RAIL).focus({ preventScroll: true });
  });

  /* pin toggle: shifts canvas right when pinned; unpin restores canvas while keeping overlay open if mouse is over */
  PIN_BTN.addEventListener("click", (e) => {
    e.stopPropagation();
    if (MOBILE) return;
    dragAwaitingReentry = false;
    STATE.pin = !STATE.pin;
    localStorage.setItem("edgeos:sidebar:pinned", String(STATE.pin));
    updateSidebar();
  });

  const saved = localStorage.getItem("edgeos:sidebar:pinned");
  if (!MOBILE && saved === "true") {
    STATE.pin = true;
  }
  updateSidebar();

  window.addEventListener("resize", () => {
    if (drag) finishDrag({ pointerId: drag.pointerId, type: "pointercancel" });
    updateSidebar();
  });
  /* Browser keyboard shrink is independent of layout width and input capability. */
  function fitVisualViewport() {
    if (!window.visualViewport || window.visualViewport.scale !== 1) {
      document.documentElement.style.removeProperty("--usable-height");
      return;
    }
    document.documentElement.style.setProperty("--usable-height", window.visualViewport.height + "px");
  }
  window.visualViewport?.addEventListener("resize", fitVisualViewport);
  fitVisualViewport();

  /* theme management (light | dark | system) */
  const THEME_KEY = "edgeos:theme";
  function getSystemTheme() {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  function getSavedTheme() {
    return localStorage.getItem(THEME_KEY) || "system";
  }
  let currentThemeChoice = getSavedTheme();

  function applyTheme(choice) {
    currentThemeChoice = choice;
    localStorage.setItem(THEME_KEY, choice);
    const resolvedTheme = choice === "system" ? getSystemTheme() : choice;
    // ponytail: Match instant canvas/card colors; add a shared fade only if canvas also fades.
    document.documentElement.style.setProperty("--theme-color-duration", "0ms");
    document.documentElement.setAttribute("data-theme", resolvedTheme);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.style.removeProperty("--theme-color-duration");
    }));

    if (resolvedTheme === "light") {
      document.documentElement.style.removeProperty("--ground");
      document.documentElement.style.removeProperty("--surface");
      document.documentElement.style.removeProperty("--raised");
      document.documentElement.style.removeProperty("--text");
      document.documentElement.style.removeProperty("--muted");
      document.documentElement.style.removeProperty("--border");
      document.documentElement.style.removeProperty("--rule");
    }

    $$("#theme-options button").forEach((btn) => {
      setButtonSelected(btn, btn.getAttribute("data-theme-val") === choice);
    });

    if (STATE.strategies && STATE.strategies.length > 0) {
      if (STATE.active === "overview") renderEquityCurve();
      if (STATE.detail) renderStrategyCurve(STATE.detail);
    }
  }

  window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (currentThemeChoice === "system") {
      applyTheme("system");
    }
  });

  applyTheme(currentThemeChoice);

  $$("#theme-options button").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      applyTheme(btn.getAttribute("data-theme-val"));
    });
  });

  /* helpers */
  const SORT_KEYS = {
    "overview": ["strategy", "trades", "pnl", "pf", "dd", "status"],
    "library": ["strategy", "platform", "instrument", "trades", "net", "pf", "sharpe", "dd", "data"],
    "live-monitor": ["deployment", "platform", "live", "closed", "dd", "date", "status"],
  };

  function money(v) { return Number(v) || 0; }
  function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function fmtUsd(v, sign = true) {
    v = money(v);
    const abs = Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const pre = v >= 0 ? (sign ? "+" : "") : "−";
    return pre + "$" + abs;
  }
  function fmtNum(v, dec = 2) {
    v = money(v);
    const s = v >= 0 ? "+" : "−";
    return s + Math.abs(v).toFixed(dec);
  }
  function clsSign(v) { return money(v) >= 0 ? "pos" : "neg"; }

  function fmtDate(isoStr) {
    if (!isoStr) return "—";
    try {
      const d = new Date(isoStr);
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const day = String(d.getUTCDate()).padStart(2, "0");
      const mon = months[d.getUTCMonth()];
      const yr = d.getUTCFullYear();
      const hrs = String(d.getUTCHours()).padStart(2, "0");
      const mins = String(d.getUTCMinutes()).padStart(2, "0");
      return day + " " + mon + " " + yr + " · " + hrs + ":" + mins + " UTC";
    } catch (e) {
      return isoStr.replace("T", " ").replace("Z", " UTC");
    }
  }

  async function load() {
    try {
      const res = await fetch("data/strategies.json", { cache: "no-store" });
      const payload = await res.json();
      STATE.strategies = payload.strategies || [];
      STATE.platforms = payload.platforms || {};
      const formattedUtc = fmtDate(payload.generated_utc);
      $("#freshness-time").textContent = formattedUtc;
      $("#src-strategy-count").textContent = (payload.strategies || []).length;
      $("#src-last-build").textContent = formattedUtc;
      buildTabs();
      setSection(location.hash.replace("#", "") || "overview");
      updateRangeLabel();
    } catch (err) {
      console.error("EdgeOS data load failed:", err);
    }
  }

  function buildTabs() {
    const box = $("#library-tabs");
    box.innerHTML = "";
    ["library", "live-monitor"].forEach((id) => {
      const b = document.createElement("button");
      b.textContent = id.charAt(0).toUpperCase() + id.slice(1).replace("-", " ");
      b.dataset.tab = id;
      setButtonSelected(b, id === STATE.libSubTab);
      b.addEventListener("click", () => { STATE.libSubTab = id; setSection("strategy-library"); });
      box.appendChild(b);
    });
  }

  function setSection(id) {
    if (id === "detail") {
      $$(".rail-link").forEach((a) => a.classList.toggle("active", a.dataset.section === "strategy-library"));
    } else {
      $$(".rail-link").forEach((a) => {
        const active = a.dataset.section === id;
        a.classList.toggle("active", active);
        a.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    $$(".canvas > div[id]").forEach((el) => (el.style.display = el.id === id ? "block" : "none"));
    STATE.active = id;
    $$(".phone-link").forEach(a => {
      const active = a.dataset.section === id || (id === "detail" && a.dataset.section === "strategy-library");
      a.classList.toggle("active", active);
      a.setAttribute("aria-current", active ? "page" : "false");
    });
    MORE_BTN.classList.toggle("active", !$$(".phone-link").some(a => a.classList.contains("active")));
    if (PHONE || (MOBILE && !widerMobile.matches)) {
      cancelHover(); dragAwaitingReentry = false; isHovered = false; updateSidebar();
    }

    if (id === "overview") {
      renderOverview();
      $$("#overview .time-btn[data-range]").forEach((b) => setButtonSelected(b, b.dataset.range === STATE.timeRange));
    }
    else if (id === "detail") {
      renderDetail();
    }
    else if (id === "strategy-library") {
      $$("#library-tabs button").forEach((b) => setButtonSelected(b, b.dataset.tab === STATE.libSubTab));
      if (STATE.libSubTab === "library") renderLibrary();
      else renderLiveMonitor();
    }
    else if (id === "settings") {
      $$("#theme-options button").forEach((b) => setButtonSelected(b, b.getAttribute("data-theme-val") === currentThemeChoice));
    }
  }
  $$(".rail-link, .brand-home, .phone-link").forEach((a) => {
    a.href = "#" + a.dataset.section;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const section = a.dataset.section;
      setSection(section);
      history.pushState(null, "", "#" + section);
    });
  });
  window.addEventListener("popstate", () => {
    const id = location.hash.replace("#", "") || "overview";
    if (id === "detail") { setSection("detail"); return; }
    if (["library", "live-monitor"].includes(id)) {
      STATE.libSubTab = id;
      setSection("strategy-library");
    } else {
      setSection(id);
    }
  });

  /* helpers */
  function equityCurve() {
    const byDate = {};
    STATE.strategies.forEach((x) => {
      let prev = 0;
      (x.curve || []).forEach((pt) => {
        const v = money(pt.v);
        const change = v - prev;
        prev = v;
        byDate[pt.d] = (byDate[pt.d] || 0) + change;
      });
    });
    const dates = Object.keys(byDate).sort();
    let range = dates;
    const maxDateMs = dates.length ? new Date(dates[dates.length - 1]).getTime() : Date.now();
    if (STATE.timeRange === "1y") range = dates.filter((d) => new Date(d).getTime() > maxDateMs - 365 * 86400000);
    else if (STATE.timeRange === "1q") range = dates.filter((d) => new Date(d).getTime() > maxDateMs - 90 * 86400000);
    else if (STATE.timeRange === "1m") range = dates.filter((d) => new Date(d).getTime() > maxDateMs - 30 * 86400000);
    else if (STATE.timeRange === "1w") range = dates.filter((d) => new Date(d).getTime() > maxDateMs - 7 * 86400000);
    else if (STATE.timeRange === "1d") range = dates.filter((d) => new Date(d).getTime() > maxDateMs - 86400000);
    let running = 0;
    return range.map((d) => { running += byDate[d] || 0; return { d, v: running }; });
  }

  /* overview */
  function renderOverview() {
    renderKpis();
    renderEquityCurve();
    renderMonitorTable();
    renderAlerts();
    attachChartObserver($("#eq-canvas"), () => renderEquityCurve(), true);
  }

  function renderKpis() {
    const box = $("#kpis");
    box.innerHTML = "";
    const series = equityCurve();
    const first = series.length ? series[0].d : "—";
    const last = series.length ? series[series.length - 1].d : "—";

    // series values are cumulative running totals; daily delta = diff of consecutive values
    let net = 0, posSum = 0, winCount = 0, runningPeak = 0, maxDD = 0, prevV = 0, runningPeakIdx = 0, peakIdx = 0, troughIdx = 0;
    series.forEach((pt, i) => {
      const v = money(pt.v);
      const daily = i === 0 ? v : v - prevV;
      prevV = v;
      net = v;

      if (v > runningPeak) {
        runningPeak = v;
        runningPeakIdx = i;
      }

      const dd = runningPeak - v;
      if (dd > maxDD) {
        maxDD = dd;
        peakIdx = runningPeakIdx;
        troughIdx = i;
      }

      if (daily > 0) { posSum += daily; winCount++; }
    });
    const winPct = series.length ? Math.round((winCount / series.length) * 100) : 0;

    // Calculate drawdown duration: peak date → trough date · elapsed days
    let ddText = "";
    if (maxDD > 0 && series[peakIdx] && series[troughIdx]) {
      const peakDate = new Date(series[peakIdx].d);
      const troughDate = new Date(series[troughIdx].d);
      const elapsedMs = troughDate.getTime() - peakDate.getTime();
      const elapsedDays = Math.round(elapsedMs / (1000 * 60 * 60 * 24));
      ddText = `${series[peakIdx].d} → ${series[troughIdx].d} · ${elapsedDays}d`;
    } else {
      ddText = "No drawdown in selected period";
    }

    const iconPnl = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12l2-2m0 0l7-7 7 7M3 12v12"/></svg>';
    const iconCal = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
    const iconCheck = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9 9-4.03 9-9zm0 16c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/><path d="M9 12l2 2 4-4"/></svg>';
    const iconDd = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12l-2 2m0 0l7-7 7 7M21 12v12"/></svg>';

    const kpis = [
      { label: "TOTAL P&L", value: fmtUsd(net), icon: iconPnl, cls: clsSign(net) },
      { label: "POSITIVE-DAY P&L", value: fmtUsd(posSum), icon: iconCal, cls: clsSign(posSum) },
      { label: "WINNING DAYS", value: winPct + "%", icon: iconCheck },
      { label: "MAX DRAWDOWN", value: fmtUsd(maxDD, false), sub: ddText, cls: "neg", icon: iconDd },
    ];
    kpis.forEach((k) => {
      const el = document.createElement("div");
      el.className = "kpi-cell account-card";
      el.innerHTML =
        '<div class="kpi-header"><span class="kpi-icon">' + k.icon + '</span><div class="kpi-label">' + esc(k.label) + "</div></div>" +
        '<div class="kpi-value ' + (k.cls || "") + '">' + esc(k.value) + "</div>" +
        (k.sub ? '<div class="kpi-sub">' + esc(k.sub) + "</div>" : "");
      box.appendChild(el);
    });
  }

  /* cached daily aggregate — O(n) build on data load, invalidated when strategies reload */
  let cachedByDate = null;
  let cachedCurveByRange = new Map();
  function equityCurveByDate() {
    if (cachedByDate) return cachedByDate;
    const byDate = {};
    STATE.strategies.forEach((x) => {
      let prev = 0;
      (x.curve || []).forEach((pt) => {
        const v = money(pt.v);
        const change = v - prev;
        prev = v;
        byDate[pt.d] = (byDate[pt.d] || 0) + change;
      });
    });
    cachedByDate = byDate;
    return byDate;
  }

  let eqTooltipEl = null;

  function renderEquityCurve(hoverPt = null) {
    const canvas = $("#eq-canvas");
    if (!canvas) return;
    let ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const wrap = canvas.parentElement;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const viewport = `${window.innerWidth}:${window.innerHeight}:${dpr}`;
    const previous = canvas._equityLayout;
    const sameData = previous && previous.viewport === viewport && previous.range === STATE.timeRange && previous.strategies === STATE.strategies;
    if (sameData && previous.isLight === isLight &&
        ((previous.width === wrap.clientWidth && previous.height === wrap.clientHeight) || shellEl?.getAnimations().some(animation => animation.transitionProperty === "grid-template-columns"))) {
      previous.resize(hoverPt);
      return;
    }
    let w = wrap.clientWidth || 700;
    let h = wrap.clientHeight || 260;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = "100%";
    canvas.style.height = "100%";

    const series = sameData ? previous.series : equityCurve();
    if (series.length === 0) {
      canvas._equityLayout = null;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isLight ? "#6b6b70" : "#7a7c82";
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("No data for selected time range", w / 2, h / 2);
      return;
    }

    const vals = sameData ? previous.vals : series.map((x) => money(x.v));
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const range = maxV - minV || 1;
    const pad = range * 0.15;
    const top = maxV + pad;
    const bot = minV - pad;

    ctx.font = "10px IBM Plex Mono, monospace";
    const yTicks = [0, 0.25, 0.5, 0.75, 1];
    const leftPad = w <= 600 ? Math.ceil(Math.max(...yTicks.map(f => ctx.measureText(fmtUsd(bot + (top - bot) * f, false)).width))) + 12 : 96;
    const rightPad = w <= 600 ? 8 : 24;
    const topPad = w <= 600 ? 16 : 20;
    const bottomPad = w <= 600 ? 32 : 42;
    let plotW = Math.max(10, w - leftPad - rightPad);
    let plotH = Math.max(10, h - topPad - bottomPad);

    const x = (i) => leftPad + (i / (series.length - 1 || 1)) * plotW;
    const y = (v) => topPad + (1 - (v - bot) / (top - bot)) * plotH;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    const gridColor = isLight ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.06)";
    const zeroLineColor = isLight ? "rgba(0, 0, 0, 0.22)" : "rgba(255, 255, 255, 0.2)";
    const textColor = isLight ? "#6b6b70" : "#808288";

    let xTickCount;
    function drawAxes() {
      ctx.lineWidth = 1;
      ctx.font = "10px IBM Plex Mono, monospace";

      // Horizontal grid lines and Y-axis labels
      yTicks.forEach((f) => {
        const v = bot + (top - bot) * f;
        const yy = Math.round(y(v)) + 0.5;
        ctx.strokeStyle = gridColor;
        ctx.beginPath();
        ctx.moveTo(leftPad, yy);
        ctx.lineTo(w - rightPad, yy);
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(fmtUsd(v, false), leftPad - 8, yy);
      });

      // Zero baseline
      if (0 >= bot && 0 <= top) {
        const zy = Math.round(y(0)) + 0.5;
        ctx.strokeStyle = zeroLineColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(leftPad, zy);
        ctx.lineTo(w - rightPad, zy);
        ctx.stroke();
      }

      // Vertical grid lines and X-axis date labels
      const dateWidth = Math.max(ctx.measureText(series[0].d).width, ctx.measureText(series.at(-1).d).width);
      xTickCount = Math.min(series.length, Math.max(1, Math.floor(plotW / (dateWidth * 1.5 + 12)) + 1));
      let dateTicks;
      // Rounded observation indices can crowd labels even when the average gap fits.
      do {
        dateTicks = Array.from({ length: xTickCount }, (_, i) => {
          const idx = xTickCount === 1 ? series.length - 1 : Math.round(i * (series.length - 1) / (xTickCount - 1));
          const width = ctx.measureText(series[idx].d).width;
          const align = i === xTickCount - 1 ? "right" : i === 0 ? "left" : "center";
          const anchor = align === "right" ? w - rightPad : align === "left" ? leftPad : Math.round(x(idx)) + 0.5;
          const left = anchor - (align === "right" ? width : align === "center" ? width / 2 : 0);
          return { idx, align, anchor, left, right: left + width };
        });
        if (dateTicks.every((tick, i) => i === 0 || tick.left >= dateTicks[i - 1].right + 12)) break;
        xTickCount--;
      } while (xTickCount > 0);
      ctx.textBaseline = "top";
      for (const { idx, align, anchor } of dateTicks) {
        const xx = Math.round(x(idx)) + 0.5;
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(xx, topPad);
        ctx.lineTo(xx, topPad + plotH);
        ctx.stroke();

        ctx.fillStyle = textColor;
        ctx.textAlign = align;
        ctx.fillText(series[idx].d, anchor, topPad + plotH + 8);
      }
    }
    drawAxes();

    // ponytail: One plot bitmap; rebuild at final size, use cached paths if larger plots show resize artifacts.
    const plot = document.createElement("canvas");
    plot.width = canvas.width;
    plot.height = canvas.height;
    const screenCtx = ctx;
    ctx = plot.getContext("2d");
    ctx.scale(dpr, dpr);
    const basePlotW = plotW;
    const basePlotH = plotH;

    // Drawdown shading below rolling peak (O(n) with running-peak array)
    const runningPeaks = new Float64Array(series.length);
    let rPeak = -Infinity;
    for (let i = 0; i < series.length; i++) {
      if (vals[i] > rPeak) rPeak = vals[i];
      runningPeaks[i] = rPeak;
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x(0), y(vals[0]));
    series.forEach((pt, i) => ctx.lineTo(x(i), y(vals[i])));
    for (let i = series.length - 1; i >= 0; i--) {
      ctx.lineTo(x(i), y(runningPeaks[i]));
    }
    ctx.closePath();
    ctx.fillStyle = isLight ? "rgba(209, 77, 92, 0.08)" : "rgba(209, 77, 92, 0.12)";
    ctx.fill();
    ctx.restore();

    // Equity curve area gradient
    const grad = ctx.createLinearGradient(0, topPad, 0, topPad + plotH);
    grad.addColorStop(0, isLight ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.25)");
    grad.addColorStop(1, isLight ? "rgba(59, 130, 246, 0.01)" : "rgba(59, 130, 246, 0.0)");
    ctx.beginPath();
    ctx.moveTo(x(0), y(vals[0]));
    series.forEach((pt, i) => ctx.lineTo(x(i), y(vals[i])));
    ctx.lineTo(x(series.length - 1), topPad + plotH);
    ctx.lineTo(x(0), topPad + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Main equity curve line
    ctx.beginPath();
    ctx.moveTo(x(0), y(vals[0]));
    series.forEach((pt, i) => ctx.lineTo(x(i), y(vals[i])));
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();

    // 5-period Moving Average
    if (series.length >= 5) {
      const ma = series.map((_, i) => {
        const start = Math.max(0, i - 4);
        const slice = series.slice(start, i + 1);
        return slice.reduce((s, p) => s + money(p.v), 0) / slice.length;
      });
      ctx.beginPath();
      ctx.moveTo(x(0), y(ma[0]));
      ma.forEach((v, i) => ctx.lineTo(x(i), y(v)));
      ctx.strokeStyle = isLight ? "#d97706" : "#eab308";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Record-high membership follows data; resizing moves markers, never filters them.
    const dotRadius = series.length > 200 ? 1.5 : series.length > 80 ? 2 : 3;
    const sameValues = previous && previous.range === STATE.timeRange && previous.strategies === STATE.strategies &&
      previous.vals.length === vals.length && previous.vals.every((v, i) => v === vals[i]);
    let peakIndices = sameValues ? previous.peakIndices : null;
    if (!peakIndices) {
      peakIndices = [];
      let curMax = -Infinity;
      series.forEach((pt, i) => {
        if (vals[i] > curMax) {
          curMax = vals[i];
          peakIndices.push(i);
        }
      });
    }
    ctx.fillStyle = "#c49038";
    peakIndices.forEach((i) => {
      ctx.beginPath();
      ctx.arc(x(i), y(vals[i]), dotRadius, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx = screenCtx;
    ctx.drawImage(plot, 0, 0, w, h);

    // If hover point provided, draw vertical crosshair hairline and point highlight
    function drawHover(hoverPt) {
      if (hoverPt && hoverPt.idx >= 0 && hoverPt.idx < series.length) {
        const hx = Math.round(x(hoverPt.idx)) + 0.5;
        const hy = y(vals[hoverPt.idx]);

        // Vertical crosshair
        ctx.strokeStyle = isLight ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, topPad);
        ctx.lineTo(hx, topPad + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        // Highlight point circle
        ctx.beginPath();
        ctx.arc(hx, hy, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#3b82f6";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }
    }
    drawHover(hoverPt);
    canvas._equityLayout = {
      viewport, range: STATE.timeRange, strategies: STATE.strategies, isLight, series, vals, peakIndices, ticks: xTickCount, width: w, height: h, leftPad, rightPad, topPad, bottomPad,
      resize(hoverPt = null) {
        w = wrap.clientWidth || 700;
        h = wrap.clientHeight || 260;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        plotW = Math.max(10, w - leftPad - rightPad);
        plotH = Math.max(10, h - topPad - bottomPad);
        drawAxes();
        this.ticks = xTickCount;
        ctx.save();
        ctx.translate(leftPad, topPad);
        ctx.scale(plotW / basePlotW, plotH / basePlotH);
        ctx.drawImage(plot, -leftPad, -topPad, plot.width / dpr, plot.height / dpr);
        ctx.restore();
        drawHover(hoverPt);
      }
    };

    // Set up hover and tooltip listeners once per canvas
    if (!canvas._listenersAttached) {
      canvas._listenersAttached = true;
      if (!eqTooltipEl) {
        eqTooltipEl = document.createElement("div");
        eqTooltipEl.className = "eq-tooltip";
        eqTooltipEl.style.display = "none";
        wrap.appendChild(eqTooltipEl);
      }

      let touchPointer = null;
      function showPoint(e, touch = false) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const curSeries = equityCurve();
        if (curSeries.length === 0) return;

        const curVals = curSeries.map((p) => money(p.v));
        const curW = wrap.clientWidth || 700;
        const curH = wrap.clientHeight || 260;
        const cLeft = canvas._equityLayout.leftPad;
        const cRight = canvas._equityLayout.rightPad;
        const cPlotW = Math.max(10, curW - cLeft - cRight);

        if (!touch && (mx < cLeft - 10 || mx > curW - cRight + 10)) {
          if (eqTooltipEl) eqTooltipEl.style.display = "none";
          renderEquityCurve(null);
          return;
        }

        const ratio = Math.max(0, Math.min(1, (mx - cLeft) / cPlotW));
        const idx = Math.min(curSeries.length - 1, Math.max(0, Math.round(ratio * (curSeries.length - 1))));
        const pt = curSeries[idx];
        const val = curVals[idx];

        let peak = -Infinity;
        for (let j = 0; j <= idx; j++) if (curVals[j] > peak) peak = curVals[j];
        const dd = peak - val;

        renderEquityCurve({ idx });

        if (eqTooltipEl) {
          eqTooltipEl.innerHTML =
            '<div class="eq-tooltip-date">' + esc(pt.d) + '</div>' +
            '<div class="eq-tooltip-row"><span>Equity:</span><span class="eq-tooltip-val ' + clsSign(val) + '">' + fmtUsd(val, true) + '</span></div>' +
            '<div class="eq-tooltip-row"><span>Drawdown:</span><span class="eq-tooltip-val neg">' + fmtUsd(dd, false) + '</span></div>';
          eqTooltipEl.style.display = "block";

          const px = cLeft + (idx / (curSeries.length - 1 || 1)) * cPlotW;
          const tipW = eqTooltipEl.offsetWidth || 160;
          let tipX = px + 12;
          if (tipX + tipW > curW - 12) {
            tipX = px - tipW - 12;
          }
          eqTooltipEl.style.left = Math.max(8, tipX) + "px";
          eqTooltipEl.style.top = Math.max(8, Math.min(e.clientY - rect.top - 20, curH - 70)) + "px";
        }
      }

      canvas.addEventListener("mousemove", (e) => {
        if (touchPointer !== null || e.sourceCapabilities?.firesTouchEvents) return;
        showPoint(e);
      });
      canvas.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch" || !e.isPrimary || !canvas._equityLayout || touchPointer !== null) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const layout = canvas._equityLayout;
        if (mx < layout.leftPad || mx > wrap.clientWidth - layout.rightPad || my < layout.topPad || my > wrap.clientHeight - layout.bottomPad) return;
        touchPointer = e.pointerId;
        canvas.setPointerCapture(e.pointerId);
        showPoint(e, true);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch" && touchPointer === e.pointerId) showPoint(e, true);
      });
      function finishTouch(e) {
        if (touchPointer !== e.pointerId) return;
        touchPointer = null;
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      }
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(type, finishTouch);

      document.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "touch" || !e.isPrimary || wrap.contains(e.target)
          || STATE.active !== "overview" || !eqTooltipEl || eqTooltipEl.style.display === "none") return;
        eqTooltipEl.style.display = "none";
        renderEquityCurve(null);
      }, { passive: true });

      wrap.parentElement.addEventListener("click", (e) => {
        if (e.target.closest(".time-btn[data-range]") && eqTooltipEl) eqTooltipEl.style.display = "none";
      });

      canvas.addEventListener("mouseleave", (e) => {
        if (touchPointer !== null || e.sourceCapabilities?.firesTouchEvents) return;
        if (eqTooltipEl) eqTooltipEl.style.display = "none";
        renderEquityCurve(null);
      });
    }
  }

  function renderMonitorTable() {
    const tbody = $("#monitor-table tbody");
    tbody.innerHTML = "";
    const rows = sortRows(STATE.strategies).slice(0, 8);
    rows.forEach((s) => {
      const tr = document.createElement("tr");
      tr.className = "clickable";
      tr.addEventListener("click", () => {
        $$("tr.selected").forEach((r) => r.classList.remove("selected"));
        tr.classList.add("selected");
      });
      const status = money(s.positive_days_share) > 50 ? "neu" : "warn";
      const statusText = money(s.positive_days_share) > 50 ? "Current" : "Review";
      const pnl = money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1);
      tr.innerHTML =
        "<td>" + esc(s.name) + " <span style='font-size:11px;color:var(--muted);font-weight:400'>· " + esc(s.platform) + "</span></td>" +
        "<td class='num'>" + s.trades + "</td>" +
        "<td class='num " + clsSign(pnl) + "'>" + fmtUsd(pnl) + "</td>" +
        "<td class='num " + clsSign(money(s.daily_profit_factor) - 1) + "'>" + fmtNum(s.daily_profit_factor) + "</td>" +
        "<td class='num neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td><span class='pill " + status + "'>" + esc(statusText) + "</span></td>";
      tbody.appendChild(tr);
    });
    $("#equity-note");
  }

  function renderAlerts() {
    const list = $("#alerts");
    list.innerHTML = "";
    const alerts = [];
    STATE.strategies.forEach((s) => {
      const q = s.quality || {};
      if (s.status === "parse_error" || s.status === "missing_file") {
        alerts.push({ t: esc(s.name) + " · import failed", d: "check export file", cls: "neg" });
      }
      if (money(s.max_drawdown_usd) > 30000) {
        alerts.push({ t: esc(s.name) + " · risk unresolved", d: "no protective stop in baseline", cls: "warn" });
      }
      if (money(s.positive_days_share) < 40) {
        alerts.push({ t: esc(s.name) + " · low win-day share", d: s.positive_days_share.toFixed(0) + "% positive days", cls: "warn" });
      }
    });
    if (alerts.length === 0) {
      list.innerHTML = "<li style='color:var(--muted)'>No items requiring attention.</li>";
      return;
    }
    alerts.slice(0, 5).forEach((a) => {
      const li = document.createElement("li");
      li.style.display = "flex"; li.style.alignItems = "center"; li.style.gap = "8px";
      li.style.marginBottom = "8px";
      li.innerHTML =
        "<span class='pill " + a.cls + "'>" + a.cls + "</span>" +
        "<div style='font-size:12px;line-height:1.3;color:var(--text)'><div style='font-weight:500'>" + a.t + "</div>" +
        "<div style='font-size:11px'>" + a.d + "</div></div>";
      list.appendChild(li);
    });
  }

  /* library */
  function renderLibrary() {
    const tbody = $("#library-table tbody");
    tbody.innerHTML = "";
    const q = (STATE.libFilter || "").toLowerCase();
    const rows = sortRows(STATE.strategies).filter((s) =>
      (s.name + " " + s.platform + " " + (s.instrument || "")).toLowerCase().includes(q));
    rows.forEach((s) => {
      const tr = document.createElement("tr");
      tr.className = "clickable";
      const pfCls = money(s.daily_profit_factor) > 1 ? "pos" : "neg";
      tr.innerHTML =
        "<td>" + esc(s.name) + "</td>" +
        "<td>" + esc(s.platform) + "</td>" +
        "<td class='num'>" + esc(s.instrument) + "</td>" +
        "<td class='num'>" + s.trades + "</td>" +
        "<td class='num " + clsSign(money(s.total_net_pnl_usd)) + "'>" + fmtUsd(s.total_net_pnl_usd) + "</td>" +
        "<td class='num " + pfCls + "'>" + fmtNum(s.daily_profit_factor) + "</td>" +
        "<td class='num'>" + s.daily_sharpe_252.toFixed(2) + "</td>" +
        "<td class='num neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td><span class='pill neu'>Historical</span></td>";
      tr.addEventListener("click", () => {
        STATE.detail = s;
        setSection("detail");
        history.pushState(null, "", "#detail");
      });
      tbody.appendChild(tr);
    });
  }

  /* live monitor */
  function renderLiveMonitor() {
    const wrap = $("#live-table");
    if (!wrap) return;
    const tbody = wrap.querySelector("tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const all = STATE.strategies;
    const totalPnl = all.reduce((s, x) => s + money(x.total_net_pnl_usd), 0);
    const last30Net = equityCurve().length ? money(equityCurve()[equityCurve().length - 1].v) : 0;
    const maxDD = Math.max(...all.map((x) => money(x.max_drawdown_usd)));
    const avgWinDays = all.reduce((s, x) => s + money(x.positive_days_share), 0) / (all.length || 1);

    const summaryGrid = document.getElementById("live-summary");
    if (summaryGrid) {
      summaryGrid.innerHTML = `
        <div class="account-card summary-card">
          <div class="summary-label">TOTAL P&L</div>
          <div class="summary-value">${fmtUsd(totalPnl)}</div>
          <div class="summary-sub">backtest sizing</div>
        </div>
        <div class="account-card summary-card">
          <div class="summary-label">LAST 30 DAYS</div>
          <div class="summary-value ${clsSign(last30Net)}">${fmtUsd(last30Net)}</div>
          <div class="summary-sub">daily P&L summed</div>
        </div>
        <div class="account-card summary-card">
          <div class="summary-label">WINNING DAYS</div>
          <div class="summary-value">${avgWinDays.toFixed(1)}%</div>
          <div class="summary-sub">avg across ${all.length} strategies</div>
        </div>
        <div class="account-card summary-card">
          <div class="summary-label">MAX DRAWDOWN</div>
          <div class="summary-value neg">${fmtUsd(maxDD, false)}</div>
          <div class="summary-sub">portfolio peak-to-trough</div>
        </div>
      `;
    }

    STATE.strategies.forEach((s) => {
      const tr = document.createElement("tr");
      tr.className = "clickable";
      const dailyLossPct = Math.abs(money(s.worst_day_usd) / Math.max(money(s.total_net_pnl_usd), 1)) * 100;
      const maxLossPct = Math.abs(money(s.max_drawdown_usd) / Math.max(money(s.total_net_pnl_usd), 1)) * 100;
      const dailyBuffer = Math.max(0, 5 - dailyLossPct).toFixed(2);
      const maxBuffer = Math.max(0, 10 - maxLossPct).toFixed(2);
      const status = money(s.positive_days_share) > 50 ? "neu" : "warn";

      tr.innerHTML =
        "<td class='account-name'>" + esc(s.name) + " <span class='platform-tag'>" + esc(s.platform) + "</span></td>" +
        "<td class='num'><div class='account-balance'>" + fmtUsd(money(s.total_net_pnl_usd)) + "</div><div class='account-change " + clsSign(money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1)) + "'>" + fmtUsd(money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1)) + "/day</div></td>" +
        "<td class='num'><div class='metric-row'><span class='metric-label'>Daily loss</span><span class='metric-value'>" + dailyLossPct.toFixed(2) + "%</span></div><div class='metric-row buffer'><span class='metric-label'>Simulated buffer</span><span class='metric-value " + (dailyBuffer > 1 ? "pos" : "warn") + "'>" + dailyBuffer + "%</span></div></td>" +
        "<td class='num'><div class='metric-row'><span class='metric-label'>Max loss</span><span class='metric-value'>" + maxLossPct.toFixed(2) + "%</span></div><div class='metric-row buffer'><span class='metric-label'>Simulated buffer</span><span class='metric-value " + (maxBuffer > 2 ? "pos" : "warn") + "'>" + maxBuffer + "%</span></div></td>" +
        "<td class='num'><div class='metric-row'><span class='metric-label'>Win days</span><span class='metric-value'>" + s.positive_days_share.toFixed(1) + "%</span></div></td>" +
        "<td><span class='pill " + status + "'>" + (status === "neu" ? "Historical" : "Review") + "</span></td>";
      tbody.appendChild(tr);
    });
  }

  /* detail panel */
  function renderDetail() {
    const s = STATE.detail;
    if (!s) { setSection("library"); return; }
    $("#detail-title").textContent = esc(s.name);
    $("#detail-sub").textContent = s.platform + " · " + esc(s.instrument || "—") + " · " + s.trades + " trades";

    const img = $("#detail-chart-img");
    const canvas = $("#detail-canvas");
    if (s.chart_png) {
      img.src = s.chart_png;
      img.style.display = "block";
      canvas.style.display = "none";
    } else {
      img.style.display = "none";
      canvas.style.display = "block";
      renderStrategyCurve(s);
      attachChartObserver(canvas, () => renderStrategyCurve(s));
    }

    const tbody = $("#detail-metrics");
    tbody.innerHTML = "";
    const rows = [
      ["Total net P&L", fmtUsd(s.total_net_pnl_usd)],
      ["Profit factor", fmtNum(s.daily_profit_factor)],
      ["Sharpe (252)", s.daily_sharpe_252.toFixed(2)],
      ["Max drawdown", fmtUsd(s.max_drawdown_usd, false)],
      ["P&L / max DD", fmtNum(s.net_profit_to_max_drawdown)],
      ["Positive days", s.positive_days_share.toFixed(1) + "%"],
      ["Best day", fmtUsd(s.best_day_usd)],
      ["Worst day", fmtUsd(s.worst_day_usd, false)],
      ["Daily P&L std", fmtUsd(s.daily_pnl_std_usd)],
      ["Trades", s.trades.toLocaleString()],
      ["Closed trades", s.closed_trades.toLocaleString()],
      ["Active days", s.active_days.toLocaleString()],
      ["First date", s.first_date],
      ["Last date", s.last_date],
      ["Status", esc((s.status || "parsed"))],
    ];
    rows.forEach(([label, value]) => {
      const tr = document.createElement("tr");
      tr.innerHTML = "<td style='padding:6px 8px;border-bottom:1px solid var(--rule);color:var(--muted);font-size:12px'>" + esc(label) + "</td>" +
                     "<td style='padding:6px 8px;border-bottom:1px solid var(--rule);text-align:right;font-family:IBM Plex Mono,monospace;font-variant-numeric:tabular-nums'>" + value + "</td>";
      tbody.appendChild(tr);
    });
  }

  function renderStrategyCurve(s) {
    const canvas = $("#detail-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const wrap = canvas.parentElement;
    const w = wrap.clientWidth || 600;
    const h = 220;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = "100%"; canvas.style.height = h + "px";

    const curve = s.curve || [];
    if (curve.length === 0) return;
    const vals = curve.map((p) => money(p.v));
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const range = maxV - minV || 1;
    const pad = range * 0.2;
    const top = maxV + pad;
    const bot = minV - pad;
    const x = (i) => (i / (curve.length - 1 || 1)) * (w - 40) + 20;
    const y = (v) => h - 20 - ((v - bot) / (top - bot)) * (h - 40);

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#2a292e"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(20, y(0)); ctx.lineTo(w - 20, y(0)); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x(0), y(curve[0].v));
    curve.forEach((pt, i) => ctx.lineTo(x(i), y(pt.v)));
    ctx.strokeStyle = "#4a8ad6"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#7a7c82"; ctx.font = "11px IBM Plex Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText(curve[0].d, 20, h - 6);
    ctx.textAlign = "right";
    ctx.fillText(fmtUsd(vals[vals.length - 1], true), w - 24, h - 6);
  }

  /* column sort */
  $$("th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (STATE.sort.key === key) STATE.sort.dir *= -1;
      else { STATE.sort.key = key; STATE.sort.dir = -1; }
      if (STATE.active === "overview") renderMonitorTable();
      else if (STATE.active === "library") renderLibrary();
      else if (STATE.active === "live-monitor") renderLiveMonitor();
    });
  });

  function sortRows(rows) {
    const k = STATE.sort.key;
    return rows.slice().sort((a, b) => {
      let av, bv;
      if (k === "strategy" || k === "deployment") { av = a.name; bv = b.name; }
      else if (k === "platform") { av = a.platform; bv = b.platform; }
      else if (k === "instrument") { av = a.instrument; bv = b.instrument; }
      else if (k === "trades") { av = money(a.trades); bv = money(b.trades); }
      else if (k === "pnl" || k === "net") { av = money(a.total_net_pnl_usd); bv = money(b.total_net_pnl_usd); }
      else if (k === "live") { av = money(a.total_net_pnl_usd) / Math.max(money(a.active_days), 1); bv = money(b.total_net_pnl_usd) / Math.max(money(b.active_days), 1); }
      else if (k === "closed") { av = money(a.closed_trades); bv = money(b.closed_trades); }
      else if (k === "pf") { av = money(a.daily_profit_factor); bv = money(b.daily_profit_factor); }
      else if (k === "sharpe") { av = money(a.daily_sharpe_252); bv = money(b.daily_sharpe_252); }
      else if (k === "dd") { av = money(a.max_drawdown_usd); bv = money(b.max_drawdown_usd); }
      else if (k === "date") { av = a.last_date || ""; bv = b.last_date || ""; }
      else { av = 0; bv = 0; }
      if (av === bv) return 0;
      return av < bv ? -STATE.sort.dir : STATE.sort.dir;
    });
  }

  $("#lib-filter").addEventListener("input", (e) => {
    STATE.libFilter = e.target.value;
    if (STATE.active === "library") renderLibrary();
  });

  $("#btn-refresh").addEventListener("click", () => {
    const btn = $("#btn-refresh");
    btn.textContent = "Refreshing…";
    setTimeout(() => { load(); btn.textContent = "Refresh"; }, 600);
  });

  $("#detail-close").addEventListener("click", () => {
    STATE.detail = null;
    setSection("strategy-library");
    history.pushState(null, "", "#strategy-library");
  });

  const rangeLabels = { all: "All time", "1y": "Last year", "1q": "Last quarter", "1m": "1 month", "1w": "1 week", "1d": "1 day" };
  function updateRangeLabel() {
    const series = equityCurve();
    const startStr = series.length ? series[0].d : "YYYY-MM-DD";
    const endStr = series.length ? series[series.length - 1].d : "YYYY-MM-DD";
    const label = rangeLabels[STATE.timeRange] || rangeLabels.all;
    $("#overview-sub").textContent = `${label} | ${startStr} to ${endStr}`;
    const eqNote = $("#equity-note");
    if (eqNote) eqNote.textContent = `${startStr} to ${endStr}`;
  }
  $$("#overview .time-btn[data-range]").forEach((btn) => {
    setButtonSelected(btn, btn.dataset.range === STATE.timeRange);
    btn.addEventListener("click", () => {
      $$("#overview .time-btn[data-range]").forEach((b) => setButtonSelected(b, b === btn));
      STATE.timeRange = btn.dataset.range;
      localStorage.setItem("edgeos:timeRange", STATE.timeRange);
      updateRangeLabel();
      if (STATE.active === "overview") renderOverview();
    });
  });

  load();
})();
