const CHAT_GREETINGS = [
  "What strategy are we testing today?",
  "Describe your hypothesis or paste setup rules.",
  "What edge are we examining right now?",
  "Bring a thesis, let us test its assumptions.",
  "What market regime are you targeting?",
  "Let us inspect the edge, risks, and failure modes.",
  "Describe your setup. I will find the flaws.",
  "What parameters or rules should we evaluate?",
  "Ready to audit a strategy? State your premise.",
  "What trading thesis are we challenging?",
  "Let us break down your entry and exit rules.",
  "What is the regime and what invalidates it?",
  "Describe your setup and expected conditions.",
  "Ready to review your strategy hypothesis?",
  "What mechanics are we analyzing today?"
];
function getRandomGreeting() { return CHAT_GREETINGS[Math.floor(Math.random()*CHAT_GREETINGS.length)]; }
function randomizeGreeting() {
  const el = document.querySelector(".chat-greeting");
  if (el) el.textContent = getRandomGreeting();
}
/* EdgeOS — data-terminal app (dark). Real data from portfolio-research export reports. */
(function () {
  const savedRange = localStorage.getItem("edgeos:timeRange") || "all";
const VALID_RANGES = ["all", "1y", "1q", "1m", "1w", "1d"];
if (!VALID_RANGES.includes(savedRange)) localStorage.removeItem("edgeos:timeRange");
const STATE = { strategies: [], platforms: {}, active: "overview", overviewStrategy: null, sort: { key: "pnl", dir: -1 }, detail: null, detailTab: "equity", tradePage: 0, libSubTab: "library", pin: false, expanded: false, timeRange: savedRange };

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
      if (STATE.active === "detail" && STATE.detail) renderStrategyCurve(STATE.detail);
    });
  });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => {
      if (STATE.active === "overview") renderEquityCurve();
      if (STATE.active === "detail" && STATE.detail) renderStrategyCurve(STATE.detail);
    }, 200);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      requestAnimationFrame(() => {
        if (STATE.active === "overview") renderEquityCurve();
        if (STATE.active === "detail" && STATE.detail) renderStrategyCurve(STATE.detail);
      });
    }
  });
  const shellEl = document.querySelector(".shell");
  if (shellEl) {
    shellEl.addEventListener("transitionend", (e) => {
      if (e.propertyName === "grid-template-columns") {
        requestAnimationFrame(() => {
          if (STATE.active === "overview") renderEquityCurve();
          if (STATE.active === "detail" && STATE.detail) renderStrategyCurve(STATE.detail);
        });
      }
    });
  }

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const CANVAS = $(".canvas");
  // Chrome 101 lacks container queries; share the same content-width rules across browsers.
  new ResizeObserver(([entry]) => {
    requestAnimationFrame(() => {
      const width = entry.contentRect.width;
      CANVAS.classList.toggle("compact", width <= 780);
      CANVAS.classList.toggle("narrow", width <= 420);
      CANVAS.classList.toggle("tiny", width <= 240);
      CANVAS.style.setProperty("--content-width", width + "px");
    });
  }).observe(CANVAS);
  function setButtonSelected(button, selected) {
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  /* One range selection across Overview and Strategy detail; navigation resets it to All. */
  function selectRange(range) {
    $$(".time-btn[data-range]").forEach((b) => setButtonSelected(b, b.dataset.range === range));
  }
  function resetRangeButtons() { selectRange("all"); }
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
    document.documentElement.dataset.presentation = PHONE ? "mobile" : "desktop";
    shellEl.style.setProperty("--phone-panel-width", expandedWidth + "px");
    const isPinned = !MOBILE && !!STATE.pin;
    const isExpanded = isPinned || isHovered;
    STATE.expanded = isExpanded;
    $("#sidebar-backdrop").hidden = !(PHONE && isExpanded);
    shellEl.classList.toggle("mobile-shift", MOBILE && !PHONE && widerMobile.matches && isExpanded);
    shellEl.classList.toggle("rail-open", PHONE && isExpanded);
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
  /* Phone only: the backdrop owns the first tap, so nothing under the open panel is activated.
     Close on click, not pointerdown: hiding the backdrop before the tap resolves lets the
     synthesized click land on the content revealed underneath. */
  $("#sidebar-backdrop").addEventListener("pointerdown", (e) => { e.stopPropagation(); }, { passive: true });
  $("#sidebar-backdrop").addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    cancelHover(); dragAwaitingReentry = false; isHovered = false; updateSidebar();
  }, true);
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
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (!typing || !window.visualViewport || window.visualViewport.scale !== 1) {
      document.documentElement.style.removeProperty("--usable-height");
      return;
    }
    document.documentElement.style.setProperty("--usable-height", window.visualViewport.height + "px");
  }
  window.visualViewport?.addEventListener("resize", fitVisualViewport);
  document.addEventListener("focusin", fitVisualViewport);
  document.addEventListener("focusout", () => setTimeout(fitVisualViewport, 0));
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
      if (STATE.overviewStrategy) STATE.overviewStrategy = STATE.strategies.find(strategy => strategy.platform === STATE.overviewStrategy.platform && strategy.name === STATE.overviewStrategy.name) || null;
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
    box.replaceChildren();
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
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (CANVAS) CANVAS.scrollTop = 0;
    $$(".section").forEach((s) => (s.scrollTop = 0));

    if (STATE.active !== id) {
      if (id !== "overview") STATE.overviewStrategy = null;
      STATE.timeRange = "all";
      localStorage.setItem("edgeos:timeRange", "all");
      resetRangeButtons();
      if (STATE.active === "accounts" && id !== "accounts" && ACC_SELECTED) closeAccount();
      if ((STATE.active === "settings" || STATE.active === "integrations") && id !== "settings" && id !== "integrations" && INT_LOGIN_OPEN) closeIntegrationLogin(false);
    }

    if (id === "detail") {
      $$(".rail-link").forEach((a) => a.classList.toggle("active", a.dataset.section === "strategy-library"));
    } else if (id === "integrations") {
      $$(".rail-link").forEach((a) => {
        const active = a.dataset.section === "settings";
        a.classList.toggle("active", active);
        a.setAttribute("aria-current", active ? "true" : "false");
      });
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
      $$(".time-btn[data-range]").forEach((b) => setButtonSelected(b, b.dataset.range === STATE.timeRange));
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
      renderIntegrations();
      loadConnections();
      $$("#theme-options button").forEach((b) => setButtonSelected(b, b.getAttribute("data-theme-val") === currentThemeChoice));
    }
    else if (id === "integrations") {
      renderIntegrations();
      loadConnections();
    }
    else if (id === "accounts") {
      renderAccounts();
    }
    else if (id === "builder") {
      loadChatHistory();
      if (!$("#chat").classList.contains("started")) randomizeGreeting();
      $("#ai-input").focus();
    }
  }
  /* Provider-supplied identity only: magic ID, else comment. Never inferred from the symbol. */
  const { strategyKey: accStrategyKey, realizedCurves } = window.EdgeOSAttribution;
  function accRow(row, withStrategy) {
    const pnl = row.profit == null ? "—" : fmtUsd(row.profit);
    return "<tr><td>" + esc(row.symbol || "—") + "</td>" +
      (withStrategy ? "<td>" + esc(accStrategyKey(row) || "—") + "</td>" : "") +
      "<td>" + esc(row.action || "—") +
      "</td><td class='num'>" + (row.volume == null ? "—" : money(row.volume).toFixed(2)) +
      "</td><td class='num'>" + (row.price == null ? "—" : money(row.price).toFixed(2)) +
      "</td><td class='num " + (row.profit == null ? "" : clsSign(row.profit)) + "'>" + pnl +
      "</td><td>" + esc(row.timeText || "—") + "</td></tr>";
  }
  function accTable(tbodySel, rows, emptyText) {
    const tbody = $(tbodySel);
    const withStrategy = tbodySel === "#acc-history-table tbody";
    const columns = withStrategy ? 7 : 6;
    tbody.innerHTML = rows.length ? rows.map((row) => accRow(row, withStrategy)).join("")
      : "<tr><td colspan='" + columns + "' class='small muted' style='text-align:center;padding:16px;'>" + emptyText + "</td></tr>";
  }
  const ACC_SERIES_COLORS = ["#3b82f6", "#c49038", "#3a9b76", "#a06bd4", "#5cb8d1"];
  function accChartLabel(ms) {
    const d = new Date(ms);
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "—";
  }
  /* Two-line chart: realized cumulative P&L per identified strategy, plus the sum of those groups. */
  function drawAccChart(canvas, curves) {
    if (!canvas || !canvas.parentElement.clientWidth) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight || 260;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const ink = isLight ? "#6b6b70" : "#8a8d96";
    if (!curves.combined.length) {
      canvas._equityLayout = null;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("No provider-identified realized trades", w / 2, h / 2);
      return;
    }
    const times = curves.combined.map((p) => p.t);
    const values = [
      ...curves.combined.map((p) => p.v),
      ...curves.series.flatMap((series) => series.points.map((p) => p.v))
    ];
    const t0 = times[0];
    const t1 = times[times.length - 1];
    const minV = Math.min(0, ...values);
    const maxV = Math.max(0, ...values);
    const span = maxV - minV || 1;
    const left = 8;
    const right = 8;
    const top = 10;
    const bottom = 24;
    const plotW = Math.max(10, w - left - right);
    const plotH = Math.max(10, h - top - bottom);
    const x = (t) => left + (t1 === t0 ? plotW : ((t - t0) / (t1 - t0)) * plotW);
    const y = (v) => top + (1 - (v - minV) / span) * plotH;
    ctx.strokeStyle = isLight ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, Math.round(y(0)) + 0.5);
    ctx.lineTo(left + plotW, Math.round(y(0)) + 0.5);
    ctx.stroke();
    curves.series.forEach((series) => {
      ctx.strokeStyle = series.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left, y(0));
      series.points.forEach((p) => ctx.lineTo(x(p.t), y(p.v)));
      ctx.stroke();
    });
    ctx.strokeStyle = isLight ? "#1f2226" : "#e8e9eb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    curves.combined.forEach((p, i) => (i ? ctx.lineTo(x(p.t), y(p.v)) : ctx.moveTo(x(p.t), y(p.v))));
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = "10px IBM Plex Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText(fmtUsd(maxV, false), left, top + 4);
    ctx.fillText(fmtUsd(minV, false), left, h - 12);
    ctx.textAlign = "right";
    ctx.fillText(accChartLabel(t1), left + plotW, h - 12);
    if (t1 !== t0) {
      ctx.textAlign = "left";
      ctx.fillText(accChartLabel(t0), left, h - 12);
    }
  }
  function renderAccountAnalytics(account) {
    const curves = realizedCurves(account.recentHistory);
    curves.series.forEach((series, i) => { series.color = ACC_SERIES_COLORS[i % ACC_SERIES_COLORS.length]; });
    const card = document.getElementById("acc-equity-canvas");
    if (card && card.closest(".card")) card.closest(".card").hidden = false;
    const legend = $("#acc-legend");
    legend.hidden = false;
    legend.replaceChildren();
    curves.series.forEach((series) => {
      const item = document.createElement("span");
      item.className = "acc-legend-item";
      item.setAttribute("aria-label", series.key + ": " + series.trades + " trades, " + fmtUsd(series.net));
      item.innerHTML = "<i aria-hidden='true' style='background:" + series.color + "'></i>" +
        "<span aria-hidden='true'>" + esc(series.key) + "</span>" +
        "<span class='acc-legend-meta' aria-hidden='true'>" + series.trades + " trades · " + fmtUsd(series.net) + "</span>";
      legend.appendChild(item);
    });
    $("#acc-strategy-count").textContent = curves.series.length + " identified";
    const note = $("#acc-curve-note");
    note.textContent = curves.series.length
      ? "Cumulative realized P&L by comment/magic. The heavier line sums those groups." +
        (curves.skipped ? " " + curves.skipped + " unattributed rows excluded." : "")
      : "No strategy attribution in this snapshot.";
    note.hidden = false;
    const canvas = $("#acc-equity-canvas");
    const wrap = canvas && canvas.closest(".acc-chart-wrap");
    if (wrap) wrap.hidden = !curves.series.length;
    canvas._accCurves = curves;
    drawAccChart(canvas, curves);
    attachChartObserver(canvas, () => drawAccChart(canvas, canvas._accCurves));
  }
  /* Accounts become available only after a private authenticated service exists. */
  const ACC_SESSION_KEY = "edgeos:accounts:session";
  let ACC_SELECTED = null;
  let ACC_ACCOUNTS = null;
  let ACC_LIST_NOTE = "Loading account snapshot…";
  const ACC_VIEW = window.EdgeOSAccountsView || null;
  function accSessionExisted() {
    try { return localStorage.getItem(ACC_SESSION_KEY) === "1"; } catch { return false; }
  }
  function accMarkSession(existed) {
    try {
      if (existed) localStorage.setItem(ACC_SESSION_KEY, "1");
      else localStorage.removeItem(ACC_SESSION_KEY);
    } catch {}
  }
  let ACC_HAD_SESSION = accSessionExisted();
  let ACC_CONNECTIONS = null;
  let ACC_CONNECTIONS_STATE = "unknown";
  let ACC_SESSION_STATE = "unknown";
  let INT_LOGIN_OPEN = false;
  const ACC_VIEW_MODE_KEY = "edgeos:accounts:view";
  let ACC_VIEW_MODE = (() => {
    try {
      const stored = localStorage.getItem(ACC_VIEW_MODE_KEY);
      return stored === "cards" || stored === "grid" ? stored : "list";
    } catch { return "list"; }
  })();
  let ACC_SOURCE = { provider: null, connectionId: null };
  const ACC_OPENING = { rows: [], loaded: false };
  function accSetViewMode(mode) {
    ACC_VIEW_MODE = mode === "cards" || mode === "grid" ? mode : "list";
    try { localStorage.setItem(ACC_VIEW_MODE_KEY, ACC_VIEW_MODE); } catch {}
    $$("[data-acc-view]").forEach((button) => {
      const on = button.getAttribute("data-acc-view") === ACC_VIEW_MODE;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderAccountList();
  }
  function accSourceConnection() {
    if (!ACC_SOURCE.connectionId || !Array.isArray(ACC_CONNECTIONS)) return null;
    return ACC_CONNECTIONS.find((connection) => connection.id === ACC_SOURCE.connectionId) || null;
  }
  function accSourceAccounts() {
    const accounts = ACC_ACCOUNTS && Array.isArray(ACC_ACCOUNTS.accounts) ? ACC_ACCOUNTS.accounts : null;
    if (!accounts) return null;
    const connection = accSourceConnection();
    if (!connection) return [];
    /* credentialId is the Myfxbook login that discovered the account; connectionId is the
       per-account broker link. Legacy rows without a login fall back when only one is linked. */
    const singleLogin = Array.isArray(ACC_CONNECTIONS) && ACC_CONNECTIONS.length === 1;
    return accounts.filter((account) => account.credentialId
      ? account.credentialId === connection.id
      : singleLogin);
  }
  function accAccountsForConnection(id) {
    const accounts = ACC_ACCOUNTS && Array.isArray(ACC_ACCOUNTS.accounts) ? ACC_ACCOUNTS.accounts : null;
    if (!accounts) return 0;
    const singleLogin = Array.isArray(ACC_CONNECTIONS) && ACC_CONNECTIONS.length === 1;
    return accounts.filter((account) => account.credentialId
      ? account.credentialId === id
      : singleLogin).length;
  }
  function accChooseProvider(provider) {
    ACC_SOURCE = { provider: provider, connectionId: null };
    renderSource();
    renderAccountList();
  }
  function accChooseConnection(connection) {
    ACC_SOURCE = { provider: "myfxbook", connectionId: connection ? connection.id : null };
    renderSource();
    renderAccountList();
    window.scrollTo(0, 0);
  }
  function accClearSource() {
    ACC_SOURCE = { provider: null, connectionId: null };
    renderSource();
    renderAccountList();
    const provider = $("#acc-provider-list button");
    if (provider) provider.focus({ preventScroll: false });
  }
  /* Provider first, then the Myfxbook login: the account list stays hidden until both are chosen. */
  function renderSource() {
    const list = $("#acc-provider-list");
    const connectionsBox = $("#acc-connection-list");
    const selectedBox = $("#acc-source-selected");
    const state = $("#acc-source-state");
    const card = $("#acc-linked-card");
    const caption = $("#acc-accounts-caption");
    if (!list || !connectionsBox || !selectedBox || !card) return;
    const connections = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS : [];
    const connection = accSourceConnection();
    const signedIn = ACC_SESSION_STATE === "signed-in";
    const ready = ACC_CONNECTIONS_STATE === "ok";
    const myfxbookOpen = ready && connections.length > 0;
    list.replaceChildren();
    const myfxbook = document.createElement("button");
    myfxbook.type = "button";
    myfxbook.className = "int-row acc-provider" + (ACC_SOURCE.provider === "myfxbook" ? " active" : "");
    myfxbook.disabled = !myfxbookOpen;
    myfxbook.setAttribute("aria-pressed", ACC_SOURCE.provider === "myfxbook" ? "true" : "false");
    myfxbook.innerHTML = "<span class='int-id'><strong>Myfxbook</strong><span class='small muted-label'>" +
      (!signedIn ? "Sign in to load" : !ready ? "Checking…" : connections.length ? connections.length + (connections.length === 1 ? " login" : " logins") : "Not linked") +
      "</span></span><span class='int-meta'><span class='pill " + (myfxbookOpen ? "pos" : "neu") + "'>" + (myfxbookOpen ? "Linked" : "Unavailable") + "</span></span>" +
      "<span class='int-actions'><span class='acc-row-go'>" + (ACC_SOURCE.provider === "myfxbook" ? "Selected" : "Choose →") + "</span></span>";
    myfxbook.addEventListener("click", () => accChooseProvider("myfxbook"));
    list.appendChild(myfxbook);
    const mt5 = document.createElement("button");
    mt5.type = "button";
    mt5.className = "int-row int-row-disabled acc-provider";
    mt5.disabled = true;
    mt5.innerHTML = "<span class='int-id'><strong>Direct MT5</strong><span class='small muted-label'>Native connector</span></span><span class='int-meta'><span class='pill neu'>Unavailable</span></span><span class='int-actions'><span class='small muted-label'>After Myfxbook</span></span>";
    list.appendChild(mt5);
    const choosing = ACC_SOURCE.provider === "myfxbook" && !connection;
    if (choosing) {
      connectionsBox.hidden = false;
      connectionsBox.replaceChildren();
      if (ready && connections.length) {
        connections.forEach((item) => {
          const count = accAccountsForConnection(item.id);
          const button = document.createElement("button");
          button.type = "button";
          button.className = "int-row acc-connection";
          button.innerHTML = "<span class='int-id'><strong>" + esc(item.label) + "</strong>" +
            "<span class='small muted-label int-email'>" + esc(item.emailMasked) + " · " + (count ? count + (count === 1 ? " account" : " accounts") : "No accounts yet") + "</span></span>" +
            "<span class='int-meta'><span class='pill " + esc(item.statusClass) + "'>" + esc(item.statusText) + "</span><span class='small muted-label'>" + esc(item.lastAttemptText) + "</span></span>" +
            "<span class='int-actions'><span class='acc-row-go'>Open →</span></span>";
          button.setAttribute("aria-label", "Read accounts for " + item.label + ", " + item.emailMasked);
          button.addEventListener("click", () => accChooseConnection(item));
          connectionsBox.appendChild(button);
        });
      } else {
        const hint = document.createElement("p");
        hint.className = "small muted";
        hint.textContent = signedIn
          ? "No Myfxbook login is linked yet. Connect it in Settings > Integrations."
          : "Sign in with the owner passphrase to load your Myfxbook logins.";
        connectionsBox.appendChild(hint);
      }
    } else {
      connectionsBox.hidden = true;
    }
    selectedBox.hidden = !connection;
    if (connection) {
      const name = $("#acc-source-name");
      const meta = $("#acc-source-meta");
      if (name) name.textContent = connection.label;
      if (meta) meta.textContent = "Myfxbook · " + connection.emailMasked + " · " + connection.statusText;
    }
    if (state) {
      state.textContent = !signedIn
        ? "Signed out"
        : connection ? "Reading" : ACC_SOURCE.provider ? "Choose login" : "Not selected";
      state.className = "pill " + (connection ? "pos" : "neu");
    }
    card.hidden = !connection;
    const heading = $("#acc-accounts-heading");
    if (heading) heading.textContent = connection ? connection.label : "Accounts";
    if (caption) caption.textContent = connection ? connection.emailMasked : "";
    const back = $("#acc-source-change");
    if (back) back.hidden = !connection;
  }
  function accFreshnessClass(freshness) {
    return freshness === "fresh" ? "pos" : freshness === "stale" ? "warn" : "neu";
  }
  async function accReadJson(response) {
    try { return await response.json(); } catch { return null; }
  }
  function accSetEmpty(message, allowSync) {
    const empty = $("#acc-empty");
    if (!empty) return;
    empty.hidden = !message;
    const text = $("#acc-empty-message");
    if (text) text.textContent = message || "";
    const sync = $("#acc-empty-sync");
    if (sync) sync.hidden = !allowSync;
    if (message) accHideViews();
  }
  /* Provider state is independent of discovered accounts: Linked survives an empty account list. */
  function accLinked() {
    return ACC_CONNECTIONS_STATE === "ok" ? (ACC_CONNECTIONS || []).length > 0 : null;
  }
  function accShowView(mode) {
    const listWrap = $("#acc-list-wrap");
    const cardsWrap = $("#acc-cards-wrap");
    const gridWrap = $("#acc-grid-wrap");
    if (listWrap) listWrap.hidden = mode !== "list";
    if (cardsWrap) cardsWrap.hidden = mode !== "cards";
    if (gridWrap) gridWrap.hidden = mode !== "grid";
  }
  function accHideViews() {
    ["#acc-list-wrap", "#acc-cards-wrap", "#acc-grid-wrap"].forEach((selector) => {
      const node = $(selector);
      if (node) node.hidden = true;
    });
  }
  function accBindAccountButtons(root, accounts) {
    root.querySelectorAll("[data-acc]").forEach((node) => {
      const index = Number(node.getAttribute("data-acc"));
      const account = accounts[index];
      if (!account) return;
      const open = () => openAccount(account);
      node.addEventListener("click", open);
      node.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      });
    });
  }
  function renderAccountList() {
    const count = $("#acc-list-count");
    const connection = accSourceConnection();
    const accounts = accSourceAccounts();
    $$("[data-acc-view]").forEach((button) => {
      const on = button.getAttribute("data-acc-view") === ACC_VIEW_MODE;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (!connection) {
      if (count) count.textContent = "—";
      accHideViews();
      accSetEmpty("", false);
      return;
    }
    if (count) count.textContent = accounts ? String(accounts.length) : "—";
    if (!accounts || !accounts.length) {
      accHideViews();
      if (accLinked() === false) {
        accSetEmpty("No providers linked yet. Connect Myfxbook in Settings > Integrations.", false);
      } else {
        accSetEmpty("No accounts discovered for this Myfxbook login yet. Sync to ask the provider.", true);
      }
      return;
    }
    const tbody = $("#acc-list-table tbody");
    if (tbody) {
      tbody.innerHTML = accounts.map((account, index) =>
        "<tr data-acc=\"" + index + "\"><td><strong>" + esc(account.maskedBrokerId) + "</strong></td>" +
        "<td><span class=\"pill neu acc-provider-badge\">" + esc(account.provider || "Unknown provider") + "</span></td>" +
        "<td>" + esc(account.currency || "—") + "</td>" +
        "<td class=\"num\">" + (account.balance == null ? "—" : fmtUsd(account.balance, false)) + "</td>" +
        "<td class=\"num\">" + (account.equity == null ? "—" : fmtUsd(account.equity, false)) + "</td>" +
        "<td>" + esc(account.providerLastUpdateText) +
        " <span class=\"pill " + accFreshnessClass(account.freshness) + "\">" + esc(account.freshnessText || "Unknown") + "</span></td></tr>"
      ).join("");
      accBindAccountButtons(tbody, accounts);
    }
    const cards = $("#acc-cards-wrap");
    if (cards) {
      cards.innerHTML = accounts.map((account, index) => {
        const fresh = accFreshnessClass(account.freshness);
        return "<button type='button' class='acc-card' data-acc='" + index + "' aria-label='Open " + esc(account.maskedBrokerId) + " from " + esc(account.provider) + "'>" +
          "<span class='acc-card-top'><strong>" + esc(account.maskedBrokerId) + "</strong><span class='pill " + fresh + "'>" + esc(account.freshnessText || "Unknown") + "</span></span>" +
          "<span class='small muted-label'>" + esc(account.provider) + " · " + esc(account.currency || "—") + "</span>" +
          "<span class='acc-card-figs'><span><em>Balance</em><b>" + (account.balance == null ? "—" : fmtUsd(account.balance, false)) + "</b></span>" +
          "<span><em>Equity</em><b>" + (account.equity == null ? "—" : fmtUsd(account.equity, false)) + "</b></span></span>" +
          "<span class='acc-card-foot small muted-label'>Updated " + esc(account.providerLastUpdateText) + "<span class='acc-card-go'>Open →</span></span>" +
          "</button>";
      }).join("");
      accBindAccountButtons(cards, accounts);
    }
    const grid = $("#acc-grid-wrap");
    if (grid) {
      grid.innerHTML = accounts.map((account, index) =>
        "<button type='button' class='acc-grid-item' data-acc='" + index + "' aria-label='Open " + esc(account.maskedBrokerId) + "'>" +
        "<span class='acc-grid-top'><strong>" + esc(account.maskedBrokerId) + "</strong><span class='pill " + accFreshnessClass(account.freshness) + "'>" + esc(account.freshnessText || "Unknown") + "</span></span>" +
        "<span class='acc-grid-bal'>" + (account.balance == null ? "—" : fmtUsd(account.balance, false)) + "</span>" +
        "<span class='small muted-label'>" + esc(account.currency || "—") + " · equity " + (account.equity == null ? "—" : fmtUsd(account.equity, false)) + "</span>" +
        "</button>"
      ).join("");
      accBindAccountButtons(grid, accounts);
    }
    accShowView(ACC_VIEW_MODE);
    accSetEmpty("", false);
  }
  function setIntegrationSession(state) {
    ACC_SESSION_STATE = state;
    const pill = $("#int-session-state");
    if (!pill) return;
    pill.textContent = ACC_VIEW && ACC_VIEW.integrationSessionText
      ? ACC_VIEW.integrationSessionText(state)
      : state === "signed-in" ? "Owner session active" : state === "signed-out" ? "Sign in required" : "Checking session…";
    pill.className = "pill " + (state === "signed-in" ? "pos" : "neu");
  }
  function setIntegrationNote(text) {
    const note = $("#int-status");
    if (note) note.textContent = text || "";
  }
  function renderIntegrations() {
    const status = $("#int-myfxbook-status");
    const email = $("#int-myfxbook-email-mask");
    const actions = $("#int-myfxbook-actions");
    if (!status || !actions) return;
    const provider = ACC_VIEW && ACC_VIEW.providerState
      ? ACC_VIEW.providerState(ACC_CONNECTIONS)
      : { linked: Array.isArray(ACC_CONNECTIONS) && ACC_CONNECTIONS.length > 0, statusText: Array.isArray(ACC_CONNECTIONS) && ACC_CONNECTIONS.length ? "Linked" : "Available", statusClass: "neu", emailMasked: "", extraCount: 0 };
    status.textContent = provider.statusText;
    status.className = "pill " + (provider.statusClass || (provider.linked ? "pos" : "neu"));
    const summary = $("#int-summary");
    if (summary) {
      const count = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS.length : 0;
      summary.textContent = ACC_CONNECTIONS_STATE === "signed-out"
        ? "Sign in required"
        : ACC_CONNECTIONS_STATE === "error"
          ? "Unavailable"
          : count > 0
            ? count + (count === 1 ? " linked" : " linked")
            : "Not connected";
      summary.className = "pill " + (count > 0 && ACC_CONNECTIONS_STATE === "ok" ? "pos" : "neu");
    }
    if (email) {
      email.hidden = !provider.linked;
      email.textContent = provider.linked
        ? provider.emailMasked + (provider.extraCount ? " +" + provider.extraCount + " more" : "")
        : "";
    }
    actions.innerHTML = provider.linked
      ? "<button class=\"btn ghost btn-sm\" id=\"int-myfxbook-disconnect\" type=\"button\" data-int-action=\"disconnect\">Disconnect</button>" +
        "<button class=\"btn primary btn-sm\" id=\"int-myfxbook-sync\" type=\"button\" data-int-action=\"sync\">Sync now</button>"
      : "<button class=\"btn primary btn-sm\" id=\"int-myfxbook-connect\" type=\"button\" data-int-action=\"connect\">Connect</button>";
  }
  function closeIntegrationLogin(restoreFocus) {
    INT_LOGIN_OPEN = false;
    const form = $("#int-myfxbook-form");
    if (form) form.reset();
    const view = $("#int-login-view");
    const list = $("#int-list");
    if (view) view.hidden = true;
    if (list) list.hidden = false;
    if (!restoreFocus) return;
    const target = $("#int-myfxbook-connect") || $("#int-myfxbook-row");
    if (target) target.focus();
  }
  function openIntegrationLogin() {
    const view = $("#int-login-view");
    const list = $("#int-list");
    if (!view || !list) return;
    const form = $("#int-myfxbook-form");
    if (form) form.reset();
    INT_LOGIN_OPEN = true;
    list.hidden = true;
    view.hidden = false;
    const status = $("#int-login-status");
    if (status) {
      status.textContent = ACC_SESSION_STATE === "signed-out" ? "Sign in from Accounts first, then return here to connect Myfxbook." : "";
      delete status.dataset.errorCode;
    }
    setIntegrationNote("");
    const email = $("#int-myfxbook-email");
    if (email) email.focus();
  }
  async function loadConnections() {
    ACC_CONNECTIONS_STATE = "unknown";
    renderIntegrations();
    try {
      const response = await fetch("/api/connections", { credentials: "same-origin", cache: "no-store" });
      if (response.status === 401) {
        ACC_CONNECTIONS = null;
        ACC_CONNECTIONS_STATE = "signed-out";
        setIntegrationSession("signed-out");
        renderIntegrations();
        setIntegrationNote("Sign in from Accounts to connect or manage Myfxbook.");
        if (STATE.active === "accounts") { renderSource(); renderAccountList(); }
        return;
      }
      setIntegrationSession("signed-in");
      if (!response.ok) {
        ACC_CONNECTIONS = null;
        ACC_CONNECTIONS_STATE = "error";
        renderIntegrations();
        setIntegrationNote(ACC_VIEW && ACC_VIEW.connectionLoadFailure
          ? ACC_VIEW.connectionLoadFailure(response.status)
          : "Myfxbook connections could not be loaded. Try again.");
        if (STATE.active === "accounts") { renderSource(); renderAccountList(); }
        return;
      }
      const payload = await accReadJson(response);
      ACC_CONNECTIONS = ACC_VIEW && ACC_VIEW.mapConnections ? ACC_VIEW.mapConnections(payload) : [];
      ACC_CONNECTIONS_STATE = "ok";
      renderIntegrations();
      setIntegrationNote(ACC_CONNECTIONS.length ? "" : "No provider linked yet. Connect Myfxbook to discover accounts.");
      if (STATE.active === "accounts") { renderSource(); renderAccountList(); }
    } catch (error) {
      ACC_CONNECTIONS = null;
      ACC_CONNECTIONS_STATE = "error";
      renderIntegrations();
      setIntegrationNote(ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.");
      if (STATE.active === "accounts") { renderSource(); renderAccountList(); }
    }
  }
  async function disconnectMyfxbook(button) {
    if (!Array.isArray(ACC_CONNECTIONS) || !ACC_CONNECTIONS.length) return;
    const ids = ACC_CONNECTIONS.map((item) => item.id).filter((id) => typeof id === "string" && id);
    if (!ids.length) return;
    const original = button ? button.textContent : "";
    if (button) { button.disabled = true; button.textContent = "Disconnecting…"; }
    setIntegrationNote("Disconnecting Myfxbook…");
    try {
      let failed = false;
      for (const id of ids) {
        const response = await fetch("/api/connections/" + encodeURIComponent(id), {
          method: "DELETE",
          credentials: "same-origin",
          cache: "no-store"
        });
        if (response.status === 401) {
          ACC_CONNECTIONS = null;
          ACC_CONNECTIONS_STATE = "signed-out";
          setIntegrationSession("signed-out");
          renderIntegrations();
          setIntegrationNote("Your session expired. Sign in again.");
          if (STATE.active === "accounts") showSignedOut(true);
          return;
        }
        if (response.status !== 204 && response.status !== 404) failed = true;
      }
      if (failed) {
        setIntegrationNote("Could not disconnect Myfxbook. Try again.");
        return;
      }
      await loadConnections();
      setIntegrationNote("Myfxbook disconnected.");
      if (STATE.active === "accounts") {
        const listNote = $("#acc-list-note");
        if (listNote) listNote.textContent = "";
        renderAccountList();
      }
    } catch (error) {
      setIntegrationNote(ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.");
    } finally {
      if (button) { button.disabled = false; button.textContent = original; }
    }
  }
  async function submitIntegrationLogin(event) {
    event.preventDefault();
    const form = $("#int-myfxbook-form");
    const emailInput = $("#int-myfxbook-email");
    const passwordInput = $("#int-myfxbook-password");
    const button = $("#int-myfxbook-submit");
    const status = $("#int-login-status");
    if (!form || !emailInput || !passwordInput || !button || !status) return;
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!email || !password) {
      status.textContent = "Enter your Myfxbook email and password.";
      return;
    }
    button.disabled = true;
    status.textContent = "Connecting Myfxbook…";
    delete status.dataset.errorCode;
    try {
      const response = await fetch("/api/connections", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: "Myfxbook", email, password })
      });
      if (response.status === 201) {
        const created = await accReadJson(response);
        if (created && ACC_VIEW && ACC_VIEW.connection) {
          if (!Array.isArray(ACC_CONNECTIONS)) ACC_CONNECTIONS = [];
          const mapped = ACC_VIEW.connection(created);
          ACC_CONNECTIONS = ACC_CONNECTIONS.filter((item) => item.id !== mapped.id).concat([mapped]);
        }
        ACC_CONNECTIONS_STATE = "ok";
        setIntegrationSession("signed-in");
        form.reset();
        closeIntegrationLogin(false);
        renderIntegrations();
        setIntegrationNote("Myfxbook linked.");
        const row = $("#int-myfxbook-row");
        if (row) row.focus();
        return;
      }
      if (response.status === 401) {
        setIntegrationSession("signed-out");
        renderIntegrations();
        status.textContent = "Sign in from Accounts first, then return here to connect Myfxbook.";
        return;
      }
      const body = await accReadJson(response);
      const failure = ACC_VIEW && ACC_VIEW.connectionFailure
        ? ACC_VIEW.connectionFailure(response.status, body)
        : { action: "message", code: "", message: "Could not connect Myfxbook. Try again." };
      if (failure.action === "signin") {
        setIntegrationSession("signed-out");
        renderIntegrations();
        status.textContent = "Sign in from Accounts first, then return here to connect Myfxbook.";
        return;
      }
      status.textContent = failure.message;
      if (failure.code) status.dataset.errorCode = failure.code;
    } catch (error) {
      status.textContent = ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.";
    } finally {
      button.disabled = false;
    }
  }
  async function refreshAccountsSnapshot() {
    if (!ACC_VIEW) return null;
    try {
      const response = await fetch("/api/accounts", { credentials: "same-origin", cache: "no-store" });
      if (response.status === 401) { showSignedOut(true); return null; }
      if (!response.ok) return null;
      const payload = await response.json();
      const view = ACC_VIEW.map(payload);
      ACC_ACCOUNTS = view;
      ACC_HAD_SESSION = true;
      accMarkSession(true);
      $("#acc-state").textContent = view.accounts.length ? "Connected" : "No accounts";
      $("#acc-message").textContent = view.accounts.length ? "" : "No account observations yet.";
      $("#acc-message").hidden = view.accounts.length > 0;
      const signout = $("#acc-signout");
      if (signout) signout.hidden = false;
      renderAccountList();
      return view;
    } catch (error) {
      return null;
    }
  }
  async function syncNow(button, target) {
    const original = button ? button.textContent : "Sync now";
    const output = typeof target === "string" ? $(target) : target;
    if (button) { button.disabled = true; button.textContent = "Syncing…"; }
    if (output) output.textContent = "Syncing Myfxbook accounts…";
    try {
      const response = await fetch("/api/accounts/sync", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({})
      });
      if (response.status === 401) {
        if (STATE.active === "accounts") { showSignedOut(true); return; }
        ACC_CONNECTIONS = null;
        ACC_CONNECTIONS_STATE = "signed-out";
        setIntegrationSession("signed-out");
        renderIntegrations();
        if (output) output.textContent = "Your session expired. Sign in again.";
        return;
      }
      if (response.ok) {
        const body = await accReadJson(response);
        const summary = ACC_VIEW && ACC_VIEW.syncSummary ? ACC_VIEW.syncSummary(body) : "Sync complete.";
        if (STATE.active === "accounts") await refreshAccountsSnapshot();
        if (output) output.textContent = summary;
        return;
      }
      const failure = ACC_VIEW && ACC_VIEW.syncFailure
        ? ACC_VIEW.syncFailure(response.status)
        : { action: "message", message: "Sync failed. Try again." };
      if (failure.action === "signin") {
        if (STATE.active === "accounts") { showSignedOut(true); return; }
        ACC_CONNECTIONS = null;
        ACC_CONNECTIONS_STATE = "signed-out";
        setIntegrationSession("signed-out");
        renderIntegrations();
      }
      if (output) output.textContent = failure.message;
    } catch (error) {
      if (output) output.textContent = ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.";
    } finally {
      if (button) { button.disabled = false; button.textContent = original; }
    }
  }
  function hideAccountAnalytics() {
    /* Hidden until observations and history can support them honestly; containers stay in the DOM. */
    const chart = document.getElementById("acc-equity-canvas");
    if (chart && chart.closest(".card")) chart.closest(".card").hidden = true;
    const legend = document.getElementById("acc-legend");
    if (legend) legend.hidden = true;
    const note = document.getElementById("acc-curve-note");
    if (note) note.hidden = true;
  }
  function openAccount(account) {
    ACC_SELECTED = account;
    $("#acc-list-view").hidden = true;
    $("#acc-detail-body").hidden = false;
    $("#acc-back").hidden = false;
    $("#acc-title").textContent = account.maskedBrokerId + (account.demo ? " (demo)" : "");
    const connection = accSourceConnection();
    $("#acc-subtitle").textContent = (account.provider || "Provider") +
      (connection ? " · " + connection.label : "");
    renderAccountDetail(account);
    loadOpeningBalances();
    loadAccountDetail(account);
    window.scrollTo(0, 0);
    if (CANVAS) CANVAS.scrollTop = 0;
  }
  /* The list payload carries the latest snapshot; history and pending orders need the detail route. */
  async function loadAccountDetail(account) {
    if (!account || !account.id) return;
    try {
      const response = await fetch("/api/accounts/" + encodeURIComponent(account.id), {
        credentials: "same-origin",
        cache: "no-store"
      });
      if (response.status === 401) { showSignedOut(true); return; }
      if (!response.ok) return;
      const payload = await response.json();
      if (ACC_SELECTED !== account) return;
      const detail = ACC_VIEW && ACC_VIEW.mapDetail ? ACC_VIEW.mapDetail(payload) : account;
      ACC_SELECTED = detail;
      renderAccountDetail(detail);
    } catch (error) {
      /* Keep the snapshot already on screen; the detail route only adds history. */
    }
  }
  /* Opening balance is owner-provided per connection; it never derives from a snapshot. */
  function accOpeningRow(connectionId) {
    return ACC_OPENING.rows.find((row) => row && row.connection_id === connectionId) || null;
  }
  function renderOpeningBalance() {
    const account = ACC_SELECTED;
    const form = $("#acc-opening-form");
    if (!account || !form) return;
    const row = accOpeningRow(account.connectionId);
    const state = $("#acc-opening-state");
    const note = $("#acc-opening-note");
    if (state) {
      state.textContent = row ? "Set" : "Not set";
      state.className = row ? "pill pos" : "pill neu";
    }
    $("#acc-opening-amount").value = row && row.amount != null ? String(row.amount) : "";
    $("#acc-opening-currency").value = row ? (row.currency || "") : (account.currency || "");
    $("#acc-opening-date").value = row && row.effective_at ? String(row.effective_at).slice(0, 10) : "";
    if (note) note.hidden = true;
  }
  async function loadOpeningBalances(force) {
    if (ACC_OPENING.loaded && !force) { renderOpeningBalance(); return; }
    try {
      const response = await fetch("/api/accounts/opening-balances", { credentials: "same-origin", cache: "no-store" });
      if (response.status === 401) { showSignedOut(true); return; }
      if (!response.ok) return;
      const payload = await response.json();
      ACC_OPENING.rows = Array.isArray(payload.opening_balances) ? payload.opening_balances : [];
      ACC_OPENING.loaded = true;
      renderOpeningBalance();
    } catch (error) {
      /* Leave the animated state alone; the form still allows a retry. */
    }
  }
  function closeAccount() {
    ACC_SELECTED = null;
    $("#acc-list-view").hidden = false;
    $("#acc-detail-body").hidden = true;
    $("#acc-back").hidden = true;
    $("#acc-title").textContent = "Accounts";
    $("#acc-subtitle").textContent = "Read-only accounts discovered from connected providers";
    renderAccountList();
    window.scrollTo(0, 0);
    if (CANVAS) CANVAS.scrollTop = 0;
  }
  function renderAccountDetail(account) {
    $("#acc-balance").textContent = account.balance == null ? "—" : fmtUsd(account.balance, false);
    $("#acc-equity").textContent = account.equity == null ? "—" : fmtUsd(account.equity, false);
    $("#acc-currency").textContent = account.currency || "—";
    $("#acc-provider-update").textContent = account.providerLastUpdateText || "—";
    $("#acc-fetch-utc").textContent = account.fetchedAtUtc || "—";
    $("#acc-attribution").textContent = account.attribution || "Unattributed";
    const open = [...(account.openTrades || []), ...(account.openOrders || [])];
    $("#acc-open-count").textContent = String(open.length);
    $("#acc-history-count").textContent = String((account.recentHistory || []).length);
    $("#acc-gap-note").hidden = !account.possibleGap;
    accTable("#acc-open-table tbody", open, "No open positions in the last snapshot");
    accTable("#acc-history-table tbody", account.recentHistory || [], "No provider history in the last snapshot");
    renderAccountAnalytics(account);
  }
  async function submitPassphrase(event) {
    event.preventDefault();
    const form = $("#acc-signin");
    const input = $("#acc-passphrase");
    const note = $("#acc-signin-note");
    const button = form.querySelector("button");
    const passphrase = input.value;
    if (!passphrase) {
      note.textContent = "Enter the owner passphrase.";
      return;
    }
    button.disabled = true;
    note.textContent = "Signing in…";
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ passphrase })
      });
      if (response.ok) {
        input.value = "";
        note.textContent = "";
        ACC_HAD_SESSION = true;
        accMarkSession(true);
        await renderAccounts();
        return;
      }
      note.textContent = response.status === 501
        ? "Sign-in is not configured on this deployment."
        : "Passphrase rejected.";
    } catch (error) {
      note.textContent = "Sign-in failed. Try again.";
    } finally {
      button.disabled = false;
    }
  }
  function showSignedOut(expired) {
    const copy = ACC_VIEW && ACC_VIEW.signedOutCopy ? ACC_VIEW.signedOutCopy(expired) : {
      state: "Sign-in required",
      message: expired
        ? "Your session expired. Sign in again."
        : "Sign in to view your live accounts. Account data is served only to the owner."
    };
    ACC_SELECTED = null;
    ACC_ACCOUNTS = null;
    $("#acc-list-view").hidden = false;
    $("#acc-detail-body").hidden = true;
    $("#acc-back").hidden = true;
    $("#acc-title").textContent = "Accounts";
    $("#acc-subtitle").textContent = "Read-only data from connected providers";
    $("#acc-state").textContent = copy.state;
    $("#acc-message").textContent = copy.message;
    $("#acc-message").hidden = false;
    const signin = $("#acc-signin");
    if (signin) signin.hidden = false;
    const signinNote = $("#acc-signin-note");
    if (signinNote) signinNote.textContent = "";
    const signout = $("#acc-signout");
    if (signout) signout.hidden = true;
    $("#acc-list-count").textContent = "—";
    const listNote = $("#acc-list-note");
    if (listNote) listNote.textContent = "";
    ACC_LIST_NOTE = expired ? "Your session expired. Sign in again." : "Sign in to view your live accounts.";
    ACC_CONNECTIONS = null;
    ACC_CONNECTIONS_STATE = "signed-out";
    ACC_SOURCE = { provider: null, connectionId: null };
    setIntegrationSession("signed-out");
    renderIntegrations();
    setIntegrationNote("Sign in from Accounts to connect or manage Myfxbook.");
    if (INT_LOGIN_OPEN) closeIntegrationLogin(false);
    hideAccountAnalytics();
    renderSource();
    renderAccountList();
  }
  async function signOut() {
    const button = $("#acc-signout");
    if (button) button.disabled = true;
    try {
      const response = await fetch("/api/session", {
        method: "DELETE",
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!response.ok) {
        $("#acc-message").textContent = "Sign-out failed. Try again.";
        return;
      }
      ACC_HAD_SESSION = false;
      accMarkSession(false);
      showSignedOut(false);
    } catch (error) {
      $("#acc-message").textContent = "Sign-out failed. Try again.";
    } finally {
      if (button) button.disabled = false;
    }
  }
  const signinElement = $("#acc-signin");
  if (signinElement) signinElement.addEventListener("submit", submitPassphrase);
  const signoutElement = $("#acc-signout");
  if (signoutElement) signoutElement.addEventListener("click", signOut);
  const integrationActions = $("#int-myfxbook-actions");
  if (integrationActions) {
    integrationActions.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-int-action]");
      if (!button) return;
      const action = button.dataset.intAction;
      if (action === "connect") openIntegrationLogin();
      else if (action === "disconnect") disconnectMyfxbook(button);
      else if (action === "sync") syncNow(button, "#int-status");
    });
  }
  const integrationBack = $("#int-myfxbook-back");
  if (integrationBack) integrationBack.addEventListener("click", () => closeIntegrationLogin(true));
  const openIntegrations = $("#open-integrations");
  if (openIntegrations) openIntegrations.addEventListener("click", () => {
    setSection("integrations");
    history.pushState(null, "", "#integrations");
  });
  const integrationsBack = $("#integrations-back");
  if (integrationsBack) integrationsBack.addEventListener("click", () => {
    setSection("settings");
    history.pushState(null, "", "#settings");
  });
  const integrationForm = $("#int-myfxbook-form");
  if (integrationForm) integrationForm.addEventListener("submit", submitIntegrationLogin);
  const emptySync = $("#acc-empty-sync");
  if (emptySync) emptySync.addEventListener("click", () => syncNow(emptySync, "#acc-list-note"));
  $$("[data-acc-view]").forEach((button) => {
    button.addEventListener("click", () => accSetViewMode(button.getAttribute("data-acc-view")));
  });
  const sourceChange = $("#acc-source-change");
  if (sourceChange) sourceChange.addEventListener("click", accClearSource);
  accSetViewMode(ACC_VIEW_MODE);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && INT_LOGIN_OPEN && (STATE.active === "settings" || STATE.active === "integrations")) closeIntegrationLogin(true);
  });
  async function renderAccounts() {
    ACC_SELECTED = null;
    ACC_ACCOUNTS = null;
    ACC_LIST_NOTE = "Loading account snapshot…";
    $("#acc-list-view").hidden = false;
    $("#acc-detail-body").hidden = true;
    $("#acc-back").hidden = true;
    $("#acc-title").textContent = "Accounts";
    $("#acc-subtitle").textContent = "Read-only data from connected providers";
    $("#acc-state").textContent = "Loading";
    $("#acc-message").textContent = "Loading the last snapshot…";
    $("#acc-message").hidden = false;
    const listNote = $("#acc-list-note");
    if (listNote) listNote.textContent = "";
    hideAccountAnalytics();
    ACC_CONNECTIONS = null;
    ACC_CONNECTIONS_STATE = "unknown";
    setIntegrationSession(ACC_SESSION_STATE === "unknown" ? "unknown" : ACC_SESSION_STATE);
    renderIntegrations();
    if (INT_LOGIN_OPEN) closeIntegrationLogin(false);
    const signinForm = $("#acc-signin");
    if (signinForm) signinForm.hidden = true;
    const signinNote = $("#acc-signin-note");
    if (signinNote) signinNote.textContent = "";
    const signoutButton = $("#acc-signout");
    if (signoutButton) signoutButton.hidden = true;
    renderSource();
    renderAccountList();
    if (!ACC_VIEW) {
      $("#acc-state").textContent = "Unavailable";
      $("#acc-message").textContent = "Account monitoring is unavailable until a private authenticated account service exists.";
      ACC_LIST_NOTE = "Account data unavailable right now.";
      renderAccountList();
      return;
    }
    try {
      const response = await fetch("/api/accounts", { credentials: "same-origin", cache: "no-store" });
      const state = ACC_VIEW.stateFor(response.status);
      if (state === "signed-out") {
        showSignedOut(response.status === 401 && ACC_HAD_SESSION);
        return;
      }
      if (state !== "ok") {
        const messages = {
          "unconfigured": ["Unavailable", "Account storage is not configured yet."],
          "error": ["Unavailable", "The account snapshot could not be loaded."]
        };
        const [label, text] = messages[state] || messages.error;
        $("#acc-state").textContent = label;
        $("#acc-message").textContent = text;
        const signin = $("#acc-signin");
        if (signin) signin.hidden = true;
        ACC_LIST_NOTE = "Account data unavailable right now.";
        renderAccountList();
        return;
      }
      const payload = await response.json();
      const view = ACC_VIEW.map(payload);
      ACC_ACCOUNTS = view;
      ACC_HAD_SESSION = true;
      accMarkSession(true);
      $("#acc-state").textContent = view.accounts.length ? "Connected" : "No accounts";
      $("#acc-message").textContent = view.accounts.length ? "" : "No account observations yet.";
      $("#acc-message").hidden = view.accounts.length > 0;
      const signout = $("#acc-signout");
      if (signout) signout.hidden = false;
      setIntegrationSession("signed-in");
      ACC_LIST_NOTE = "Checking the linked provider…";
      await loadConnections();
      renderSource();
      renderAccountList();
    } catch (error) {
      $("#acc-state").textContent = "Unavailable";
      $("#acc-message").textContent = "Account monitoring is unavailable until a private authenticated account service exists.";
      ACC_LIST_NOTE = "Account data unavailable right now.";
      renderAccountList();
    }
  }
  $("#acc-back").addEventListener("click", closeAccount);

  /* builder — chat thesis review via the local AI proxy; no engine run and no invented results. */
  const AI_META = document.querySelector('meta[name="edgeos-ai-endpoint"]')?.content || "";
  const AI_ENDPOINT = AI_META === "same-origin" ? "" : AI_META.replace(/\/$/, "");
  let chatHistory = [];

  function saveChatHistory() {
    try {
      localStorage.setItem("edgeos:builder:chat:history", JSON.stringify(chatHistory));
      const title = $("#chat-title")?.textContent || "Strategy Review";
      localStorage.setItem("edgeos:builder:chat:title", title);
    } catch {}
  }
  function loadChatHistory() {
    try {
      const saved = localStorage.getItem("edgeos:builder:chat:history");
      const title = localStorage.getItem("edgeos:builder:chat:title");
      if (saved) {
        chatHistory = JSON.parse(saved);
        if (Array.isArray(chatHistory) && chatHistory.length) {
          const thread = $("#ai-thread");
          thread.replaceChildren();
          chatHistory.forEach((msg) => {
            const row = document.createElement("div");
            row.className = "chat-msg " + msg.role;
            const body = document.createElement("div");
            body.className = "chat-body";
            body.textContent = msg.text;
            row.appendChild(body);
            thread.appendChild(row);
          });
          $("#chat").classList.add("started");
          const head = $("#chat-head");
          if (head) head.hidden = false;
          if (title && $("#chat-title")) $("#chat-title").textContent = title;
          thread.scrollTop = thread.scrollHeight;
          return;
        }
      }
    } catch {}
  }
  function generateChatTitle(userText) {
    const clean = userText.replace(/[^\w\s]/g, "").trim();
    const words = clean.split(/\s+/).slice(0, 4).join(" ");
    if (!words) return "Strategy Review";
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  function startNewChat() {
    chatHistory = [];
    localStorage.removeItem("edgeos:builder:chat:history");
    localStorage.removeItem("edgeos:builder:chat:title");
    const thread = $("#ai-thread");
    if (thread) thread.replaceChildren();
    $("#chat").classList.remove("started");
    const head = $("#chat-head");
    if (head) head.hidden = true;
    if ($("#chat-title")) $("#chat-title").textContent = "Strategy Review";
    randomizeGreeting();
    $("#ai-input").value = "";
    $("#ai-input").focus();
  }
  $("#chat-new-btn")?.addEventListener("click", startNewChat);
  $("#chat-clear-btn")?.addEventListener("click", startNewChat);

  function aiStatus(text, ok) {
    const pill = $("#ai-status");
    if (pill) {
      pill.textContent = text;
      pill.className = "pill " + (ok ? "pos" : "neu");
    }
  }
  function chatAdd(role, text) {
    const thread = $("#ai-thread");
    const isFirst = !chatHistory.length;
    chatHistory.push({ role, text });
    if (isFirst && role === "user") {
      const newTitle = generateChatTitle(text);
      if ($("#chat-title")) $("#chat-title").textContent = newTitle;
    }
    $("#chat").classList.add("started");
    const head = $("#chat-head");
    if (head) head.hidden = false;
    saveChatHistory();
    const row = document.createElement("div");
    row.className = "chat-msg " + role;
    const body = document.createElement("div");
    body.className = "chat-body";
    body.textContent = text;
    row.appendChild(body);
    thread.appendChild(row);
    thread.scrollTop = thread.scrollHeight;
    return body;
  }
  function chatSetInput(enabled) {
    $("#ai-input").disabled = !enabled;
    $("#ai-run-btn").disabled = !enabled;
  }
  async function aiConnect() {
    if (!AI_META) {
      aiStatus("Not connected", false);
      $("#ai-note").textContent = "AI service is not connected to this site.";
      return;
    }
    try {
      const response = await fetch(AI_ENDPOINT + "/api/ai/models", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const { models } = await response.json();
      if (!models.length) throw new Error("no allowlisted models available");
      const select = $("#ai-model");
      select.innerHTML = models.map(m => "<option value='" + esc(m.id) + "'>" + esc(m.id) + "</option>").join("");
      select.value = "gpt-6-luna";
      select.disabled = false;
      chatSetInput(true);
      aiStatus("Connected", true);

    } catch (error) {
      aiStatus("Not connected", false);
      $("#ai-note").textContent = "AI service not connected: " + error.message + ".";
    }
  }
  $("#ai-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = $("#ai-input").value.trim();
    if (!text) return;
    chatAdd("user", text);
    $("#ai-input").value = "";
    chatSetInput(false);
    const pending = chatAdd("assistant", "Reviewing with " + $("#ai-model").value + "…");
    try {
      const response = await fetch(AI_ENDPOINT + "/api/ai/thesis", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: $("#ai-model").value, hypothesis: text, regime: text })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "HTTP " + response.status);
      const replyText = body.text + (body.truncated ? "\n\n[reply truncated by the model's output budget]" : "");
      pending.textContent = replyText;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = replyText; saveChatHistory(); }
    } catch (error) {
      const errText = "AI evaluation failed: " + error.message + ".";
      pending.textContent = errText;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = errText; saveChatHistory(); }
    } finally {
      chatSetInput(true);
      $("#ai-input").focus();
    }
  });
  aiConnect();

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
  function equityCurve(strategies = STATE.strategies, selectedDates = null) {
    const byDate = {};
    strategies.forEach((x) => {
      let prev = 0;
      (x.curve || []).forEach((pt) => {
        const v = money(pt.v);
        const change = v - prev;
        prev = v;
        byDate[pt.d] = (byDate[pt.d] || 0) + change;
      });
    });
    const dates = selectedDates || Object.keys(byDate).sort();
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
    updateOverviewSelection();
    renderKpis();
    renderEquityCurve();
    renderMonitorTable();
    renderAlerts();
    attachChartObserver($("#eq-canvas"), () => renderEquityCurve(), true);
  }

  function renderKpis() {
    const box = $("#kpis");
    box.replaceChildren();
    const series = overviewEquityCurve();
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

  function renderEquityCurve(hoverPt = null) {
    renderEquityChart($("#eq-canvas"), STATE.overviewStrategy || STATE.strategies, STATE.timeRange, overviewEquityCurve, hoverPt);
  }

  function overviewEquityCurve() {
    const portfolio = equityCurve();
    return STATE.overviewStrategy ? equityCurve([STATE.overviewStrategy], portfolio.map(point => point.d)) : portfolio;
  }
  function updateOverviewSelection() {
    const strategy = STATE.overviewStrategy;
    $("#overview-equity-title").textContent = strategy ? strategy.name + " · " + strategy.platform + " equity" : "Portfolio equity";
    updateRangeLabel();
  }
  function toggleOverviewStrategy(strategy) {
    if (STATE.overviewStrategy === strategy) strategy = null;
    STATE.overviewStrategy = strategy;
    $$("#monitor-table tbody tr").forEach(row => {
      const selected = !!strategy && row.dataset.strategy === strategy.platform + "::" + strategy.name;
      row.classList.toggle("selected", selected);
      row.querySelector("button").setAttribute("aria-pressed", String(selected));
    });
    updateOverviewSelection();
    renderKpis();
    renderEquityCurve();
  }

  function renderEquityChart(canvas, dataSource, selectedRange, getSeries, hoverPt = null) {
    if (!canvas) return;
    if (!canvas.parentElement.clientWidth || !canvas.parentElement.clientHeight) return;
    canvas._redraw = (point = null) => renderEquityChart(canvas, dataSource, selectedRange, getSeries, point);
    let ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const wrap = canvas.parentElement;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const viewport = `${window.innerWidth}:${window.innerHeight}:${dpr}`;
    const previous = canvas._equityLayout;
    const sameData = previous && previous.viewport === viewport && previous.range === selectedRange && previous.dataSource === dataSource;
    if ((!sameData || !hoverPt) && canvas._tooltip) canvas._tooltip.style.display = "none";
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

    const series = sameData ? previous.series : getSeries();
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
    const sameValues = previous && previous.range === selectedRange && previous.dataSource === dataSource &&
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
      viewport, range: selectedRange, dataSource, isLight, series, vals, peakIndices, ticks: xTickCount, width: w, height: h, leftPad, rightPad, topPad, bottomPad,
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
      const eqTooltipEl = document.createElement("div");
      eqTooltipEl.className = "eq-tooltip";
      eqTooltipEl.style.display = "none";
      wrap.appendChild(eqTooltipEl);
      canvas._tooltip = eqTooltipEl;

      let touchPointer = null;
      function showPoint(e, touch = false) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const curSeries = canvas._equityLayout?.series || [];
        if (curSeries.length === 0) return;

        const curVals = curSeries.map((p) => money(p.v));
        const curW = wrap.clientWidth || 700;
        const curH = wrap.clientHeight || 260;
        const cLeft = canvas._equityLayout.leftPad;
        const cRight = canvas._equityLayout.rightPad;
        const cPlotW = Math.max(10, curW - cLeft - cRight);

        if (!touch && (mx < cLeft - 10 || mx > curW - cRight + 10)) {
          if (eqTooltipEl) eqTooltipEl.style.display = "none";
          canvas._redraw();
          return;
        }

        const ratio = Math.max(0, Math.min(1, (mx - cLeft) / cPlotW));
        const idx = Math.min(curSeries.length - 1, Math.max(0, Math.round(ratio * (curSeries.length - 1))));
        const pt = curSeries[idx];
        const val = curVals[idx];

        let peak = -Infinity;
        for (let j = 0; j <= idx; j++) if (curVals[j] > peak) peak = curVals[j];
        const dd = peak - val;

        canvas._redraw({ idx });

        if (eqTooltipEl) {
          eqTooltipEl.innerHTML =
            '<div class="eq-tooltip-date">' + esc(pt.d) + '</div>' +
            '<div class="eq-tooltip-row"><span>Cumulative P&amp;L:</span><span class="eq-tooltip-val ' + clsSign(val) + '">' + fmtUsd(val, true) + '</span></div>' +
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
          || !canvas.getClientRects().length || eqTooltipEl.style.display === "none") return;
        eqTooltipEl.style.display = "none";
        canvas._redraw();
      }, { passive: true });

      wrap.parentElement.addEventListener("click", (e) => {
        if (e.target.closest(".time-btn[data-range]") && eqTooltipEl) eqTooltipEl.style.display = "none";
      });

      canvas.addEventListener("mouseleave", (e) => {
        if (touchPointer !== null || e.sourceCapabilities?.firesTouchEvents) return;
        if (eqTooltipEl) eqTooltipEl.style.display = "none";
        canvas._redraw();
      });
    }
  }

  function renderMonitorTable() {
    const tbody = $("#monitor-table tbody");
    tbody.replaceChildren();
    const rows = sortRows(STATE.strategies).slice(0, 8);
    rows.forEach((s) => {
      const tr = document.createElement("tr");
      tr.className = "clickable" + (STATE.overviewStrategy === s ? " selected" : "");
      tr.dataset.strategy = s.platform + "::" + s.name;
      tr.addEventListener("click", () => toggleOverviewStrategy(s));
      const status = money(s.positive_days_share) > 50 ? "neu" : "warn";
      const statusText = money(s.positive_days_share) > 50 ? "Current" : "Review";
      const pnl = money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1);
      tr.innerHTML =
        "<td><button class='monitor-select' aria-pressed='" + (STATE.overviewStrategy === s) + "'>" + esc(s.name) + " <span>· " + esc(s.platform) + "</span></button></td>" +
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
    list.replaceChildren();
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
    tbody.replaceChildren();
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
      const openDetail = () => {
        STATE.detail = s;
        STATE.detailTab = "equity";
        STATE.tradePage = 0;
        setSection("detail");
        history.pushState(null, "", "#detail");
      };
      tr.tabIndex = 0;
      tr.setAttribute("role", "button");
      tr.setAttribute("aria-label", s.name + " " + s.platform + " strategy detail");
      tr.addEventListener("click", openDetail);
      tr.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        openDetail();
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
    tbody.replaceChildren();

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
    if (!s) { setSection("strategy-library"); return; }
    $("#detail-title").textContent = esc(s.name);
    $("#detail-sub").textContent = s.platform;
    $("#detail-equity-title").textContent = s.name + " · " + s.platform + " equity";
    renderStrategyProfile(s);

    const canvas = $("#detail-canvas");
    setDetailTab(STATE.detailTab);
    attachChartObserver(canvas, () => renderStrategyCurve(STATE.detail), true);

    renderDetailMetrics(s);
  }
  function detailSeries(strategy) {
    if (STATE.timeRange === "all") return strategy.curve || [];
    const series = equityCurve([strategy]);
    const activity = strategyTradesData?.[strategy.platform + "::" + strategy.name]?.daily_activity;
    if (!activity) return series;
    const dates = new Set(series.map(point => point.d));
    let total = 0;
    return activity.filter(day => dates.has(day.date)).map(day => ({d: day.date, v: total += day.net_pnl}));
  }
  function strategyPeriodMetrics(activity) {
    const values = activity.map(day => day.net_pnl), count = values.length;
    const net = values.reduce((total, value) => total + value, 0);
    const positive = values.filter(value => value > 0), negative = values.filter(value => value < 0);
    const profit = positive.reduce((total, value) => total + value, 0), loss = -negative.reduce((total, value) => total + value, 0);
    const active = positive.length + negative.length, mean = count ? net / count : 0;
    const std = count > 1 ? Math.sqrt(values.reduce((total, value) => total + (value - mean) ** 2, 0) / (count - 1)) : 0;
    let cumulative = 0, peak = -Infinity, drawdown = 0;
    for (const value of values) { cumulative += value; peak = Math.max(peak, cumulative); drawdown = Math.max(drawdown, peak - cumulative); }
    return {total_net_pnl_usd: net, daily_profit_factor: loss ? profit / loss : profit ? Infinity : 0,
      daily_sharpe_252: std ? mean / std * Math.sqrt(252) : 0, max_drawdown_usd: drawdown,
      net_profit_to_max_drawdown: drawdown ? net / drawdown : net > 0 ? Infinity : 0,
      positive_days_share: active ? positive.length / active * 100 : 0, best_day_usd: count ? Math.max(...values) : 0,
      worst_day_usd: count ? Math.min(...values) : 0, daily_pnl_std_usd: std, active_days: active,
      trades: activity.reduce((total, day) => total + day.source_events, 0), closed_trades: activity.reduce((total, day) => total + day.closed_rows, 0),
      first_date: activity[0]?.date || "—", last_date: activity.at(-1)?.date || "—"};
  }
  async function renderDetailMetrics(strategy) {
    const tbody = $("#detail-metrics");
    let s = strategy;
    const range = STATE.timeRange;
    if (range !== "all") {
      tbody.innerHTML = "<tr><td colspan='2'>Loading period metrics…</td></tr>";
      try {
        const data = await loadStrategyTrades();
        if (STATE.detail !== strategy || STATE.timeRange !== range) return;
        const activity = data[strategy.platform + "::" + strategy.name]?.daily_activity;
        if (!Array.isArray(activity) || !activity.every(day => typeof day.date === "string" && Number.isFinite(day.net_pnl) && Number.isInteger(day.source_events) && day.source_events >= 0 && Number.isInteger(day.closed_rows) && day.closed_rows >= 0)) throw new Error("Invalid daily activity");
        const dates = new Set(equityCurve([strategy]).map(point => point.d));
        s = {...strategy, ...strategyPeriodMetrics(activity.filter(day => dates.has(day.date)))};
        renderStrategyCurve(strategy);
      } catch {
        if (STATE.detail !== strategy || STATE.timeRange !== range) return;
        tbody.innerHTML = "<tr><td colspan='2'>Period metrics could not load. Select the period again to retry.</td></tr>";
        return;
      }
    }
    tbody.replaceChildren();
    const ratio = value => Number.isFinite(value) ? fmtNum(value) : "—";
    const rows = [
      ["Total net P&L", fmtUsd(s.total_net_pnl_usd)],
      ["Daily profit factor", ratio(s.daily_profit_factor)],
      ["Sharpe (252)", s.daily_sharpe_252.toFixed(2)],
      ["Max drawdown", fmtUsd(s.max_drawdown_usd, false)],
      ["P&L / max DD", ratio(s.net_profit_to_max_drawdown)],
      ["Positive days", s.positive_days_share.toFixed(1) + "%"],
      ["Best day", fmtUsd(s.best_day_usd)],
      ["Worst day", fmtUsd(s.worst_day_usd, false)],
      ["Daily P&L std", fmtUsd(s.daily_pnl_std_usd)],
      ["Source events", s.trades.toLocaleString()],
      ["Closed trade / exit rows", s.closed_trades.toLocaleString()],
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
    if (!s) return;
    const series = detailSeries(s);
    $("#detail-equity-note").textContent = (series.length ? series[0].d + " to " + series.at(-1).d : "No dated observations") + " · daily net P&L";
    const dataSource = STATE.timeRange === "all" ? s : strategyTradesData?.[s.platform + "::" + s.name]?.daily_activity || s;
    renderEquityChart($("#detail-canvas"), dataSource, STATE.timeRange, () => series);
  }
  let strategyProfilesPromise;
  async function renderStrategyProfile(strategy) {
    $("#profile-summary").textContent = "Loading strategy profile…";
    $("#detail-sub").textContent = strategy.platform;
    $("#profile-version-note").textContent = "";
    $("#profile-version-note").hidden = true;
    $("#profile-rules").hidden = false;
    $("#profile-asset").textContent = strategy.instrument || "Not recorded";
    $("#profile-period").textContent = strategy.first_date + " to " + strategy.last_date;
    $("#profile-variant").textContent = strategy.platform;
    $("#profile-parameter-label").textContent = "Platform parameters";
    $("#profile-parameter-summary").textContent = "Checking recorded information…";
    $("#profile-details").open = false;
    for (const id of ["profile-thesis", "profile-rules", "profile-source-note", "profile-parameter-note", "profile-parameters"]) $("#" + id).textContent = "";
    try {
      if (!strategyProfilesPromise) strategyProfilesPromise = fetch("data/strategy-profiles.json?v=a7bd6bfec5c6").then(response => {
        if (!response.ok) throw new Error("Profiles unavailable");
        return response.json();
      }).catch(error => { strategyProfilesPromise = null; throw error; });
      const data = await strategyProfilesPromise;
      if (STATE.detail !== strategy) return;
      const profile = data[strategy.platform + "::" + strategy.name];
      if (!profile || typeof profile.summary !== "string" || typeof profile.thesis !== "string" || !Array.isArray(profile.rules) || !profile.rules.every(text => typeof text === "string") || !Array.isArray(profile.parameters) || !profile.parameters.every(item => item && typeof item.name === "string" && typeof item.value === "string")) throw new Error("Invalid profile");
      const reference = profile.source_reference;
      const hasMechanism = reference !== undefined || profile.sections !== undefined;
      if (hasMechanism && (!reference || typeof reference.implementation !== "string" || !reference.implementation.trim() || !/^[a-f0-9]{40}$/.test(reference.revision) || !/^[a-f0-9]{64}$/.test(reference.sha256) || !Array.isArray(profile.sections) || !profile.sections.length || !profile.sections.every(section => section && typeof section.heading === "string" && section.heading.trim() && typeof section.text === "string" && section.text.trim()))) throw new Error("Invalid mechanism source");
      const paragraphs = text => text.split(/\n\n+/).map(part => "<p>" + esc(part) + "</p>").join("");
      $("#profile-summary").textContent = profile.summary;
      $("#profile-thesis").innerHTML = hasMechanism
        ? profile.sections.map(section => "<section class='profile-mechanism'><h4>" + esc(section.heading) + "</h4>" + paragraphs(section.text) + "</section>").join("")
        : paragraphs(profile.thesis);
      $("#profile-rules").innerHTML = profile.rules.map(text => "<li>" + esc(text) + "</li>").join("");
      $("#profile-rules").hidden = hasMechanism;
      $("#profile-source-note").textContent = profile.source_note || "";
      if (hasMechanism) {
        $("#detail-sub").textContent = strategy.platform + " · " + reference.implementation + " · Source " + reference.revision.slice(0, 7);
        $("#profile-version-note").textContent = "Mechanism: inspected source " + reference.revision.slice(0, 7) + ". Historical results are not mapped to this revision.";
        $("#profile-version-note").hidden = false;
        $("#profile-source-note").textContent = "Source revision " + reference.revision + ". SHA-256 " + reference.sha256 + ". " + (profile.source_note || "");
      }
      $("#profile-variant").textContent = profile.variant || strategy.platform;
      $("#profile-parameter-label").textContent = profile.parameter_basis === "implementation_defaults" ? hasMechanism ? "Inspected source defaults" : "Implementation defaults" : "Recorded test inputs";
      $("#profile-parameter-summary").textContent = profile.parameters.length ? profile.parameters.length + " values · read-only" : "Not captured in the available record";
      $("#profile-parameter-note").textContent = profile.parameter_note || "";
      $("#profile-parameters").innerHTML = profile.parameters.map(item => "<dt>" + esc(item.name) + "</dt><dd>" + esc(item.value) + "</dd>").join("");
    } catch {
      if (STATE.detail !== strategy) return;
      $("#profile-summary").textContent = "Detailed strategy notes are unavailable. The asset and period above come from the recorded results.";
      $("#profile-parameter-summary").textContent = "Not captured in the available record";
    }
  }
  function setDetailTab(tab) {
    STATE.detailTab = tab;
    $$("#detail-tabs button").forEach(button => {
      const selected = button.dataset.detailTab === tab;
      setButtonSelected(button, selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $("#detail-equity").hidden = tab !== "equity";
    $("#detail-trades").hidden = tab !== "trades";
    if (tab === "equity") renderStrategyCurve(STATE.detail);
    else renderStrategyTrades();
  }
  $$("#detail-tabs button").forEach(button => button.addEventListener("click", () => setDetailTab(button.dataset.detailTab)));
  let strategyTradesPromise;
  let strategyTradesData;
  function loadStrategyTrades() {
    if (!strategyTradesPromise) strategyTradesPromise = fetch("data/strategy-trades.json?v=a865ab39a07c").then(response => {
      if (!response.ok) throw new Error("Trades unavailable");
      return response.json();
    }).then(data => { strategyTradesData = data; return data; }).catch(error => { strategyTradesPromise = null; throw error; });
    return strategyTradesPromise;
  }
  async function renderStrategyTrades() {
    const strategy = STATE.detail;
    if (!strategy) return;
    const status = $("#detail-trades-status"), table = $("#detail-trades-wrap"), pages = $("#detail-trade-pages"), retry = $("#detail-trades-retry");
    status.textContent = "Loading completed trades…";
    table.hidden = pages.hidden = retry.hidden = true;
    try {
      const range = STATE.timeRange;
      const data = await loadStrategyTrades();
      if (STATE.detail !== strategy || STATE.detailTab !== "trades" || STATE.timeRange !== range) return;
      const entry = data[strategy.platform + "::" + strategy.name];
      if (!entry || entry.platform !== strategy.platform || entry.strategy !== strategy.name || !Array.isArray(entry.rows)) throw new Error("Invalid trade data");
      if (!entry.available) {
        status.textContent = "Completed trades are unavailable for this report. Its source records individual deal cashflows, not completed trade rows.";
        return;
      }
      const dates = new Set(detailSeries(strategy).map(point => point.d));
      const rows = range === "all" ? entry.rows : entry.rows.filter(row => dates.has(row.exit_timestamp.slice(0, 10)));
      if (!rows.every(row => Number.isFinite(row.net_pnl) && Number.isFinite(row.quantity) && row.quantity > 0 && [row.entry_timestamp, row.exit_timestamp, row.instrument, row.side].every(value => typeof value === "string"))) throw new Error("Invalid trade rows");
      const pageSize = 50;
      STATE.tradePage = Math.max(0, Math.min(STATE.tradePage, Math.ceil(rows.length / pageSize) - 1));
      const start = STATE.tradePage * pageSize, visible = rows.slice(start, start + pageSize);
      status.textContent = rows.length.toLocaleString() + " completed trades · " + (range === "all" ? "all recorded dates" : "selected period, by exit date") + ". Timestamps as exported; timezone not converted.";
      $("#detail-trades-table tbody").innerHTML = visible.map(row => "<tr><td>" + esc(row.entry_timestamp) + "</td><td>" + esc(row.exit_timestamp) + "</td><td>" + esc(row.instrument) + "</td><td>" + esc(row.side) + "</td><td class='num'>" + esc(row.quantity) + "</td><td class='num " + clsSign(row.net_pnl) + "'>" + fmtUsd(row.net_pnl) + "</td></tr>").join("");
      $("#detail-trades-page").textContent = rows.length ? (start + 1) + "–" + (start + visible.length) + " of " + rows.length.toLocaleString() : "No completed trades";
      $("#detail-trades-prev").disabled = STATE.tradePage === 0;
      $("#detail-trades-next").disabled = start + pageSize >= rows.length;
      table.hidden = !rows.length;
      pages.hidden = rows.length <= pageSize;
    } catch {
      strategyTradesPromise = null;
      if (STATE.detail !== strategy || STATE.detailTab !== "trades") return;
      status.textContent = "Completed trades could not load. Please try again.";
      retry.hidden = false;
    }
  }
  $("#detail-trades-prev").addEventListener("click", () => { STATE.tradePage--; renderStrategyTrades(); });
  $("#detail-trades-next").addEventListener("click", () => { STATE.tradePage++; renderStrategyTrades(); });
  $("#detail-trades-retry").addEventListener("click", renderStrategyTrades);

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
    // slice().sort() rather than toSorted(): Chrome 101 (Android 9) is a supported target.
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
    if (STATE.active === "strategy-library" && STATE.libSubTab === "library") renderLibrary();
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

  function updateRangeLabel() {
    const series = overviewEquityCurve();
    const startStr = series.length ? series[0].d : "YYYY-MM-DD";
    const endStr = series.length ? series[series.length - 1].d : "YYYY-MM-DD";
    const eqNote = $("#equity-note");
    if (eqNote) eqNote.textContent = `${startStr} to ${endStr}`;
  }
  $("#detail-time-range").replaceChildren(...$$("#overview .time-btn[data-range]").map(button => button.cloneNode(true)));
  $$(".time-btn[data-range]").forEach((btn) => {
    setButtonSelected(btn, btn.dataset.range === STATE.timeRange);
    btn.addEventListener("click", () => {
      selectRange(btn.dataset.range);
      STATE.timeRange = btn.dataset.range;
      localStorage.setItem("edgeos:timeRange", STATE.timeRange);
      updateRangeLabel();
      if (STATE.active === "overview") renderOverview();
      if (STATE.active === "detail" && STATE.detail) {
        STATE.tradePage = 0;
        renderStrategyCurve(STATE.detail);
        renderDetailMetrics(STATE.detail);
        if (STATE.detailTab === "trades") renderStrategyTrades();
      }
    });
  });

  $("#profile-details").addEventListener("toggle", () => {
    if (!$("#profile-details").open) $("#profile-parameter-details").open = false;
  });

  load();
})();
