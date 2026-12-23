const CHAT_GREETINGS = {
  any: [
    "What would you like to work through?", "Where should we begin?", "What’s on your mind today?", "What would you like to understand better?",
    "What question keeps coming back?", "What are you trying to decide?", "Where would a second perspective help?", "What would make this session useful?",
    "What are you building toward?", "Have a rough idea to untangle?", "What would you like to make clearer?", "What’s the first thing worth checking?",
    "What’s the next decision on your list?", "What evidence would help you decide?", "What’s one idea you want to pressure-test?", "Where are you seeing a gap?",
    "What’s worth a closer look?", "What’s the smallest useful next step?", "What should we compare first?", "What assumption should we challenge?",
    "What’s the part that isn’t adding up?", "What are you curious about?", "What’s one thing to simplify?", "What problem would you like to frame?",
    "What are you trying to improve?", "What’s a useful starting question?", "What did you notice that surprised you?", "What would you change if you started again?",
    "What’s blocking the next step?", "Which detail matters most here?", "What would you like to check together?", "What trade-off do we need to understand?",
    "What’s the one claim worth testing?", "What are the options on the table?", "What is the question behind the question?", "What would a good answer look like?",
    "What’s ready for a careful review?", "What do we know, and what’s still uncertain?", "What would you like to turn into a plan?", "Pick a question and we’ll take it from there."
  ],
  morning: [
    "Good morning. What’s first on your list?", "What are you hoping to figure out this morning?", "What’s worth starting before the day gets busy?", "A new day. Which idea gets your first look?",
    "What are you planning to test today?", "What would make this morning productive?", "What’s one useful thing to settle before noon?", "Which assumption needs a fresh look today?",
    "What did you want to pick up this morning?", "What’s one decision to get out of the way early?", "What question belongs at the top of today’s notes?", "What’s the clearest place to start today?",
    "How would you like to spend this first session?", "Is there an idea you’ve been waiting to revisit?", "What would you like to have figured out by noon?"
  ],
  afternoon: [
    "Good afternoon. What are you working on?", "What changed since this morning?", "What needs another look this afternoon?", "What’s the most useful thing to tackle now?",
    "Where can we make some headway today?", "What’s one thing you’d like to finish before the day ends?", "Is there a midday decision you want to think through?", "What have you learned so far today?",
    "What would you like to refine this afternoon?", "Which part of today’s plan needs adjusting?", "What should we focus on next?", "What would turn today’s notes into a decision?",
    "Have you found anything worth investigating today?", "What’s one open question we can narrow down now?", "What would make the rest of the day easier?"
  ],
  evening: [
    "Good evening. What’s worth reviewing?", "What did today leave unresolved?", "What’s one insight from today to follow up on?", "What would you like to finish this evening?",
    "What should go on tomorrow’s short list?", "Where did today’s plan meet reality?", "Is there an idea you’d like to revisit with a little distance?", "What did you learn that’s worth writing down?",
    "What are you preparing for tomorrow?", "What changed your mind today?", "What would you like to leave clearer than you found it?", "What’s worth checking before you call it a day?",
    "Which result deserves a second look?", "What’s one loose end to tie up tonight?", "What would make tomorrow’s work easier to start?"
  ],
  late: [
    "Still thinking something through?", "What’s the question keeping you up?", "What would you like to get down before you forget?", "Have a late idea you want to capture?",
    "What’s worth one more look tonight?", "Want to make a note for your next session?", "What would you like to untangle before taking a break?", "Which part can we make clearer tonight?",
    "What needs a little quiet thinking?", "What will you want to remember tomorrow?", "What’s the simplest way to record that idea?", "What would help you leave this in a good place?",
    "What’s one question you don’t want to lose?", "Want to put a difficult decision into words?", "What can we outline now and revisit later?"
  ]
};
function updateChatGreeting(fresh = false) {
  const el = document.querySelector(".chat-greeting");
  if (!el || (el.dataset.set === "true" && !fresh)) return;
  const hour = new Date().getHours();
  const period = hour < 5 || hour >= 22 ? "late" : hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const pool = [...CHAT_GREETINGS[period], ...CHAT_GREETINGS.any].filter(text => text !== el.textContent);
  el.textContent = pool[Math.floor(Math.random() * pool.length)];
  el.dataset.set = "true";
}
/* EdgeOS — data-terminal app (dark). Real data from portfolio-research export reports. */
(function () {
  /* Text inputs may match :focus-visible after a tap. Track navigation origin
     without intercepting editing, native controls, or the browser's Tab order. */
  document.documentElement.dataset.inputFocus = "pointer";
  document.addEventListener("pointerdown", () => {
    document.documentElement.dataset.inputFocus = "pointer";
  }, { capture: true, passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") document.documentElement.dataset.inputFocus = "keyboard";
  }, true);

  const savedRange = localStorage.getItem("edgeos:timeRange") || "all";
const VALID_RANGES = ["all", "1y", "1q", "1m", "1w", "1d"];
if (!VALID_RANGES.includes(savedRange)) localStorage.removeItem("edgeos:timeRange");
const STATE = { strategies: [], platforms: {}, active: "overview", overviewStrategy: null, overviewFamilyChoice: {}, sort: { key: "pnl", dir: -1 }, detail: null, detailTab: "results", equityCollapsed: false, tradePage: 0, libSubTab: "library", libFamilyChoice: {}, pin: false, expanded: false, timeRange: savedRange };

  /* One endpoint meta drives AI and the accounts Worker. On a static host such as here.now,
     relative /api/* would 404, so account calls use the Worker origin and cross-site credentials. */
  const AI_META = document.querySelector('meta[name="edgeos-ai-endpoint"]')?.content || "";
  const AI_ENDPOINT = AI_META === "same-origin" ? "" : AI_META.replace(/\/$/, "");
  const API_ROOT = (() => {
    if (!AI_ENDPOINT) return "";
    try {
      const origin = new URL(AI_ENDPOINT).origin;
      if (origin === location.origin) return "";
      /* Local browser suites stub relative /api/* paths; keep them working. */
      if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.port === "8126" || location.port === "8791")) return "";
      return origin;
    } catch (_) { return ""; }
  })();
  function apiUrl(path) { return API_ROOT + path; }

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
  /* Keep the native modal on top until it owns the click: closing earlier can
     expose the page to the click generated by the same touch gesture. */
  for (const dialog of $$("dialog[data-light-dismiss]")) {
    let press = null;
    const outside = event => {
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
    };
    dialog.addEventListener("pointerdown", event => {
      press = event.isPrimary && event.button === 0 && event.target === dialog && outside(event)
        ? { id: event.pointerId, released: false } : null;
    }, { passive: true });
    dialog.addEventListener("pointerup", event => {
      if (press?.id === event.pointerId) press.released = outside(event);
    }, { passive: true });
    dialog.addEventListener("pointercancel", event => {
      if (press?.id === event.pointerId) press = null;
    }, { passive: true });
    dialog.addEventListener("click", event => {
      if (!event.detail) return;
      const dismiss = press?.released && (!("pointerId" in event) || event.pointerId === press.id);
      press = null;
      if (!dialog.open || !dismiss || event.target !== dialog || !outside(event)) return;
      event.preventDefault();
      event.stopPropagation();
      if (typeof dialog.requestClose === "function") dialog.requestClose();
      else if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
    }, true);
    dialog.addEventListener("close", () => { press = null; });
  }
  const CANVAS = $(".canvas");
  const INTEGRATIONS_DIALOG = $("#integrations");
  function syncPageScrollbar() {
    // Reserve no extra layout lane: keep the native track in the page's inset.
    const value = Math.max(0, CANVAS.offsetWidth - CANVAS.clientWidth) + "px";
    if (CANVAS.style.getPropertyValue("--native-scrollbar-width") !== value) CANVAS.style.setProperty("--native-scrollbar-width", value);
  }
  syncPageScrollbar();
  // Chrome 101 lacks container queries; share the same content-width rules across browsers.
  new ResizeObserver(([entry]) => {
    syncPageScrollbar();
    requestAnimationFrame(() => {
      const width = entry.contentRect.width;
      CANVAS.classList.toggle("compact", width <= 780);
      CANVAS.classList.toggle("narrow", width <= 420);
      CANVAS.classList.toggle("tiny", width <= 240);
      CANVAS.classList.toggle("lib-compact", width <= 560);
      CANVAS.classList.toggle("lib-picker-compact", width <= 400);
      CANVAS.style.setProperty("--content-width", width + "px");
      CANVAS.style.setProperty("--content-height", entry.contentRect.height + "px");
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
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const group = e.target.closest(".time-range, .tabs, .lib-choice");
    if (!group) return;
    const buttons = $$("button:not(:disabled)", group);
    const index = buttons.indexOf(e.target.closest("button"));
    if (index < 0) return;
    e.preventDefault();
    const next = e.key === "Home" ? buttons[0]
      : e.key === "End" ? buttons[buttons.length - 1]
      : buttons[(index + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.click();
  });

  const RAIL = $(".rail");
  const PIN_BTN = $("#pin-toggle");
  const RAIL_EDGE = $(".rail-edge");
  RAIL.classList.add("nav-scroll");
  $$("#detail-metrics").forEach((el) => el.classList.add("nav-scroll"));
  $$("div.tablewrap").forEach((el) => {
    el.tabIndex = 0;
    if (!el.hasAttribute("role")) el.setAttribute("role", "region");
    if (el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby")) return;
    const table = el.querySelector("table");
    const caption = table && table.querySelector("caption");
    const name = (table && table.getAttribute("aria-label")) || (caption && caption.textContent.trim()) || "Trading table";
    el.setAttribute("aria-label", name);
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
  let suppressOutsideClick = false;
  let suppressOutsideTimer = 0;
  let railWidth = 52;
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

  const INERT_SUPPORTED = "inert" in HTMLElement.prototype;
  function setInert(el, on) {
    if (!el) return;
    if (INERT_SUPPORTED) { el.inert = on; return; }
    if (on) {
      el.setAttribute("data-inert-fallback", "true");
      el.setAttribute("aria-hidden", "true");
    } else {
      el.removeAttribute("data-inert-fallback");
      if (el.getAttribute("aria-hidden") === "true") el.removeAttribute("aria-hidden");
    }
  }
  function updateSidebar() {
    PHONE = MOBILE && (innerWidth < 768 || Math.min(screen.width || innerWidth, screen.height || innerHeight) < 768);
    railWidth = PHONE ? 0 : 52;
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
    setInert(RAIL, PHONE && !isExpanded);
    RAIL.setAttribute("aria-hidden", String(PHONE && !isExpanded));
    setInert($(".canvas"), PHONE && isExpanded);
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
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !PHONE || !STATE.expanded) return;
    const focusables = $$("a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex='-1'])", RAIL)
      .filter((el) => el.getClientRects().length);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (!RAIL.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  });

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
    if (e.button === 0 && !PHONE && !MOBILE && !STATE.pin && STATE.expanded && !RAIL.contains(e.target)
      && !RAIL_EDGE.contains(e.target) && !e.target.closest("dialog[open]")) {
      /* The first outside press only dismisses the open sidebar; it must not also
         activate the control that happened to be underneath the pointer. */
      suppressOutsideClick = true;
      clearTimeout(suppressOutsideTimer);
      suppressOutsideTimer = setTimeout(() => { suppressOutsideClick = false; }, 700);
    }
    cancelHover();
    if (e.pointerType === "touch") RAIL.classList.add("rail-touch");
    if (!RAIL.contains(e.target) && !MORE_BTN.contains(e.target)) { dragAwaitingReentry = false; isHovered = false; updateSidebar(); }
  }, { passive: true });
  document.addEventListener("click", (e) => {
    if (!suppressOutsideClick) return;
    suppressOutsideClick = false;
    clearTimeout(suppressOutsideTimer);
    e.preventDefault();
    e.stopPropagation();
  }, true);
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
    if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) {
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

  /* On Android the layout viewport can outlive the visible one when the address bar,
     bottom browser controls or keyboard take space. Keep the phone shell in the
     visible rectangle without resetting its scroll or fighting pinch zoom. */
  let viewportFrame = 0;
  function fitVisualViewport() {
    const style = document.documentElement.style;
    if (!PHONE) {
      style.removeProperty("--phone-visible-top");
      style.removeProperty("--phone-visible-height");
      return;
    }
    const view = window.visualViewport;
    if (view && view.scale !== 1) return;
    const visibleTop = Math.max(0, view?.offsetTop || 0);
    const top = Math.ceil(visibleTop);
    const height = Math.floor(visibleTop + (view?.height ?? window.innerHeight)) - top;
    if (!Number.isFinite(height) || height <= 0) return;
    for (const [property, value] of [["--phone-visible-top", top], ["--phone-visible-height", height]]) {
      const pixels = value + "px";
      if (style.getPropertyValue(property) !== pixels) style.setProperty(property, pixels);
    }
  }
  function scheduleViewportFit() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => { viewportFrame = 0; fitVisualViewport(); });
  }
  window.addEventListener("resize", () => {
    if (drag) finishDrag({ pointerId: drag.pointerId, type: "pointercancel" });
    updateSidebar();
    scheduleViewportFit();
  });
  window.visualViewport?.addEventListener("resize", scheduleViewportFit, { passive: true });
  window.visualViewport?.addEventListener("scroll", scheduleViewportFit, { passive: true });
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
      if (STATE.active === "strategy-library") redrawLibraryCurves();
      if (STATE.active === "research") srDrawCurves();
      if (STATE.active === "accounts") accRedrawCardSparks();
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
  const SECTION_TITLES = { overview: "Overview", "strategy-library": "Strategy Library", builder: "Strategy Builder", portfolio: "Portfolio", research: "Strategy Research", "prop-firms": "Prop Firms", accounts: "Accounts", settings: "Settings", integrations: "Integrations" };
  function setDocumentTitle(title) { document.title = "EdgeOS — " + (title || "Overview"); }
  $(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    const main = $("#main-content");
    if (main) main.focus({ preventScroll: true });
  });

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

  /* Older opening-balance saves could fall through to a native GET and leave
     ?amount=&currency=&effective_date= on every later hash route. Only these
     legacy keys are removed; unrelated query state is preserved. */
  function stripLegacyAccountQuery() {
    try {
      const url = new URL(location.href);
      let changed = false;
      ["amount", "currency", "effective_date"].forEach((key) => {
        if (url.searchParams.has(key)) { url.searchParams.delete(key); changed = true; }
      });
      if (changed) history.replaceState(history.state, "", url.pathname + (url.searchParams.toString() ? "?" + url.searchParams.toString() : "") + url.hash);
    } catch (_) { /* A malformed URL must not block the app. */ }
  }

  function detailHash(strategy) {
    return "#detail/" + encodeURIComponent(strategy.platform) + "/" + encodeURIComponent(strategy.name);
  }
  function parseDetailHash(hash) {
    const raw = (hash || "").replace(/^#/, "");
    if (raw === "detail") return { legacy: true };
    if (!raw.startsWith("detail/")) return null;
    const parts = raw.split("/");
    if (parts.length < 3) return null;
    try { return { platform: decodeURIComponent(parts[1]), name: decodeURIComponent(parts.slice(2).join("/")) }; }
    catch (_) { return null; }
  }
  function strategyForDetailRoute(route) {
    if (!route || route.legacy) return null;
    return STATE.strategies.find((s) => s.platform === route.platform && s.name === route.name) || null;
  }

  async function load() {
    const root = document.documentElement;
    const errorBox = $("#app-load-error"), errorText = $("#app-load-error-text");
    try {
      const res = await fetch("data/strategies.json", { cache: "no-store" });
      if (!res.ok) throw new Error("Strategy data request failed: " + res.status);
      const payload = await res.json();
      STATE.strategies = payload.strategies || [];
      if (STATE.overviewStrategy) STATE.overviewStrategy = STATE.strategies.find(strategy => strategy.platform === STATE.overviewStrategy.platform && strategy.name === STATE.overviewStrategy.name) || null;
      STATE.platforms = payload.platforms || {};
      const formattedUtc = fmtDate(payload.generated_utc);
      $("#freshness-time").textContent = formattedUtc;
      $("#src-strategy-count").textContent = (payload.strategies || []).length;
      $("#src-last-build").textContent = formattedUtc;
      buildTabs();
      const initial = location.hash.replace("#", "");
      const detailRoute = parseDetailHash(location.hash);
      if (detailRoute) {
        const routed = strategyForDetailRoute(detailRoute);
        const saved = history.state?.edgeosLibraryDetail;
        STATE.detail = routed || (saved && STATE.strategies.find((s) => s.platform === saved.platform && s.name === saved.name)) || null;
        if (STATE.detail) {
          try { history.replaceState(history.state, "", detailHash(STATE.detail)); } catch (_) { /* the route still renders */ }
        }
      }
      // Reveal and lay out the requested route in the same paint. Deep-linked
      // dialogs need a visible shell when showModal() places their focus.
      delete root.dataset.startup;
      const route = detailRoute ? (STATE.detail ? "detail" : "strategy-library")
        : Object.prototype.hasOwnProperty.call(SECTION_TITLES, initial) ? initial : "overview";
      setSection(route);
      updateRangeLabel();
      if (errorBox) errorBox.hidden = true;
      root.classList.remove("app-loading");
      return true;
    } catch (err) {
      console.error("EdgeOS data load failed:", err);
      if (errorBox) errorBox.hidden = false;
      if (errorText) errorText.textContent = root.classList.contains("app-loading")
        ? "The page could not load its strategy data."
        : "Strategy data could not be loaded. The last visible values may be stale.";
      delete root.dataset.startup;
      return false;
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

  const listSortValues = new WeakMap();
  const librarySortModes = {
    "name-asc": ["name", 1], "name-desc": ["name", -1], "pnl-asc": ["pnl", 1], "pnl-desc": ["pnl", -1],
    "dd-asc": ["dd", 1], "dd-desc": ["dd", -1], "pf-asc": ["pf", 1], "pf-desc": ["pf", -1],
    "sharpe-asc": ["sharpe", 1], "sharpe-desc": ["sharpe", -1],
    "trades-asc": ["trades", 1], "trades-desc": ["trades", -1],
    "date-asc": ["date", 1], "date-desc": ["date", -1]
  };
  const accountSortModes = {
    provider: ["original", 1], "name-asc": ["name", 1], "name-desc": ["name", -1],
    "sync-asc": ["sync", 1], "sync-desc": ["sync", -1], "positions-asc": ["positions", 1], "positions-desc": ["positions", -1],
    "balance-asc": ["balance", 1], "balance-desc": ["balance", -1], "equity-asc": ["equity", 1], "equity-desc": ["equity", -1],
    "closed-asc": ["closed", 1], "closed-desc": ["closed", -1]
  };
  let librarySort = "name-asc", accountListSort = "provider";
  function listSortMode(modes, value, fallback) {
    return Object.prototype.hasOwnProperty.call(modes, value) ? value : fallback;
  }
  function reorderListNodes(container, [key, direction], groupKey = null) {
    if (!container) return 0;
    const original = Array.from(container.children).filter((node) => listSortValues.has(node));
    const ordered = original.slice().sort((a, b) => {
      const av = listSortValues.get(a), bv = listSortValues.get(b), left = av[key], right = bv[key];
      if (left == null || right == null) return Number(left == null) - Number(right == null) || av.original - bv.original;
      if (groupKey && av[groupKey] !== bv[groupKey]) return av[groupKey] - bv[groupKey];
      const difference = typeof left === "number" ? left - right : rowCollator.compare(left, right);
      return direction * difference || av.original - bv.original;
    });
    if (ordered.some((node, index) => node !== original[index])) {
      for (const node of ordered) {
        if (typeof container.moveBefore === "function") container.moveBefore(node, null);
        else container.append(node);
      }
    }
    return ordered.length;
  }
  function announceListSort(control, status, count, noun) {
    if (status && control.selectedOptions[0]) status.textContent = "Sorted by " + control.selectedOptions[0].textContent.trim() + ", " + count + " " + noun + ".";
  }
  function markListSortHead(container, [key, direction]) {
    if (!container) return;
    container.querySelectorAll(".list-head-cell[data-sort-key]").forEach(cell => {
      const active = cell.dataset.sortKey === key;
      cell.setAttribute("aria-sort", active ? (direction === 1 ? "ascending" : "descending") : "none");
    });
  }
  function nextListSortMode(current, button) {
    const fallback = button.dataset.sortDefault, alternate = button.dataset.sortAlt;
    return current === fallback ? alternate : fallback;
  }
  function listSortHeadCells(columns, current, modes) {
    const active = (modes[current] || [])[0], direction = (modes[current] || [])[1];
    return columns.map(column => {
      const isActive = column.key === active;
      const aria = isActive ? (direction === 1 ? "ascending" : "descending") : "none";
      const label = column.sortable === false
        ? esc(column.label)
        : "<button type='button' class='list-sort-btn' data-sort-default='" + column.defaultMode + "' data-sort-alt='" + column.altMode + "'>" +
          esc(column.label) + "<span class='sort-mark' aria-hidden='true'></span></button>";
      return "<div class='list-head-cell" + (column.num ? " num" : "") + "' role='columnheader' data-sort-key='" + column.key + "' aria-sort='" + aria + "'>" + label + "</div>";
    }).join("");
  }

  function saveDrillDownParent(state, url) {
    try { history.replaceState(state, "", url); return true; }
    catch (_) { return false; }
  }

  function restoreListPosition(top, opener) {
    if (opener) opener.focus({ preventScroll: true });
    if (!CANVAS) return;
    const target = Number.isFinite(top) ? Math.max(0, top) : 0;
    CANVAS.scrollTop = target;
    if (target === 0) return;
    // Native history restoration may run just after popstate; apply our list offset last.
    const entry = history.state;
    const section = STATE.active;
    requestAnimationFrame(() => {
      if (history.state === entry && STATE.active === section) CANVAS.scrollTop = target;
    });
  }

  function setSection(id) {
    // Prop-firm books live within Portfolio; keep old bookmarks usable.
    if (id === "prop-firms") {
      id = "portfolio";
      try { history.replaceState(history.state, "", "#portfolio"); } catch {}
    }
    stripLegacyAccountQuery();
    if (id !== "integrations" && INTEGRATIONS_DIALOG && INTEGRATIONS_DIALOG.open) {
      const confirmation = $("#int-forget");
      if (confirmation?.open) confirmation.close("cancel");
      INTEGRATIONS_DIALOG.dataset.skipClose = "1";
      INTEGRATIONS_DIALOG.close();
      delete INTEGRATIONS_DIALOG.dataset.skipClose;
    }
    const researchPicker = $("#research-picker");
    if (id !== "research" && researchPicker?.open) researchPicker.close();
    const accountOptions = $("#acc-options");
    if (id !== "accounts" && accountOptions?.open) accountOptions.close();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (CANVAS) CANVAS.scrollTop = 0;
    $$(".section").forEach((s) => (s.scrollTop = 0));

    if (STATE.active === "strategy-library" && id !== "strategy-library") {
      setLibrarySearch(false, false);
      const options = $("#lib-options");
      if (options && options.open) options.close();
      clearLibraryCurves(true);
    }
    if (id === "strategy-library" && STATE.active !== id) clearLibraryCurves(true);

    if (STATE.active !== id) {
      if (STATE.active === "overview") resetEquityReveal($("#eq-canvas"));
      else if (STATE.active === "detail") { resetEquityReveal($("#detail-canvas")); resetEquityReveal($("#detail-dd-canvas")); }
      else if (STATE.active === "accounts") resetEquityReveal($("#acc-equity-canvas"));
      if (id !== "overview") STATE.overviewStrategy = null;
      STATE.timeRange = "all";
      localStorage.setItem("edgeos:timeRange", "all");
      resetRangeButtons();
      if (STATE.active === "accounts" && id !== "accounts" && ACC_SELECTED) closeAccount(false);
      if ((STATE.active === "settings" || STATE.active === "integrations") && id !== "settings" && id !== "integrations" && INT_LOGIN_OPEN) closeIntegrationLogin(false);
    }

    if (id !== "detail") setDocumentTitle(SECTION_TITLES[id] || "Overview");
    if (id === "detail") {
      $$(".rail-link").forEach((a) => {
        const active = a.dataset.section === "strategy-library";
        a.classList.toggle("active", active);
        a.setAttribute("aria-current", active ? "page" : "false");
      });
    } else if (id === "integrations") {
      $$(".rail-link").forEach((a) => {
        const active = a.dataset.section === "settings";
        a.classList.toggle("active", active);
        a.setAttribute("aria-current", active ? "page" : "false");
      });
    } else {
      $$(".rail-link").forEach((a) => {
        const active = a.dataset.section === id;
        a.classList.toggle("active", active);
        a.setAttribute("aria-current", active ? "page" : "false");
      });
    }

    const visibleSection = id === "integrations" ? "settings" : id;
    $$(".canvas > .section").forEach((el) => (el.style.display = el.id === visibleSection ? "block" : "none"));
    if (id !== "builder") closeChatHistory(false);
    STATE.active = id;
    if (CANVAS) CANVAS.dataset.section = id;
    if (id === "builder") {
      requestAnimationFrame(() => {
        const chat = $("#chat"), form = $("#chat-dock");
        if (!chat || !form) return;
        const height = Math.ceil(form.getBoundingClientRect().height);
        if (height > 0) chat.style.setProperty("--chat-composer-height", height + "px");
      });
    }
    if (id === "integrations" && INTEGRATIONS_DIALOG && !INTEGRATIONS_DIALOG.open) {
      showIntegrationProvider(null, false);
      INTEGRATIONS_DIALOG.showModal();
    }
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
    else if (id === "research") renderResearch();
    else if (id === "settings" || id === "integrations") {
      renderIntegrations();
      loadConnections();
      $$("#theme-options button").forEach((b) => setButtonSelected(b, b.getAttribute("data-theme-val") === currentThemeChoice));
    }
    else if (id === "accounts") {
      const load = renderAccounts();
      accountPageLoad = load;
      load.finally(() => { if (accountPageLoad === load) accountPageLoad = null; });
    }
    else if (id === "builder") {
      loadChatHistory();
      if (!$("#chat").classList.contains("started")) updateChatGreeting();
      // Do not pull focus (and the phone keyboard) when the Builder merely opens.
    }
  }
  /* Provider-supplied identity only: magic ID, else comment. Never inferred from the symbol. */
  const { strategyKey: accStrategyKey, realizedCurves } = window.EdgeOSAttribution;
  function accRow(row, withStrategy) {
    const pnl = row.profit == null ? "—" : fmtUsd(row.profit);
    const label = (text) => " data-label=\"" + text + "\"";
    return "<tr><td" + label("Instrument") + ">" + esc(row.symbol || "—") + "</td>" +
      (withStrategy ? "<td" + label("Time") + ">" + esc(row.timeText || "—") + "</td>" : "") +
      "<td" + label("Side") + ">" + esc(row.action || "—") + "</td>" +
      "<td class='num'" + label("Price") + ">" + (row.price == null ? "—" : money(row.price).toFixed(2)) +
      "</td><td class='num " + (row.profit == null ? "" : clsSign(row.profit)) + "'" + label(withStrategy ? "Net P&L" : "Profit") + ">" + pnl +
      "</td>" +
      (withStrategy ? "<td" + label("Strategy ID / comment") + ">" + esc(accStrategyKey(row) || "—") + "</td>" : "") +
      (!withStrategy ? "<td" + label("Time") + ">" + esc(row.timeText || "—") + "</td>" : "") +
      "</tr>";
  }
  function accApplyTableLabels(table) {
    if (!table) return;
    table.setAttribute("role", "table");
    const groups = table.querySelectorAll("thead, tbody");
    groups.forEach((group, index) => group.setAttribute("role", "rowgroup"));
    table.querySelectorAll("thead th").forEach((th) => th.setAttribute("role", "columnheader"));
    table.querySelectorAll("tbody tr").forEach((tr) => {
      tr.setAttribute("role", "row");
      tr.querySelectorAll("td").forEach((td) => {
        td.setAttribute("role", "cell");
        const label = td.getAttribute("data-label");
        if (!label) return;
        const value = (td.textContent || "").replace(/\s+/g, " ").trim() || "—";
        td.setAttribute("aria-label", label + ": " + value);
      });
    });
  }
  let openTableOrder = "snapshot";
  function applyOpenTableOrder(announce = false) {
    const table = $("#acc-open-table"), control = $("#acc-open-sort");
    const mode = /^(symbol|side|price|profit|time)-(asc|desc)$/.exec(openTableOrder);
    const key = mode ? mode[1] : "original", descending = mode?.[2] === "desc";
    const body = table.tBodies[0];
    const count = reorderListNodes(body, [key, descending ? -1 : 1], key === "time" ? "clock" : null);
    const clocks = new Set(Array.from(body.rows, (row) => listSortValues.get(row)?.clock).filter((clock) => clock != null));
    table.querySelectorAll("th[data-open-column]").forEach((header) => {
      const active = key === header.dataset.openColumn;
      if (active) header.setAttribute("aria-sort", key === "time" && clocks.size > 1 ? "other" : descending ? "descending" : "ascending");
      else header.removeAttribute("aria-sort");
      header.querySelector(".open-sort-arrow").textContent = active ? descending ? "↓" : "↑" : "↕";
    });
    control.value = openTableOrder;
    control.closest("label").hidden = !count;
    $("#acc-open-clock-note").hidden = !count;
    if (announce) announceListSort(control, $("#acc-open-sort-status"), count, "positions and orders");
  }
  function setupOpenTableOrder() {
    $("#acc-open-table").querySelectorAll("th[data-open-column]").forEach((header) => {
      const label = header.textContent.trim(), key = header.dataset.openColumn;
      const button = document.createElement("button"), arrow = document.createElement("span");
      button.type = "button"; button.dataset.openSort = key; button.textContent = label;
      button.setAttribute("aria-description", key === "time" ? "Sortable within each clock" : "Sortable");
      arrow.className = "open-sort-arrow"; arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "↕";
      button.append(arrow); header.replaceChildren(button);
      button.addEventListener("click", () => {
        openTableOrder = key + (openTableOrder === key + "-asc" ? "-desc" : "-asc");
        applyOpenTableOrder(true);
      });
    });
    $("#acc-open-sort").addEventListener("change", (event) => { openTableOrder = event.target.value; applyOpenTableOrder(true); });
  }
  function accTable(tbodySel, rows, positionCount, emptyText) {
    const tbody = $(tbodySel);
    if (!tbody) return;
    tbody.innerHTML = rows.length ? rows.map((row) => accRow(row, false)).join("")
      : "<tr class='acc-empty-row'><td colspan='5' class='small muted' style='text-align:center;padding:16px;'>" + emptyText + "</td></tr>";
    accApplyTableLabels(tbody.closest("table"));
    rows.forEach((row, index) => {
      // Compare the displayed wall-clock minute only within its actual clock, never as invented UTC.
      const minute = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}) (?:broker|UTC)$/.exec(row.timeText || "");
      listSortValues.set(tbody.rows[index], { original: index, clock: index < positionCount ? 0 : 1, time: minute?.[1],
        symbol: row.symbol && row.symbol !== "—" ? row.symbol : null, side: row.action && row.action !== "—" ? row.action : null,
        price: Number.isFinite(row.price) ? row.price : null, profit: Number.isFinite(row.profit) ? row.profit : null });
    });
    applyOpenTableOrder();
  }
  /* One compact trade tile feeds both account history and strategy history. */
  function tradeTile(item) {
    const side = String(item.side || "—");
    const sideClass = /^(sell|short)$/i.test(side) ? "sell" : /^(buy|long)$/i.test(side) ? "buy" : "flat";
    const meta = (item.meta || []).filter((value) => value != null && String(value).trim() !== "");
    const title = [item.symbol || "—", side].concat(meta.map(String)).join(" · ");
    const pnl = item.pnl == null || !Number.isFinite(item.pnl) ? "—" : fmtUsd(item.pnl);
    const metaHtml = meta.map((value, index) =>
      (index ? "<span class='trade-dot' aria-hidden='true'>·</span>" : "") +
      "<span class='trade-meta-item'>" + esc(String(value)) + "</span>"
    ).join("");
    return "<li class='trade-tile' data-symbol='" + esc(item.symbol || "—") + "' title='" + esc(title) + "'>" +
      "<span class='trade-side " + sideClass + "'>" + esc(side) + "</span>" +
      "<div class='trade-who'><strong>" + esc(item.symbol || "—") + "</strong><span class='trade-meta'>" +
      metaHtml +
      "</span></div><span class='trade-pnl " + (item.pnl == null || !Number.isFinite(item.pnl) ? "" : clsSign(item.pnl)) + "'>" + pnl + "</span></li>";
  }
  function renderTradeList(list, rows, emptyText, build) {
    if (!list) return;
    list.innerHTML = rows.length ? rows.map(build).join("") : "<li class='trade-empty'>" + esc(emptyText) + "</li>";
    const frame = list.closest(".trade-frame");
    if (frame) frame.hidden = !rows.length;
  }
  function renderAccountHistory(history) {
    const rows = Array.isArray(history) ? history : [];
    const empty = $("#acc-history-empty");
    renderTradeList($("#acc-history-list"), rows, "No provider history in the last snapshot.", (row) => tradeTile({
      symbol: row.symbol,
      side: row.action,
      pnl: row.profit,
      meta: [row.timeText, row.price == null || !Number.isFinite(row.price) ? null : "@ " + money(row.price).toFixed(2), accStrategyKey(row)]
    }));
    if (empty) empty.hidden = rows.length > 0;
  }
  function shortTradeStamp(value) {
    const raw = String(value || "").replace("T", " ");
    return raw.length >= 16 ? raw.slice(0, 16) : raw || "—";
  }
  function tradeWindow(entry, exit) {
    const a = shortTradeStamp(entry), b = shortTradeStamp(exit);
    if (a === "—" || b === "—") return a === "—" ? b : a;
    return a.slice(0, 10) === b.slice(0, 10) ? a + " → " + b.slice(11) : a + " → " + b;
  }

  const ACC_SERIES_COLORS = ["#3b82f6", "#c49038", "#3a9b76", "#a06bd4", "#5cb8d1"];
  function accChartLabel(ms) {
    const d = new Date(ms);
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "—";
  }
  const ACC_DONUT_COLORS = ["#3b82f6", "#c49038", "#3a9b76", "#a06bd4", "#5cb8d1", "#8a8d96"];
  function accTradeRows(history) {
    return (Array.isArray(history) ? history : []).filter((row) => row && row.symbol && row.symbol !== "—" && Number.isFinite(row.profit));
  }
  function accChronological(history) {
    const rows = accTradeRows(history);
    const stamp = (row) => {
      const value = Date.parse(row && row.closedAt ? row.closedAt : "");
      return Number.isFinite(value) ? value : null;
    };
    const timed = rows.map((row, index) => ({ row, index, at: stamp(row) }));
    if (timed.every((item) => item.at !== null)) {
      timed.sort((a, b) => a.at - b.at || a.index - b.index);
    }
    return timed.map((item) => item.row);
  }
  function accCumulative(history) {
    const rows = accChronological(history);
    const points = [{ v: 0, label: "" }];
    let total = 0;
    rows.forEach((row) => {
      total += row.profit;
      points.push({ v: total, label: row.timeText || "" });
    });
    return { points, total, trades: rows.length };
  }
  function accEquitySeries(account) {
    const rows = accChronological(account && account.recentHistory);
    let total = 0;
    return rows.map((row) => {
      total += row.profit;
      const stamp = String(row.closedAt || row.timeText || "");
      return { d: stamp.slice(0, 10), tip: row.timeText || stamp, v: total };
    });
  }
  function accInstrumentMix(history) {
    const counts = new Map();
    accTradeRows(history).forEach((row) => {
      const key = row && row.symbol ? row.symbol : "—";
      const entry = counts.get(key) || { key, count: 0, pnl: 0, hasPnl: false };
      entry.count += 1;
      if (Number.isFinite(row.profit)) { entry.pnl += row.profit; entry.hasPnl = true; }
      counts.set(key, entry);
    });
    return [...counts.values()].sort((x, y) => y.count - x.count || x.key.localeCompare(y.key));
  }
  function drawAccPnl(canvas, data) {
    if (!canvas || !canvas.parentElement.clientWidth) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight || 220;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const ink = isLight ? "#6b6b70" : "#8a8d96";
    const points = data.points;
    if (points.length < 2) {
      ctx.fillStyle = ink;
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("No closed trades yet", w / 2, h / 2);
      return;
    }
    const left = 10, right = 10, top = 12, bottom = 26;
    const plotW = Math.max(10, w - left - right);
    const plotH = Math.max(10, h - top - bottom);
    const values = points.map((point) => point.v);
    const minV = Math.min(0, ...values);
    const maxV = Math.max(0, ...values);
    const span = maxV - minV || 1;
    const x = (i) => left + (i / (points.length - 1)) * plotW;
    const y = (v) => top + (1 - (v - minV) / span) * plotH;
    const zeroY = y(0);
    ctx.strokeStyle = isLight ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, Math.round(zeroY) + 0.5);
    ctx.lineTo(left + plotW, Math.round(zeroY) + 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x(0), zeroY);
    points.forEach((point, i) => ctx.lineTo(x(i), y(point.v)));
    ctx.lineTo(x(points.length - 1), zeroY);
    ctx.closePath();
    ctx.fillStyle = data.total >= 0 ? "rgba(59,130,246,0.10)" : "rgba(196,84,84,0.10)";
    ctx.fill();
    ctx.strokeStyle = data.total >= 0 ? "#3b82f6" : "#c45454";
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((point, i) => (i ? ctx.lineTo(x(i), y(point.v)) : ctx.moveTo(x(i), y(point.v))));
    ctx.stroke();
    const last = points[points.length - 1];
    ctx.fillStyle = data.total >= 0 ? "#3b82f6" : "#c45454";
    ctx.beginPath();
    ctx.arc(x(points.length - 1), y(last.v), 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = "10px IBM Plex Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText(fmtUsd(maxV, false), left, top + 4);
    ctx.fillText(fmtUsd(minV, false), left, h - 22);
    ctx.textAlign = "right";
    if (points[points.length - 1].label) ctx.fillText(points[points.length - 1].label, left + plotW, h - 6);
    if (points[1] && points[1].label) {
      ctx.textAlign = "left";
      ctx.fillText(points[1].label, left, h - 6);
    }
  }
  function drawAccDonut(canvas, slices, total) {
    if (!canvas || !canvas.parentElement.clientWidth) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = canvas.parentElement.clientWidth;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const lineWidth = Math.max(12, size * 0.13);
    const radius = (size - lineWidth) / 2 - 2;
    const cx = size / 2, cy = size / 2;
    if (!total) {
      ctx.strokeStyle = isLight ? "rgba(0,0,0,0.14)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }
    let start = -Math.PI / 2;
    slices.forEach((slice) => {
      const angle = (slice.count / total) * Math.PI * 2;
      ctx.strokeStyle = slice.color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, start + 0.02, start + Math.max(0.02, angle - 0.02));
      ctx.stroke();
      start += angle;
    });
    ctx.fillStyle = isLight ? "#1f2226" : "#e8e9eb";
    ctx.font = "600 16px IBM Plex Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(total), cx, cy - 2);
    ctx.fillStyle = isLight ? "#6b6b70" : "#8a8d96";
    ctx.font = "10px IBM Plex Mono, monospace";
    ctx.fillText("trades", cx, cy + 14);
  }
  function renderAccountCurve() {
    const account = ACC_SELECTED;
    const canvas = $("#acc-equity-canvas");
    if (!account || !canvas) return;
    renderEquityChart(canvas, account, "account", () => accEquitySeries(account), null, accCurveKey(account));
  }
  function kpiIcon(shape) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shape + '</svg>';
  }
  const KPI_WALLET = kpiIcon('<path d="M3 7h18v12H3z"/><path d="M3 7l3-3h12l3 3"/><path d="M16 13h2"/>');
  function renderAccountKpis(account) {
    const box = $("#acc-kpis");
    if (!box) return;
    const positions = account.positionsCount;
    const positionText = positions == null
      ? (account.openTrades && account.openTrades.length ? account.openTrades.length + " open" : "Latest snapshot")
      : positions === 0 ? "No open positions" : positions + (positions === 1 ? " open position" : " open positions");
    const gain = account.gainPct;
    const drawdown = account.drawdownPct;
    const gainText = gain == null ? "—" : (gain > 0 ? "+" : "") + gain.toFixed(2) + "%";
    const float = account.floatingPl;
    const icons = {
      wallet: KPI_WALLET,
      curve: kpiIcon('<path d="M3 17l5-5 4 3 6-8"/><path d="M3 21h18"/>'),
      float: kpiIcon('<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>'),
      percent: kpiIcon('<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>')
    };
    const cells = [
      { label: "Balance", value: account.balance == null ? "—" : fmtUsd(account.balance, false), sub: account.currency || "Account currency", icon: icons.wallet },
      { label: "Equity", value: account.equity == null ? "—" : fmtUsd(account.equity, false), sub: positionText, icon: icons.curve },
      { label: "Floating P&L", value: float == null ? "—" : fmtUsd(float, true), sub: float == null ? "Not reported by provider" : "Unrealized", cls: float == null ? "" : clsSign(float), icon: icons.float },
      { label: "Gain", value: gainText, sub: drawdown == null ? "Provider-reported gain" : "Max drawdown " + drawdown.toFixed(2) + "%", cls: gain == null ? "" : clsSign(gain), icon: icons.percent }
    ];
    box.innerHTML = cells.map((cell) =>
      '<div class="kpi-cell account-card"><div class="kpi-header"><span class="kpi-icon">' + cell.icon + '</span><div class="kpi-label">' + esc(cell.label) + '</div></div>' +
      '<div class="kpi-value ' + (cell.cls || "") + '">' + esc(cell.value) + '</div>' +
      (cell.sub ? '<div class="kpi-sub">' + esc(cell.sub) + '</div>' : "") + '</div>'
    ).join("");
  }
  function renderAccountAnalytics(account) {
    const history = Array.isArray(account.recentHistory) ? account.recentHistory : [];
    const trades = accTradeRows(history);
    const series = accEquitySeries(account);
    const curveTotal = series.length ? series[series.length - 1].v : 0;
    const count = $("#acc-curve-count");
    if (count) count.textContent = trades.length + (trades.length === 1 ? " trade" : " trades");
    const note = $("#acc-curve-note");
    if (note) note.textContent = trades.length
      ? "Realized P&L from the latest " + trades.length + " closed trades."
      : "No closed trades in this snapshot.";
    const canvas = $("#acc-equity-canvas");
    if (canvas) {
      canvas.setAttribute("aria-label", trades.length
        ? "Cumulative realized P&L for " + trades.length + " closed trades, ending at " + fmtUsd(curveTotal)
        : "No closed trades to chart");
      renderAccountCurve();
      attachChartObserver(canvas, renderAccountCurve, true);
    }
    const mix = accInstrumentMix(history);
    const top = mix.slice(0, 5);
    const rest = mix.slice(5);
    const slices = top.map((item, i) => Object.assign({}, item, { color: ACC_DONUT_COLORS[i % ACC_DONUT_COLORS.length] }));
    if (rest.length) {
      slices.push({
        key: "Other (" + rest.length + ")",
        count: rest.reduce((sum, item) => sum + item.count, 0),
        pnl: rest.reduce((sum, item) => sum + item.pnl, 0),
        hasPnl: rest.some((item) => item.hasPnl),
        color: ACC_DONUT_COLORS[5]
      });
    }
    const total = slices.reduce((sum, item) => sum + item.count, 0);
    const donut = $("#acc-assets-canvas");
    if (donut) {
      donut.setAttribute("aria-label", total
        ? total + " closed trades across " + mix.length + " instruments. Largest: " + (slices[0] ? slices[0].key : "")
        : "No instruments traded yet");
      drawAccDonut(donut, slices, total);
      attachChartObserver(donut, () => drawAccDonut(donut, slices, total));
    }
    const legend = $("#acc-assets-legend");
    if (legend) {
      legend.replaceChildren();
      slices.forEach((slice) => {
        const item = document.createElement("li");
        item.innerHTML = "<i class=\"acc-swatch\" style=\"background:" + slice.color + "\" aria-hidden=\"true\"></i>" +
          "<span>" + esc(slice.key) + "</span>" +
          "<b>" + slice.count + (slice.hasPnl ? " · " + fmtUsd(slice.pnl) : "") + "</b>";
        legend.appendChild(item);
      });
    }
    const assetsNote = $("#acc-assets-note");
    if (assetsNote) assetsNote.textContent = trades.length
      ? "Share of closed trades · latest " + trades.length + " trades."
      : "No closed trades in this snapshot.";
  }
  /* Accounts become available only after a private authenticated service exists. */
  const ACC_SESSION_KEY = "edgeos:accounts:session";
  let ACC_SELECTED = null;
  let ACC_ACCOUNTS = null;
  let ACC_LIST_NOTE = "";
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
  let INT_PROVIDER = null;
  let INT_LOGIN_OPEN = false;
  const ACC_VIEW_MODE_KEY = "edgeos:accounts:view:v2";
  let ACC_VIEW_MODE = (() => {
    try {
      const stored = localStorage.getItem(ACC_VIEW_MODE_KEY);
      return stored === "tiles" || stored === "list" ? stored : "cards";
    } catch { return "cards"; }
  })();
  let ACC_SOURCE = { provider: null, connectionId: null };
  const ACC_OPENING = { rows: [], loaded: false };
  function syncAccViewRadios() {
    $$("input[data-acc-view]").forEach((input) => { input.checked = input.dataset.accView === ACC_VIEW_MODE; });
    $$("[data-acc-view-btn]").forEach((button) => {
      const selected = button.dataset.accViewBtn === ACC_VIEW_MODE;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
  }
  function accSetViewMode(mode) {
    ACC_VIEW_MODE = mode === "tiles" || mode === "list" ? mode : "cards";
    try { localStorage.setItem(ACC_VIEW_MODE_KEY, ACC_VIEW_MODE); } catch {}
    syncAccViewRadios();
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
  /* Linked-login update time: latest successful sync across the accounts on that login. */
  function accLoginUpdate(id) {
    const accounts = ACC_ACCOUNTS && Array.isArray(ACC_ACCOUNTS.accounts) ? ACC_ACCOUNTS.accounts : null;
    if (!accounts) return null;
    const singleLogin = Array.isArray(ACC_CONNECTIONS) && ACC_CONNECTIONS.length === 1;
    let best = null;
    accounts.forEach((account) => {
      const mine = account.credentialId ? account.credentialId === id : singleLogin;
      if (!mine || !account.lastSuccessAt) return;
      const ms = Date.parse(account.lastSuccessAt);
      if (Number.isFinite(ms) && (!best || ms > best)) best = ms;
    });
    return best ? new Date(best).toISOString() : null;
  }
  const ACC_PROVIDER_META = {
    myfxbook: { name: "Myfxbook", logo: "assets/logos/myfxbook.png", blurb: "Read-only sync through your Myfxbook login." },
    mt5: { name: "MetaTrader 5", logo: "assets/logos/metatrader5.png", blurb: "Direct connection to a MetaTrader 5 account." }
  };
  let ACC_PAGE = "source";
  let ACC_PROVIDER = null;
  let accountPageLoad = null;
  let accountListReturn = null;
  function accProviderMeta(provider) {
    return ACC_PROVIDER_META[provider] || { name: "Provider", logo: "", blurb: "" };
  }
  function accAccountCount() {
    return ACC_ACCOUNTS && Array.isArray(ACC_ACCOUNTS.accounts) ? ACC_ACCOUNTS.accounts.length : 0;
  }
  function accSetChrome(page, provider) {
    const back = $("#acc-back");
    const title = $("#acc-title");
    const subtitle = $("#acc-subtitle");
    if (title) title.textContent = page === "provider" ? accProviderMeta(provider).name : "Accounts";
    setDocumentTitle(page === "provider" ? accProviderMeta(provider).name : "Accounts");
    if (subtitle) {
      subtitle.textContent = page === "provider"
        ? accProviderMeta(provider).blurb
        : "Read-only accounts from connected providers";
    }
    if (back) {
      back.hidden = page === "source";
      back.textContent = page === "provider" ? "Back to sources" : "Back to accounts";
    }
    const logo = $("#acc-provider-logo");
    if (logo) {
      const meta = accProviderMeta(provider);
      const show = page === "provider" && Boolean(meta.logo);
      if (show) {
        logo.src = meta.logo;
        logo.alt = meta.name + " logo";
        logo.hidden = false;
      } else {
        logo.hidden = true;
        logo.removeAttribute("src");
        logo.alt = "";
      }
    }
    accSyncSignout();
  }
  /* Signing out and connecting are overview actions: hide them once a login or account page is open. */
  function accSyncSignout() {
    const button = $("#acc-signout");
    if (button) button.hidden = !(ACC_PAGE === "source" && ACC_HAD_SESSION);
    const connect = $("#acc-connect");
    if (connect) connect.hidden = ACC_PAGE !== "source";
  }
  function accShowSourcePage() {
    ACC_PAGE = "source";
    ACC_PROVIDER = null;
    ACC_SELECTED = null;
    /* Leaving the provider page clears the chosen login: re-entering asks for a fresh choice. */
    ACC_SOURCE = { provider: null, connectionId: null };
    const source = $("#acc-source-view");
    const provider = $("#acc-provider-view");
    const detail = $("#acc-detail-body");
    if (source) source.hidden = false;
    if (provider) provider.hidden = true;
    if (detail) detail.hidden = true;
    accSetChrome("source", null);
    accRenderSourcePage();
  }
  function accPushHistory(kind, data) {
    try {
      history.pushState(Object.assign({ edgeosAccounts: kind }, data || {}), "", "#accounts");
      return true;
    } catch (error) {
      /* History is an enhancement; the in-page Back control still works. */
      return false;
    }
  }
  function accOpenProvider(provider, options) {
    if (!ACC_PROVIDER_META[provider]) return;
    if (!options || options.push !== false) accPushHistory("provider", { provider: provider });
    ACC_PAGE = "provider";
    ACC_PROVIDER = provider;
    ACC_SELECTED = null;
    ACC_SOURCE = { provider: null, connectionId: null };
    const source = $("#acc-source-view");
    const providerView = $("#acc-provider-view");
    const detail = $("#acc-detail-body");
    if (source) source.hidden = true;
    if (providerView) providerView.hidden = false;
    if (detail) detail.hidden = true;
    accSetChrome("provider", provider);
    accRenderProviderPage();
    if (CANVAS) CANVAS.scrollTop = 0;
  }
  function accRefreshPages() {
    accRenderSourcePage();
    if (ACC_PAGE === "provider" && !ACC_SELECTED) accRenderProviderPage();
  }
  function accRenderSourcePage() {
    const grid = $("#acc-provider-grid");
    if (!grid) return;
    const signedIn = ACC_SESSION_STATE === "signed-in";
    const ready = ACC_CONNECTIONS_STATE === "ok";
    const connections = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS : [];
    const cards = accAccountCount();
    grid.replaceChildren();
    const myfxbook = document.createElement("button");
    myfxbook.type = "button";
    myfxbook.className = "src-tile";
    myfxbook.disabled = !signedIn || !ready;
    myfxbook.setAttribute("aria-label", "Open Myfxbook accounts");
    const meta = !signedIn ? "Sign in to load"
      : !ready ? "Checking…"
      : connections.length ? connections.length + (connections.length === 1 ? " login" : " logins") + " · " + cards + (cards === 1 ? " account" : " accounts")
      : "No login linked";
    myfxbook.innerHTML = "<img class=\"src-logo\" src=\"assets/logos/myfxbook.png\" alt=\"\" width=\"44\" height=\"44\" loading=\"lazy\" decoding=\"async\">" +
      "<span class=\"src-tile-copy\"><strong>Myfxbook</strong><span class=\"small muted-label\">" + esc(meta) + "</span></span>" +
      "<span class=\"src-tile-foot\"><span class=\"pill " + (connections.length && ready ? "pos" : "neu") + "\">" + (connections.length && ready ? "Linked" : "Unavailable") + "</span><span class=\"src-go\" aria-hidden=\"true\">Open →</span></span>";
    myfxbook.addEventListener("click", () => accOpenProvider("myfxbook"));
    grid.appendChild(myfxbook);
    const mt5 = document.createElement("button");
    mt5.type = "button";
    mt5.className = "src-tile";
    mt5.setAttribute("aria-label", "Open direct MetaTrader 5 source");
    mt5.innerHTML = "<img class=\"src-logo\" src=\"assets/logos/metatrader5.png\" alt=\"\" width=\"44\" height=\"44\" loading=\"lazy\" decoding=\"async\">" +
      "<span class=\"src-tile-copy\"><strong>MetaTrader 5</strong><span class=\"small muted-label\">Direct MT5 connector</span></span>" +
      "<span class=\"src-tile-foot\"><span class=\"pill neu\">Unavailable</span><span class=\"src-go\" aria-hidden=\"true\">Details →</span></span>";
    mt5.addEventListener("click", () => accOpenProvider("mt5"));
    grid.appendChild(mt5);
  }
  /* Selecting a login lifts it to the first slot; the rows FLIP to their new places. */
  function accAnimateLoginOrder(before) {
    const list = $("#acc-login-list");
    if (!list || !before || before.size < 2) return;
    if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    list.querySelectorAll(".login-row").forEach((row) => {
      const old = before.get(row.dataset.connectionId);
      if (!old || !row.animate) return;
      row.getAnimations().forEach((animation) => { if (animation.id === "login-reorder") animation.cancel(); });
      const dy = old.top - row.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      const animation = row.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "none" }],
        { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
      animation.id = "login-reorder";
    });
  }
  function accRenderProviderPage() {
    const provider = ACC_PROVIDER;
    if (!provider) return;
    const meta = accProviderMeta(provider);
    const name = $("#acc-provider-name");
    const sub = $("#acc-provider-sub");
    const state = $("#acc-provider-state");
    const list = $("#acc-login-list");
    const note = $("#acc-provider-note");
    const card = $("#acc-linked-card");
    const connection = accSourceConnection();
    if (name) name.textContent = provider === "myfxbook" ? "Choose a login" : "Connection";
    if (sub) sub.textContent = connection ? connection.label + " · " + connection.emailMasked : (provider === "myfxbook" ? "Select the Myfxbook login to read." : meta.blurb);
    if (state) {
      const linked = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS.length : 0;
      state.textContent = provider === "mt5" ? "Unavailable" : linked ? "Linked" : "Not linked";
      state.className = "pill " + (provider !== "mt5" && linked ? "pos" : "neu");
    }
    if (note) { note.hidden = true; note.textContent = ""; }
    if (list) {
      list.replaceChildren();
      if (provider === "mt5") {
        if (note) {
          note.hidden = false;
          note.textContent = "Direct MT5 is not available on this deployment. Accounts are read through a Myfxbook login.";
        }
      } else if (ACC_SESSION_STATE !== "signed-in") {
        if (note) { note.hidden = false; note.textContent = "Sign in on the Sources page first."; }
      } else if (ACC_CONNECTIONS_STATE !== "ok") {
        if (note) { note.hidden = false; note.textContent = "Checking linked logins…"; }
      } else if (!Array.isArray(ACC_CONNECTIONS) || !ACC_CONNECTIONS.length) {
        if (note) { note.hidden = false; note.textContent = "No Myfxbook login is linked yet. Connect one in Settings > Integrations."; }
      } else {
        const selectedId = ACC_SOURCE.connectionId;
        const ordered = selectedId
          ? ACC_CONNECTIONS.filter((item) => item.id === selectedId).concat(ACC_CONNECTIONS.filter((item) => item.id !== selectedId))
          : ACC_CONNECTIONS;
        ordered.forEach((item) => {
          const count = accAccountsForConnection(item.id);
          const update = accLoginUpdate(item.id);
          const selected = ACC_SOURCE.connectionId === item.id;
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.connectionId = item.id;
          button.className = "login-row" + (selected ? " selected" : "");
          button.setAttribute("aria-pressed", selected ? "true" : "false");
          button.setAttribute("aria-label", (selected ? "Selected login " : "View accounts for ") + item.label + ", " + item.emailMasked);
          button.innerHTML = "<span class=\"login-main\"><strong>" + esc(item.label) + "</strong>" +
            "<span class=\"small muted-label\">" + esc(item.emailMasked) + " · " + (count ? count + (count === 1 ? " account" : " accounts") : "No accounts yet") +
            (update ? " · Updated " + esc(fmtDate(update).replace(" · ", " ")) : "") + "</span></span>" +
            "<span class=\"pill " + esc(item.statusClass) + "\">" + esc(item.statusText) + "</span>" +
            "<span class=\"login-go\" aria-hidden=\"true\">" + (selected ? "Selected" : "View →") + "</span>";
          button.addEventListener("click", () => {
            if (ACC_SOURCE.connectionId === item.id) return;
            const before = new Map(Array.from(list.querySelectorAll(".login-row"),
              (row) => [row.dataset.connectionId, row.getBoundingClientRect()]));
            ACC_SOURCE = { provider: "myfxbook", connectionId: item.id };
            accRenderProviderPage();
            accAnimateLoginOrder(before);
            accSetChrome("provider", "myfxbook");
          });
          list.appendChild(button);
        });
      }
    }
    if (card) card.hidden = !connection;
    const heading = $("#acc-accounts-heading");
    const caption = $("#acc-accounts-caption");
    if (heading) heading.textContent = "Accounts";
    /* The login is already named in the provider header above; keep this card title-only. */
    if (caption) caption.textContent = "";
    if (!ACC_SELECTED) renderAccountList();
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
    const cardsWrap = $("#acc-cards-wrap");
    if (!cardsWrap) return;
    cardsWrap.hidden = false;
    cardsWrap.className = "acc-cards " + (mode === "tiles" || mode === "list" ? mode : "cards");
  }
  function accHideViews() {
    const cardsWrap = $("#acc-cards-wrap");
    if (cardsWrap) cardsWrap.hidden = true;
  }
  function accBindAccountButtons(root, accounts) {
    root.querySelectorAll("[data-acc]").forEach((node) => {
      const index = Number(node.getAttribute("data-acc"));
      const account = accounts[index];
      if (!account) return;
      node.dataset.listAccount = account.id;
      // Successful sync is comparable only with an explicit timezone, unlike last-trade clocks.
      const sync = typeof account.lastSuccessAt === "string" && /(?:Z|[+-]\d{2}:\d{2})$/i.test(account.lastSuccessAt)
        ? Date.parse(account.lastSuccessAt) : NaN;
      listSortValues.set(node, { original: index, name: account.maskedBrokerId,
        sync: Number.isFinite(sync) ? sync : null, positions: Number.isInteger(account.positionsCount) ? account.positionsCount : null,
        balance: Number.isFinite(account.balance) ? account.balance : null,
        equity: Number.isFinite(account.equity) ? account.equity : null,
        closed: accTradeRows(account.recentHistory).length });
      const open = () => openAccount(account, { source: node });
      node.addEventListener("click", open);
      node.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      });
    });
  }
  function accDrawSpark(canvas, series) {
    if (!canvas || !canvas.parentElement || !canvas.parentElement.clientWidth) return;
    const w = canvas.parentElement.clientWidth;
    const h = ACC_VIEW_MODE === "tiles" || ACC_VIEW_MODE === "list" ? 44 : 116;
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext("2d");
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = "100%";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (!series.length) {
      ctx.fillStyle = isLight ? "#6b6b70" : "#8a8d96";
      ctx.font = "10px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("No closed trades", w / 2, h / 2 + 3);
      return;
    }
    const vals = series.map((point) => point.v);
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const span = maxV - minV || 1;
    const pad = 4;
    const x = (i) => pad + (i / (series.length - 1 || 1)) * (w - pad * 2);
    const y = (v) => pad + (1 - (v - minV) / span) * (h - pad * 2);
    const zeroY = y(0);
    if (minV < 0 && maxV > 0) {
      ctx.strokeStyle = isLight ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, Math.round(zeroY) + 0.5);
      ctx.lineTo(w - pad, Math.round(zeroY) + 0.5);
      ctx.stroke();
    }
    const positive = vals[vals.length - 1] >= 0;
    const grad = ctx.createLinearGradient(0, pad, 0, h - pad);
    grad.addColorStop(0, positive ? "rgba(59,130,246,0.18)" : "rgba(196,84,84,0.18)");
    grad.addColorStop(1, positive ? "rgba(59,130,246,0.01)" : "rgba(196,84,84,0.01)");
    ctx.beginPath();
    ctx.moveTo(x(0), y(vals[0]));
    series.forEach((point, i) => ctx.lineTo(x(i), y(vals[i])));
    ctx.lineTo(x(series.length - 1), h - pad);
    ctx.lineTo(x(0), h - pad);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    series.forEach((point, i) => (i ? ctx.lineTo(x(i), y(vals[i])) : ctx.moveTo(x(i), y(vals[i]))));
    ctx.strokeStyle = positive ? "#3b82f6" : "#c45454";
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.fillStyle = positive ? "#3b82f6" : "#c45454";
    ctx.beginPath();
    ctx.arc(x(series.length - 1), y(vals[vals.length - 1]), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const ACC_CURVE_SEEN = new Set(), ACC_CURVE_PLOTS = new Map(), ACC_CURVE_ANIMATIONS = new Map();
  let accCurveIntersection = null, accCurveResize = null, accCurveScope = null;
  function accCurveKey(account) {
    return String((account && (account.id || account.connectionId + "::" + account.maskedBrokerId)) || "account");
  }
  function accFinishCurveReveals(completePending = true) {
    ACC_CURVE_ANIMATIONS.forEach((animation, canvas) => {
      animation.onfinish = animation.oncancel = null;
      animation.cancel();
      canvas.style.clipPath = "none";
      canvas.dataset.reveal = "complete";
    });
    ACC_CURVE_ANIMATIONS.clear();
    if (completePending) ACC_CURVE_PLOTS.forEach((plot, canvas) => {
      canvas.style.clipPath = "none";
      canvas.dataset.reveal = "complete";
      ACC_CURVE_SEEN.add(plot.key);
    });
  }
  function clearAccountCurves(reset = false) {
    if (accCurveIntersection) accCurveIntersection.disconnect();
    if (accCurveResize) accCurveResize.disconnect();
    accCurveIntersection = accCurveResize = null;
    accFinishCurveReveals(false);
    ACC_CURVE_PLOTS.clear();
    if (reset) { ACC_CURVE_SEEN.clear(); accCurveScope = null; }
  }
  function revealAccountCurve(canvas, key) {
    if (ACC_CURVE_SEEN.has(key)) {
      if (!ACC_CURVE_ANIMATIONS.has(canvas)) { canvas.style.clipPath = "none"; canvas.dataset.reveal = "complete"; }
      return;
    }
    ACC_CURVE_SEEN.add(key);
    canvas.style.clipPath = "none";
    canvas.dataset.reveal = "complete";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !canvas.animate) return;
    try {
      // Only the decorative canvas is clipped; the card's values and focus stay intact.
      const animation = canvas.animate([
        { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }
      ], { duration: 900, easing: "linear" });
      ACC_CURVE_ANIMATIONS.set(canvas, animation);
      canvas.dataset.reveal = "running";
      animation.onfinish = animation.oncancel = () => {
        ACC_CURVE_ANIMATIONS.delete(canvas);
        canvas.dataset.reveal = "complete";
      };
    } catch (_) { /* A failed decorative animation leaves the complete curve visible. */ }
  }
  function accRedrawCardSparks() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) accFinishCurveReveals();
    ACC_CURVE_PLOTS.forEach((plot, canvas) => {
      if (canvas.isConnected) accDrawSpark(canvas, plot.series);
    });
  }
  function accDrawCardSparks(root, accounts) {
    const scope = String((ACC_SOURCE && ACC_SOURCE.connectionId) || "") + "::" + ACC_VIEW_MODE;
    if (accCurveScope !== scope) { ACC_CURVE_SEEN.clear(); accCurveScope = scope; }
    const canvases = [...root.querySelectorAll("canvas[data-acc-spark]")];
    ACC_CURVE_PLOTS.clear();
    canvases.forEach((canvas) => {
      const index = Number(canvas.getAttribute("data-acc-spark"));
      const account = accounts[index];
      if (!account) return;
      const key = accCurveKey(account);
      canvas.setAttribute("data-acc-curve-key", key);
      const series = accEquitySeries(account);
      ACC_CURVE_PLOTS.set(canvas, { key: key, series: series });
      accDrawSpark(canvas, series);
    });
    if (!canvases.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && typeof IntersectionObserver !== "undefined") {
      accCurveIntersection = new IntersectionObserver((entries) => entries.forEach((entry) => {
        const canvas = entry.target.querySelector("canvas");
        const plot = ACC_CURVE_PLOTS.get(canvas);
        if (!plot || !entry.isIntersecting || STATE.active !== "accounts" || ACC_PAGE === "detail") return;
        revealAccountCurve(canvas, plot.key);
        accCurveIntersection.unobserve(entry.target);
      }), { root: CANVAS, threshold: .15 });
    }
    if (typeof ResizeObserver !== "undefined") {
      accCurveResize = new ResizeObserver(() => requestAnimationFrame(accRedrawCardSparks));
    }
    canvases.forEach((canvas) => {
      const plot = ACC_CURVE_PLOTS.get(canvas);
      if (!plot) return;
      if (accCurveResize) accCurveResize.observe(canvas.parentElement);
      if (accCurveIntersection && !ACC_CURVE_SEEN.has(plot.key)) {
        canvas.style.clipPath = "inset(0 100% 0 0)";
        canvas.dataset.reveal = "pending";
        accCurveIntersection.observe(canvas.parentElement);
      } else {
        canvas.style.clipPath = "none";
        canvas.dataset.reveal = "complete";
        ACC_CURVE_SEEN.add(plot.key);
      }
    });
  }
  function renderAccountList() {
    clearAccountCurves();
    const count = $("#acc-list-count");
    const connection = accSourceConnection();
    const accounts = accSourceAccounts();
    syncAccViewRadios();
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
        accSetEmpty("No accounts discovered for this login yet. Sync to ask the provider.", true);
      }
      return;
    }
    const cards = $("#acc-cards-wrap");
    const listView = ACC_VIEW_MODE === "list";
    if (cards) {
      cards.replaceChildren();
      if (listView) {
        cards.className = "acc-cards list";
        const head = document.createElement("div");
        head.className = "list-head acc-list-head";
        head.setAttribute("role", "row");
        head.innerHTML = listSortHeadCells([
          { key: "name", label: "Account", defaultMode: "name-asc", altMode: "name-desc" },
          { key: "curve", label: "Curve", sortable: false },
          { key: "balance", label: "Balance", num: true, defaultMode: "balance-desc", altMode: "balance-asc" },
          { key: "equity", label: "Equity", num: true, defaultMode: "equity-desc", altMode: "equity-asc" },
          { key: "last", label: "Last traded", sortable: false },
          { key: "closed", label: "Closed", num: true, defaultMode: "closed-desc", altMode: "closed-asc" }
        ], accountListSort, accountSortModes);
        head.addEventListener("click", event => {
          const button = event.target.closest(".list-sort-btn");
          if (!button) return;
          accountListSort = nextListSortMode(accountListSort, button);
          reorderListNodes(cards, accountSortModes[accountListSort]);
          markListSortHead(cards, accountSortModes[accountListSort]);
          const select = $("#acc-sort");
          if (select) select.value = accountListSort;
        });
        cards.appendChild(head);
      }
      const rowsHtml = accounts.map((account, index) => {
        const fresh = accFreshnessClass(account.freshness);
        const trades = accTradeRows(account.recentHistory).length;
        const series = accEquitySeries(account);
        const first = series.length ? accChartLabel(Date.parse(series[0].d)) : "—";
        const last = series.length ? accChartLabel(Date.parse(series[series.length - 1].d)) : "—";
        const period = series.length ? (first === last ? first : first + " – " + last) : "No closed trades to chart";
        const lastTraded = String(account.lastTradeText || "—").replace(/\s+broker$/, "").replace(/\s+/g, " ");
        const openLabel = "<button type='button' class='acc-card" + (listView ? " acc-row" : "") + "' data-acc='" + index + "' aria-label='Open " + esc(account.maskedBrokerId) + "'>";
        if (listView) {
          return openLabel +
            "<span class='acc-card-top'><span class='acc-card-id'><strong>" + esc(account.maskedBrokerId) + "</strong><span class='acc-card-ccy'>" + esc(account.currency || "—") + "</span></span>" +
            "<span class='pill " + fresh + "'>" + esc(account.freshnessText || "Unknown") + "</span></span>" +
            "<span class='acc-card-spark'><canvas data-acc-spark='" + index + "' role='img' aria-label='" + (trades ? "Realized P&amp;L curve for " + trades + " closed trades" : "No closed trades to chart") + "'></canvas></span>" +
            "<span class='acc-row-cell num'><em>Balance</em><b>" + (account.balance == null ? "—" : fmtUsd(account.balance, false)) + "</b></span>" +
            "<span class='acc-row-cell num'><em>Equity</em><b>" + (account.equity == null ? "—" : fmtUsd(account.equity, false)) + "</b></span>" +
            "<span class='acc-row-cell'><em>Last traded</em><b class='fig-text'>" + esc(lastTraded) + "</b></span>" +
            "<span class='acc-row-cell num'><em>Closed</em><b>" + trades + "</b></span></button>";
        }
        return openLabel +
          "<span class='acc-card-top'><span class='acc-card-id'><strong>" + esc(account.maskedBrokerId) + "</strong><span class='acc-card-ccy'>" + esc(account.currency || "—") + "</span></span>" +
          "<span class='pill " + fresh + "'>" + esc(account.freshnessText || "Unknown") + "</span></span>" +
          "<span class='acc-card-curve'><span class='acc-card-spark'><canvas data-acc-spark='" + index + "' role='img' aria-label='" + (trades ? "Realized P&amp;L curve for " + trades + " closed trades" : "No closed trades to chart") + "'></canvas></span>" +
          "<span class='acc-card-curve-caption'>" + esc(period) + "</span></span>" +
          "<span class='acc-card-figs'><span><em>Balance</em><b>" + (account.balance == null ? "—" : fmtUsd(account.balance, false)) + "</b></span>" +
          "<span><em>Equity</em><b>" + (account.equity == null ? "—" : fmtUsd(account.equity, false)) + "</b></span>" +
          "<span><em>Last traded</em><b class='fig-text'>" + esc(lastTraded) + "</b></span>" +
          "<span><em>Closed</em><b>" + trades + "</b></span></span>" +
          "</button>";
      }).join("");
      cards.insertAdjacentHTML("beforeend", rowsHtml);
      accBindAccountButtons(cards, accounts);
      reorderListNodes(cards, accountSortModes[accountListSort]);
      markListSortHead(cards, accountSortModes[accountListSort]);
    }
    accShowView(ACC_VIEW_MODE);
    if (cards) accDrawCardSparks(cards, accounts);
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
            ? count + " linked"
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
      ? "<button class=\"btn primary btn-sm\" id=\"int-myfxbook-add\" type=\"button\" data-int-action=\"add\">Add login</button>" +
        "<button class=\"btn ghost btn-sm\" id=\"int-myfxbook-sync\" type=\"button\" data-int-action=\"sync\">Sync now</button>"
      : "<button class=\"btn primary btn-sm\" id=\"int-myfxbook-connect\" type=\"button\" data-int-action=\"connect\">Connect</button>";
    const logins = $("#int-myfxbook-logins");
    if (logins) {
      const rows = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS : [];
      logins.hidden = !rows.length;
      logins.innerHTML = rows.map((item) =>
        "<div class=\"int-login-item\" data-connection-row=\"" + esc(item.id) + "\">" +
          "<span class=\"int-login-id\"><strong>" + esc(item.label) + "</strong><span class=\"small muted-label\">" + esc(item.emailMasked) + "</span></span>" +
          "<span class=\"pill " + esc(item.statusClass || "neu") + "\">" + esc(item.statusText || "Unknown") + "</span>" +
          "<span class=\"int-login-actions\">" +
          "<button class=\"btn ghost btn-sm\" type=\"button\" data-int-action=\"rename\" data-connection-id=\"" + esc(item.id) + "\">Rename</button>" +
          "<button class=\"btn ghost btn-sm\" type=\"button\" data-int-action=\"remove\" data-connection-id=\"" + esc(item.id) + "\">Forget</button>" +
          "</span>" +
        "</div>"
      ).join("");
    }
  }
  function beginConnectionRename(button, id) {
    const row = button.closest(".int-login-item");
    const item = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS.find((entry) => entry.id === id) : null;
    const holder = row && row.querySelector(".int-login-id");
    if (!row || !holder || !item) return;
    holder.innerHTML =
      "<span class=\"int-login-edit\">" +
        "<label class=\"sr-only\" for=\"int-login-rename-" + esc(id) + "\">Nickname</label>" +
        "<input class=\"int-login-rename\" id=\"int-login-rename-" + esc(id) + "\" type=\"text\" maxlength=\"64\" autocomplete=\"off\" value=\"" + esc(item.label) + "\">" +
        "<button class=\"btn primary\" type=\"button\" data-int-action=\"rename-save\" data-connection-id=\"" + esc(id) + "\">Save</button>" +
        "<button class=\"btn ghost\" type=\"button\" data-int-action=\"rename-cancel\">Cancel</button>" +
      "</span>";
    const input = holder.querySelector(".int-login-rename");
    if (input) { input.focus(); input.select(); }
  }
  async function saveConnectionRename(button, id) {
    const row = button.closest(".int-login-item");
    const input = row && row.querySelector(".int-login-rename");
    const item = Array.isArray(ACC_CONNECTIONS) ? ACC_CONNECTIONS.find((entry) => entry.id === id) : null;
    if (!input || !item) return;
    const label = input.value.trim();
    if (!label) { input.focus(); input.setAttribute("aria-invalid", "true"); return; }
    button.disabled = true;
    try {
      const response = await fetch(apiUrl("/api/connections/" + encodeURIComponent(id)), {
        method: "PATCH",
        credentials: "include",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label })
      });
      if (!response.ok) {
        setIntegrationNote(response.status === 401 ? "Sign in to Accounts first, then rename this login." : "Could not rename this login. Try again.");
        button.disabled = false;
        return;
      }
      item.label = label;
      renderIntegrations();
      setIntegrationNote("Nickname updated.");
    } catch (_) {
      setIntegrationNote(ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.");
      button.disabled = false;
    }
  }
  function updateIntegrationScreen() {
    $("#int-provider-picker").hidden = Boolean(INT_PROVIDER);
    $("#int-provider-back").hidden = !INT_PROVIDER || INT_LOGIN_OPEN;
    $("#int-myfxbook-view").hidden = INT_PROVIDER !== "myfxbook" || INT_LOGIN_OPEN;
    $("#int-mt5-view").hidden = INT_PROVIDER !== "direct-mt5";
    $("#int-login-view").hidden = !INT_LOGIN_OPEN;
    const logo = $("#integrations-logo");
    const logoSrc = INT_PROVIDER === "myfxbook" ? "assets/logos/myfxbook.png" : INT_PROVIDER === "direct-mt5" ? "assets/logos/metatrader5.png" : "";
    if (logoSrc) { logo.src = logoSrc; logo.hidden = false; }
    else { logo.hidden = true; logo.removeAttribute("src"); }
    $("#integrations-title").textContent = INT_LOGIN_OPEN ? "Connect Myfxbook" : INT_PROVIDER === "myfxbook" ? "Myfxbook" : INT_PROVIDER === "direct-mt5" ? "Direct MT5" : "Integrations";
    $("#integrations-subtitle").textContent = INT_PROVIDER === "myfxbook"
      ? "Manage read-only Myfxbook connections"
      : INT_PROVIDER === "direct-mt5" ? "Native connector status" : "Choose a provider to manage read-only account data";
    if (INTEGRATIONS_DIALOG) INTEGRATIONS_DIALOG.scrollTop = 0;
  }
  function showIntegrationProvider(provider, restoreFocus = true) {
    const previous = INT_PROVIDER;
    if (INT_LOGIN_OPEN) $("#int-myfxbook-form").reset();
    INT_LOGIN_OPEN = false;
    INT_PROVIDER = provider === "myfxbook" || provider === "direct-mt5" ? provider : null;
    updateIntegrationScreen();
    if (!restoreFocus) return;
    const target = INT_PROVIDER ? $("#int-provider-back") : $("[data-int-provider='" + previous + "']");
    target?.focus({ preventScroll: true });
  }
  function closeIntegrationLogin(restoreFocus) {
    INT_LOGIN_OPEN = false;
    $("#int-myfxbook-form")?.reset();
    updateIntegrationScreen();
    if (!restoreFocus) return;
    const target = $("#int-myfxbook-connect") || $("#int-myfxbook-add") || $("#int-myfxbook-row");
    if (target) target.focus();
  }
  function openIntegrationLogin() {
    if (INT_PROVIDER !== "myfxbook") return;
    $("#int-myfxbook-form")?.reset();
    INT_LOGIN_OPEN = true;
    updateIntegrationScreen();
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
      const response = await fetch(apiUrl("/api/connections"), { credentials: "include", cache: "no-store" });
      if (response.status === 401) {
        ACC_CONNECTIONS = null;
        ACC_CONNECTIONS_STATE = "signed-out";
        setIntegrationSession("signed-out");
        renderIntegrations();
        setIntegrationNote("Sign in from Accounts to connect or manage Myfxbook.");
        if (STATE.active === "accounts") { accRefreshPages(); }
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
        if (STATE.active === "accounts") { accRefreshPages(); }
        return;
      }
      const payload = await accReadJson(response);
      ACC_CONNECTIONS = ACC_VIEW && ACC_VIEW.mapConnections ? ACC_VIEW.mapConnections(payload) : [];
      ACC_CONNECTIONS_STATE = "ok";
      renderIntegrations();
      setIntegrationNote(ACC_CONNECTIONS.length ? "" : "No provider linked yet. Connect Myfxbook to discover accounts.");
      if (STATE.active === "accounts") { accRefreshPages(); }
    } catch (error) {
      ACC_CONNECTIONS = null;
      ACC_CONNECTIONS_STATE = "error";
      renderIntegrations();
      setIntegrationNote(ACC_VIEW && ACC_VIEW.networkFailure ? ACC_VIEW.networkFailure() : "Network error. Check your connection and try again.");
      if (STATE.active === "accounts") { accRefreshPages(); }
    }
  }
  async function disconnectMyfxbook(button, targetId) {
    if (!targetId || !ACC_CONNECTIONS?.some(item => item.id === targetId) || button?.disabled) return;
    const original = button ? button.textContent : "";
    if (button) { button.disabled = true; button.textContent = "Removing…"; }
    setIntegrationNote("Removing Myfxbook login…");
    try {
      const response = await fetch(apiUrl("/api/connections/" + encodeURIComponent(targetId)), {
        method: "DELETE", credentials: "include", cache: "no-store"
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
      if (response.status !== 204 && response.status !== 404) {
        setIntegrationNote("Could not remove this Myfxbook login. Try again.");
        return;
      }
      const restoreFocus = document.activeElement === button;
      ACC_CONNECTIONS = (ACC_CONNECTIONS || []).filter(item => item.id !== targetId);
      if (ACC_SOURCE.connectionId === targetId) {
        ACC_SOURCE = { provider: "myfxbook", connectionId: null };
        ACC_SELECTED = null;
      }
      ACC_CONNECTIONS_STATE = "ok";
      renderIntegrations();
      setIntegrationNote("Myfxbook login removed.");
      if (STATE.active === "accounts") accRefreshPages();
      if (restoreFocus && STATE.active === "integrations" && INT_PROVIDER === "myfxbook" && !INT_LOGIN_OPEN) {
        ($("#int-myfxbook-add") || $("#int-myfxbook-connect"))?.focus({ preventScroll: true });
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
    const nicknameInput = $("#int-myfxbook-nickname");
    const button = $("#int-myfxbook-submit");
    const status = $("#int-login-status");
    if (!form || !emailInput || !passwordInput || !button || !status) return;
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const nickname = nicknameInput ? nicknameInput.value.trim() : "";
    if (!email || !password) {
      status.textContent = "Enter your Myfxbook email and password.";
      return;
    }
    button.disabled = true;
    status.textContent = "Connecting Myfxbook…";
    delete status.dataset.errorCode;
    try {
      const response = await fetch(apiUrl("/api/connections"), {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: nickname || "Myfxbook", email, password })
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
      const response = await fetch(apiUrl("/api/accounts"), { credentials: "include", cache: "no-store" });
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
      accSyncSignout();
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
      const response = await fetch(apiUrl("/api/accounts/sync"), {
        method: "POST",
        credentials: "include",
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
    /* The cards stay in the DOM; clearing avoids a stale curve flashing on the next account. */
    const kpis = document.getElementById("acc-kpis");
    if (kpis) kpis.replaceChildren();
    const meta = document.getElementById("acc-detail-meta");
    if (meta) meta.textContent = "";
    ["#acc-equity-canvas", "#acc-assets-canvas"].forEach((selector) => {
      const canvas = document.querySelector(selector);
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
    const legend = document.getElementById("acc-assets-legend");
    if (legend) legend.replaceChildren();
    const count = document.getElementById("acc-curve-count");
    if (count) count.textContent = "0";
  }
  function accCloneCard(card) {
    if (!card || !card.cloneNode) return null;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const ghost = card.cloneNode(true);
    ghost.classList.add("acc-morph-ghost");
    ghost.removeAttribute("data-acc");
    ghost.setAttribute("aria-hidden", "true");
    ghost.tabIndex = -1;
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    const sourceCanvas = card.querySelector("canvas");
    const ghostCanvas = ghost.querySelector("canvas");
    if (sourceCanvas && ghostCanvas) {
      ghostCanvas.width = sourceCanvas.width;
      ghostCanvas.height = sourceCanvas.height;
      try { ghostCanvas.getContext("2d").drawImage(sourceCanvas, 0, 0); } catch (error) { /* Canvas copy is decorative. */ }
    }
    document.body.appendChild(ghost);
    return { ghost: ghost, rect: rect };
  }
  function accAnimateCardToDetail(clone) {
    if (!clone || !clone.ghost || !clone.ghost.animate) {
      if (clone && clone.ghost) clone.ghost.remove();
      return;
    }
    const target = $("#acc-kpis");
    if (!target) { clone.ghost.remove(); return; }
    const rect = clone.rect;
    const box = target.getBoundingClientRect();
    const dx = box.left + box.width / 2 - (rect.left + rect.width / 2);
    const dy = box.top + box.height / 2 - (rect.top + rect.height / 2);
    const animation = clone.ghost.animate([
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: "translate(" + dx + "px, " + dy + "px) scale(0.94)", opacity: 0 }
    ], { duration: 260, easing: "cubic-bezier(.2, .7, .2, 1)" });
    const remove = () => { if (clone.ghost.isConnected) clone.ghost.remove(); };
    animation.onfinish = remove;
    animation.oncancel = remove;
    setTimeout(remove, 600);
  }
  function openAccount(account, options) {
    if ((!options || options.push !== false) && ACC_PAGE === "provider" && ACC_PROVIDER) {
      accountListReturn = {
        top: CANVAS ? CANVAS.scrollTop : 0,
        connectionId: ACC_SOURCE.connectionId, view: ACC_VIEW_MODE, sort: accountListSort, opener: account.id
      };
      if (saveDrillDownParent({ edgeosAccounts: "provider", provider: ACC_PROVIDER, list: accountListReturn })) {
        accPushHistory("detail", { provider: ACC_PROVIDER, accountId: account.id, list: accountListReturn });
      }
    }
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const morph = options && options.source && options.source.classList.contains("acc-card") && !reduceMotion
      ? accCloneCard(options.source)
      : null;
    if (ACC_PAGE !== "detail" || ACC_SELECTED?.id !== account.id) resetEquityReveal($("#acc-equity-canvas"));
    ACC_PAGE = "detail";
    ACC_SELECTED = account;
    accSyncSignout();
    const sourceView = $("#acc-source-view");
    const providerView = $("#acc-provider-view");
    if (sourceView) sourceView.hidden = true;
    if (providerView) providerView.hidden = true;
    $("#acc-detail-body").hidden = false;
    $("#acc-back").hidden = false;
    $("#acc-back").textContent = "Back to login";
    $("#acc-title").textContent = account.maskedBrokerId + (account.demo ? " (demo)" : "");
    setDocumentTitle(account.maskedBrokerId + " account");
    const connection = accSourceConnection();
    $("#acc-subtitle").textContent = connection ? connection.label : "Account detail";
    renderAccountDetail(account);
    loadOpeningBalances();
    loadAccountDetail(account);
    window.scrollTo(0, 0);
    if (CANVAS) CANVAS.scrollTop = 0;
    if (morph) accAnimateCardToDetail(morph);
    const body = $("#acc-detail-body");
    if (body && body.animate && !reduceMotion) {
      body.animate([
        { opacity: 0.55, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" }
      ], { duration: 260, easing: "cubic-bezier(.2, .7, .2, 1)" });
      setTimeout(() => {
        const title = $("#acc-title");
        if (title && title.focus) title.focus({ preventScroll: true });
      }, 280);
    }
  }
  /* The list payload carries the latest snapshot; history and pending orders need the detail route. */
  async function loadAccountDetail(account) {
    if (!account || !account.id) return;
    try {
      const response = await fetch(apiUrl("/api/accounts/" + encodeURIComponent(account.id)), {
        credentials: "include",
        cache: "no-store"
      });
      if (response.status === 401) { showSignedOut(true); return; }
      if (!response.ok) return;
      const payload = await response.json();
      if (ACC_SELECTED !== account) return;
      const detail = ACC_VIEW && ACC_VIEW.mapDetail ? ACC_VIEW.mapDetail(payload) : account;
      ACC_SELECTED = detail;
      const list = accSourceAccounts();
      const index = list ? list.findIndex((item) => item.id === detail.id) : -1;
      if (index >= 0) Object.assign(list[index], detail);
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
      const response = await fetch(apiUrl("/api/accounts/opening-balances"), { credentials: "include", cache: "no-store" });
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
  async function submitOpeningBalance(event) {
    event.preventDefault();
    const account = ACC_SELECTED;
    const form = $("#acc-opening-form");
    if (!account || !form) return;
    const amount = Number($("#acc-opening-amount").value);
    const currency = ($("#acc-opening-currency").value || "").trim().toUpperCase();
    const date = ($("#acc-opening-date").value || "").trim();
    const note = $("#acc-opening-note");
    const button = $("#acc-opening-save");
    if (!Number.isFinite(amount)) {
      if (note) { note.hidden = false; note.textContent = "Enter a valid amount."; }
      return;
    }
    if (!date) {
      if (note) { note.hidden = false; note.textContent = "Choose the effective date."; }
      return;
    }
    if (button) button.disabled = true;
    if (note) { note.hidden = false; note.textContent = "Saving…"; }
    try {
      const response = await fetch(apiUrl("/api/accounts/opening-balances"), {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ connection_id: account.connectionId, amount, currency: currency || null, effective_at: date })
      });
      if (response.status === 401) { showSignedOut(true); return; }
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (note) note.textContent = payload.message || "Could not save the opening balance.";
        return;
      }
      const row = { connection_id: account.connectionId, amount, currency: currency || null, effective_at: date, source: "owner-provided" };
      ACC_OPENING.rows = ACC_OPENING.rows.filter((item) => item.connection_id !== account.connectionId).concat(row);
      ACC_OPENING.loaded = true;
      stripLegacyAccountQuery();
      renderOpeningBalance();
      if (note) { note.hidden = false; note.textContent = "Saved. New reports use this balance."; }
    } catch (error) {
      if (note) note.textContent = "Could not reach the server; try again.";
    } finally {
      if (button) button.disabled = false;
    }
  }

  function closeAccount(restore = true) {
    if (ACC_PROVIDER) accRestoreProvider(ACC_PROVIDER, restore ? accountListReturn : null);
    else accShowSourcePage();
  }
  function accBack() {
    const state = history.state;
    if (state?.edgeosAccounts === ACC_PAGE && ACC_PAGE !== "source") { history.back(); return; }
    if (ACC_SELECTED) { closeAccount(); return; }
    if (ACC_PAGE === "provider") accShowSourcePage();
  }
  function accRestoreProvider(provider, list = null) {
    if (!ACC_PROVIDER_META[provider]) { accShowSourcePage(); return; }
    ACC_PAGE = "provider";
    ACC_PROVIDER = provider;
    ACC_SELECTED = null;
    if (list) {
      const connection = provider === "myfxbook" && ACC_CONNECTIONS?.some((item) => item.id === list.connectionId);
      ACC_SOURCE = { provider: connection ? provider : null, connectionId: connection ? list.connectionId : null };
      ACC_VIEW_MODE = list.view === "tiles" ? "tiles" : "cards";
      accountListSort = listSortMode(accountSortModes, list.sort, "provider");
    } else if (ACC_SOURCE.provider !== provider) {
      ACC_SOURCE = { provider: null, connectionId: null };
    }
    const source = $("#acc-source-view");
    const providerView = $("#acc-provider-view");
    const detail = $("#acc-detail-body");
    if (source) source.hidden = true;
    if (providerView) providerView.hidden = false;
    if (detail) detail.hidden = true;
    accSetChrome("provider", provider);
    accRenderProviderPage();
    const opener = list && $$("#acc-provider-view [data-list-account]").find((node) =>
      node.dataset.listAccount === list.opener && node.getClientRects().length > 0);
    restoreListPosition(list?.top, opener);
  }
  function restoreAccountEntry(state) {
    if ($("#acc-options")?.open) $("#acc-options").close();
    if (state?.edgeosAccounts === "detail" && state.provider) {
      if (ACC_PROVIDER !== state.provider || ACC_SOURCE.connectionId !== state.list?.connectionId) {
        accRestoreProvider(state.provider, state.list);
      }
      accRestoreDetail(state.accountId);
    } else if (state?.edgeosAccounts === "provider") {
      accRestoreProvider(state.provider, state.list);
    } else {
      accShowSourcePage();
      restoreListPosition(0);
    }
  }
  function accRestoreDetail(accountId) {
    const accounts = accSourceAccounts() || [];
    const account = accounts.find((item) => item.id === accountId) || (ACC_SELECTED && ACC_SELECTED.id === accountId ? ACC_SELECTED : null);
    if (!account) { accRestoreProvider(ACC_PROVIDER || "myfxbook"); return; }
    openAccount(account, { push: false });
  }
  function renderAccountDetail(account) {
    renderAccountKpis(account);
    const meta = $("#acc-detail-meta");
    if (meta) meta.textContent = "Last traded " + (account.lastTradeText || "—") + (account.currency ? " · " + account.currency : "");
    const open = [...(account.openTrades || []), ...(account.openOrders || [])];
    $("#acc-open-count").textContent = String(open.length);
    $("#acc-history-count").textContent = String((account.recentHistory || []).length);
    $("#acc-gap-note").hidden = !account.possibleGap;
    const openWrap = $("#acc-open-table") ? $("#acc-open-table").closest(".tablewrap") : null;
    const openEmpty = $("#acc-open-empty");
    if (openWrap) openWrap.hidden = !open.length;
    if (openEmpty) {
      openEmpty.hidden = Boolean(open.length);
      openEmpty.textContent = "No pending/open positions in the last snapshot";
    }
    accTable("#acc-open-table tbody", open, (account.openTrades || []).length, "No pending/open positions in the last snapshot");
    renderAccountHistory(account.recentHistory || []);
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
      const response = await fetch(apiUrl("/api/session"), {
        method: "POST",
        credentials: "include",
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
    accShowSourcePage();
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
    accShowSourcePage();
  }
  async function signOut() {
    const button = $("#acc-signout");
    if (button) button.disabled = true;
    try {
      const response = await fetch(apiUrl("/api/session"), {
        method: "DELETE",
        credentials: "include",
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
const connectElement = $("#acc-connect");
if (connectElement) connectElement.addEventListener("click", () => {
  if (ACC_SESSION_STATE === "signed-in") { accOpenProvider("myfxbook"); return; }
  const signin = $("#acc-signin");
  if (signin) signin.hidden = false;
  const input = $("#acc-passphrase");
  if (input) input.focus();
  const message = $("#acc-message");
  if (message) { message.hidden = false; message.textContent = "Sign in to this owner session to connect a Myfxbook login."; }
});
  const forgetDialog = $("#int-forget");
  let pendingForget = null;
  function askToForget(button) {
    const id = button.dataset.connectionId;
    const item = ACC_CONNECTIONS?.find(entry => entry.id === id);
    if (!item || !forgetDialog || forgetDialog.open || pendingForget) return;
    pendingForget = { button, id };
    $("#int-forget-message").textContent = "Forget " + item.label + " and remove the accounts linked to this login from EdgeOS?";
    forgetDialog.returnValue = "";
    button.focus({ preventScroll: true });
    forgetDialog.showModal();
  }
  forgetDialog?.addEventListener("close", () => {
    const request = pendingForget, confirmed = forgetDialog.returnValue === "forget";
    pendingForget = null;
    forgetDialog.returnValue = "";
    if (confirmed && request && INTEGRATIONS_DIALOG?.open && INT_PROVIDER === "myfxbook" && !INT_LOGIN_OPEN) {
      disconnectMyfxbook(request.button, request.id);
    }
  });
  $$('[data-int-provider]').forEach(button => button.addEventListener("click", () => showIntegrationProvider(button.dataset.intProvider)));
  $("#int-provider-back")?.addEventListener("click", () => showIntegrationProvider(null));
  const integrationList = $("#int-list");
  if (integrationList) {
    integrationList.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-int-action]");
      if (!button) return;
      const action = button.dataset.intAction;
      if (action === "connect" || action === "add") openIntegrationLogin();
      else if (action === "remove") askToForget(button);
      else if (action === "sync") syncNow(button, "#int-status");
      else if (action === "rename") beginConnectionRename(button, button.getAttribute("data-connection-id"));
      else if (action === "rename-cancel") renderIntegrations();
      else if (action === "rename-save") saveConnectionRename(button, button.getAttribute("data-connection-id"));
    });
    integrationList.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || !event.target.matches(".int-login-rename")) return;
      event.preventDefault();
      const save = event.target.closest(".int-login-item")?.querySelector("[data-int-action='rename-save']");
      if (save) saveConnectionRename(save, save.getAttribute("data-connection-id"));
    });
  }
  const integrationBack = $("#int-myfxbook-back");
  if (integrationBack) integrationBack.addEventListener("click", () => closeIntegrationLogin(true));
  const openIntegrations = $("#open-integrations");
  if (openIntegrations) openIntegrations.addEventListener("click", () => {
    setSection("integrations");
    history.pushState(null, "", "#integrations");
  });
  function leaveIntegrations() {
    setSection("settings");
    history.replaceState(null, "", "#settings");
    const opener = $("#open-integrations");
    if (opener) opener.focus({ preventScroll: true });
  }
  const integrationsBack = $("#integrations-back");
  if (integrationsBack) integrationsBack.addEventListener("click", leaveIntegrations);
  const integrationsClose = $("#integrations-close");
  if (integrationsClose) integrationsClose.addEventListener("click", leaveIntegrations);
  if (INTEGRATIONS_DIALOG) {
    INTEGRATIONS_DIALOG.addEventListener("cancel", event => {
      if (!INT_LOGIN_OPEN) return;
      event.preventDefault();
      closeIntegrationLogin(true);
    });
    INTEGRATIONS_DIALOG.addEventListener("close", () => {
      const skipped = INTEGRATIONS_DIALOG.dataset.skipClose === "1";
      delete INTEGRATIONS_DIALOG.dataset.skipClose;
      if (skipped || STATE.active !== "integrations") return;
      leaveIntegrations();
    });
  }
  const integrationForm = $("#int-myfxbook-form");
  if (integrationForm) integrationForm.addEventListener("submit", submitIntegrationLogin);
  const emptySync = $("#acc-empty-sync");
  if (emptySync) emptySync.addEventListener("click", () => syncNow(emptySync, "#acc-list-note"));
  $$("input[data-acc-view]").forEach((input) => {
    input.addEventListener("change", () => { if (input.checked) accSetViewMode(input.dataset.accView); });
  });
  $$("[data-acc-view-btn]").forEach((button) => button.addEventListener("click", () => accSetViewMode(button.dataset.accViewBtn)));
  const accountOptions = $("#acc-options"), accountOptionsToggle = $("#acc-options-toggle"), accountSortControl = $("#acc-sort");
  accountOptionsToggle.addEventListener("click", () => {
    accountSortControl.value = accountListSort;
    syncAccViewRadios();
    accountOptions.showModal();
    accountOptionsToggle.setAttribute("aria-expanded", "true");
  });
  accountSortControl.addEventListener("change", () => {
    accountListSort = listSortMode(accountSortModes, accountSortControl.value, "provider");
    const count = reorderListNodes($("#acc-cards-wrap"), accountSortModes[accountListSort]);
    announceListSort(accountSortControl, $("#acc-sort-status"), count, "accounts");
  });
  accountOptions.addEventListener("close", () => { accountOptions.returnValue = ""; accountOptionsToggle.setAttribute("aria-expanded", "false"); });
  setupOpenTableOrder();
  accSetViewMode(ACC_VIEW_MODE);
  async function renderAccounts() {
    ACC_SELECTED = null;
    ACC_ACCOUNTS = null;
    ACC_LIST_NOTE = "";
    accShowSourcePage();
    $("#acc-detail-body").hidden = true;
    $("#acc-back").hidden = true;
    $("#acc-state").textContent = "Loading";
    $("#acc-message").textContent = "";
    $("#acc-message").hidden = true;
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
    accRenderSourcePage();
    renderAccountList();
    if (!ACC_VIEW) {
      $("#acc-state").textContent = "Unavailable";
      $("#acc-message").textContent = "Account monitoring is unavailable until a private authenticated account service exists.";
      ACC_LIST_NOTE = "Account data unavailable right now.";
      renderAccountList();
      return;
    }
    try {
      const response = await fetch(apiUrl("/api/accounts"), { credentials: "include", cache: "no-store" });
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
      accSyncSignout();
      setIntegrationSession("signed-in");
      ACC_LIST_NOTE = "Checking the linked provider…";
      await loadConnections();
      accRefreshPages();
    } catch (error) {
      $("#acc-state").textContent = "Unavailable";
      $("#acc-message").textContent = "Account monitoring is unavailable until a private authenticated account service exists.";
      ACC_LIST_NOTE = "Account data unavailable right now.";
      renderAccountList();
    }
  }
  $("#acc-back").addEventListener("click", accBack);
  $("#acc-opening-form").addEventListener("submit", submitOpeningBalance);

  /* Research — local case metadata and exact references, never copies of ledgers. */
  function normalizeResearchCases(cases) {
    const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
    /* Project drafts open before a thesis is written: empty strings are allowed, non-strings are not. */
    const draftText = (value, max) => typeof value === "string" && value.length <= max;
    const key = value => typeof value === "string" && /^(NT8|MT5)::.+$/.test(value) && value.length <= 200;
    if (!Array.isArray(cases) || cases.length > 50) throw new Error("Invalid research cases");
    const ids = new Set();
    return cases.map(entry => {
      if (!entry || !text(entry.id, 100) || ids.has(entry.id) || !text(entry.title, 100) || !draftText(entry.thesis, 4000) || !draftText(entry.criterion, 4000) || !key(entry.strategyKey) || !Number.isFinite(entry.updatedAt) || !Array.isArray(entry.results) || entry.results.length > 30) throw new Error("Invalid research case");
      ids.add(entry.id);
      const resultIds = new Set();
      const results = entry.results.map(result => {
        if (!result || !text(result.id, 100) || resultIds.has(result.id) || !key(result.strategyKey) || !Number.isFinite(result.recordedAt)) throw new Error("Invalid result reference");
        resultIds.add(result.id);
        return { id: result.id, strategyKey: result.strategyKey, recordedAt: result.recordedAt };
      });
      return { id: entry.id, title: entry.title, thesis: entry.thesis, criterion: entry.criterion, strategyKey: entry.strategyKey, updatedAt: entry.updatedAt, results };
    });
  }
  function researchEvidenceRows(key, data) {
    const entry = data[key];
    if (!entry) return null;
    if (entry.platform + "::" + entry.strategy !== key || !Array.isArray(entry.rows)) throw new Error("Mismatched trade record");
    if (entry.available === false) return null;
    if (entry.available !== true || !entry.rows.every(row => row && Number.isFinite(row.net_pnl) && Number.isFinite(row.quantity) && row.quantity > 0 && [row.entry_timestamp, row.exit_timestamp, row.instrument, row.side].every(value => typeof value === "string" && value.trim()) && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(row.entry_timestamp) && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(row.exit_timestamp))) throw new Error("Invalid completed trades");
    // Export timestamps have no proven timezone; sort their text, never reinterpret as UTC.
    return entry.rows.slice().sort((a, b) => a.exit_timestamp.localeCompare(b.exit_timestamp));
  }
  function researchRisk(rows) {
    let net = 0, peak = 0, peakIndex = -1, episode = null, losing = 0, longestLosingRun = 0, maxDrawdown = 0;
    const equity = [0], drawdown = [0], episodes = [];
    rows.forEach((row, index) => {
      if (!Number.isFinite(row.net_pnl)) throw new Error("Invalid P&L");
      net += row.net_pnl; if (!Number.isFinite(net)) throw new Error("P&L overflow");
      losing = row.net_pnl < 0 ? losing + 1 : 0; longestLosingRun = Math.max(longestLosingRun, losing);
      if (net >= peak) {
        if (episode) { episode.recovery = row.exit_timestamp; episode.recoveryTrades = index - episode.peakIndex; episodes.push(episode); episode = null; }
        peak = net; peakIndex = index;
      }
      const depth = peak - net;
      if (depth > 0) {
        if (!episode) episode = { peak: peakIndex < 0 ? "Initial baseline" : rows[peakIndex].exit_timestamp, peakIndex, depth: 0, trough: row.exit_timestamp, troughIndex: index, recovery: null, recoveryTrades: null };
        if (depth > episode.depth) { episode.depth = depth; episode.trough = row.exit_timestamp; episode.troughIndex = index; }
      }
      maxDrawdown = Math.max(maxDrawdown, depth); equity.push(net); drawdown.push(-depth);
    });
    if (episode) episodes.push(episode);
    episodes.sort((a, b) => b.depth - a.depth || a.peakIndex - b.peakIndex);
    return { net, maxDrawdown, longestLosingRun, equity, drawdown, episodes };
  }
  function researchSequenceStress(rows, paths = 500, seed = 41729) {
    if (!rows.length || !rows.every(row => Number.isFinite(row.net_pnl)) || !Number.isInteger(paths) || paths < 32 || paths > 1000 || rows.length * paths > 5000000 || !Number.isInteger(seed) || seed < 1 || seed > 4294967295) throw new Error("Invalid or excessive sequence-stress scope");
    let state = seed >>> 0;
    const random = () => { state ^= state << 13; state ^= state >>> 17; state ^= state << 5; return (state >>> 0) / 4294967296; };
    const original = rows.map(row => row.net_pnl), drawdowns = [];
    for (let path = 0; path < paths; path++) {
      const sample = original.slice();
      for (let i = sample.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [sample[i], sample[j]] = [sample[j], sample[i]]; }
      let net = 0, peak = 0, depth = 0;
      for (const pnl of sample) { net += pnl; if (!Number.isFinite(net)) throw new Error("P&L overflow"); peak = Math.max(peak, net); depth = Math.max(depth, peak - net); }
      drawdowns.push(depth);
    }
    drawdowns.sort((a, b) => a - b);
    const percentile = value => drawdowns[Math.max(0, Math.ceil(value * paths) - 1)];
    return { algorithm: "xorshift32-fisher-yates-v1", paths, seed, finalNet: original.reduce((sum, value) => sum + value, 0), drawdowns, p05: percentile(0.05), median: percentile(0.5), p95: percentile(0.95), worst: drawdowns.at(-1) };
  }
  const RESEARCH_STORE_KEY = "edgeos:research:cases:v1";
  let researchCases = [], researchCaseId = null, researchResultId = null, researchLoaded = false, researchStoreBlocked = false, researchDirty = false, researchTradePage = 0, researchRenderToken = 0;
  const researchCase = () => researchCases.find(entry => entry.id === researchCaseId) || null;
  const researchResult = () => researchCase()?.results.find(result => result.id === researchResultId) || researchCase()?.results.at(-1) || null;
  const researchStrategy = key => STATE.strategies.find(strategy => strategy.platform + "::" + strategy.name === key) || null;
  function researchNote(text) { $("#research-save-status").textContent = text; }
  function loadResearchCases() {
    if (researchLoaded) return;
    researchLoaded = true;
    try {
      const raw = localStorage.getItem(RESEARCH_STORE_KEY);
      if (!raw) return;
      const stored = JSON.parse(raw);
      if (!stored || stored.version !== 1) throw new Error("Unsupported case format");
      researchCases = normalizeResearchCases(stored.cases);
      researchCaseId = researchCases.some(entry => entry.id === stored.activeCaseId) ? stored.activeCaseId : null;
    } catch {
      researchStoreBlocked = true;
      researchNote("Saved cases could not be read. They have not been overwritten. Browser storage must be available and the saved format valid.");
    }
  }
  function saveResearchCases(cases, activeId) {
    if (researchStoreBlocked) { researchNote("Saved cases are unreadable; no changes were written."); return false; }
    try {
      const normalized = normalizeResearchCases(cases);
      localStorage.setItem(RESEARCH_STORE_KEY, JSON.stringify({ version: 1, activeCaseId: activeId, cases: normalized }));
      researchCases = normalized; researchCaseId = activeId;
      return true;
    } catch {
      researchNote("Could not save in this browser. Your draft is still here; make storage available and try Save case again. Maximum 50 cases / 30 result references per case.");
      return false;
    }
  }
  function researchButton(label, action, className = "btn ghost") {
    const button = document.createElement("button"); button.type = "button"; button.className = className; button.textContent = label; button.addEventListener("click", action); return button;
  }
  function fillResearchDraft() {
    const entry = researchCase();
    $("#research-title").value = entry?.title || "";
    $("#research-thesis").value = entry?.thesis || "";
    $("#research-criterion").value = entry?.criterion || "";
    const select = $("#research-strategy");
    select.replaceChildren(new Option("Select an exact Library record", ""), ...STATE.strategies.map(strategy => new Option(strategy.platform + " · " + strategy.name, strategy.platform + "::" + strategy.name)));
    if (entry && !researchStrategy(entry.strategyKey)) select.add(new Option(entry.strategyKey + " · record unavailable", entry.strategyKey));
    select.value = entry?.strategyKey || "";
    researchDirty = false;
    $("#research-form").dataset.caseId = researchCaseId || "new";
  }
  function openResearchCase(id) {
    if (researchDirty && !confirm("Discard the unsaved case draft?")) return;
    researchCaseId = id; researchResultId = null; researchTradePage = 0;
    fillResearchDraft(); researchNote(""); renderResearch();
  }
  function renderResearch() {
    loadResearchCases(); loadChatHistory();
    if ($("#research-form").dataset.caseId !== (researchCaseId || "new")) fillResearchDraft();
    $("#research-save").disabled = researchStoreBlocked;
    srSeedAdded();
    
    $("#research-evidence").hidden = !researchCase();
    if (researchCase()) renderResearchEvidence();
    const active = researchCase();
    const workspace = $("#research-workspace"), index = $("#research-index");
    if (workspace) workspace.hidden = !active;
    if (index) index.hidden = Boolean(active);
    const layout = document.querySelector("#research .sr-layout");
    if (layout) layout.classList.toggle("has-project", Boolean(active));
    document.querySelector("#research")?.classList.toggle("sr-project-open", Boolean(active));
    renderSrSidebarResearch();
    renderResearchIndex();
    renderSrSessions();
    if (active) {
      srSetResultTab(srResultTab);
      renderSrHead(active); renderSrFiles(active); renderSrPreset(active); renderSrOptimize(active); srSetTab(srTab);
      srProfile(active.strategyKey).then(profile => {
        if (profile && !srEditing && researchCase()?.id === active.id) {
          renderSrFiles(active); renderSrPreset(active); renderSrOptimize(active); srRenderMeta(active);
        }
      });
    }
  }
  $("#portfolio-accounts").addEventListener("click", event => { event.preventDefault(); setSection("accounts"); history.pushState(null, "", "#accounts"); });
  $("#accounts-portfolio").addEventListener("click", event => { event.preventDefault(); setSection("portfolio"); history.pushState(null, "", "#portfolio"); });
  $("#research-form").addEventListener("input", () => { researchDirty = true; researchNote("Unsaved changes"); });
  $("#research-form").addEventListener("submit", event => {
    event.preventDefault();
    const strategyKey = $("#research-strategy").value;
    if (!researchStrategy(strategyKey)) { researchNote("Select an available exact Library implementation."); $("#research-strategy").focus(); return; }
    const previous = researchCase(), id = previous?.id || chatId();
    const entry = { id, title: $("#research-title").value.trim(), thesis: $("#research-thesis").value.trim(), criterion: $("#research-criterion").value.trim(), strategyKey, updatedAt: Date.now(), results: previous?.results || [{ id: chatId(), strategyKey, recordedAt: Date.now() }] };
    if (![entry.title, entry.thesis, entry.criterion].every(Boolean)) { researchNote("Name, thesis and check criterion must contain text."); return; }
    const next = previous ? researchCases.map(item => item.id === id ? entry : item) : [...researchCases, entry];
    if (!saveResearchCases(next, id)) return;
    researchDirty = false; renderResearch(); renderChatHistory(); syncChatContext(); researchNote("Saved in this browser. Attached result references are unchanged.");
  });
  const researchPicker = $("#research-picker");
  function renderResearchPicker() {
    srLoadStores();
    const query = $("#research-picker-search").value.trim().toLowerCase(), platform = $("#research-picker-platform").value;
    const list = $("#research-picker-list"); list.replaceChildren();
    const names = [...new Set(STATE.strategies.map(strategy => strategy.name))].sort((a, b) => a.localeCompare(b));
    names.forEach(name => {
      const impls = srImpls(name).filter(strategy => platform === "all" || strategy.platform === platform);
      if (!impls.length) return;
      const haystack = (name + " " + impls.map(impl => (impl.instrument || "") + " " + impl.platform).join(" ")).toLowerCase();
      if (query && !haystack.includes(query)) return;
      const primary = impls.find(impl => impl.platform === "MT5") || impls[0];
      const added = srIsAdded(name);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "research-result-card sr-picker-row";
      button.disabled = added;
      button.innerHTML = "<span class='sr-picker-name'>" + esc(name) + "</span>" +
        "<span class='sr-picker-tags'>" + impls.map(impl => "<span class='platform-tag'>" + esc(impl.platform) + "</span>").join("") + "</span>" +
        "<span class='small muted-label'>" + esc(primary.instrument || "Instrument unavailable") + (impls.length > 1 ? " · " + impls.length + " builds" : " · one build") + "</span>" +
        "<span class='sr-picker-add'>" + (added ? "In research" : "Add to research") + "</span>";
      if (!added) button.addEventListener("click", () => srAddStrategy(name));
      list.append(button);
    });
    $("#research-picker-status").textContent = list.children.length
      ? list.children.length + " strateg" + (list.children.length === 1 ? "y" : "ies") + " to add"
      : "Every matching strategy is already in research.";
  }
  $("#research-choose").addEventListener("click", () => { renderResearchPicker(); researchPicker.showModal(); });
  $("#research-picker-close").addEventListener("click", () => researchPicker.close());
  $("#research-picker-search").addEventListener("input", renderResearchPicker);
  $("#research-picker-platform").addEventListener("change", renderResearchPicker);
  $("#research-new").addEventListener("click", () => { renderResearchPicker(); researchPicker.showModal(); });
  $("#research-attach").addEventListener("click", () => {
    const entry = researchCase(); if (!entry) return;
    if (researchDirty) { researchNote("Save your draft before attaching its selection."); return; }
    if (!researchStrategy(entry.strategyKey)) { researchNote("This Library record is unavailable; existing references are preserved."); return; }
    const existing = entry.results.find(result => result.strategyKey === entry.strategyKey);
    if (existing) { researchResultId = existing.id; researchTradePage = 0; renderResearchEvidence(); return; }
    const result = { id: chatId(), strategyKey: entry.strategyKey, recordedAt: Date.now() };
    if (saveResearchCases(researchCases.map(item => item.id === entry.id ? { ...item, results: [...item.results, result], updatedAt: Date.now() } : item), entry.id)) {
      researchResultId = result.id; researchTradePage = 0; renderResearch(); researchNote("Attached the saved selection. Earlier references and conversations are unchanged.");
    }
  });
  async function renderResearchEvidence() {
    const token = ++researchRenderToken, entry = researchCase(), result = researchResult();
    if (!entry || !result) return;
    researchResultId = result.id;
    const strategy = researchStrategy(result.strategyKey), provenance = $("#research-provenance");
    provenance.replaceChildren();
    renderSrRunSummary();
    renderSrRunConfig(strategy);
    renderSrRunMetrics(strategy);
    const fields = strategy ? [
      ["Implementation", result.strategyKey.replace("::", " · ")], ["Instrument", strategy.instrument || "Unavailable"],
      ["Recorded coverage", strategy.first_date && strategy.last_date ? strategy.first_date + " to " + strategy.last_date : "Unavailable"],
      ["Source", strategy.source_file || strategy.quality?.source_file || "Unavailable"],
      ["Currency basis", Number.isFinite(strategy.total_net_pnl_usd) ? "USD-labelled source export; no new currency conversion" : "Unavailable"],
      ["P&L / cost basis", strategy.quality?.profit_semantics || "Not captured; no cost assumptions added"],
      ["Time basis", strategy.quality?.timezone || "Timestamps as exported; timezone not established or converted"],
      ["Version / run identity", "Not established for this historical result"]
    ] : [["Referenced implementation", result.strategyKey], ["Record", "Unavailable in the current Library. Reference preserved."]];
    for (const [name, value] of fields) { const dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = name; dd.textContent = value; provenance.append(dt, dd); }
    
    $("#research-library").disabled = !strategy;
    researchRows = null; researchRiskData = null; $("#research-analysis").hidden = !strategy;
    $("#research-chart-value").textContent = "";
    $("#research-dd-status").textContent = "";
    const status = $("#research-trades-status"); status.textContent = strategy ? "Loading completed trades…" : "Completed trades unavailable: Library record is missing.";
    $("#research-trade-frame").hidden = $("#research-trade-pages").hidden = $("#research-retry").hidden = true;
    $("#research-trade-list").replaceChildren();
    if (!strategy) return;
    try {
      const data = await loadStrategyTrades();
      if (token !== researchRenderToken || STATE.active !== "research") return;
      const rows = researchEvidenceRows(result.strategyKey, data);
      if (rows === null) {
        status.textContent = "Completed trades unavailable for this record. Deal cashflows and daily aggregates are not a completed-trade ledger.";
        $("#research-chart-value").textContent = "No completed-trade path is recorded for this build, so no trade-close curve is drawn.";
        $("#research-dd-status").textContent = "No completed-trade ledger is recorded for this build, so no drawdown periods are computed.";
        $("#research-trade-frame").hidden = $("#research-trade-pages").hidden = true;
        return;
      }
      renderResearchAnalysis(rows, result.id);
      const size = 20; researchTradePage = Math.max(0, Math.min(researchTradePage, Math.ceil(rows.length / size) - 1));
      const start = researchTradePage * size, visible = rows.slice(start, start + size);
      status.textContent = rows.length.toLocaleString() + " completed trades · all recorded dates · chronological by exported exit timestamp. No timezone conversion or hourly grouping.";
      renderTradeList($("#research-trade-list"), visible, "No completed rows in this record.", row => tradeTile({ symbol: row.instrument, side: row.side, pnl: row.net_pnl, meta: [row.entry_timestamp + " → " + row.exit_timestamp, "Qty " + row.quantity] }));
      $("#research-trade-frame").hidden = !rows.length;
      $("#research-trade-pages").hidden = rows.length <= size;
      $("#research-trades-page").textContent = rows.length ? (start + 1) + "–" + (start + visible.length) + " of " + rows.length.toLocaleString() : "No completed rows";
      $("#research-trades-prev").disabled = researchTradePage === 0; $("#research-trades-next").disabled = start + size >= rows.length;
    } catch {
      if (token !== researchRenderToken || STATE.active !== "research") return;
      status.textContent = "Completed trades could not load or validate. No rows were inferred. Retry to read the source again."; $("#research-retry").hidden = false;
    }
  }
  let researchRows = null, researchRiskData = null, researchAnalysisKey = null, researchChartMode = "equity", researchChartIndex = null, researchChartObserver = null;
  function researchMetricList(target, fields) {
    target.replaceChildren();
    fields.forEach(([label, value]) => { const pair = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"); dt.textContent = label; dd.textContent = value; pair.append(dt, dd); target.append(pair); });
  }
  function renderResearchAnalysis(rows, key) {
    const changed = researchAnalysisKey !== key;
    researchRows = rows; researchRiskData = researchRisk(rows); researchAnalysisKey = key;
    $("#research-analysis").hidden = false;
    if (!rows.length) return;
    if (changed) {
      researchChartMode = "equity"; researchChartIndex = rows.length;
      $("#research-mc-results").hidden = true;
      $("#research-mc-status").textContent = "Runs locally on explicit request. Simulation results are not saved as recorded performance.";
    }
    const body = $("#research-dd-rows"); body.replaceChildren();
    researchRiskData.episodes.slice(0, 10).forEach(episode => {
      const tr = document.createElement("tr");
      [fmtUsd(episode.depth, false), episode.peak, episode.trough, episode.recovery || "Not recovered at end of record", episode.recoveryTrades ?? "Not recovered"].forEach(value => { const td = document.createElement("td"); td.textContent = value; tr.append(td); }); body.append(tr);
    });
    $("#research-dd-status").textContent = researchRiskData.episodes.length ? "Deepest " + Math.min(10, researchRiskData.episodes.length) + " of " + researchRiskData.episodes.length + " drawdown periods. Durations use completed-trade counts, not inferred calendar time." : "No trade-close drawdown in this recorded scope.";
    srSetResultTab(srResultTab); drawResearchChart(); if (!researchChartObserver) { researchChartObserver = new MutationObserver(drawResearchChart); researchChartObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accent", "style"] }); addEventListener("resize", drawResearchChart, { passive: true }); }
  }
  function drawResearchChart() {
    if (!researchRows?.length || STATE.active !== "research") return;
    const canvas = $("#research-path"), width = canvas.parentElement.clientWidth, height = 220;
    if (!width) return;
    const dpr = window.devicePixelRatio || 1; canvas.width = Math.round(width * dpr); canvas.height = height * dpr;
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const style = getComputedStyle(document.documentElement), accent = style.getPropertyValue("--accent").trim(), rule = style.getPropertyValue("--rule").trim(), muted = style.getPropertyValue("--muted").trim();
    const series = researchRiskData[researchChartMode], left = Math.min(76, width * 0.3), right = width - 10, top = 14, bottom = height - 28;
    let low = 0, high = 0; for (const value of series) { low = Math.min(low, value); high = Math.max(high, value); } if (high === low) { high++; low--; }
    const x = index => left + index / (series.length - 1) * (right - left), y = value => bottom - (value - low) / (high - low) * (bottom - top);
    ctx.font = "11px sans-serif"; ctx.strokeStyle = rule; ctx.fillStyle = muted;
    for (const value of [...new Set([high, 0, low])].sort((a, b) => b - a)) { ctx.beginPath(); ctx.moveTo(left, y(value)); ctx.lineTo(right, y(value)); ctx.stroke(); ctx.fillText(fmtUsd(value, false), 0, y(value) + 4); }
    ctx.fillText("Trade 0", left, height - 6); ctx.textAlign = "right"; ctx.fillText("Trade " + researchRows.length, right, height - 6); ctx.textAlign = "left";
    ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.beginPath(); series.forEach((value, index) => { if (index) ctx.lineTo(x(index), y(value)); else ctx.moveTo(x(index), y(value)); }); ctx.stroke();
    const index = Math.max(0, Math.min(researchRows.length, researchChartIndex ?? researchRows.length)); researchChartIndex = index;
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(x(index), y(series[index]), 3, 0, Math.PI * 2); ctx.fill();
    const label = (researchChartMode === "equity" ? "Equity" : "Drawdown") + " · trade " + index + " of " + researchRows.length + " · " + (index ? researchRows[index - 1].exit_timestamp + " (as exported)" : "Initial baseline") + " · " + fmtUsd(series[index], false);
    $("#research-chart-value").textContent = label; canvas.setAttribute("aria-label", label + ". Arrow keys inspect trade-close values; Home/End inspect endpoints.");
    for (const mode of ["equity", "drawdown"]) { const button = $("#research-" + mode); button.classList.toggle("active", mode === researchChartMode); button.setAttribute("aria-pressed", String(mode === researchChartMode)); }
  }
  for (const mode of ["equity", "drawdown"]) $("#research-" + mode).addEventListener("click", () => { researchChartMode = mode; drawResearchChart(); });
  $("#research-path").addEventListener("keydown", event => {
    if (!researchRows?.length || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault(); researchChartIndex = event.key === "Home" ? 0 : event.key === "End" ? researchRows.length : (researchChartIndex ?? researchRows.length) + (event.key === "ArrowLeft" ? -1 : 1); drawResearchChart();
  });
  $("#research-path").addEventListener("pointermove", event => {
    if (!researchRows?.length) return; const box = event.currentTarget.getBoundingClientRect(), left = Math.min(76, box.width * 0.3);
    researchChartIndex = Math.round((event.clientX - box.left - left) / (box.width - left - 10) * researchRows.length); drawResearchChart();
  });
  
  $("#research-mc-run").addEventListener("click", () => {
    const status = $("#research-mc-status"), results = $("#research-mc-results"); results.hidden = true;
    if (!researchRows?.length) { status.textContent = "No validated completed-trade scope is available."; return; }
    try {
      const thresholdText = $("#research-mc-threshold").value, threshold = thresholdText === "" ? null : Number(thresholdText);
      if (threshold !== null && (!Number.isFinite(threshold) || threshold <= 0)) throw new Error("Invalid threshold");
      const output = researchSequenceStress(researchRows, Number($("#research-mc-paths").value), Number($("#research-mc-seed").value));
      const fields = [["Simulated drawdown · P05", fmtUsd(output.p05, false)], ["Simulated drawdown · median", fmtUsd(output.median, false)], ["Simulated drawdown · P95", fmtUsd(output.p95, false)], ["Worst simulated drawdown", fmtUsd(output.worst, false)]];
      if (threshold !== null) fields.push(["Paths exceeding " + fmtUsd(threshold, false), output.drawdowns.filter(value => value > threshold).length + " of " + output.paths]);
      researchMetricList(results, fields); results.hidden = false;
      status.textContent = output.paths + " simulated paths · seed " + output.seed + " · " + output.algorithm + " · " + researchRows.length + " recorded trades per path · unchanged final net P&L " + fmtUsd(output.finalNet) + ". Nearest-rank percentiles; trade-close drawdown from a zero initial baseline. No prop pass/fail conclusion.";
    } catch { status.textContent = "Enter 32–1,000 paths, a seed from 1 to 4,294,967,295 and a positive optional threshold. Scope is limited to 5 million trade evaluations per request."; }
  });
  function renderResearchChats() {
    const list = $("#research-chats"), entry = researchCase(); list.replaceChildren();
    const linked = chatSessions.filter(session => session.researchCaseId === entry?.id);
    linked.forEach(session => {
      const button = researchButton(session.title + " · " + session.strategyKey.replace("::", " · "), () => { setSection("builder"); history.pushState(null, "", "#builder"); openChatSession(session.id); });
      button.disabled = chatBusy; button.dataset.chatId = session.id; list.append(button);
    });
    if (!linked.length) { const note = document.createElement("p"); note.className = "small muted-label"; note.textContent = "No linked conversations yet. Start one from the selected recorded result."; list.append(note); }
  }

  /* Strategy Research: one research card per strategy, build chooser, generated record
     files plus local files/folders/uploads, backtest preset and workspace tabs.
     Local data stays in this browser; recorded Library data is referenced, never copied. */
  const SR_ADDED_KEY = "edgeos:research:added:v1";
  const SR_TREE_KEY = "edgeos:research:tree:v1";
  const SR_PARAMS_KEY = "edgeos:research:params:v1";
  const SR_TABS = ["code", "backtest", "optimize", "deployments", "settings"];
  const SR_MAX_NODES = 200, SR_MAX_FILE_CHARS = 400000, SR_MAX_UPLOAD_BYTES = 300000;
  const SR_PLOTS = new Map();
  const srProfileCache = new Map();
  const srCollapsed = new Set();
  let srAdded = null, srTreeStore = null, srParamsStore = null, srTab = "code", srFileRef = "readme", srDocOpen = false, srEditing = false, srPendingType = "file";
  let srProfilesPromise = null;

  function srStatus(text) { const node = $("#sr-status"); if (node) node.textContent = text; }
  function srReadStore(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }
  function srWriteStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { srStatus("Could not save in this browser. Free browser storage and retry."); return false; }
  }
  function srLoadStores() {
    if (!srTreeStore) srTreeStore = srReadStore(SR_TREE_KEY);
    if (!srParamsStore) srParamsStore = srReadStore(SR_PARAMS_KEY);
    if (!srAdded) {
      const stored = srReadStore(SR_ADDED_KEY);
      const items = Array.isArray(stored.items) ? stored.items.filter(item => item && typeof item.name === "string" && item.name.length > 0 && item.name.length <= 160) : [];
      srAdded = { version: 1, items };
    }
  }
  const srImpls = name => STATE.strategies.filter(strategy => strategy.name === name);
  const srCaseFor = key => researchCases.find(entry => entry.strategyKey === key) || null;
  const srCasesFor = name => researchCases.filter(entry => researchStrategy(entry.strategyKey)?.name === name);
  function srSaveAdded(items) {
    srLoadStores();
    const next = { version: 1, items: items.slice(0, 60) };
    if (!srWriteStore(SR_ADDED_KEY, next)) return false;
    srAdded = next;
    return true;
  }
  /* Earlier per-implementation projects imply an added strategy; keep them visible. */
  function srSeedAdded() {
    srLoadStores();
    if (srAdded.items.length) return;
    const names = [...new Set(researchCases.map(entry => researchStrategy(entry.strategyKey)?.name).filter(Boolean))];
    if (names.length) srSaveAdded(names.map(name => ({ name, addedAt: Date.now() })));
  }
  async function srProfile(key) {
    if (srProfileCache.has(key)) return srProfileCache.get(key);
    try {
      if (!srProfilesPromise) srProfilesPromise = fetch("data/strategy-profiles.json?v=61e88761b181").then(response => {
        if (!response.ok) throw new Error("Profiles unavailable");
        return response.json();
      }).catch(error => { srProfilesPromise = null; throw error; });
      const data = await srProfilesPromise;
      const row = data && data[key];
      const profile = row && typeof row.summary === "string" && Array.isArray(row.parameters) ? row : null;
      srProfileCache.set(key, profile);
      return profile;
    } catch { return null; }
  }

  /* ---- research membership ---- */
  function srEnsureCase(strategy) {
    const key = strategy.platform + "::" + strategy.name;
    const existing = srCaseFor(key);
    if (existing) return existing;
    const id = chatId();
    const entry = {
      id,
      title: strategy.name,
      thesis: "",
      criterion: "",
      strategyKey: key,
      updatedAt: Date.now(),
      results: [{ id: chatId(), strategyKey: key, recordedAt: Date.now() }]
    };
    if (!saveResearchCases([...researchCases, entry], id)) return null;
    researchDirty = false;
    researchResultId = entry.results[0].id;
    return entry;
  }
  function srOpenImpl(strategy) {
    if (!strategy) return;
    const entry = srEnsureCase(strategy);
    if (!entry) return;
    openResearchCase(entry.id);
    srFileRef = "readme";
    srEditing = false;
    srSetTab("code");
    srStatus("Working the " + strategy.platform + " build of " + strategy.name + ". Files and settings stay in this browser.");
  }
  function srShowImplChooser(name, impls) {
    const dialog = $("#sr-impl");
    if (!dialog) return;
    $("#sr-impl-heading").textContent = name;
    $("#sr-impl-sub").textContent = impls.length + " builds recorded in the Strategy Library. The research card stays single; pick the build to work.";
    const list = $("#sr-impl-list");
    list.replaceChildren();
    impls.forEach(strategy => {
      const key = strategy.platform + "::" + strategy.name;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sr-impl-option";
      const saved = srCaseFor(key);
      button.innerHTML =
        "<span class='sr-impl-platform'>" + esc(strategy.platform) + "</span>" +
        "<span class='sr-impl-name'>" + esc(strategy.instrument || "Instrument unavailable") + " · " + (Number.isFinite(strategy.closed_trades) ? strategy.closed_trades.toLocaleString("en-US") + " closed trades" : "trades unavailable") + "</span>" +
        "<span class='sr-impl-meta'>" + (strategy.first_date && strategy.last_date ? strategy.first_date + " → " + strategy.last_date : "Coverage unavailable") + (saved ? " · project started" : "") + "</span>" +
        "<span class='sr-impl-net " + (Number.isFinite(strategy.total_net_pnl_usd) ? clsSign(strategy.total_net_pnl_usd) : "") + "'>" + (Number.isFinite(strategy.total_net_pnl_usd) ? fmtUsd(strategy.total_net_pnl_usd) : "—") + "</span>";
      button.addEventListener("click", () => { dialog.close(); srOpenImpl(strategy); });
      list.append(button);
    });
    dialog.showModal();
  }
  function srOpenStrategy(name) {
    srLoadStores();
    const impls = srImpls(name);
    if (!impls.length) { srStatus("This strategy is no longer in the Strategy Library."); return; }
    if (impls.length === 1) srOpenImpl(impls[0]);
    else srShowImplChooser(name, impls);
  }
  function srAddStrategy(name) {
    srLoadStores();
    const dialog = $("#research-picker");
    if (dialog?.open) dialog.close();
    if (!srIsAdded(name)) {
      if (!srSaveAdded([...srAdded.items, { name, addedAt: Date.now() }])) return;
      renderResearch();
    }
    srOpenStrategy(name);
  }
  function srIsAdded(name) { srLoadStores(); return srAdded.items.some(item => item.name === name); }
  function srRemoveStrategy(name) {
    const cases = srCasesFor(name);
    const ids = new Set(cases.map(entry => entry.id));
    const sessions = chatSessions.filter(session => session.researchCaseId && ids.has(session.researchCaseId));
    const ask = "Remove " + name + " from research?\n\nThis removes " +
      (cases.length || 0) + " implementation project" + (cases.length === 1 ? "" : "s") +
      (sessions.length ? " and " + sessions.length + " linked AI session" + (sessions.length === 1 ? "" : "s") : "") +
      ", plus files, folders and parameter overrides for it in this browser. The Strategy Library record is unchanged.";
    if (!confirm(ask)) return;
    if (!srSaveAdded(srAdded.items.filter(item => item.name !== name))) return;
    if (ids.size) {
      if (!saveResearchCases(researchCases.filter(entry => !ids.has(entry.id)), null)) return;
      srLoadStores();
      const tree = { ...srTreeStore }; ids.forEach(id => delete tree[id]); srWriteStore(SR_TREE_KEY, tree); srTreeStore = tree;
      const params = { ...srParamsStore }; ids.forEach(id => delete params[id]); srWriteStore(SR_PARAMS_KEY, params); srParamsStore = params;
    }
    if (sessions.length) {
      const sessionIds = new Set(sessions.map(session => session.id));
      chatSessions = chatSessions.filter(session => !sessionIds.has(session.id));
      if (activeChatId && sessionIds.has(activeChatId)) activeChatId = null;
      persistChatSessions();
    }
    researchCaseId = null; researchResultId = null; srFileRef = "readme"; srEditing = false;
    fillResearchDraft();
    renderResearch();
    renderChatHistory();
    srStatus("Removed " + name + " from research. The Library record is untouched.");
  }

  function srParams(id) {
    srLoadStores();
    const row = srParamsStore[id];
    return row && typeof row === "object" && !Array.isArray(row) ? row : {};
  }
  function srWriteParams(id, values) {
    srLoadStores();
    const next = { ...srParamsStore };
    if (Object.keys(values || {}).length) next[id] = { ...values };
    else delete next[id];
    if (!srWriteStore(SR_PARAMS_KEY, next)) return false;
    srParamsStore = next;
    return true;
  }
  function srDrawCurves() {
    SR_PLOTS.forEach((curve, canvas) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const points = curve.map(point => Number(point.v)).filter(Number.isFinite);
      if (points.length < 2) return;
      const min = Math.min(...points), max = Math.max(...points), span = max - min || 1;
      const style = getComputedStyle(canvas);
      const stroke = (style.getPropertyValue("--curve") || style.getPropertyValue("--accent") || "#c08a2e").trim();
      ctx.beginPath();
      points.forEach((value, index) => {
        const x = (index / (points.length - 1)) * width;
        const y = height - ((value - min) / span) * (height - 2) - 1;
        if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();
    });
  }

  /* ---- local file tree ---- */
  function srNodes(id) {
    srLoadStores();
    const row = srTreeStore[id];
    const nodes = row && Array.isArray(row.nodes) ? row.nodes : [];
    return nodes.filter(node => node && typeof node.id === "string" && typeof node.name === "string" && (node.type === "file" || node.type === "folder") && (node.parentId === null || typeof node.parentId === "string"));
  }
  function srWriteNodes(id, nodes) {
    srLoadStores();
    const next = { ...srTreeStore };
    next[id] = { nodes: nodes.slice(0, SR_MAX_NODES) };
    if (!srWriteStore(SR_TREE_KEY, next)) return false;
    srTreeStore = next;
    return true;
  }
  function srSafeName(value) {
    const name = String(value || "").trim().replace(/[\\/:*?"<>|]/g, "").slice(0, 80);
    return name || "";
  }
  function srGeneratedNodes(entry) {
    const profile = srProfileCache.get(entry.strategyKey) || null;
    const nodes = [
      { id: "readme", parentId: null, type: "file", name: "README.md", origin: "generated", meta: "System overview" },
      { id: "thesis", parentId: null, type: "file", name: "thesis.md", origin: "generated", meta: "From settings" },
      { id: "criterion", parentId: null, type: "file", name: "criterion.md", origin: "generated", meta: "From settings" },
      { id: "record", parentId: null, type: "folder", name: "record", origin: "generated", meta: "Library record" },
      { id: "record/strategy.json", parentId: "record", type: "file", name: "strategy.json", origin: "generated", meta: "Identity" }
    ];
    if (profile) {
      nodes.push({ id: "record/parameters.json", parentId: "record", type: "file", name: "parameters.json", origin: "generated", meta: "Showcase preset" });
      nodes.push({ id: "record/spec.md", parentId: "record", type: "file", name: "spec.md", origin: "generated", meta: "Mechanism notes" });
      if (profile.source_reference) nodes.push({ id: "record/provenance.txt", parentId: "record", type: "file", name: "provenance.txt", origin: "generated", meta: "Source reference" });
    }
    return nodes;
  }
  function srReadmeText(entry) {
    const strategy = researchStrategy(entry.strategyKey);
    const profile = srProfileCache.get(entry.strategyKey) || null;
    if (!strategy) return "# " + entry.title + "\n\nThis Library record is unavailable. The reference is preserved and nothing is inferred.";
    const impls = srImpls(strategy.name);
    const lines = ["# " + strategy.name, "", profile?.summary || "No recorded summary for this implementation.", "", "## Implementations"];
    impls.forEach(impl => lines.push("- **" + impl.platform + "** · " + (impl.instrument || "instrument unavailable") + " · " +
      (impl.first_date && impl.last_date ? impl.first_date + " → " + impl.last_date : "coverage unavailable") + " · " +
      (Number.isFinite(impl.closed_trades) ? impl.closed_trades.toLocaleString("en-US") + " closed trades" : "trades unavailable") + " · " +
      (Number.isFinite(impl.total_net_pnl_usd) ? fmtUsd(impl.total_net_pnl_usd) + " net P&L" : "net P&L unavailable")));
    if (profile && Array.isArray(profile.rules) && profile.rules.length) {
      lines.push("", "## Recorded rules");
      profile.rules.forEach(rule => lines.push("- " + rule));
    }
    if (Array.isArray(profile?.sections)) {
      profile.sections.forEach(section => { if (section && section.heading) lines.push("", "## " + section.heading, String(section.text || "")); });
    }
    if (profile?.parameter_basis) lines.push("", "## Parameter basis", String(profile.parameter_basis));
    lines.push("", "## How this research card works",
      "- **Code** holds files generated from this exact record plus your own files, folders and uploads. Strategy source code never enters EdgeOS.",
      "- **Backtest** starts from the recorded showcase result and its parameter preset. A new run needs a connected engine, dataset and cost model.",
      "- **Optimize** and **Deployments** are not connected, so no sweep, quota or order routing is simulated.",
      "- **Settings** holds the project name, thesis and falsification criterion.",
      "",
      "> Recorded period " + [strategy.first_date, strategy.last_date].filter(Boolean).join(" → ") + " · source export " + (strategy.source_file || "unavailable"));
    return lines.join("\n");
  }
  function srFileBody(entry, id) {
    const strategy = researchStrategy(entry.strategyKey);
    const profile = srProfileCache.get(entry.strategyKey) || null;
    if (id === "readme") return { meta: "Generated system overview · read-only", text: srReadmeText(entry) };
    if (id === "thesis") return { meta: "From project settings", text: entry.thesis || "No thesis recorded yet. Add it in Settings." };
    if (id === "criterion") return { meta: "From project settings", text: entry.criterion || "No check criterion recorded yet. Add it in Settings." };
    if (id === "record/strategy.json") {
      return {
        meta: "Generated · record identity",
        text: JSON.stringify({
          record: entry.strategyKey,
          project: entry.title,
          platform: strategy?.platform || null,
          instrument: strategy?.instrument || null,
          source_file: strategy?.source_file || null,
          status: strategy?.status || null,
          recorded_period: [strategy?.first_date || null, strategy?.last_date || null],
          trades: Number.isFinite(strategy?.trades) ? strategy.trades : null,
          closed_trades: Number.isFinite(strategy?.closed_trades) ? strategy.closed_trades : null
        }, null, 2)
      };
    }
    if (id === "record/parameters.json") {
      return {
        meta: "Recorded implementation inputs",
        text: JSON.stringify({
          variant: profile?.variant || null,
          basis: profile?.parameter_basis || null,
          note: profile?.parameter_note || null,
          parameters: profile?.parameters || []
        }, null, 2)
      };
    }
    if (id === "record/spec.md") {
      const spec = [
        profile?.summary || "",
        ...(Array.isArray(profile?.sections) ? profile.sections.map(section => "## " + section.heading + "\n" + String(section.text || "")) : []),
        ...(Array.isArray(profile?.rules) && !Array.isArray(profile?.sections) ? ["## Rules", ...profile.rules.map(rule => "- " + rule)] : [])
      ].filter(Boolean).join("\n\n");
      return { meta: "Recorded mechanism notes", text: spec || "No mechanism notes recorded." };
    }
    if (id === "record/provenance.txt") {
      return {
        meta: "Recorded source reference",
        text: [
          "Implementation: " + (profile?.source_reference?.implementation || "unavailable"),
          "Revision: " + (profile?.source_reference?.revision || "unavailable"),
          "SHA-256: " + (profile?.source_reference?.sha256 || "unavailable"),
          "",
          "Recorded export: " + (strategy?.source_file || "unavailable"),
          "Period: " + [strategy?.first_date, strategy?.last_date].filter(Boolean).join(" → "),
          "",
          profile?.source_note || ""
        ].join("\n")
      };
    }
    return null;
  }
  function srMarkdown(text) {
    const inline = value => esc(value).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
    const lines = String(text).split(/\r?\n/);
    let html = "", list = false, para = [];
    const flush = () => { if (para.length) { html += "<p>" + inline(para.join(" ")) + "</p>"; para = []; } };
    const closeList = () => { if (list) { html += "</ul>"; list = false; } };
    lines.forEach(raw => {
      const line = raw.trim();
      if (!line) { flush(); closeList(); return; }
      if (line.startsWith("### ")) { flush(); closeList(); html += "<h4>" + inline(line.slice(4)) + "</h4>"; return; }
      if (line.startsWith("## ")) { flush(); closeList(); html += "<h3>" + inline(line.slice(3)) + "</h3>"; return; }
      if (line.startsWith("# ")) { flush(); closeList(); html += "<h2>" + inline(line.slice(2)) + "</h2>"; return; }
      if (line === "---") { flush(); closeList(); html += "<hr>"; return; }
      if (line.startsWith("> ")) { flush(); closeList(); html += "<blockquote>" + inline(line.slice(2)) + "</blockquote>"; return; }
      if (line.startsWith("- ")) { flush(); if (!list) { html += "<ul>"; list = true; } html += "<li>" + inline(line.slice(2)) + "</li>"; return; }
      closeList(); para.push(line);
    });
    flush(); closeList();
    return html;
  }

  /* ---- workspace rendering ---- */
  function renderSrSidebarResearch() {
    const list = $("#research-case-list");
    if (!list) return;
    srLoadStores();
    srSeedAdded();
    const active = researchCase();
    const activeName = active ? researchStrategy(active.strategyKey)?.name || null : null;
    list.replaceChildren();
    srAdded.items.forEach(item => {
      const impls = srImpls(item.name);
      if (!impls.length) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "research-case-item";
      button.setAttribute("aria-current", String(item.name === activeName));
      button.innerHTML = "<span class='sr-item-name'>" + esc(item.name) + "</span>" +
        "<span class='sr-item-meta'>" + esc(impls.map(impl => impl.platform).join(" · ")) +
        (impls.length === 1 ? " · " + esc(impls[0].instrument || "instrument unavailable") : " · " + impls.length + " builds") + "</span>";
      button.addEventListener("click", () => srOpenStrategy(item.name));
      list.append(button);
    });
    const empty = $("#research-case-empty");
    if (empty) empty.hidden = srAdded.items.length > 0;
    const count = $("#sr-project-count");
    if (count) count.textContent = srAdded.items.length ? String(srAdded.items.length) : "";
  }
  /* Why this strategy sits in research: the local work that exists for it. */
  function srCardReason(row) {
    const cases = srCasesFor(row.name);
    const ids = new Set(cases.map(entry => entry.id));
    const sessions = chatSessions.filter(session => session.researchCaseId && ids.has(session.researchCaseId)).length;
    const files = cases.reduce((total, entry) => total + srNodes(entry.id).filter(node => node.type === "file").length, 0);
    const parts = [];
    if (row.addedAt) {
      const when = new Date(row.addedAt);
      if (!Number.isNaN(when.getTime())) parts.push("Added " + when.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    }
    parts.push(cases.length ? cases.length + " implementation project" + (cases.length === 1 ? "" : "s") : "no build opened yet");
    if (sessions) parts.push(sessions + " AI session" + (sessions.length === 1 ? "" : "s"));
    if (files) parts.push(files + " local file" + (files === 1 ? "" : "s"));
    return parts.join(" · ");
  }
  const researchSortModes = {
    "name-asc": ["name", 1], "name-desc": ["name", -1],
    "pnl-desc": ["pnl", -1], "pnl-asc": ["pnl", 1],
    "dd-desc": ["dd", -1], "dd-asc": ["dd", 1],
    "sharpe-desc": ["sharpe", -1], "sharpe-asc": ["sharpe", 1],
    "trades-desc": ["trades", -1], "trades-asc": ["trades", 1]
  };
  let researchIndexSort = "name-asc";
  function srIndexView() {
    let saved;
    try { saved = localStorage.getItem("edgeos:research:view:v1"); } catch (_) { /* optional preference */ }
    return saved === "list" ? "list" : "cards";
  }
  function setSrIndexView(view) {
    try { localStorage.setItem("edgeos:research:view:v1", view === "list" ? "list" : "cards"); } catch (_) { /* selection still works in memory */ }
    renderResearchIndex();
  }
  function syncSrViewButtons() {
    const view = srIndexView();
    $$("[data-sr-view-btn]").forEach(button => {
      const selected = button.dataset.srViewBtn === view;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
    const select = $("#research-index-sort");
    if (select) select.value = researchIndexSort;
  }
  function renderResearchIndex() {
    const grid = $("#research-index-grid");
    if (!grid) return;
    srLoadStores();
    srSeedAdded();
    const view = srIndexView();
    const query = ($("#research-index-search")?.value || "").trim().toLowerCase();
    const platform = $("#research-index-platform")?.value || "all";
    if (!chatLoaded) loadChatHistory();
    const rows = srAdded.items.map(item => ({ name: item.name, impls: srImpls(item.name), addedAt: item.addedAt }))
      .filter(row => row.impls.length)
      .filter(row => platform === "all" || row.impls.some(impl => impl.platform === platform))
      .filter(row => !query || (row.name + " " + row.impls.map(impl => impl.instrument || "").join(" ")).toLowerCase().includes(query));
    grid.replaceChildren();
    grid.className = "lib-cards " + view + " sr-grid";
    SR_PLOTS.clear();
    syncSrViewButtons();
    if (view === "list") {
      const head = document.createElement("div");
      head.className = "list-head sr-list-head";
      head.setAttribute("role", "row");
      head.innerHTML = listSortHeadCells([
        { key: "name", label: "Listing", defaultMode: "name-asc", altMode: "name-desc" },
        { key: "curve", label: "Curve", sortable: false },
        { key: "pnl", label: "Net P&L", num: true, defaultMode: "pnl-desc", altMode: "pnl-asc" },
        { key: "dd", label: "Max DD", num: true, defaultMode: "dd-desc", altMode: "dd-asc" },
        { key: "sharpe", label: "Sharpe", num: true, defaultMode: "sharpe-desc", altMode: "sharpe-asc" },
        { key: "trades", label: "Trades", num: true, defaultMode: "trades-desc", altMode: "trades-asc" },
        { key: "actions", label: "Actions", sortable: false }
      ], researchIndexSort, researchSortModes);
      head.addEventListener("click", event => {
        const button = event.target.closest(".list-sort-btn");
        if (!button) return;
        researchIndexSort = nextListSortMode(researchIndexSort, button);
        reorderListNodes(grid, researchSortModes[researchIndexSort]);
        markListSortHead(grid, researchSortModes[researchIndexSort]);
        const select = $("#research-index-sort");
        if (select) select.value = researchIndexSort;
      });
      grid.appendChild(head);
    }
    rows.forEach((row, index) => {
      const primary = row.impls.find(impl => impl.platform === "MT5") || row.impls[0];
      const curve = Array.isArray(primary.curve) && primary.curve.length > 1 ? primary.curve : null;
      const period = primary.first_date && primary.last_date
        ? primary.first_date.slice(0, 7) + " – " + primary.last_date.slice(0, 7)
        : "Coverage unavailable";
      const card = document.createElement("article");
      card.className = "lib-card sr-card" + (view === "list" ? " lib-row sr-row" : "");
      card.dataset.strategyName = row.name;
      listSortValues.set(card, { original: index, name: row.name,
        pnl: Number.isFinite(primary.total_net_pnl_usd) ? primary.total_net_pnl_usd : null,
        dd: Number.isFinite(primary.max_drawdown_usd) ? primary.max_drawdown_usd : null,
        sharpe: Number.isFinite(primary.daily_sharpe_252) ? primary.daily_sharpe_252 : null,
        trades: Number.isFinite(primary.closed_trades) ? primary.closed_trades : null });
      const started = srCasesFor(row.name).length > 0;
      const listing =
        "<div class='lib-identity'><div class='lib-card-top'><div class='lib-card-title'><strong>" + esc(row.name) + "</strong></div>" +
        "<div class='lib-card-side'>" + row.impls.map(impl => "<span class='platform-tag'>" + esc(impl.platform) + "</span>").join("") + "</div></div>" +
        "<div class='lib-card-meta'>" + esc(primary.instrument || "Instrument unavailable") + " · " +
        (Number.isFinite(primary.closed_trades) ? primary.closed_trades.toLocaleString("en-US") + " closed trades" : "Trades unavailable") + " · " +
        (row.impls.length > 1 ? row.impls.length + " builds" : primary.platform + " only") + "</div>" +
        "<div class='lib-card-period'>" + esc(period) + "</div></div>";
      const curveMarkup = "<figure class='lib-curve'><div class='lib-curve-plot'>" +
        (curve ? "<canvas role='img' aria-label='Recorded P&amp;L curve, " + esc(period) + "'></canvas>" : "<span class='lib-curve-missing'>Curve unavailable</span>") +
        "</div></figure>";
      const actions = "<button class='sr-card-remove' type='button'>Remove</button>" +
        "<button class='sr-card-btn' type='button' data-action='open'>" + (row.impls.length > 1 ? "Choose build" : "Open research") + "</button>";
      if (view === "list") {
        card.innerHTML = listing +
          "<div class='sr-row-curve' aria-hidden='true'>" +
          (curve ? "<canvas></canvas>" : "<span class='lib-curve-missing'>Curve unavailable</span>") + "</div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Net P&L</span><b class='" + (Number.isFinite(primary.total_net_pnl_usd) ? clsSign(primary.total_net_pnl_usd) : "") + "'>" + (Number.isFinite(primary.total_net_pnl_usd) ? fmtUsd(primary.total_net_pnl_usd) : "—") + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Max DD</span><b class='neg'>" + (Number.isFinite(primary.max_drawdown_usd) ? fmtUsd(primary.max_drawdown_usd, false) : "—") + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Sharpe</span><b>" + fmtNum(primary.daily_sharpe_252) + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Trades</span><b>" + (Number.isFinite(primary.closed_trades) ? primary.closed_trades.toLocaleString("en-US") : "—") + "</b></div>" +
          "<div class='sr-row-actions'>" + actions + "</div>";
        card.querySelector(".sr-card-reason")?.remove();
      } else {
        card.innerHTML = listing + curveMarkup +
          "<div class='lib-figs'>" +
          "<div class='lib-fig'><em>Net P&amp;L</em><b class='" + (Number.isFinite(primary.total_net_pnl_usd) ? clsSign(primary.total_net_pnl_usd) : "") + "'>" + (Number.isFinite(primary.total_net_pnl_usd) ? fmtUsd(primary.total_net_pnl_usd) : "—") + "</b></div>" +
          "<div class='lib-fig'><em>Max DD</em><b class='neg'>" + (Number.isFinite(primary.max_drawdown_usd) ? fmtUsd(primary.max_drawdown_usd, false) : "—") + "</b></div>" +
          "<div class='lib-fig'><em>Sharpe</em><b>" + fmtNum(primary.daily_sharpe_252) + "</b></div>" +
          "<div class='lib-fig'><em>Trades</em><b>" + (Number.isFinite(primary.closed_trades) ? primary.closed_trades.toLocaleString("en-US") : "—") + "</b></div>" +
          "</div>" +
          "<p class='sr-card-reason'>" + esc(srCardReason(row)) + "</p>" +
          "<div class='sr-card-foot'><span class='sr-state is-saved'>In research</span>" +
          "<div class='sr-card-actions'>" + actions + "</div></div>";
      }
      if (curve) {
        const canvas = card.querySelector("canvas");
        if (canvas) SR_PLOTS.set(canvas, curve);
      }
      card.querySelector(".sr-card-btn").addEventListener("click", () => srOpenStrategy(row.name));
      card.querySelector(".sr-card-remove").addEventListener("click", () => srRemoveStrategy(row.name));
      grid.append(card);
    });
    reorderListNodes(grid, researchSortModes[researchIndexSort]);
    markListSortHead(grid, researchSortModes[researchIndexSort]);
    const empty = $("#sr-index-empty");
    if (empty) empty.hidden = srAdded.items.length > 0;
    const status = $("#research-index-status");
    if (status) {
      const total = srAdded.items.filter(item => srImpls(item.name).length).length;
      status.textContent = total ? rows.length + " of " + total + " research strategies" : "";
    }
    requestAnimationFrame(srDrawCurves);
  }
  function renderSrHead(entry) {
    const strategy = researchStrategy(entry.strategyKey);
    $("#sr-title").textContent = entry.title;
    const meta = $("#sr-meta");
    if (meta) {
      const parts = [];
      if (strategy) parts.push(strategy.platform + " · " + (strategy.instrument || "Instrument unavailable"));
      if (strategy && strategy.first_date && strategy.last_date) parts.push(strategy.first_date + " → " + strategy.last_date);
      parts.push(entry.strategyKey);
      meta.textContent = parts.join(" · ");
    }
    const impls = strategy ? srImpls(strategy.name) : [];
    const wrap = $("#sr-impl-switch-wrap"), select = $("#sr-impl-switch");
    if (wrap && select) {
      wrap.hidden = impls.length < 2;
      if (impls.length > 1) {
        select.replaceChildren();
        impls.forEach(impl => select.add(new Option(impl.platform + " · " + (impl.instrument || "instrument unavailable"), impl.platform)));
        select.value = strategy.platform;
        select.onchange = () => { const next = impls.find(impl => impl.platform === select.value); if (next) srOpenImpl(next); };
      }
    }
    srRenderMeta(entry);
  }
  function srRenderMeta(entry) {
    const strategy = researchStrategy(entry.strategyKey);
    const idNode = $("#sr-meta-id"), filesNode = $("#sr-meta-files"), periodNode = $("#sr-meta-period"), recordsNode = $("#sr-meta-records");
    if (idNode) idNode.textContent = entry.strategyKey;
    if (filesNode) filesNode.textContent = (srGeneratedNodes(entry).length + srNodes(entry.id).length) + " files";
    if (periodNode) periodNode.textContent = strategy && strategy.first_date && strategy.last_date ? strategy.first_date + " → " + strategy.last_date : "Unavailable";
    if (recordsNode) recordsNode.textContent = entry.results.length + " attached";
  }
  function srSetTab(tab, focus) {
    if (!SR_TABS.includes(tab)) tab = "code";
    srTab = tab;
    SR_TABS.forEach(name => {
      const button = $("#sr-tab-" + name), panel = $("#sr-panel-" + name);
      if (!button || !panel) return;
      const selected = name === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected && focus) button.focus();
    });
  }
  const SR_RTABS = ["results", "chart", "trades", "risk", "prop"];
  let srResultTab = "results";
  function srSetResultTab(tab, focus) {
    if (!SR_RTABS.includes(tab)) tab = "results";
    srResultTab = tab;
    SR_RTABS.forEach(name => {
      const button = $("#sr-rtab-" + name + "-btn"), panel = $("#sr-rtab-" + name);
      if (!button || !panel) return;
      const selected = name === tab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected && focus) button.focus();
    });
    if (tab === "chart") drawResearchChart();
  }
  function srActionButton(label, action, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className || "btn ghost btn-sm";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }
  function renderSrFiles(entry) {
    const list = $("#research-files");
    if (!list) return;
    const generated = srGeneratedNodes(entry);
    const local = srNodes(entry.id);
    const rows = [];
    const walk = (nodes, parentId, depth) => {
      nodes.filter(node => node.parentId === parentId)
        .sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1)
        .forEach(node => {
          rows.push({ node, depth });
          if (node.type === "folder" && !srCollapsed.has(node.id)) walk(nodes, node.id, depth + 1);
        });
    };
    walk(generated, null, 0);
    walk(local, null, 0);
    const files = rows.filter(row => row.node.type === "file");
    if (!files.some(row => row.node.id === srFileRef)) { srFileRef = files.length ? files[0].node.id : null; srDocOpen = false; }
    list.replaceChildren();
    rows.forEach(({ node, depth }) => {
      const item = document.createElement("li");
      item.style.setProperty("--depth", String(depth));
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sr-file" + (node.type === "folder" ? " sr-folder" : "");
      const localNode = local.find(entryNode => entryNode.id === node.id) || null;
      if (node.type === "folder") {
        const collapsed = srCollapsed.has(node.id);
        button.setAttribute("aria-expanded", String(!collapsed));
      } else if (node.id === srFileRef) {
        button.setAttribute("aria-current", "true");
      }
      button.innerHTML = (node.type === "folder"
        ? "<span class='sr-file-icon' aria-hidden='true'>" + (srCollapsed.has(node.id) ? "▸" : "▾") + "</span>"
        : "<span class='sr-file-icon' aria-hidden='true'>·</span>") +
        "<span class='sr-file-name'>" + esc(node.name) + "</span>" +
        "<span class='sr-file-meta'>" + esc(localNode ? (localNode.origin === "upload" ? "Uploaded · this browser" : "Your file · this browser") : (node.meta || "Generated")) + "</span>";
      button.addEventListener("click", () => {
        if (node.type === "folder") {
          if (srCollapsed.has(node.id)) srCollapsed.delete(node.id); else srCollapsed.add(node.id);
          renderSrFiles(entry);
          return;
        }
        srFileRef = node.id; srDocOpen = true; srEditing = false; renderSrFiles(entry);
      });
      item.append(button);
      if (localNode) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "sr-file-remove";
        remove.setAttribute("aria-label", "Remove " + node.name);
        remove.textContent = "×";
        remove.addEventListener("click", () => srDeleteNode(entry, node));
        item.append(remove);
      }
      list.append(item);
    });
    renderSrEditor(entry, rows.find(row => row.node.id === srFileRef)?.node || null);
  }
  function srDeleteNode(entry, node) {
    if (!confirm("Remove " + node.name + (node.type === "folder" ? " and everything inside it? This exists only in this browser." : "? This file exists only in this browser."))) return;
    const all = srNodes(entry.id);
    const ids = new Set([node.id]);
    let grew = true;
    while (grew) {
      grew = false;
      all.forEach(item => { if (item.parentId && ids.has(item.parentId) && !ids.has(item.id)) { ids.add(item.id); grew = true; } });
    }
    if (!srWriteNodes(entry.id, all.filter(item => !ids.has(item.id)))) return;
    if (ids.has(srFileRef)) srFileRef = "readme";
    renderSrFiles(entry);
    srStatus("Removed from this browser.");
  }
  function renderSrEditor(entry, node) {
    const heading = $("#sr-file-heading"), meta = $("#sr-file-meta"), pre = $("#research-file-view"),
      readme = $("#sr-readme"), textarea = $("#sr-file-editor"), actions = $("#sr-editor-actions"), note = $("#sr-file-note");
    if (!heading || !pre) return;
    const docGrid = document.querySelector("#sr-panel-code .sr-code-grid"), docBack = $("#sr-doc-back");
    if (docGrid) docGrid.classList.toggle("sr-doc-open", !!srDocOpen && !!node);
    if (docBack) docBack.hidden = !(srDocOpen && node);
    actions.replaceChildren();
    pre.hidden = true; if (readme) readme.hidden = true; if (textarea) textarea.hidden = true;
    if (!node) {
      heading.textContent = "No file selected";
      if (meta) meta.textContent = "";
      if (note) note.textContent = "";
      return;
    }
    const local = srNodes(entry.id).find(item => item.id === node.id) || null;
    const body = local ? { meta: local.origin === "upload" ? "Uploaded file · this browser" : "Your file · this browser", text: local.text || "" } : srFileBody(entry, node.id);
    if (!body) { heading.textContent = node.name; if (meta) meta.textContent = ""; return; }
    heading.textContent = node.name;
    if (meta) meta.textContent = node.meta || body.meta || "";
    if (local && srEditing) {
      textarea.hidden = false;
      textarea.value = local.text || "";
      actions.append(
        srActionButton("Save", () => {
          const nodes = srNodes(entry.id).map(item => item.id === local.id ? { ...item, text: textarea.value.slice(0, SR_MAX_FILE_CHARS), updatedAt: Date.now() } : item);
          if (!srWriteNodes(entry.id, nodes)) return;
          srEditing = false;
          renderSrFiles(entry);
          srStatus("Saved in this browser. Nothing was uploaded or published.");
        }, "btn btn-sm"),
        srActionButton("Cancel", () => { srEditing = false; renderSrFiles(entry); }, "btn ghost btn-sm")
      );
      if (note) note.textContent = "Editing your local file. Stored in this browser only.";
      textarea.focus();
      return;
    }
    if (!local && node.id === "readme") {
      readme.hidden = false;
      readme.innerHTML = srMarkdown(body.text);
      if (note) note.textContent = "Generated overview of how this card is wired. Read-only.";
      return;
    }
    pre.hidden = false;
    pre.textContent = body.text;
    if (local) {
      actions.append(srActionButton("Edit", () => { srEditing = true; renderSrFiles(entry); }));
      if (note) note.textContent = "Stored in this browser only. Uploading does not publish it.";
    } else if (note) {
      note.textContent = "Generated from the exact Library record. Read-only; add your own file for notes.";
    }
  }
  function renderSrPreset(entry) {
    const list = $("#sr-preset-list");
    if (!list) return;
    const profile = srProfileCache.get(entry.strategyKey);
    const overrides = srParams(entry.id);
    list.replaceChildren();
    if (!profile) {
      const row = document.createElement("div");
      row.className = "sr-preset-placeholder small muted-label";
      row.textContent = "Recorded parameters are unavailable for this Library record. No preset is assumed.";
      list.append(row);
      srProfile(entry.strategyKey).then(loaded => {
        if (loaded && researchCase()?.id === entry.id) { renderSrPreset(entry); srRenderMeta(entry); }
      });
      return;
    }
    profile.parameters.forEach(parameter => {
      const name = String(parameter.name);
      const recorded = String(parameter.value);
      const local = Object.prototype.hasOwnProperty.call(overrides, name) ? String(overrides[name]) : "";
      const row = document.createElement("div");
      row.className = "sr-preset-row";
      const id = "sr-param-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      row.innerHTML = "<label for='" + id + "'>" + esc(name) + "</label>" +
        "<input class='input' id='" + id + "' data-param='" + esc(name) + "' value='" + esc(local || recorded) + "' maxlength='120'>" +
        "<span class='pill " + (local ? "warn" : "neu") + "'>" + (local ? "Local" : "Showcase") + "</span>";
      const input = row.querySelector("input");
      input.addEventListener("change", () => {
        const value = input.value.trim();
        const values = { ...srParams(entry.id) };
        if (!value || value === recorded) delete values[name];
        else values[name] = value.slice(0, 120);
        if (!srWriteParams(entry.id, values)) return;
        renderSrPreset(entry);
        srStatus(value && value !== recorded
          ? "Local configuration saved in this browser. The recorded result is unchanged and no run is claimed."
          : "Reset to the recorded showcase value. The recorded result is unchanged.");
      });
      list.append(row);
    });
  }
  function renderSrRunSummary() {
    const box = $("#sr-run-summary");
    if (!box) return;
    const result = researchResult(), strategy = result && researchStrategy(result.strategyKey);
    if (!strategy) { box.hidden = true; return; }
    box.hidden = false;
    const figures = [
      ["P&L", Number.isFinite(strategy.total_net_pnl_usd) ? fmtUsd(strategy.total_net_pnl_usd) : "\u2014", Number.isFinite(strategy.total_net_pnl_usd) ? clsSign(strategy.total_net_pnl_usd) : ""],
      ["Trades", Number.isFinite(strategy.closed_trades) ? strategy.closed_trades.toLocaleString("en-US") : "\u2014", ""],
      ["Sharpe", fmtNum(strategy.daily_sharpe_252), ""],
      ["Max DD", Number.isFinite(strategy.max_drawdown_usd) ? fmtUsd(strategy.max_drawdown_usd, false) : "\u2014", "neg"],
      ["Profit factor", fmtNum(strategy.daily_profit_factor), ""]
    ];
    box.innerHTML = "<div class='sr-run-summary-head'><span class='sr-run-summary-name'>" + esc(strategy.name + " \u00b7 " + strategy.platform + " \u00b7 " + (strategy.instrument || "instrument unavailable")) + "</span><span class='sr-run-summary-note'>Recorded showcase result, unchanged</span></div>" +
      "<dl class='sr-run-summary-figs'>" + figures.map(([label, value, cls]) => "<div><dt>" + label + "</dt><dd class='" + cls + "'>" + value + "</dd></div>").join("") + "</dl>";
  }
  function renderSrRunConfig(strategy) {
    const list = $("#sr-runconfig-list");
    if (!list) return;
    const settings = strategy?.quality?.settings || null;
    const rows = strategy ? [
      ["Asset", (settings && settings.report_symbol) || strategy.instrument || "Not recorded"],
      ["Report period", (settings && settings.report_period) || "Not recorded for this export"],
      ["Time zone", strategy.quality?.timezone || "Not established"],
      ["Coverage", strategy.first_date && strategy.last_date ? strategy.first_date + " → " + strategy.last_date : "Not recorded"],
      ["Initial capital", settings && Number.isFinite(settings.initial_deposit) ? fmtUsd(settings.initial_deposit, false) : "Not recorded"],
      ["Recorded commission cashflow", Number.isFinite(strategy.commission_cashflow_sum_usd) ? fmtUsd(strategy.commission_cashflow_sum_usd) : "Not recorded"],
      ["Source export", strategy.source_file || "Not recorded"],
      ["Run identity / version", "Not established for this historical result"]
    ] : [["Record", "Unavailable in the current Library"]];
    list.replaceChildren();
    rows.forEach(([label, value]) => {
      const pair = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = label; dd.textContent = value; pair.append(dt, dd); list.append(pair);
    });
  }
  /* Results tab is the Strategy page's own showcase grid, filled for this build. */
  function renderSrRunMetrics(strategy) {
    const list = $("#sr-run-metrics"), note = $("#sr-run-metrics-note"), scope = $("#sr-rtab-results-scope");
    if (!list) return;
    if (!strategy) {
      list.replaceChildren(detailMetricCell("Record unavailable", "—"));
      if (note) note.textContent = "The Library record this card references is missing. Nothing is estimated.";
      if (scope) scope.textContent = "";
      return;
    }
    list.replaceChildren(...detailMetricRows(strategy, true).map(([label, value, tone]) => detailMetricCell(label, value, tone)));
    if (scope) scope.textContent = (strategy.first_date && strategy.last_date ? strategy.first_date + " → " + strategy.last_date + " · " : "") + "Recorded research results, not live trading.";
    if (note) note.textContent = "Daily net P&L aggregates from the recorded report. “Source events” counts exported events; “closed trade / exit rows” counts exit rows, not round-trip trades. Commission and positive active months are recorded for the full report.";
  }
  function renderSrOptimize(entry) {
    const body = $("#sr-opt-params");
    if (!body) return;
    const strategy = researchStrategy(entry.strategyKey);
    const profile = srProfileCache.get(entry.strategyKey) || null;
    const dataset = $("#sr-opt-dataset");
    if (dataset) dataset.value = strategy && strategy.first_date && strategy.last_date ? strategy.first_date + " \u2192 " + strategy.last_date + " \u00b7 " + (strategy.instrument || "instrument unavailable") : "Recorded dataset unavailable";
    const settings = strategy?.quality?.settings || null;
    const symbol = $("#sr-opt-symbol");
    if (symbol) symbol.value = (settings && settings.report_symbol) || strategy?.instrument || "Not recorded";
    const period = $("#sr-opt-period");
    if (period) period.value = (settings && settings.report_period) || (strategy && strategy.first_date && strategy.last_date ? strategy.first_date + " \u2192 " + strategy.last_date : "Not recorded");
    const timezone = $("#sr-opt-timezone");
    if (timezone) timezone.value = strategy?.quality?.timezone || "Not established";
    body.replaceChildren();
    if (!profile) {
      const row = document.createElement("tr");
      row.innerHTML = "<td colspan='5' class='sr-opt-placeholder'>Recorded parameters are unavailable, so no range is assumed.</td>";
      body.append(row);
      srProfile(entry.strategyKey).then(loaded => { if (loaded && researchCase()?.id === entry.id) renderSrOptimize(entry); });
      return;
    }
    profile.parameters.forEach(parameter => {
      const value = String(parameter.value);
      const tr = document.createElement("tr");
      tr.innerHTML = "<th scope='row'>" + esc(parameter.name) + "</th><td class='sr-opt-recorded'>" + esc(value) + "</td>" +
        "<td><input class='input' aria-label='" + esc(parameter.name) + " minimum' placeholder='" + esc(value) + "' maxlength='24'></td>" +
        "<td><input class='input' aria-label='" + esc(parameter.name) + " maximum' placeholder='" + esc(value) + "' maxlength='24'></td>" +
        "<td><input class='input' aria-label='" + esc(parameter.name) + " step' placeholder='\u2014' maxlength='24'></td>";
      body.append(tr);
    });
  }
  /* ---- project AI: sessions and conversation inside the workspace ---- */
  function srAiSessions() {
    srLoadStores();
    const entry = researchCase();
    if (!entry) return [];
    return chatSessions.filter(session => session.researchCaseId === entry.id).sort((a, b) => b.updatedAt - a.updatedAt);
  }
  function srAiActive() {
    const sessions = srAiSessions();
    return sessions.find(session => session.id === activeChatId) || sessions[0] || null;
  }
  function srAiNew() {
    const entry = researchCase(), result = researchResult();
    if (!entry || !result) return null;
    const session = { id: chatId(), title: entry.title, messages: [], updatedAt: Date.now(), researchCaseId: entry.id, strategyKey: result.strategyKey, resultId: result.id };
    chatSessions.unshift(session); activeChatId = session.id; chatHistory = session.messages;
    if (!persistChatSessions()) {
      chatSessions = chatSessions.filter(item => item.id !== session.id);
      activeChatId = null; chatHistory = [];
      srStatus("Could not save an AI session in this browser. Free browser storage and retry.");
      return null;
    }
    return session;
  }
  function renderSrAi() {
    const list = $("#sr-ai-sessions");
    if (!list) return;
    const sessions = srAiSessions(), active = srAiActive(), entry = researchCase();
    list.replaceChildren();
    sessions.forEach(session => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sr-ai-session";
      button.setAttribute("aria-current", active && active.id === session.id ? "true" : "false");
      button.innerHTML = "<span class='sr-ai-session-title'>" + esc(session.title || "Session") + "</span>" +
        "<span class='sr-ai-session-meta'>" + esc(chatTimeLabel(session.updatedAt)) + " \u00b7 " + session.messages.length + " message" + (session.messages.length === 1 ? "" : "s") + "</span>";
      button.addEventListener("click", () => {
        if (chatBusy) return;
        activeChatId = session.id; chatHistory = session.messages;
        persistChatSessions(); renderSrAi(); $("#sr-ai-input")?.focus({ preventScroll: true });
      });
      list.append(button);
    });
    const empty = $("#sr-ai-sessions-empty");
    if (empty) empty.hidden = sessions.length > 0;
    const title = $("#sr-ai-title");
    if (title) title.textContent = active ? active.title : "No session selected";
    const thread = $("#sr-ai-thread");
    if (thread) {
      thread.replaceChildren();
      if (active) {
        active.messages.forEach(message => appendChatMessage(message, thread));
        thread.scrollTop = thread.scrollHeight;
      } else {
        const note = document.createElement("p");
        note.className = "sr-ai-empty";
        note.textContent = entry ? "Start a session to review this project with the advisory model. Nothing is run and no result is invented." : "Open a project to start a session.";
        thread.append(note);
      }
    }
    const model = $("#sr-ai-model"), source = $("#ai-model");
    if (model && source) {
      const options = [...source.options].filter(option => option.value && !option.disabled).map(option => new Option(option.textContent, option.value));
      const current = model.value;
      if (options.length) {
        model.replaceChildren(...options);
        model.disabled = false;
        if ([...model.options].some(option => option.value === current)) model.value = current;
      } else {
        model.replaceChildren(new Option("Not connected", ""));
        model.disabled = true;
      }
    }
    const input = $("#sr-ai-input"), send = $("#sr-ai-send");
    if (input) input.disabled = chatBusy;
    if (send) send.disabled = chatBusy || !model || model.disabled;
    const status = $("#sr-ai-status");
    if (status && !chatBusy) {
      status.textContent = model && !model.disabled
        ? "Advisory review only. No backtests, no invented results."
        : "The advisory model is not connected here, so no message can be sent. Nothing is simulated.";
    }
  }
  async function srAiSend() {
    const input = $("#sr-ai-input"), thread = $("#sr-ai-thread"), entry = researchCase(), result = researchResult();
    if (!input || !thread || !entry || !result || chatBusy) return;
    const text = input.value.trim();
    if (!text) return;
    const modelSelect = $("#sr-ai-model");
    const model = modelSelect && !modelSelect.disabled ? modelSelect.value : "";
    let session = srAiActive();
    if (!session) { session = srAiNew(); if (!session) return; }
    activeChatId = session.id; chatHistory = session.messages;
    chatBusy = true; input.value = "";
    const status = $("#sr-ai-status"), label = BUILDER_MODELS.get(model) || "the advisory model";
    if (status) status.textContent = "Reviewing with " + label + "\u2026";
    input.disabled = true;
    const send = $("#sr-ai-send"); if (send) send.disabled = true;
    chatAdd("user", text, thread);
    const pending = chatAdd("assistant", "Reviewing with " + label + "\u2026", thread);
    try {
      if (!model || !BUILDER_MODELS.has(model)) throw new Error("no allowlisted model is connected");
      const response = await fetch(AI_ENDPOINT + "/api/ai/thesis", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, hypothesis: researchChatPrompt(session, text), regime: text })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "HTTP " + response.status);
      const replyText = body.text + (body.truncated ? "\n\n[reply truncated by the model's output budget]" : "");
      renderChatBody(pending, { role: "assistant", text: replyText });
      thread.scrollTop = thread.scrollHeight;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = replyText; saveChatHistory(); }
      if (status) status.textContent = "Advisory review only. No backtests, no invented results.";
    } catch (error) {
      const message = "AI evaluation failed: " + error.message + ".";
      pending.textContent = message;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = message; saveChatHistory(); }
      if (status) status.textContent = message;
    } finally {
      chatBusy = false; input.disabled = false;
      if (send) send.disabled = false;
      renderSrAi(); renderChatHistory();
      input.focus({ preventScroll: true });
    }
  }
  function srAiStart() {
    const entry = researchCase(), result = researchResult();
    if (!entry || !result || chatBusy) return;
    let session = srAiSessions()[0] || null;
    if (!session) session = srAiNew();
    if (!session) return;
    activeChatId = session.id; chatHistory = session.messages;
    srSetTab("ai");
    renderSrAi(); renderChatHistory();
    $("#sr-ai-input")?.focus({ preventScroll: true });
  }
  function renderSrSessions() { renderSrAi(); }

  /* ---- events ---- */
  $("#research-index-search")?.addEventListener("input", renderResearchIndex);
  $("#research-index-platform")?.addEventListener("change", renderResearchIndex);
  $("#research-index-sort")?.addEventListener("change", event => {
    researchIndexSort = listSortMode(researchSortModes, event.target.value, "name-asc");
    const count = reorderListNodes($("#research-index-grid"), researchSortModes[researchIndexSort]);
    markListSortHead($("#research-index-grid"), researchSortModes[researchIndexSort]);
    announceListSort(event.target, $("#research-index-status"), count, "research strategies");
  });
  $$("[data-sr-view-btn]").forEach(button => button.addEventListener("click", () => setSrIndexView(button.dataset.srViewBtn)));
  $("#sr-back")?.addEventListener("click", () => {
    if (researchDirty && !confirm("Discard the unsaved project changes?")) return;
    researchDirty = false;
    researchCaseId = null; researchResultId = null; srEditing = false;
    fillResearchDraft();
    renderResearch();
    $("#sr-index-heading")?.focus({ preventScroll: true });
  });
  $("#sr-delete")?.addEventListener("click", () => {
    const entry = researchCase();
    if (!entry) return;
    if (!confirm("Delete this implementation project? Files, folders and parameter overrides for it are removed from this browser. The research card and Library record stay.")) return;
    const remaining = researchCases.filter(item => item.id !== entry.id);
    if (!saveResearchCases(remaining, null)) return;
    srLoadStores();
    const tree = { ...srTreeStore }; delete tree[entry.id]; srWriteStore(SR_TREE_KEY, tree); srTreeStore = tree;
    const params = { ...srParamsStore }; delete params[entry.id]; srWriteStore(SR_PARAMS_KEY, params); srParamsStore = params;
    researchCaseId = null; researchResultId = null; srFileRef = "readme"; srEditing = false;
    fillResearchDraft();
    renderResearch();
    renderChatHistory();
    srStatus("Implementation project deleted. The research card remains; reopen it to start again.");
  });
  $("#sr-remove")?.addEventListener("click", () => {
    const entry = researchCase();
    const strategy = entry && researchStrategy(entry.strategyKey);
    if (!strategy) return;
    srRemoveStrategy(strategy.name);
  });
  $("#sr-empty-add")?.addEventListener("click", () => { renderResearchPicker(); $("#research-picker").showModal(); });
  $("#sr-impl-close")?.addEventListener("click", () => $("#sr-impl").close());
  $("#sr-impl")?.addEventListener("click", event => { if (event.target === $("#sr-impl")) $("#sr-impl").close(); });
  $("#sr-upload")?.addEventListener("click", () => $("#sr-upload-input")?.click());
  $("#sr-upload-input")?.addEventListener("change", async event => {
    const entry = researchCase();
    const input = event.target;
    const files = Array.from(input.files || []);
    input.value = "";
    if (!entry || !files.length) return;
    const nodes = srNodes(entry.id).slice();
    let added = 0, skipped = 0;
    for (const file of files) {
      if (nodes.length >= SR_MAX_NODES || file.size > SR_MAX_UPLOAD_BYTES) { skipped++; continue; }
      const name = srSafeName(file.name);
      if (!name) { skipped++; continue; }
      let text = "";
      try { text = await file.text(); } catch { skipped++; continue; }
      if (!text || /[\u0000-\u0008\u000e-\u001f]/.test(text)) { skipped++; continue; }
      nodes.push({ id: chatId(), parentId: null, type: "file", name, text: text.slice(0, SR_MAX_FILE_CHARS), origin: "upload", updatedAt: Date.now() });
      added++;
    }
    if (added && !srWriteNodes(entry.id, nodes)) return;
    renderSrFiles(entry);
    if (added) srFileRef = nodes[nodes.length - 1].id;
    renderSrFiles(entry);
    srStatus(added + " file" + (added === 1 ? "" : "s") + " added" + (skipped ? " · " + skipped + " skipped (binary, empty or over the limit)" : "") + ". Stored in this browser.");
  });
  function srOpenNodeForm(type) {
    const form = $("#sr-node-form");
    if (!form) return;
    srPendingType = type;
    form.hidden = false;
    $("#sr-node-label").textContent = type === "folder" ? "Folder name" : "File name";
    $("#sr-node-name").value = "";
    $("#sr-node-name").focus();
  }
  $("#sr-new-file")?.addEventListener("click", () => srOpenNodeForm("file"));
  $("#sr-new-folder")?.addEventListener("click", () => srOpenNodeForm("folder"));
  $("#sr-node-cancel")?.addEventListener("click", () => { const form = $("#sr-node-form"); if (form) form.hidden = true; });
  $("#sr-node-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const entry = researchCase();
    if (!entry) return;
    const name = srSafeName($("#sr-node-name").value);
    if (!name) { srStatus("A file or folder needs a name."); return; }
    const nodes = srNodes(entry.id);
    if (nodes.some(node => node.parentId === null && node.name.toLowerCase() === name.toLowerCase())) { srStatus("That name already exists at the top level."); return; }
    const node = { id: chatId(), parentId: null, type: srPendingType, name, text: srPendingType === "file" ? "" : "", origin: "local", updatedAt: Date.now() };
    if (!srWriteNodes(entry.id, [...nodes, node])) return;
    $("#sr-node-form").hidden = true;
    if (srPendingType === "file") { srFileRef = node.id; srEditing = true; }
    renderSrFiles(entry);
    srStatus((srPendingType === "file" ? "File" : "Folder") + " created in this browser. Nothing was published.");
  });
  $("#sr-configure")?.addEventListener("click", event => {
    const pane = $("#sr-config-pane"), button = event.currentTarget;
    if (!pane) return;
    const open = pane.classList.contains("is-closed");
    pane.classList.toggle("is-closed", !open);
    button.setAttribute("aria-expanded", String(open));
    if (open) { const entry = researchCase(); if (entry) renderSrPreset(entry); }
  });
  const srCloseConfig = () => {
    const pane = $("#sr-config-pane"), button = $("#sr-configure");
    if (!pane) return;
    pane.classList.add("is-closed");
    if (button) button.setAttribute("aria-expanded", "false");
  };
  $("#sr-config-close")?.addEventListener("click", srCloseConfig);
  document.addEventListener("keydown", event => { if (event.key === "Escape" && $("#sr-config-pane")?.classList.contains("is-closed") === false) srCloseConfig(); });
  $("#sr-preset-reset")?.addEventListener("click", () => {
    const entry = researchCase();
    if (!entry) return;
    if (!srWriteParams(entry.id, {})) return;
    renderSrPreset(entry);
    srStatus("Local configuration cleared. The recorded showcase preset applies.");
  });
  $("#sr-portfolio")?.addEventListener("click", event => {
    event.preventDefault();
    setSection("portfolio");
    history.pushState(null, "", "#portfolio");
  });
  $$("#research .sr-rtabs [role='tab']").forEach(button => {
    button.addEventListener("click", () => srSetResultTab(button.dataset.srRtab));
    button.addEventListener("keydown", event => {
      const index = SR_RTABS.indexOf(button.dataset.srRtab);
      let next = null;
      if (event.key === "ArrowRight") next = SR_RTABS[(index + 1) % SR_RTABS.length];
      else if (event.key === "ArrowLeft") next = SR_RTABS[(index - 1 + SR_RTABS.length) % SR_RTABS.length];
      else if (event.key === "Home") next = SR_RTABS[0];
      else if (event.key === "End") next = SR_RTABS[SR_RTABS.length - 1];
      if (!next) return;
      event.preventDefault();
      srSetResultTab(next, true);
    });
  });
  $("#sr-doc-back")?.addEventListener("click", () => {
    srDocOpen = false;
    const currentCase = researchCase();
    if (currentCase) renderSrFiles(currentCase);
    const back = $("#sr-doc-back"); if (back) back.hidden = true;
  });
  document.querySelectorAll("#research .sr-tablist [role='tab']").forEach(button => {
    button.addEventListener("click", () => srSetTab(button.dataset.srTab));
    button.addEventListener("keydown", event => {
      const index = SR_TABS.indexOf(button.dataset.srTab);
      let next = null;
      if (event.key === "ArrowRight") next = SR_TABS[(index + 1) % SR_TABS.length];
      else if (event.key === "ArrowLeft") next = SR_TABS[(index - 1 + SR_TABS.length) % SR_TABS.length];
      else if (event.key === "Home") next = SR_TABS[0];
      else if (event.key === "End") next = SR_TABS[SR_TABS.length - 1];
      if (!next) return;
      event.preventDefault();
      srSetTab(next, true);
    });
  });
  $("#research-trades-prev").addEventListener("click", () => { researchTradePage--; renderResearchEvidence(); });
  $("#research-trades-next").addEventListener("click", () => { researchTradePage++; renderResearchEvidence(); });
  $("#research-retry").addEventListener("click", () => { strategyTradesPromise = null; renderResearchEvidence(); });
  $("#research-library").addEventListener("click", () => {
    const result = researchResult(), strategy = result && researchStrategy(result.strategyKey); if (!strategy) return;
    history.pushState({ edgeosLibraryDetail: { platform: strategy.platform, name: strategy.name, fromList: true } }, "", "#detail");
    restoreLibraryDetail({ platform: strategy.platform, name: strategy.name });
  });
  
  $("#sr-ai-new")?.addEventListener("click", () => {
    if (!srAiNew()) return;
    renderSrAi(); renderChatHistory();
    $("#sr-ai-input")?.focus({ preventScroll: true });
  });
  $("#sr-ai-form")?.addEventListener("submit", event => { event.preventDefault(); srAiSend(); });
  $("#sr-ai-input")?.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); srAiSend(); }
  });

  /* Builder — advisory chat through the hosted Worker, with no engine or trade actions. */
  let chatHistory = [], chatBusy = false;
  const BUILDER_MODELS = new Map([
    ["gpt-6-luna", "GPT Luna"], ["deepseek-v4-1-flash-1017", "DeepSeek V4.1 Flash"], ["gemini-3-8-flash", "Gemini 3.8 Flash"]
  ]);

  const CHAT_STORE_KEY = "edgeos:builder:chats:v1";
  const CHAT_ACTIVE_KEY = "edgeos:builder:active";
  const CHAT_LEGACY_HISTORY_KEY = "edgeos:builder:chat:history";
  const CHAT_LEGACY_TITLE_KEY = "edgeos:builder:chat:title";
  const CHAT_MAX_SESSIONS = 30;
  const CHAT_MAX_MESSAGES = 80;
  let chatSessions = [], activeChatId = null, chatLoaded = false;

  function chatId() {
    try { if (crypto?.randomUUID) return crypto.randomUUID(); } catch {}
    return "chat-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }
  function normalizeChatMessages(messages) {
    return (Array.isArray(messages) ? messages : [])
      .filter((msg) => msg && (msg.role === "user" || msg.role === "assistant") && typeof msg.text === "string")
      .slice(-CHAT_MAX_MESSAGES)
      .map((msg) => ({ role: msg.role, text: msg.text }));
  }
  function normalizeChatSessions(sessions) {
    return (Array.isArray(sessions) ? sessions : [])
      .filter((session) => session && typeof session.id === "string" && Array.isArray(session.messages))
      .map((session) => ({
        id: session.id,
        title: String(session.title || "Strategy Review").slice(0, 80),
        messages: normalizeChatMessages(session.messages),
        updatedAt: Number(session.updatedAt) || Date.now(),
        ...(typeof session.researchCaseId === "string" && /^(NT8|MT5)::.+$/.test(session.strategyKey || "") ? { researchCaseId: session.researchCaseId, strategyKey: session.strategyKey, resultId: typeof session.resultId === "string" ? session.resultId : null } : {})
      }))
      .filter((session) => session.messages.length || session.researchCaseId)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, CHAT_MAX_SESSIONS);
  }
  function activeChatSession() {
    return chatSessions.find((session) => session.id === activeChatId) || null;
  }
  function persistChatSessions() {
    chatSessions.sort((a, b) => b.updatedAt - a.updatedAt);
    if (chatSessions.length > CHAT_MAX_SESSIONS) chatSessions.length = CHAT_MAX_SESSIONS;
    if (activeChatId && !chatSessions.some((session) => session.id === activeChatId)) activeChatId = null;
    try {
      localStorage.setItem(CHAT_STORE_KEY, JSON.stringify({ version: 1, sessions: chatSessions }));
      if (activeChatId) localStorage.setItem(CHAT_ACTIVE_KEY, activeChatId);
      else localStorage.removeItem(CHAT_ACTIVE_KEY);
      return true;
    } catch { aiNote("Could not save chat in this browser. Keep this tab open and make browser storage available.", "error"); return false; }
  }
  function syncChatContext() {
    const session = activeChatSession(), context = $("#chat-context"), link = $("#chat-context-link");
    context.hidden = !session?.researchCaseId;
    if (!session?.researchCaseId) { aiNote("Advisory review only. No backtests, no invented results."); return; }
    const entry = researchCases.find(item => item.id === session.researchCaseId);
    link.textContent = (entry?.title || "Saved case unavailable") + " · " + session.strategyKey.replace("::", " · ") + " · recorded result";
    aiNote("Sending includes the saved case thesis/check, public result metadata and recorded source statistics for this exact selection. No account data or source files are sent automatically.");
    link.onclick = event => {
      event.preventDefault(); if (!entry) return;
      if (researchDirty && researchCaseId !== entry.id && !confirm("Discard the unsaved case draft?")) return;
      researchCaseId = entry.id; researchResultId = session.resultId; researchTradePage = 0;
      if (!researchDirty) fillResearchDraft();
      setSection("research"); history.pushState(null, "", "#research");
    };
  }
  function saveChatHistory() {
    const session = activeChatSession();
    if (session) {
      session.messages = normalizeChatMessages(chatHistory);
      chatHistory = session.messages;
      session.updatedAt = Date.now();
    }
    persistChatSessions();
    renderChatHistory();
  }
  function chatTimeLabel(updatedAt) {
    const then = new Date(Number(updatedAt) || 0);
    if (!Number.isFinite(then.getTime())) return "";
    const now = new Date();
    const sameDay = then.toDateString() === now.toDateString();
    if (sameDay) return "Today";
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (then.toDateString() === yesterday.toDateString()) return "Yesterday";
    return then.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  function renderChatHistory() {
    const list = $("#chat-history-list");
    const empty = $("#chat-history-empty");
    if (!list) return;
    list.replaceChildren();
    const filter = $("#chat-history-filter"), chosen = filter.value;
    filter.replaceChildren(new Option("All conversations", "all"), new Option("General conversations", "general"), ...[...new Set(chatSessions.map(session => session.strategyKey).filter(Boolean))].sort().map(key => new Option(key.replace("::", " · "), key)));
    filter.value = [...filter.options].some(option => option.value === chosen) ? chosen : "all";
    const query = $("#chat-history-search").value.trim().toLowerCase();
    const sessions = [...chatSessions].sort((a, b) => b.updatedAt - a.updatedAt).filter(session => {
      const entry = researchCases.find(item => item.id === session.researchCaseId);
      return (filter.value === "all" || (filter.value === "general" ? !session.strategyKey : session.strategyKey === filter.value)) && [session.title, session.strategyKey, entry?.title].filter(Boolean).join(" ").toLowerCase().includes(query);
    });
    sessions.forEach((session) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat-history-item";
      button.dataset.chatId = session.id;
      button.setAttribute("aria-current", session.id === activeChatId ? "true" : "false");
      button.disabled = chatBusy;
      button.title = session.title;
      const title = document.createElement("span");
      title.className = "chat-history-title";
      title.textContent = session.title;
      const when = document.createElement("span");
      when.className = "chat-history-when";
      when.textContent = chatTimeLabel(session.updatedAt);
      button.append(title, when);
      if (session.strategyKey) {
        const association = document.createElement("span"); association.className = "small muted-label";
        const entry = researchCases.find(item => item.id === session.researchCaseId);
        association.textContent = (entry?.title || "Saved case") + " · " + session.strategyKey.replace("::", " · "); button.append(association);
      }
      button.addEventListener("click", () => openChatSession(session.id));
      list.appendChild(button);
    });
    if (empty) { empty.hidden = sessions.length > 0; empty.textContent = chatSessions.length ? "No conversations match this search and strategy context." : "No saved chats yet. Your first review will appear here."; }
  }
  $("#chat-history-search").addEventListener("input", renderChatHistory);
  $("#chat-history-filter").addEventListener("change", renderChatHistory);
  function setChatStarted(started) {
    $("#chat").classList.toggle("started", started);
    const head = $("#chat-head");
    if (head) head.hidden = !started;
  }
  // A deliberately small Markdown subset. Every untrusted character enters via
  // textContent/text nodes; no HTML parser, dependency or unsafe sink is used.
  function renderChatBody(body, message) {
    const text = String(message.text || "");
    body.replaceChildren();
    if (message.role !== "assistant" || text.length > 64000) { body.textContent = text; return; }
    function inline(parent, value, depth = 0) {
      if (depth > 3) { parent.append(document.createTextNode(value)); return; }
      // Exclude nested delimiters and bound each token. An unmatched '[' must
      // not retry the entire remaining reply at every character.
      const tokens = /(`[^`\n]{1,2048}`|\*\*[^*\n]{1,2048}\*\*|\*[^*\n]{1,2048}\*|\[[^\][\n]{1,2048}\]\([^\s)()]{1,2048}\))/g;
      let last = 0, match;
      while ((match = tokens.exec(value))) {
        parent.append(document.createTextNode(value.slice(last, match.index)));
        const token = match[0];
        let node;
        if (token[0] === "`") { node = document.createElement("code"); node.textContent = token.slice(1, -1); }
        else if (token.startsWith("**")) { node = document.createElement("strong"); inline(node, token.slice(2, -2), depth + 1); }
        else if (token[0] === "*") { node = document.createElement("em"); inline(node, token.slice(1, -1), depth + 1); }
        else {
          const split = token.indexOf("]("), href = token.slice(split + 2, -1);
          let safe = false;
          try { safe = /^(https?:|mailto:)/i.test(href) && ["http:", "https:", "mailto:"].includes(new URL(href).protocol); } catch {}
          if (safe) {
            node = document.createElement("a"); node.href = href; node.rel = "noopener noreferrer";
            inline(node, token.slice(1, split), depth + 1);
          } else { node = document.createTextNode(token); }
        }
        parent.append(node); last = tokens.lastIndex;
      }
      parent.append(document.createTextNode(value.slice(last)));
    }
    try {
      const fragment = document.createDocumentFragment(), lines = text.replace(/\r\n?/g, "\n").split("\n");
      const startsBlock = line => /^(?:\s*```|#{1,4}\s|\s*[-*+]\s|\s*\d+\.\s|>\s?)/.test(line);
      for (let i = 0; i < lines.length;) {
        const line = lines[i];
        if (!line.trim()) { i++; continue; }
        if (/^\s*```/.test(line)) {
          const pre = document.createElement("pre"), code = document.createElement("code"), contents = [];
          i++;
          while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) contents.push(lines[i++]);
          if (i < lines.length) i++;
          code.textContent = contents.join("\n"); pre.append(code); fragment.append(pre); continue;
        }
        const heading = line.match(/^(#{1,4})\s+(.+)$/);
        if (heading) { const node = document.createElement("h" + Math.max(2, heading[1].length)); inline(node, heading[2]); fragment.append(node); i++; continue; }
        const list = line.match(/^\s*(?:([-*+])|(\d+)\.)\s+(.+)$/);
        if (list) {
          const node = document.createElement(list[2] ? "ol" : "ul"), ordered = !!list[2];
          if (ordered && Number(list[2]) > 0) node.start = Number(list[2]);
          while (i < lines.length) {
            const item = lines[i].match(/^\s*(?:([-*+])|(\d+)\.)\s+(.+)$/);
            if (!item || !!item[2] !== ordered) break;
            const li = document.createElement("li"); inline(li, item[3]); node.append(li); i++;
          }
          fragment.append(node); continue;
        }
        const quote = line.startsWith(">");
        const node = document.createElement(quote ? "blockquote" : "p"), contents = [];
        do { contents.push(quote ? lines[i].replace(/^>\s?/, "") : lines[i]); i++; }
        while (i < lines.length && lines[i].trim() && (quote ? lines[i].startsWith(">") : !startsBlock(lines[i])));
        inline(node, contents.join("\n")); fragment.append(node);
      }
      body.append(fragment);
    } catch { body.textContent = text; }
  }
  function appendChatMessage(message, target) {
    const thread = target || $("#ai-thread");
    if (!thread) return null;
    const row = document.createElement("div");
    row.className = "chat-msg " + message.role;
    const role = document.createElement("span");
    role.className = "chat-role";
    role.textContent = message.role === "assistant" ? "Advisory" : "You";
    const body = document.createElement("div");
    body.className = "chat-body";
    renderChatBody(body, message);
    row.append(role, body);
    thread.appendChild(row);
    thread.scrollTop = thread.scrollHeight;
    return body;
  }
  function renderChatMessages(messages, target) {
    const thread = target || $("#ai-thread");
    if (!thread) return;
    thread.replaceChildren();
    messages.forEach(message => appendChatMessage(message, thread));
    thread.scrollTop = thread.scrollHeight;
  }
  function openChatSession(id) {
    if (chatBusy) return;
    const session = chatSessions.find((entry) => entry.id === id);
    if (!session) return;
    activeChatId = session.id;
    chatHistory = session.messages;
    persistChatSessions();
    renderChatMessages(chatHistory);
    setChatStarted(chatHistory.length > 0);
    if ($("#chat-title")) $("#chat-title").textContent = session.title || "Strategy Review";
    renderChatHistory();
    syncChatContext();
    closeChatHistory();
    $("#ai-input")?.focus({ preventScroll: true });
  }
  function loadChatHistory() {
    if (chatLoaded) { renderChatHistory(); return; }
    chatLoaded = true;
    try {
      const stored = JSON.parse(localStorage.getItem(CHAT_STORE_KEY) || "null");
      if (stored && Array.isArray(stored.sessions)) chatSessions = normalizeChatSessions(stored.sessions);
      if (!chatSessions.length) {
        const legacy = JSON.parse(localStorage.getItem(CHAT_LEGACY_HISTORY_KEY) || "null");
        if (Array.isArray(legacy) && legacy.length) {
          const firstUser = legacy.find((msg) => msg && msg.role === "user" && msg.text);
          chatSessions = normalizeChatSessions([{
            id: chatId(),
            title: localStorage.getItem(CHAT_LEGACY_TITLE_KEY) || (firstUser ? generateChatTitle(firstUser.text) : "Strategy Review"),
            messages: legacy,
            updatedAt: Date.now()
          }]);
          activeChatId = chatSessions[0]?.id || null;
          if (persistChatSessions()) {
            localStorage.removeItem(CHAT_LEGACY_HISTORY_KEY);
            localStorage.removeItem(CHAT_LEGACY_TITLE_KEY);
          }
        }
      }
      activeChatId = localStorage.getItem(CHAT_ACTIVE_KEY) || activeChatId;
      if (!chatSessions.some((session) => session.id === activeChatId)) activeChatId = null;
      const session = activeChatSession();
      if (session && session.messages.length) {
        chatHistory = session.messages;
        renderChatMessages(chatHistory);
        setChatStarted(true);
        if ($("#chat-title")) $("#chat-title").textContent = session.title || "Strategy Review";
      } else {
        chatHistory = [];
        setChatStarted(false);
      }
      loadResearchCases();
      syncChatContext();
      renderChatHistory();
    } catch {
      chatSessions = [];
      activeChatId = null;
      chatHistory = [];
      setChatStarted(false);
      renderChatHistory();
    }
  }
  function generateChatTitle(userText) {
    const clean = userText.replace(/[^\w\s]/g, "").trim();
    const words = clean.split(/\s+/).slice(0, 4).join(" ");
    if (!words) return "Strategy Review";
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  function fitChatInput() {
    const input = $("#ai-input");
    if (!input) return;
    input.style.height = "21px";
    const limit = Math.max(21, Math.round(innerHeight * 0.3));
    input.style.height = Math.min(Math.max(input.scrollHeight, 21), limit) + "px";
  }
  $("#ai-input")?.addEventListener("input", fitChatInput);
  const chatComposer = $("#chat-dock");
  const chatLayout = $("#chat");
  function syncChatComposerHeight() {
    if (!chatComposer || !chatLayout) return;
    const thread = $("#ai-thread");
    if (thread) chatLayout.style.setProperty("--chat-native-gutter", Math.max(0, thread.offsetWidth - thread.clientWidth) + "px");
    const height = Math.ceil(chatComposer.getBoundingClientRect().height);
    if (height > 0) chatLayout.style.setProperty("--chat-composer-height", height + "px");
  }
  if (chatComposer && chatLayout) {
    const observer = new ResizeObserver(syncChatComposerHeight);
    observer.observe(chatComposer);
    if ($("#ai-thread")) observer.observe($("#ai-thread"));
    addEventListener("resize", syncChatComposerHeight);
    syncChatComposerHeight();
  }
  $("#ai-input")?.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!event.repeat && !$("#ai-run-btn").disabled) $("#ai-form").requestSubmit();
  });
  const chatHistoryDialog = $("#chat-history-dialog");
  function openChatHistory() {
    if (chatHistoryDialog.open) return;
    chatHistoryDialog.append($("#chat-side"));
    $("#chat-shell").classList.add("history-open");
    $("#chat-history-toggle").setAttribute("aria-expanded", "true");
    chatHistoryDialog.showModal();
    $("#chat-history-search").focus({ preventScroll: true });
  }
  function restoreChatHistory(restoreFocus) {
    const side = $("#chat-side"), shell = $("#chat-shell");
    shell.insertBefore(side, $("#chat-side-backdrop"));
    shell.classList.remove("history-open");
    $("#chat-history-toggle").setAttribute("aria-expanded", "false");
  }
  function closeChatHistory(restoreFocus = true) {
    if (!chatHistoryDialog.open) return;
    chatHistoryDialog.close();
    restoreChatHistory(restoreFocus);
  }
  chatHistoryDialog.addEventListener("close", () => {
    if (chatHistoryDialog.open) return;
    restoreChatHistory(false);
  });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    // Legacy Chromium consumes Escape in an empty search input without canceling
    // its dialog. Keep nonempty-search clearing native; close only the empty case.
    chatHistoryDialog.addEventListener("keydown", event => {
      if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing && event.target === $("#chat-history-search") && event.target.value === "") {
        event.preventDefault();
        closeChatHistory();
      }
    });
    const outside = event => { const box = chatHistoryDialog.getBoundingClientRect(); return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom; };
    let pressedOutside = false;
    chatHistoryDialog.addEventListener("pointerdown", event => { pressedOutside = outside(event); });
    chatHistoryDialog.addEventListener("pointerup", event => { if (pressedOutside && outside(event)) closeChatHistory(); pressedOutside = false; });
  }
  $("#chat-history-toggle").addEventListener("click", openChatHistory);
  $("#chat-history-close").addEventListener("click", () => closeChatHistory());
  function startNewChat() {
    if (chatBusy) return;
    activeChatId = null;
    chatHistory = [];
    persistChatSessions();
    const thread = $("#ai-thread");
    if (thread) thread.replaceChildren();
    setChatStarted(false);
    if ($("#chat-title")) $("#chat-title").textContent = "Strategy Review";
    updateChatGreeting(true);
    $("#ai-input").value = "";
    fitChatInput();
    renderChatHistory();
    syncChatContext();
    closeChatHistory();
    $("#ai-input")?.focus({ preventScroll: true });
  }
  $("#chat-new-btn")?.addEventListener("click", startNewChat);
  $("#chat-new-mobile")?.addEventListener("click", startNewChat);
  function aiNote(text, kind) {
    const note = $("#ai-note");
    if (note) { note.textContent = text; note.title = text; note.dataset.kind = kind || "advisory"; }
  }
  function aiStatus(text, ok) {
    const pill = $("#ai-status");
    if (pill) {
      pill.textContent = text;
      pill.className = "pill " + (ok ? "pos" : "neu");
    }
  }
  function researchChatPrompt(session, userText) {
    if (!session?.researchCaseId) return userText;
    const entry = researchCases.find(item => item.id === session.researchCaseId), strategy = researchStrategy(session.strategyKey);
    const fields = [
      ["Case", entry?.title || "Saved case unavailable"], ["Thesis", entry?.thesis || "Unavailable"], ["Falsification/check", entry?.criterion || "Unavailable"],
      ["Exact recorded selection", session.strategyKey], ["Result reference", session.resultId || "Unavailable"],
      ["Instrument", strategy?.instrument || "Unavailable"], ["Recorded coverage", strategy?.first_date && strategy?.last_date ? strategy.first_date + " to " + strategy.last_date : "Unavailable"],
      ["Source record", strategy?.source_file || "Unavailable"], ["P&L/cost basis", strategy?.quality?.profit_semantics || "Unavailable"], ["Time basis", strategy?.quality?.timezone || "As exported; timezone not established"],
      ["Recorded source net P&L (USD-labelled)", Number.isFinite(strategy?.total_net_pnl_usd) ? strategy.total_net_pnl_usd : "Unavailable"],
      ["Recorded source closed-trade count", Number.isFinite(strategy?.closed_trades) ? strategy.closed_trades : "Unavailable"],
      ["Recorded source max drawdown (USD-labelled; source sampling)", Number.isFinite(strategy?.max_drawdown_usd) ? strategy.max_drawdown_usd : "Unavailable"],
      ["Recorded daily profit factor (not trade PF)", Number.isFinite(strategy?.daily_profit_factor) ? strategy.daily_profit_factor : "Unavailable"],
      ["Identity limit", "Historical recorded result; immutable engine/source-version mapping not established. Source aggregates are not an independent validation, benchmark or prop verdict."]
    ];
    return "User request:\n" + userText + "\n\nResearch context (saved case and allowlisted public result metadata; no account data, private source or copied ledgers):\n" + fields.map(([name, value]) => name + ": " + value).join("\n");
  }
  function ensureChatSession() {
    const existing = activeChatSession();
    if (existing) {
      chatHistory = existing.messages;
      return existing;
    }
    const session = { id: chatId(), title: "Strategy Review", messages: [], updatedAt: Date.now() };
    chatSessions.unshift(session);
    activeChatId = session.id;
    chatHistory = session.messages;
    persistChatSessions();
    return session;
  }
  function chatAdd(role, text, target) {
    const session = ensureChatSession();
    const firstUser = role === "user" && !chatHistory.some((msg) => msg.role === "user");
    chatHistory.push({ role, text });
    if (firstUser) session.title = generateChatTitle(text);
    if (chatHistory.length > CHAT_MAX_MESSAGES) chatHistory.splice(0, chatHistory.length - CHAT_MAX_MESSAGES);
    setChatStarted(true);
    if (firstUser && $("#chat-title")) $("#chat-title").textContent = session.title;
    saveChatHistory();
    const body = appendChatMessage({ role, text }, target);
    return body;
  }
  function chatSetInput(enabled) {
    $("#ai-input").disabled = !enabled;
    $("#ai-run-btn").disabled = !enabled;
  }
  async function aiConnect() {
    if (!AI_META) {
      aiStatus("Not connected", false);
      aiNote("AI service is not connected to this site.", "error");
      return;
    }
    try {
      const response = await fetch(AI_ENDPOINT + "/api/ai/models", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const { models } = await response.json();
      const listed = new Set(Array.isArray(models) ? models.map(model => model?.id) : []);
      const select = $("#ai-model");
      const options = [...BUILDER_MODELS].filter(([id]) => listed.has(id)).map(([id, name]) => new Option(name, id));
      if (!options.length) throw new Error("no allowlisted models available");
      select.replaceChildren(...options);
      select.disabled = false;
      chatSetInput(true);
      aiStatus("Connected", true);

    } catch (error) {
      aiStatus("Not connected", false);
      aiNote("AI service not connected: " + error.message + ".", "error");
    }
  }
  $("#ai-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = $("#ai-input").value.trim();
    const model = $("#ai-model").value;
    if (chatBusy || !text || !BUILDER_MODELS.has(model)) return;
    chatBusy = true;
    $("#chat-new-btn").disabled = true;
    $("#chat-new-mobile").disabled = true;
    renderChatHistory();
    chatAdd("user", text);
    $("#ai-input").value = "";
    fitChatInput();
    chatSetInput(false);
    const pending = chatAdd("assistant", "Reviewing with " + BUILDER_MODELS.get(model) + "…");
    try {
      const response = await fetch(AI_ENDPOINT + "/api/ai/thesis", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, hypothesis: researchChatPrompt(activeChatSession(), text), regime: text })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "HTTP " + response.status);
      const replyText = body.text + (body.truncated ? "\n\n[reply truncated by the model's output budget]" : "");
      aiStatus("Connected", true);
      aiNote("Advisory review only. No backtests, no invented results.");
      renderChatBody(pending, { role: "assistant", text: replyText });
      $("#ai-thread").scrollTop = $("#ai-thread").scrollHeight;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = replyText; saveChatHistory(); }
    } catch (error) {
      const errText = "AI evaluation failed: " + error.message + ".";
      aiStatus("Service error", false);
      aiNote("AI evaluation failed: " + error.message + ".", "error");
      pending.textContent = errText;
      if (chatHistory.length) { chatHistory[chatHistory.length - 1].text = errText; saveChatHistory(); }
    } finally {
      chatBusy = false;
      $("#chat-new-btn").disabled = false;
      $("#chat-new-mobile").disabled = false;
      renderChatHistory();
      chatSetInput(true);
      if (STATE.active === "builder") $("#ai-input").focus();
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
  window.addEventListener("popstate", (event) => {
    const state = event.state;
    const id = location.hash.replace("#", "") || "overview";
    if (id === "accounts") {
      if (STATE.active !== "accounts") setSection("accounts");
      if (accountPageLoad) {
        const entry = history.state;
        accountPageLoad.then(() => {
          if (STATE.active === "accounts" && history.state === entry && location.hash === "#accounts") restoreAccountEntry(state);
        });
      } else restoreAccountEntry(state);
      return;
    }
    if (state?.edgeosLibraryList && ["strategy-library", "library"].includes(id)) {
      restoreLibraryList(state.edgeosLibraryList);
      return;
    }
    const detailRoute = parseDetailHash(location.hash);
    if (detailRoute) {
      const routed = strategyForDetailRoute(detailRoute);
      if (routed) {
        STATE.detail = routed; STATE.detailTab = "results"; STATE.tradePage = 0;
        setSection("detail");
        return;
      }
      if (restoreLibraryDetail(state?.edgeosLibraryDetail)) return;
      setSection("strategy-library");
      return;
    }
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

    const iconCal = kpiIcon('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h6m-3-3v6"/>');
    const iconCheck = kpiIcon('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-5"/>');
    const iconDd = kpiIcon('<path d="m3 5 6 6 4-3 8 8m0-5v5h-5"/><path d="M3 21h18"/>');

    const kpis = [
      { label: "TOTAL P&L", value: fmtUsd(net), icon: KPI_WALLET, cls: clsSign(net) },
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

  let overviewPlotSource = [];
  function renderEquityCurve(hoverPt = null) {
    const scope = STATE.overviewStrategy ? [STATE.overviewStrategy] : portfolioStrategies();
    // Chart geometry changes during pinning, but the selected strategy members usually do not.
    // Keep the cache key stable until a member, order, or data revision actually changes.
    if (scope.length !== overviewPlotSource.length || scope.some((strategy, index) => strategy !== overviewPlotSource[index])) {
      overviewPlotSource = scope;
    }
    renderEquityChart($("#eq-canvas"), overviewPlotSource, STATE.timeRange, () => equityCurve(scope), hoverPt, STATE.overviewStrategy);
  }

  function overviewEquityCurve() {
    return equityCurve(STATE.overviewStrategy ? [STATE.overviewStrategy] : portfolioStrategies());
  }
  function updateOverviewSelection() {
    const strategy = STATE.overviewStrategy;
    const variant = strategyVariant(strategy);
    $("#overview-equity-title").textContent = strategy
      ? (variant ? variant.family + " · " + variant.label : strategy.name) + " · " + strategy.platform + " equity"
      : "Portfolio equity";
    updateRangeLabel();
  }
  function toggleOverviewStrategy(strategy) {
    if (STATE.overviewStrategy === strategy) strategy = null;
    STATE.overviewStrategy = strategy;
    $$("#monitor-cards .monitor-card").forEach(row => {
      const selected = !!strategy && row.dataset.strategy === strategy.platform + "::" + strategy.name;
      row.classList.toggle("selected", selected);
      row.querySelector("button").setAttribute("aria-pressed", String(selected));
    });
    updateOverviewSelection();
    renderKpis();
    renderEquityCurve();
  }

  function resetEquityReveal(canvas) {
    if (!canvas) return;
    if (canvas._equityRAF) cancelAnimationFrame(canvas._equityRAF);
    canvas._equityRAF = 0;
    canvas._equityFinish = null;
    if (canvas._equityReveal) canvas._equityReveal.running = false;
    canvas._equityAnimated = false;
  }

  function renderEquityChart(canvas, dataSource, selectedRange, getSeries, hoverPt = null, revealScope = dataSource, opts = {}) {
    if (!canvas) return;
    if (!canvas.parentElement.clientWidth || !canvas.parentElement.clientHeight) return;
    const variant = opts.variant === "drawdown" ? "drawdown" : "equity";
    const sharedPad = opts.pad || null;
    const drawXLabels = opts.xLabels !== false;
    canvas._redraw = (point = null) => renderEquityChart(canvas, dataSource, selectedRange, getSeries, point, revealScope, opts);
    const replay = !canvas._equityAnimated || canvas._equityScope !== revealScope || canvas._equityRange !== selectedRange;
    // A read-only refresh may replace the chart's source object mid-reveal. Continue
    // the same presentation instead of ending it early or counting a second start.
    const resumeFrom = !replay && canvas._equityReveal?.running ? canvas._equityReveal.startedAt : null;
    let ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const wrap = canvas.parentElement;
    const baseLabel = canvas.dataset.chartLabel || "Equity curve";
    let status = canvas._a11yStatus;
    if (!status) {
      status = document.createElement("p");
      status.className = "sr-only";
      status.id = (canvas.id || "equity") + "-value";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      wrap.appendChild(status);
      canvas._a11yStatus = status;
    }
    canvas.setAttribute("aria-describedby", status.id);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const tone = variant === "drawdown" ? "drawdown" : "blue";
    const negativeColor = getComputedStyle(document.documentElement).getPropertyValue("--negative").trim() || "#d14d5c";
    const viewport = `${window.innerWidth}:${window.innerHeight}:${dpr}`;
    const previous = canvas._equityLayout;
    const sameData = previous && previous.viewport === viewport && previous.range === selectedRange && previous.dataSource === dataSource && previous.variant === variant;
    if ((!sameData || !hoverPt) && canvas._tooltip) canvas._tooltip.style.display = "none";
    if (!replay && sameData && previous.isLight === isLight &&
        ((previous.width === wrap.clientWidth && previous.height === wrap.clientHeight) || shellEl?.getAnimations().some(animation => animation.transitionProperty === "grid-template-columns"))) {
      if (!canvas._equityRAF) previous.resize(hoverPt);
      return;
    }
    if (canvas._equityRAF) { cancelAnimationFrame(canvas._equityRAF); canvas._equityRAF = 0; }
    canvas._equityFinish = null;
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
      canvas.setAttribute("aria-label", baseLabel + ". No data for the selected time range.");
      if (status) status.textContent = "No data for the selected time range.";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = isLight ? "#6b6b70" : "#9aa1ae";
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("No data for selected time range", w / 2, h / 2);
      return;
    }

    canvas.setAttribute("aria-label", baseLabel + ", " + series.length + " observations from " + series[0].d + " to " + series[series.length - 1].d + ". Use Left and Right arrow keys to inspect values.");
    const vals = sameData ? previous.vals : series.map((x) => money(x.v));
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const range = maxV - minV || 1;
    const pad = range * 0.15;
    const top = maxV + pad;
    const bot = minV - pad;

    ctx.font = "10px IBM Plex Mono, monospace";
    const yTicks = [0, 0.25, 0.5, 0.75, 1];
    const leftPad = sharedPad ? sharedPad.left : w <= 600 ? Math.ceil(Math.max(...yTicks.map(f => ctx.measureText(fmtUsd(bot + (top - bot) * f, false)).width))) + 12 : 96;
    const rightPad = sharedPad ? sharedPad.right : w <= 600 ? 8 : 24;
    const topPad = w <= 600 ? 16 : 20;
    const bottomPad = drawXLabels ? (w <= 600 ? 32 : 42) : 10;
    let plotW = Math.max(10, w - leftPad - rightPad);
    let plotH = Math.max(10, h - topPad - bottomPad);

    const x = (i) => leftPad + (i / (series.length - 1 || 1)) * plotW;
    const y = (v) => topPad + (1 - (v - bot) / (top - bot)) * plotH;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    const gridColor = isLight ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.12)";
    const zeroLineColor = isLight ? "rgba(0, 0, 0, 0.22)" : "rgba(255, 255, 255, 0.26)";
    const textColor = isLight ? "#6b6b70" : "#9aa1ae";

    let xTickCount;
    function drawAxes(targetCtx = ctx, domainTop = top, domainBot = bot, visibleCount = series.length) {
      const yAt = (value) => topPad + (1 - (value - domainBot) / (domainTop - domainBot)) * plotH;
      targetCtx.lineWidth = 1;
      targetCtx.font = "10px IBM Plex Mono, monospace";

      // Horizontal grid lines and Y-axis labels
      yTicks.forEach((f) => {
        const v = domainBot + (domainTop - domainBot) * f;
        const yy = Math.round(yAt(v)) + 0.5;
        targetCtx.strokeStyle = gridColor;
        targetCtx.beginPath();
        targetCtx.moveTo(leftPad, yy);
        targetCtx.lineTo(w - rightPad, yy);
        targetCtx.stroke();

        targetCtx.fillStyle = textColor;
        targetCtx.textAlign = "right";
        targetCtx.textBaseline = "middle";
        targetCtx.fillText(fmtUsd(v, false), leftPad - 8, yy);
      });

      // Zero baseline
      if (0 >= domainBot && 0 <= domainTop) {
        const zy = Math.round(yAt(0)) + 0.5;
        targetCtx.strokeStyle = zeroLineColor;
        targetCtx.lineWidth = 1.2;
        targetCtx.beginPath();
        targetCtx.moveTo(leftPad, zy);
        targetCtx.lineTo(w - rightPad, zy);
        targetCtx.stroke();
      }

      // Vertical grid lines and X-axis date labels
      const lastIdx = Math.max(0, visibleCount - 1);
      const dateWidth = Math.max(targetCtx.measureText(series[0].d).width, targetCtx.measureText(series[lastIdx].d).width);
      xTickCount = Math.min(visibleCount, Math.max(1, Math.floor(plotW / (dateWidth * 1.5 + 12)) + 1));
      let dateTicks;
      // Rounded observation indices can crowd labels even when the average gap fits.
      do {
        dateTicks = Array.from({ length: xTickCount }, (_, i) => {
          const idx = xTickCount === 1 ? lastIdx : Math.round(i * lastIdx / (xTickCount - 1));
          const width = targetCtx.measureText(series[idx].d).width;
          const isLast = i === xTickCount - 1;
          const align = isLast ? "right" : i === 0 ? "left" : "center";
          const anchor = isLast ? (idx === series.length - 1 ? w - rightPad : Math.round(x(idx)) + 0.5) : align === "left" ? leftPad : Math.round(x(idx)) + 0.5;
          const left = anchor - (align === "right" ? width : align === "center" ? width / 2 : 0);
          return { idx, align, anchor, left, right: left + width };
        });
        if (dateTicks.every((tick, i) => i === 0 || tick.left >= dateTicks[i - 1].right + 12)) break;
        xTickCount--;
      } while (xTickCount > 0);
      targetCtx.textBaseline = "top";
      let previousLabel = null;
      for (const { idx, align, anchor } of dateTicks) {
        const xx = Math.round(x(idx)) + 0.5;
        targetCtx.strokeStyle = gridColor;
        targetCtx.lineWidth = 1;
        targetCtx.beginPath();
        targetCtx.moveTo(xx, topPad);
        targetCtx.lineTo(xx, topPad + plotH);
        targetCtx.stroke();

        /* Several trades can share a day; draw each date once so the axis stays readable. */
        if (!drawXLabels) continue;
        const label = series[idx].d;
        if (label === previousLabel) continue;
        previousLabel = label;
        targetCtx.fillStyle = textColor;
        targetCtx.textAlign = align;
        targetCtx.fillText(label, anchor, topPad + plotH + 8);
      }
    }
    drawAxes(ctx);

    // ponytail: One plot bitmap; rebuild at final size, use cached paths if larger plots show resize artifacts.
    const plot = document.createElement("canvas");
    plot.width = canvas.width;
    plot.height = canvas.height;
    const screenCtx = ctx;
    ctx = plot.getContext("2d");
    ctx.scale(dpr, dpr);
    const basePlotW = plotW;
    const basePlotH = plotH;

    const ma = series.length >= 5 ? series.map((_, i) => {
      const start = Math.max(0, i - 4);
      const slice = series.slice(start, i + 1);
      return slice.reduce((s, p) => s + money(p.v), 0) / slice.length;
    }) : null;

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

    /* Draw the recorded path under any domain. Reveal frames call this directly so line width and
       anti-aliasing stay native instead of stretching a rasterized full chart vertically. */
    function drawSeriesPlot(targetCtx, domainTop, domainBot, count) {
      const yAt = (value) => topPad + (1 - (value - domainBot) / (domainTop - domainBot)) * plotH;
      const last = Math.max(0, Math.min(series.length - 1, count - 1));
      const lastX = x(last);
      const zeroY = yAt(0);
      const fillToZero = color => {
        targetCtx.beginPath();
        targetCtx.moveTo(x(0), yAt(vals[0]));
        for (let i = 1; i <= last; i++) targetCtx.lineTo(x(i), yAt(vals[i]));
        targetCtx.lineTo(lastX, zeroY);
        targetCtx.lineTo(x(0), zeroY);
        targetCtx.closePath();
        targetCtx.fillStyle = color;
        targetCtx.fill();
      };
      const strokePath = (color) => {
        targetCtx.beginPath();
        targetCtx.moveTo(x(0), yAt(vals[0]));
        for (let i = 1; i <= last; i++) targetCtx.lineTo(x(i), yAt(vals[i]));
        targetCtx.strokeStyle = color;
        targetCtx.lineWidth = 2;
        targetCtx.lineJoin = "round";
        targetCtx.stroke();
      };
      if (tone === "blue") {
        const grad = targetCtx.createLinearGradient(0, topPad, 0, topPad + plotH);
        grad.addColorStop(0, isLight ? "rgba(59, 130, 246, 0.2)" : "rgba(59, 130, 246, 0.25)");
        grad.addColorStop(1, isLight ? "rgba(59, 130, 246, 0.01)" : "rgba(59, 130, 246, 0.0)");
        targetCtx.beginPath();
        targetCtx.moveTo(x(0), yAt(vals[0]));
        for (let i = 1; i <= last; i++) targetCtx.lineTo(x(i), yAt(vals[i]));
        targetCtx.lineTo(lastX, topPad + plotH);
        targetCtx.lineTo(x(0), topPad + plotH);
        targetCtx.closePath();
        targetCtx.fillStyle = grad;
        targetCtx.fill();

        strokePath("#3b82f6");

        if (ma) {
          targetCtx.beginPath();
          targetCtx.moveTo(x(0), yAt(ma[0]));
          for (let i = 1; i <= last; i++) targetCtx.lineTo(x(i), yAt(ma[i]));
          targetCtx.strokeStyle = isLight ? "#d97706" : "#eab308";
          targetCtx.lineWidth = 1.2;
          targetCtx.setLineDash([4, 4]);
          targetCtx.stroke();
          targetCtx.setLineDash([]);
        }

        targetCtx.fillStyle = "#c49038";
        for (const i of peakIndices) {
          if (i > last) break;
          targetCtx.beginPath();
          targetCtx.arc(x(i), yAt(vals[i]), dotRadius, 0, Math.PI * 2);
          targetCtx.fill();
        }
      } else {
        const negativeFill = isLight ? "rgba(209, 77, 92, 0.12)" : "rgba(209, 77, 92, 0.2)";
        fillToZero(negativeFill);
        strokePath(negativeColor);
        if (ma) {
          targetCtx.beginPath();
          targetCtx.moveTo(x(0), yAt(ma[0]));
          for (let i = 1; i <= last; i++) targetCtx.lineTo(x(i), yAt(ma[i]));
          targetCtx.strokeStyle = isLight ? "rgba(209, 77, 92, 0.5)" : "rgba(209, 77, 92, 0.6)";
          targetCtx.lineWidth = 1.2;
          targetCtx.setLineDash([4, 4]);
          targetCtx.stroke();
          targetCtx.setLineDash([]);
        }
      }
    }
    drawSeriesPlot(ctx, top, bot, series.length);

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
        ctx.fillStyle = tone === "drawdown" ? negativeColor : "#3b82f6";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }
    }
    drawHover(hoverPt);
    canvas._equityLayout = {
      viewport, range: selectedRange, dataSource, isLight, variant, series, vals, peakIndices, ticks: xTickCount, width: w, height: h, leftPad, rightPad, topPad, bottomPad,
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

    const reveal = canvas._equityReveal || (canvas._equityReveal = { starts: 0, running: false, index: 0, top, bot });
    reveal.running = false;
    reveal.index = series.length - 1;
    reveal.top = top;
    reveal.bot = bot;
    if (replay) {
      canvas._equityScope = revealScope;
      canvas._equityRange = selectedRange;
    }
    if ((replay || resumeFrom != null) && series.length > 1) {
      canvas._equityAnimated = true;
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced && typeof requestAnimationFrame === "function") {
        /* One bitmap, one prefix-domain transform per frame. The full series is never rebuilt. */
        const prefixTop = new Float64Array(series.length);
        const prefixBot = new Float64Array(series.length);
        let pMin = 0, pMax = 0;
        for (let i = 0; i < series.length; i++) {
          if (vals[i] < pMin) pMin = vals[i];
          if (vals[i] > pMax) pMax = vals[i];
          prefixBot[i] = pMin;
          prefixTop[i] = pMax;
        }
        const domainAt = (index) => {
          const span = prefixTop[index] - prefixBot[index] || 1;
          const domainPad = span * 0.15;
          return { top: prefixTop[index] + domainPad, bot: prefixBot[index] - domainPad };
        };
        const drawPrefix = (index) => {
          const domain = domainAt(index);
          screenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          screenCtx.clearRect(0, 0, w, h);
          drawAxes(screenCtx, domain.top, domain.bot, index + 1);
          drawSeriesPlot(screenCtx, domain.top, domain.bot, index + 1);
          const cy = topPad + (1 - (vals[index] - domain.bot) / (domain.top - domain.bot)) * plotH;
          screenCtx.beginPath();
          screenCtx.arc(x(index), cy, 3, 0, Math.PI * 2);
          screenCtx.fillStyle = tone === "drawdown" ? negativeColor : "#3b82f6";
          screenCtx.fill();
          screenCtx.lineWidth = 1.5;
          screenCtx.strokeStyle = isLight ? "#ffffff" : "#151a22";
          screenCtx.stroke();
          reveal.index = index;
          reveal.top = domain.top;
          reveal.bot = domain.bot;
        };
        let raf = 0;
        function finishReveal() {
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
          canvas._equityRAF = 0;
          try {
            screenCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            screenCtx.clearRect(0, 0, w, h);
            drawAxes(screenCtx, top, bot, series.length);
            screenCtx.drawImage(plot, 0, 0, plot.width / dpr, plot.height / dpr);
            drawHover(hoverPt);
          } finally {
            reveal.running = false;
            reveal.index = series.length - 1;
            reveal.top = top;
            reveal.bot = bot;
            canvas._equityFinish = null;
          }
        }
        const started = resumeFrom ?? performance.now();
        const duration = 1300;
        const progressAt = now => Math.max(0, Math.min(1, (now - started) / duration));
        const indexAt = progress => Math.round((1 - Math.pow(1 - progress, 3)) * (series.length - 1));
        if (replay) reveal.starts++;
        reveal.running = true;
        reveal.startedAt = started;
        try { drawPrefix(indexAt(progressAt(performance.now()))); } catch (error) { canvas._equityRevealError = error.stack || String(error); }
        canvas._equityFinish = finishReveal;
        function tick(now) {
          try {
            const progress = progressAt(now);
            if (progress >= 1) { finishReveal(); return; }
            const index = indexAt(progress);
            if (index !== reveal.index) drawPrefix(index);
            raf = requestAnimationFrame(tick);
            canvas._equityRAF = raf;
          } catch (error) {
            canvas._equityRevealError = error.stack || String(error);
            try { finishReveal(); } catch (finishError) { canvas._equityRevealError += "\n" + (finishError.stack || finishError); }
          }
        }
        raf = requestAnimationFrame(tick);
        canvas._equityRAF = raf;
      }
    }

    // Set up hover and tooltip listeners once per canvas
    if (!canvas._listenersAttached) {
      canvas._listenersAttached = true;
      const eqTooltipEl = document.createElement("div");
      eqTooltipEl.className = "eq-tooltip";
      eqTooltipEl.style.display = "none";
      wrap.appendChild(eqTooltipEl);
      canvas._tooltip = eqTooltipEl;

      let touchPointer = null, touchOwnsTooltip = false;
      function showPointAtIndex(idx, clientY = null) {
        const layout = canvas._equityLayout;
        if (!layout || !layout.series.length) return;
        const curSeries = layout.series, curVals = layout.vals;
        idx = Math.max(0, Math.min(curSeries.length - 1, Math.round(idx)));
        const pt = curSeries[idx];
        const val = curVals[idx];
        const drawdownMode = layout.variant === "drawdown";
        let peak = -Infinity;
        for (let j = 0; j <= idx; j++) if (curVals[j] > peak) peak = curVals[j];
        const dd = drawdownMode ? -val : peak - val;

        canvas._redraw({ idx });
        canvas._keyIndex = idx;
        if (status) status.textContent = drawdownMode
          ? (pt.tip || pt.d) + ". Drawdown " + fmtUsd(dd, false) + " from the running peak."
          : (pt.tip || pt.d) + ". Cumulative P&L " + fmtUsd(val, true) + ". Drawdown " + fmtUsd(dd, false) + ".";

        if (eqTooltipEl) {
          eqTooltipEl.innerHTML =
            '<div class="eq-tooltip-date">' + esc(pt.tip || pt.d) + '</div>' +
            (drawdownMode
              ? '<div class="eq-tooltip-row"><span>Drawdown:</span><span class="eq-tooltip-val neg">' + fmtUsd(dd, false) + '</span></div>'
              : '<div class="eq-tooltip-row"><span>Cumulative P&amp;L:</span><span class="eq-tooltip-val ' + clsSign(val) + '">' + fmtUsd(val, true) + '</span></div>' +
                '<div class="eq-tooltip-row"><span>Drawdown:</span><span class="eq-tooltip-val neg">' + fmtUsd(dd, false) + '</span></div>');
          eqTooltipEl.style.display = "block";

          const curW = wrap.clientWidth || 700;
          const curH = wrap.clientHeight || 260;
          const px = layout.leftPad + (idx / (curSeries.length - 1 || 1)) * Math.max(10, curW - layout.leftPad - layout.rightPad);
          const tipW = eqTooltipEl.offsetWidth || 160;
          let tipX = px + 12;
          if (tipX + tipW > curW - 12) tipX = px - tipW - 12;
          eqTooltipEl.style.left = Math.max(8, tipX) + "px";
          const top = clientY == null ? layout.topPad + 8 : clientY - 20;
          eqTooltipEl.style.top = Math.max(8, Math.min(top, curH - 70)) + "px";
        }
      }
      function showPoint(e, touch = false) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const layout = canvas._equityLayout;
        if (!layout || !layout.series.length) return;
        const curW = wrap.clientWidth || 700;
        const cLeft = layout.leftPad, cRight = layout.rightPad;
        const cPlotW = Math.max(10, curW - cLeft - cRight);
        if (!touch && (mx < cLeft - 10 || mx > curW - cRight + 10)) {
          if (eqTooltipEl) eqTooltipEl.style.display = "none";
          canvas._redraw();
          return;
        }
        const ratio = Math.max(0, Math.min(1, (mx - cLeft) / cPlotW));
        showPointAtIndex(ratio * (layout.series.length - 1), e.clientY - rect.top);
      }
      canvas.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        const layout = canvas._equityLayout;
        if (!layout || !layout.series.length) return;
        event.preventDefault();
        let idx = Number.isInteger(canvas._keyIndex) ? canvas._keyIndex : layout.series.length - 1;
        if (event.key === "Home") idx = 0;
        else if (event.key === "End") idx = layout.series.length - 1;
        else idx += event.key === "ArrowRight" ? 1 : -1;
        showPointAtIndex(idx);
      });
      canvas.addEventListener("focus", () => {
        const layout = canvas._equityLayout;
        if (!layout || !layout.series.length) return;
        const idx = Number.isInteger(canvas._keyIndex) ? canvas._keyIndex : layout.series.length - 1;
        showPointAtIndex(idx);
      });
      canvas.addEventListener("blur", () => {
        if (eqTooltipEl) eqTooltipEl.style.display = "none";
        canvas._redraw();
      });

      canvas.addEventListener("mousemove", (e) => {
        if (touchPointer !== null || e.sourceCapabilities?.firesTouchEvents) return;
        touchOwnsTooltip = false;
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
        touchOwnsTooltip = true;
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
        // A delayed legacy mouseleave must not clear details retained by touch.
        if (touchOwnsTooltip || touchPointer !== null || e.sourceCapabilities?.firesTouchEvents) return;
        if (eqTooltipEl) eqTooltipEl.style.display = "none";
        canvas._redraw();
      });
    }
  }

  const monitorFrame = $("#monitor-frame");
  const monitorPageSize = () => PHONE ? 2 : 4;

  function monitorPageOffset(pages, index) {
    return pages[index] ? pages[index].offsetLeft - pages[0].offsetLeft : 0;
  }
  function currentMonitorPage(pages) {
    const left = monitorFrame.scrollLeft;
    let page = 0;
    for (let i = 1; i < pages.length; i++) {
      if (Math.abs(monitorPageOffset(pages, i) - left) < Math.abs(monitorPageOffset(pages, page) - left)) page = i;
    }
    return page;
  }
  function syncMonitorPages() {
    const pages = $("#monitor-cards").children;
    const pager = $("#monitor-pages");
    pager.hidden = pages.length < 2;
    if (pager.hidden || !monitorFrame.clientWidth) return;
    const index = currentMonitorPage(pages);
    const status = $("#monitor-page"), text = "Page " + (index + 1) + " of " + pages.length;
    if (status.textContent !== text) status.textContent = text;
    $("#monitor-prev").setAttribute("aria-disabled", String(index === 0));
    $("#monitor-next").setAttribute("aria-disabled", String(index === pages.length - 1));
  }
  function stepMonitorPage(direction) {
    const pages = $("#monitor-cards").children;
    const next = currentMonitorPage(pages) + direction;
    if (!pages[next]) return;
    monitorFrame.scrollLeft = monitorPageOffset(pages, next);
    syncMonitorPages();
  }
  if ("onscrollend" in monitorFrame) monitorFrame.addEventListener("scrollend", syncMonitorPages);
  else {
    let settled;
    monitorFrame.addEventListener("scroll", () => {
      clearTimeout(settled);
      settled = setTimeout(syncMonitorPages, 120);
    }, { passive: true });
  }
  function placeMonitorCards(grid, cards, firstVisible = 0) {
    const capacity = monitorPageSize();
    const pages = document.createDocumentFragment();
    for (let first = 0; first < cards.length; first += capacity) {
      const page = document.createElement("div");
      page.className = "monitor-page";
      page.setAttribute("role", "presentation");
      page.append(...cards.slice(first, first + capacity));
      pages.appendChild(page);
    }
    grid.dataset.pageSize = String(capacity);
    grid.replaceChildren(pages);
    const page = Math.min(Math.floor(firstVisible / capacity), grid.children.length - 1);
    monitorFrame.scrollLeft = monitorPageOffset(grid.children, page);
    syncMonitorPages();
  }
  new ResizeObserver(() => {
    const grid = $("#monitor-cards"), capacity = Number(grid.dataset.pageSize);
    if (capacity && capacity !== monitorPageSize() && monitorFrame.clientWidth) {
      const first = currentMonitorPage(grid.children) * capacity;
      const focus = grid.contains(document.activeElement) ? document.activeElement : null;
      placeMonitorCards(grid, $$(".monitor-card", grid), first);
      focus?.focus({ preventScroll: true });
      return;
    }
    syncMonitorPages();
  }).observe(monitorFrame);
  $("#monitor-prev").addEventListener("click", () => stepMonitorPage(-1));
  $("#monitor-next").addEventListener("click", () => stepMonitorPage(1));

  function renderMonitorTable(resetPage = false) {
    const grid = $("#monitor-cards");
    const capacity = Number(grid.dataset.pageSize) || monitorPageSize();
    const first = resetPage ? 0 : currentMonitorPage(grid.children) * capacity;
    const cards = overviewGroups().map((group) => {
      const family = group.members.length > 1;
      const s = selectedOverviewStrategy(group);
      const selected = STATE.overviewStrategy === s;
      const card = document.createElement("article");
      card.className = "monitor-card" + (family ? " has-variant" : "") + (selected ? " selected" : "");
      card.dataset.strategy = s.platform + "::" + s.name;
      card.setAttribute("role", "listitem");
      const status = money(s.positive_days_share) > 50 ? "neu" : "warn";
      const statusText = money(s.positive_days_share) > 50 ? "Current" : "Review";
      const displayFamily = strategyDisplayName(group.family, s.instrument);
      const meta = family
        ? esc(s.platform) + " · " + esc(s.instrument) + " · " + group.members.length + " tiers"
        : esc(s.platform) + " · " + esc(s.instrument) + " · " + s.trades + " trades";
      card.innerHTML =
        "<button type='button' class='monitor-select' aria-pressed='" + selected + "' aria-label='Show " + esc(group.family) + " equity'>" +
        "<span class='monitor-head'><span class='monitor-name'><strong>" + esc(displayFamily) + "</strong><span>" + meta + "</span></span>" +
        (family ? "" : "<span class='pill " + status + "'>" + statusText + "</span>") + "</span>" +
        "<span class='monitor-figs'><span><em>Net P&amp;L</em><b class='" + clsSign(money(s.total_net_pnl_usd)) + "'>" + fmtUsd(s.total_net_pnl_usd) + "</b></span>" +
        "<span><em>Daily PF</em><b>" + fmtNum(s.daily_profit_factor) + "</b></span>" +
        "<span><em>Max DD</em><b class='neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</b></span></span></button>";
      if (family) {
        const select = document.createElement("select");
        select.className = "monitor-variant";
        select.setAttribute("aria-label", "Frequency tier for " + group.family);
        select.innerHTML = group.members.map((member) => "<option value='" + esc(member.name) + "'" + (member === s ? " selected" : "") + ">" + esc(strategyVariant(member).label) + "</option>").join("");
        select.addEventListener("change", () => {
          const member = group.members.find((candidate) => candidate.name === select.value);
          if (!member) return;
          STATE.overviewFamilyChoice[group.key] = member.name;
          if (STATE.overviewStrategy && group.members.includes(STATE.overviewStrategy)) STATE.overviewStrategy = member;
          renderOverview();
          requestAnimationFrame(() => {
            const next = Array.from(grid.querySelectorAll(".monitor-variant")).find((el) => {
              const row = el.closest(".monitor-card");
              return row && row.dataset.strategy === member.platform + "::" + member.name;
            });
            if (next) next.focus({ preventScroll: true });
          });
        });
        card.appendChild(select);
      }
      card.querySelector("button").addEventListener("click", () => toggleOverviewStrategy(s));
      return card;
    });
    placeMonitorCards(grid, cards, first);
    syncMonitorSort();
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
  const LIB_SEEN = new Set(), LIB_PLOTS = new Map(), LIB_ANIMATIONS = new Map(), LIB_TILE_PLOTS = new Map();
  let libraryIntersection = null, libraryResize = null;
  function libView() {
    if (!STATE.libView) {
      let saved;
      try { saved = localStorage.getItem("edgeos:library:view:v2"); } catch (_) { /* optional preference */ }
      STATE.libView = saved === "tiles" || saved === "list" ? saved : "cards";
    }
    return STATE.libView;
  }
  function setLibView(view) {
    STATE.libView = view === "tiles" || view === "list" ? view : "cards";
    try { localStorage.setItem("edgeos:library:view:v2", STATE.libView); } catch (_) { /* selection still works in memory */ }
    renderLibrary(); // View changes retain completed reveal keys.
  }
  function libraryRows() {
    const q = (STATE.libFilter || "").toLowerCase(), platform = STATE.libPlatform || "all";
    return STATE.strategies.filter((s) =>
      (platform === "all" || s.platform === platform) &&
      (s.name + " " + s.platform + " " + (s.instrument || "")).toLowerCase().includes(q))
      .sort((a, b) => rowCollator.compare(strategyVariant(a)?.family || a.name, strategyVariant(b)?.family || b.name));
  }
  /* A strategy family is one implementation whose parenthetical rows are parameter
     presets on the same platform and instrument. Instrument variants such as
     GotobiFix stay separate cards because their asset performance is not interchangeable. */
  const FREQUENCY_VARIANT_NAMES = ["Extremely low", "Low", "Moderate", "High", "Very high"];
  const FREQUENCY_VARIANT_RANK = new Map(FREQUENCY_VARIANT_NAMES.map((name, index) => [name, index]));
  function strategyVariant(strategy) {
    const match = /^(.*) \((Extremely low|Low|Moderate|High|Very high)\)$/.exec(String(strategy && strategy.name || "").trim());
    return match ? { family: match[1].trim(), label: match[2] } : null;
  }
  /* Gotobi cards already show the traded asset in their details slot; repeating it in
     the name crowds the narrowest card without adding identity. Canonical data names
     stay unchanged for selection, provenance and source reconciliation. */
  function strategyDisplayName(strategy, instrument) {
    const raw = String(typeof strategy === "string" ? strategy : (strategy && strategy.name) || "").trim();
    const asset = String(instrument || (strategy && strategy.instrument) || "").trim();
    if (!raw || !asset || !/^Gotobi/i.test(raw)) return raw;
    const suffix = new RegExp("\\s+" + asset.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i");
    return raw.replace(suffix, "").trim() || raw;
  }
  function strategyFamilyMembers(strategy) {
    const variant = strategyVariant(strategy);
    if (!variant) return [];
    return STATE.strategies.filter((candidate) => {
      const other = strategyVariant(candidate);
      return other && other.family === variant.family && candidate.platform === strategy.platform && String(candidate.instrument || "") === String(strategy.instrument || "");
    }).sort((a, b) => FREQUENCY_VARIANT_RANK.get(strategyVariant(a).label) - FREQUENCY_VARIANT_RANK.get(strategyVariant(b).label));
  }
  function libraryGroups(rows) {
    const groups = [], byKey = new Map();
    rows.forEach((strategy) => {
      const variant = strategyVariant(strategy);
      const key = variant
        ? strategy.platform + "::" + variant.family + "::" + String(strategy.instrument || "")
        : strategy.platform + "::" + strategy.name;
      let group = byKey.get(key);
      if (!group) {
        group = { key, family: variant ? variant.family : strategy.name, platform: strategy.platform, instrument: strategy.instrument || "", members: [] };
        byKey.set(key, group);
        groups.push(group);
      }
      group.members.push(strategy);
    });
    groups.forEach((group) => {
      if (group.members.length < 2) return;
      group.members.sort((a, b) => FREQUENCY_VARIANT_RANK.get(strategyVariant(a).label) - FREQUENCY_VARIANT_RANK.get(strategyVariant(b).label));
    });
    return groups;
  }
  function selectedFamilyStrategy(group) {
    const chosen = STATE.libFamilyChoice && STATE.libFamilyChoice[group.key];
    return group.members.find((strategy) => strategy.name === chosen) || group.members[0];
  }

  function overviewGroups() {
    return libraryGroups(sortRows(STATE.strategies));
  }
  function selectedOverviewStrategy(group) {
    const chosen = STATE.overviewFamilyChoice && STATE.overviewFamilyChoice[group.key];
    return group.members.find((strategy) => strategy.name === chosen)
      || group.members.find((strategy) => strategyVariant(strategy)?.label === "Moderate")
      || group.members[0];
  }
  function portfolioStrategies() {
    return overviewGroups().map((group) => selectedOverviewStrategy(group));
  }

  function libraryCurve(strategy) {
    const curve = strategy && strategy.curve;
    return Array.isArray(curve) && curve.length > 1 && curve.every(p => p && typeof p.d === "string" && Number.isFinite(p.v)) ? curve : null;
  }
  /* Keep the visual path bounded on phones without dropping a spike: each
     bucket contributes its true low and high, in date order. */
  function libraryCurveSample(series, width) {
    const limit = Math.max(120, Math.min(420, Math.round(width * 1.7)));
    if (series.length <= limit) return series;
    const out = [series[0]];
    const buckets = Math.max(1, Math.floor((limit - 2) / 2));
    const step = (series.length - 2) / buckets;
    let start = 1;
    while (start < series.length - 1) {
      const end = Math.min(series.length - 1, Math.ceil(start + step));
      let low = start, high = start;
      for (let i = start + 1; i < end; i++) {
        if (series[i].v < series[low].v) low = i;
        if (series[i].v > series[high].v) high = i;
      }
      if (low === high) out.push(series[low]);
      else if (low < high) out.push(series[low], series[high]);
      else out.push(series[high], series[low]);
      start = end;
    }
    out.push(series[series.length - 1]);
    return out;
  }
  function finishLibraryReveals(completePending = true) {
    LIB_ANIMATIONS.forEach((animation, canvas) => {
      animation.onfinish = animation.oncancel = null;
      animation.cancel();
      canvas.style.clipPath = "none";
      canvas.dataset.reveal = "complete";
    });
    LIB_ANIMATIONS.clear();
    if (completePending) LIB_PLOTS.forEach((plot, canvas) => {
      canvas.style.clipPath = "none";
      canvas.dataset.reveal = "complete";
      LIB_SEEN.add(plot.key);
    });
  }
  function clearLibraryCurves(reset = false) {
    if (libraryIntersection) libraryIntersection.disconnect();
    if (libraryResize) libraryResize.disconnect();
    libraryIntersection = libraryResize = null;
    finishLibraryReveals(false);
    LIB_PLOTS.clear(); LIB_TILE_PLOTS.clear();
    if (reset) LIB_SEEN.clear();
  }
  function revealLibraryCurve(canvas, key) {
    if (LIB_SEEN.has(key)) {
      if (!LIB_ANIMATIONS.has(canvas)) { canvas.style.clipPath = "none"; canvas.dataset.reveal = "complete"; }
      return;
    }
    LIB_SEEN.add(key);
    canvas.style.clipPath = "none";
    canvas.dataset.reveal = "complete";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !canvas.animate) return;
    try {
      // The canvas is clipped; the keyboard-focusable card and its values never are.
      const animation = canvas.animate([
        { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }
      ], { duration: 900, easing: "linear" });
      LIB_ANIMATIONS.set(canvas, animation);
      canvas.dataset.reveal = "running";
      animation.onfinish = animation.oncancel = () => {
        LIB_ANIMATIONS.delete(canvas);
        canvas.dataset.reveal = "complete";
      };
    } catch (_) { /* A failed decorative animation leaves the complete curve visible. */ }
  }
  function drawLibraryCurve(canvas, series) {
    const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight || 112;
    const ctx = canvas.getContext("2d");
    if (!w || !ctx) return;
    series = libraryCurveSample(series, w);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const values = series.map(p => p.v), min = Math.min(0, ...values), max = Math.max(0, ...values), span = max - min || 1;
    const x = i => 5 + i / (series.length - 1) * (w - 10);
    const y = v => 8 + (1 - (v - min) / span) * (h - 16);
    const light = document.documentElement.dataset.theme === "light";
    ctx.strokeStyle = light ? "rgba(0,0,0,.13)" : "rgba(255,255,255,.13)";
    ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(5, y(0)); ctx.lineTo(w - 5, y(0)); ctx.stroke();
    const positive = values[values.length - 1] >= 0;
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, positive ? "rgba(59,130,246,.16)" : "rgba(196,84,84,.16)");
    fill.addColorStop(1, positive ? "rgba(59,130,246,0)" : "rgba(196,84,84,0)");
    ctx.beginPath(); ctx.moveTo(x(0), y(values[0]));
    series.forEach((p, i) => ctx.lineTo(x(i), y(p.v)));
    ctx.lineTo(x(series.length - 1), h); ctx.lineTo(x(0), h); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); series.forEach((p, i) => i ? ctx.lineTo(x(i), y(p.v)) : ctx.moveTo(x(i), y(p.v)));
    ctx.strokeStyle = positive ? "#3b82f6" : "#c45454"; ctx.lineWidth = 1.7; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x(series.length - 1), y(values[values.length - 1]), 2.5, 0, Math.PI * 2); ctx.fill();
  }
  function drawLibraryTileCurve(canvas, series) {
    const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight || 44;
    const ctx = canvas.getContext("2d");
    if (!w || !ctx) return;
    series = libraryCurveSample(series, w);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const values = series.map(p => p.v), min = Math.min(0, ...values), max = Math.max(0, ...values), span = max - min || 1;
    const x = i => 2 + i / (series.length - 1) * (w - 4);
    const y = v => 4 + (1 - (v - min) / span) * (h - 8);
    const positive = values[values.length - 1] >= 0;
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, positive ? "rgba(59,130,246,.14)" : "rgba(196,84,84,.14)");
    fill.addColorStop(1, positive ? "rgba(59,130,246,0)" : "rgba(196,84,84,0)");
    ctx.beginPath(); ctx.moveTo(x(0), y(values[0]));
    series.forEach((p, i) => ctx.lineTo(x(i), y(p.v)));
    ctx.lineTo(x(series.length - 1), h); ctx.lineTo(x(0), h); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); series.forEach((p, i) => i ? ctx.lineTo(x(i), y(p.v)) : ctx.moveTo(x(i), y(p.v)));
    ctx.strokeStyle = positive ? "#3b82f6" : "#c45454"; ctx.lineWidth = 1.5; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(x(series.length - 1), y(values[values.length - 1]), 2, 0, Math.PI * 2); ctx.fill();
  }
  function redrawLibraryCurves() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finishLibraryReveals();
    /* A pending offscreen plot stays blank until it is near the viewport; this
       keeps first paint cheap on phones instead of drawing every card at once. */
    LIB_PLOTS.forEach((plot, canvas) => { if (canvas.isConnected && canvas.dataset.reveal !== "pending") drawLibraryCurve(canvas, plot.series); });
    LIB_TILE_PLOTS.forEach((plot, canvas) => { if (canvas.isConnected && canvas.dataset.reveal !== "pending") drawLibraryTileCurve(canvas, plot.series); });
  }
  function observeLibraryCurves() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && typeof IntersectionObserver !== "undefined") {
      libraryIntersection = new IntersectionObserver(entries => entries.forEach(entry => {
        const canvas = entry.target.querySelector("canvas"), plot = LIB_PLOTS.get(canvas) || LIB_TILE_PLOTS.get(canvas);
        if (!plot || !entry.isIntersecting || STATE.active !== "strategy-library" || STATE.libSubTab !== "library") return;
        if (LIB_PLOTS.has(canvas)) drawLibraryCurve(canvas, plot.series);
        else drawLibraryTileCurve(canvas, plot.series);
        revealLibraryCurve(canvas, plot.key);
        libraryIntersection.unobserve(entry.target);
      }), { root: CANVAS, threshold: .15 });
    }
    libraryResize = new ResizeObserver(() => requestAnimationFrame(redrawLibraryCurves));
    LIB_PLOTS.forEach((plot, canvas) => {
      libraryResize.observe(canvas.parentElement);
      if (libraryIntersection && !LIB_SEEN.has(plot.key)) {
        canvas.style.clipPath = "inset(0 100% 0 0)"; canvas.dataset.reveal = "pending";
        libraryIntersection.observe(canvas.parentElement);
      } else {
        drawLibraryCurve(canvas, plot.series);
        canvas.style.clipPath = "none"; canvas.dataset.reveal = "complete"; LIB_SEEN.add(plot.key);
      }
    });
    LIB_TILE_PLOTS.forEach((plot, canvas) => {
      libraryResize.observe(canvas.parentElement);
      if (libraryIntersection && !LIB_SEEN.has(plot.key)) {
        canvas.style.clipPath = "inset(0 100% 0 0)"; canvas.dataset.reveal = "pending";
        libraryIntersection.observe(canvas.parentElement);
      } else {
        drawLibraryTileCurve(canvas, plot.series);
        canvas.style.clipPath = "none"; canvas.dataset.reveal = "complete"; LIB_SEEN.add(plot.key);
      }
    });
  }
  function updateLibraryControls() {
    const view = libView(), platform = STATE.libPlatform || "all";
    $$("button[data-lib-platform]").forEach(b => setButtonSelected(b, b.dataset.libPlatform === platform));
    const compact = CANVAS.classList.contains("lib-compact");
    $$("#lib-options input[data-lib-view]").forEach(input => { input.checked = input.dataset.libView === view; input.autofocus = compact && input.checked; });
    const sort = $("#lib-sort");
    if (sort) { sort.value = librarySort; sort.autofocus = !compact; }
    $$("[data-lib-view-btn]").forEach(button => {
      const selected = button.dataset.libViewBtn === view;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
  }
  /* Small phones keep the platform filter inside the options card; wider
     screens keep the single group in the command row. One node moves, never duplicates. */
  const LIB_PLATFORM_IN_CARD = window.matchMedia("(max-width: 600px)");
  function syncLibraryPlatformHome() {
    const group = $("#lib-platform"), slot = $("#lib-options-platform-slot"), field = $("#lib-options-platform"), bar = $(".lib-selectors");
    if (!group || !slot || !field || !bar) return;
    const home = LIB_PLATFORM_IN_CARD.matches ? slot : bar;
    if (group.parentElement !== home) home.appendChild(group);
    field.hidden = !LIB_PLATFORM_IN_CARD.matches;
  }
  function setLibPlatform(platform) {
    const next = platform === "MT5" || platform === "NT8" ? platform : "all";
    if (next === (STATE.libPlatform || "all")) return;
    STATE.libPlatform = next; clearLibraryCurves(true); renderLibrary();
  }
  function updateLibrarySearchClear() {
    const input = $("#lib-filter"), clear = $("#lib-search-clear");
    if (input && clear) clear.hidden = !input.value;
  }
  function setLibrarySearch(open, updateResults = true, focusInput = true) {
    const panel = $("#lib-search-panel"), toggle = $("#lib-search-toggle"), input = $("#lib-filter");
    if (!panel || !toggle || !input) return;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close strategy search" : "Search strategies");
    if (open) {
      updateLibrarySearchClear();
      if (focusInput) input.focus({ preventScroll: true });
    } else {
      const changed = Boolean(STATE.libFilter); STATE.libFilter = ""; input.value = "";
      updateLibrarySearchClear();
      if (changed && updateResults) { clearLibraryCurves(true); renderLibrary(); }
      if (panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    }
  }
  let libraryListReturn = null;
  function openLibraryDetail(strategy, groupKey) {
    libraryListReturn = {
      top: CANVAS ? CANVAS.scrollTop : 0, view: libView(), platform: STATE.libPlatform || "all",
      filter: STATE.libFilter || "", searchOpen: !$("#lib-search-panel").hidden,
      sort: librarySort, choices: { ...STATE.libFamilyChoice }, opener: groupKey
    };
    const fromList = saveDrillDownParent({ edgeosLibraryList: libraryListReturn });
    const detail = { platform: strategy.platform, name: strategy.name, fromList };
    try { history.pushState({ edgeosLibraryDetail: detail }, "", detailHash(strategy)); } catch (_) { /* in-page Close still works */ }
    restoreLibraryDetail(detail);
  }
  function restoreLibraryDetail(detail) {
    const strategy = detail && STATE.strategies.find((s) => s.platform === detail.platform && s.name === detail.name);
    if (!strategy) return false;
    STATE.detail = strategy; STATE.detailTab = "results"; STATE.tradePage = 0;
    setSection("detail");
    return true;
  }
  function restoreLibraryList(list = null) {
    STATE.detail = null;
    STATE.libSubTab = "library";
    if (list) {
      STATE.libView = list.view === "tiles" || list.view === "list" ? list.view : "cards";
      STATE.libPlatform = ["MT5", "NT8"].includes(list.platform) ? list.platform : "all";
      STATE.libFamilyChoice = { ...list.choices };
      librarySort = listSortMode(librarySortModes, list.sort, "name-asc");
      setLibrarySearch(Boolean(list.searchOpen), false, false);
      STATE.libFilter = typeof list.filter === "string" ? list.filter : "";
      $("#lib-filter").value = STATE.libFilter;
    }
    setSection("strategy-library");
    const card = list && $$("#library-cards .lib-card").find((el) => (el.dataset.family || el.dataset.strategy) === list.opener);
    restoreListPosition(list?.top, card && (card.querySelector(".lib-title-open") || card));
  }
  function renderLibrary() {
    const cardsBox = $("#library-cards");
    if (!cardsBox) return;
    clearLibraryCurves(false);
    cardsBox.replaceChildren();
    const view = libView(), rows = libraryRows(), groups = libraryGroups(rows);
    cardsBox.className = "lib-cards " + view;
    updateLibraryControls();
    if (view === "list") {
      const head = document.createElement("div");
      head.className = "list-head lib-list-head";
      head.setAttribute("role", "row");
      head.innerHTML = listSortHeadCells([
        { key: "name", label: "Listing", defaultMode: "name-asc", altMode: "name-desc" },
        { key: "curve", label: "Curve", sortable: false },
        { key: "pnl", label: "Net P&L", num: true, defaultMode: "pnl-desc", altMode: "pnl-asc" },
        { key: "dd", label: "Max DD", num: true, defaultMode: "dd-desc", altMode: "dd-asc" },
        { key: "pf", label: "Daily PF", num: true, defaultMode: "pf-desc", altMode: "pf-asc" },
        { key: "sharpe", label: "Sharpe", num: true, defaultMode: "sharpe-desc", altMode: "sharpe-asc" },
        { key: "trades", label: "Trades", num: true, defaultMode: "trades-desc", altMode: "trades-asc" }
      ], librarySort, librarySortModes);
      head.addEventListener("click", event => {
        const button = event.target.closest(".list-sort-btn");
        if (!button) return;
        librarySort = nextListSortMode(librarySort, button);
        reorderListNodes(cardsBox, librarySortModes[librarySort]);
        markListSortHead(cardsBox, librarySortModes[librarySort]);
        const select = $("#lib-sort");
        if (select) select.value = librarySort;
      });
      cardsBox.appendChild(head);
    }
    const count = $("#lib-result-count"), empty = $("#lib-empty");
    const filtering = Boolean(STATE.libFilter || (STATE.libPlatform && STATE.libPlatform !== "all"));
    if (count) {
      count.hidden = !filtering;
      count.textContent = filtering ? groups.length + " of " + libraryGroups(STATE.strategies).length + " strategy groups" : "";
    }
    if (empty) { empty.hidden = groups.length > 0; empty.textContent = STATE.strategies.length ? "No strategies match these filters." : "No recorded strategies are available."; }
    groups.forEach((group, index) => {
      const family = group.members.length > 1;
      const s = family ? selectedFamilyStrategy(group) : group.members[0];
      const openDetail = () => openLibraryDetail(s, group.key);
      const card = document.createElement("article"), key = group.key + "::" + s.name, curve = libraryCurve(s);
      card.className = "lib-card" + (family ? " lib-family" : "") + (view === "list" ? " lib-row" : "");
      if (family) {
        card.dataset.family = group.key;
        card.setAttribute("role", "group");
        card.setAttribute("aria-label", group.family + " strategy family, " + group.members.length + " frequency tiers");
      } else {
        card.dataset.strategy = s.platform + "::" + s.name; card.tabIndex = 0;
        card.setAttribute("role", "button"); card.setAttribute("aria-label", s.name + " " + s.platform + " strategy detail");
      }
      const title = family ? group.family : strategyDisplayName(s);
      listSortValues.set(card, { original: index, name: title,
        pnl: Number.isFinite(s.total_net_pnl_usd) ? s.total_net_pnl_usd : null,
        dd: Number.isFinite(s.max_drawdown_usd) ? s.max_drawdown_usd : null,
        pf: Number.isFinite(s.daily_profit_factor) ? s.daily_profit_factor : null,
        sharpe: Number.isFinite(s.daily_sharpe_252) ? s.daily_sharpe_252 : null,
        date: typeof s.last_date === "string" ? s.last_date : null,
        trades: Number.isFinite(s.trades) ? s.trades : null });
      let meta = esc(s.instrument) + " <span aria-hidden='true'>·</span> " + s.trades + " trades";
      const platformTag = "<span class='platform-tag'>" + esc(s.platform) + "</span>";
      let variantControl = "", tierCaption = "";
      if (family) {
        const tier = strategyVariant(s).label;
        variantControl = "<span class='lib-variant-trigger'><svg class='lib-variant-chevron' viewBox='0 0 24 24' aria-hidden='true'><path d='m6 9 6 6 6-6'/></svg>" +
          "<select class='lib-variant-select' data-lib-variant='" + esc(group.key) + "' aria-label='Frequency tier for " + esc(group.family) + "'>" +
          group.members.map((member) => "<option value='" + esc(member.name) + "'" + (member === s ? " selected" : "") + ">" + esc(strategyVariant(member).label) + "</option>").join("") +
          "</select></span>";
        tierCaption = "<span class='lib-tier-caption' aria-hidden='true'>" + esc(tier) + "</span>";
        meta = "<span class='lib-meta-tier'>" + esc(tier) + " <span aria-hidden='true'>·</span> </span>" +
          esc(s.instrument) + " <span aria-hidden='true'>·</span> " + group.members.length + " tiers";
      }
      const titleMarkup = family
        ? "<button type='button' class='lib-title-open'>" + esc(title) + "<span class='sr-only'> open family detail</span></button>"
        : "<strong>" + esc(title) + "</strong>";
      const period = curve ? (curve[0].d === curve[curve.length - 1].d ? curve[0].d : curve[0].d + " – " + curve[curve.length - 1].d) : "";
      const periodMarkup = curve ? "<div class='lib-card-period'><span aria-hidden='true'>" + esc(curve[0].d.slice(0, 7) + " - " + curve[curve.length - 1].d.slice(0, 7)) + "</span><span class='sr-only'>Recorded period: " + esc(period) + "</span></div>" : "";
      const identity = "<div class='lib-identity'><div class='lib-card-top'><div class='lib-card-title'>" + titleMarkup + tierCaption +
        "</div><div class='lib-card-side'>" + (family ? platformTag + variantControl : platformTag) + "</div></div>" +
        "<div class='lib-card-meta'>" + meta + "</div>" + periodMarkup + "</div>";
      const figures = "<div class='lib-figs'><div class='lib-fig'><em>Net P&L</em><b class='" + clsSign(money(s.total_net_pnl_usd)) + "'>" + fmtUsd(s.total_net_pnl_usd) + "</b></div>" +
        "<div class='lib-fig'><em>Daily PF</em><b>" + fmtNum(s.daily_profit_factor) + "</b></div><div class='lib-fig'><em>Sharpe</em><b>" + fmtNum(s.daily_sharpe_252) + "</b></div>" +
        "<div class='lib-fig'><em>Max DD</em><b class='neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</b></div></div>";
      const plot = curve
        ? "<canvas" + (view === "cards" ? " role='img' aria-label='Recorded P&amp;L curve, " + esc(period) + "'" : "") + "></canvas>"
        : "<span class='lib-curve-missing'>Curve unavailable</span>";
      if (view === "list") {
        card.innerHTML = identity +
          "<div class='lib-row-curve' aria-hidden='true'>" + plot + "</div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Net P&L</span><b class='" + clsSign(money(s.total_net_pnl_usd)) + "'>" + fmtUsd(s.total_net_pnl_usd) + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Max DD</span><b class='neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Daily PF</span><b>" + fmtNum(s.daily_profit_factor) + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Sharpe</span><b>" + fmtNum(s.daily_sharpe_252) + "</b></div>" +
          "<div class='lib-row-cell num'><span class='lib-row-label'>Trades</span><b>" + (Number.isFinite(s.trades) ? s.trades.toLocaleString("en-US") : "—") + "</b></div>";
      } else if (view === "tiles") {
        card.innerHTML = identity + "<div class='lib-tile-curve' aria-hidden='true'>" + plot + "</div>" + figures;
      } else {
        card.innerHTML = identity + "<figure class='lib-curve'><div class='lib-curve-plot'>" + plot + "</div></figure>" + figures;
      }
      if (family) {
        card.querySelector(".lib-title-open").addEventListener("click", openDetail);
        const select = card.querySelector(".lib-variant-select");
        select.addEventListener("change", () => {
          STATE.libFamilyChoice[group.key] = select.value;
          renderLibrary();
          requestAnimationFrame(() => {
            const next = Array.from(cardsBox.querySelectorAll(".lib-variant-select")).find((el) => el.dataset.libVariant === group.key);
            if (next) next.focus({ preventScroll: true });
          });
        });
      } else {
        card.addEventListener("click", openDetail);
        card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(); } });
      }
      cardsBox.appendChild(card);
      const canvas = card.querySelector("canvas");
      if (!canvas || !curve) return;
      if (view === "cards") LIB_PLOTS.set(canvas, { key: "cards:" + key, series: curve });
      else LIB_TILE_PLOTS.set(canvas, { key: view + ":" + key, series: curve });
    });
    reorderListNodes(cardsBox, librarySortModes[librarySort]);
    markListSortHead(cardsBox, librarySortModes[librarySort]);
    observeLibraryCurves();
  }
  function finishEquityReveals() {
    $$("canvas").forEach((canvas) => {
      if (canvas._equityFinish) canvas._equityFinish();
    });
  }
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", event => {
    if (event.matches) { finishLibraryReveals(); accFinishCurveReveals(); finishEquityReveals(); }
  });

  /* live monitor */
  function renderLiveMonitor() {
    const wrap = $("#live-table");
    if (!wrap) return;
    const tbody = wrap.querySelector("tbody");
    if (!tbody) return;
    tbody.replaceChildren();

    const all = STATE.overviewStrategy ? [STATE.overviewStrategy] : portfolioStrategies();
    const curve = equityCurve(all);
    const totalPnl = all.reduce((s, x) => s + money(x.total_net_pnl_usd), 0);
    const last30Net = curve.length ? money(curve[curve.length - 1].v) : 0;
    const maxDD = all.length ? Math.max(...all.map((x) => money(x.max_drawdown_usd))) : 0;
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

  function renderDetailVariants(strategy) {
    const wrap = $("#detail-variant-wrap"), select = $("#detail-variant");
    if (!wrap || !select) return;
    const members = strategyFamilyMembers(strategy);
    if (members.length < 2) { wrap.hidden = true; select.innerHTML = ""; return; }
    wrap.hidden = false;
    select.innerHTML = members.map((member) => "<option value='" + esc(member.name) + "'>" + esc(strategyVariant(member).label) + "</option>").join("");
    select.value = strategy.name;
  }

  /* detail panel: profile card, its own equity card, then the showcase card */
  function renderIdentity(strategy) {
    const scope = $("#showcase-scope");
    if (scope) scope.textContent = (strategy.first_date && strategy.last_date ? strategy.first_date + " → " + strategy.last_date + " · " : "") + "Recorded research results, not live trading.";
    const provenance = $("#showcase-provenance");
    if (provenance) provenance.textContent = strategy.source_file ? "Report · " + strategy.source_file : "Report not recorded";
    const risk = $("#detail-risk-status");
    if (risk) risk.textContent = "Risk analysis loads from this report's completed trades when the Risk tab is opened.";
    const prop = $("#detail-prop-status");
    if (prop) prop.textContent = "Prop evaluation applies the selected firm preset to this report's recorded daily closes when the Prop Firm tab is opened.";
  }
  function renderDetail() {
    const s = STATE.detail;
    if (!s) { setSection("strategy-library"); return; }
    const displayName = strategyDisplayName(s);
    setDocumentTitle(displayName + " strategy");
    $("#detail-title").textContent = displayName;
    $("#detail-sub").textContent = s.platform + (s.instrument ? " · " + s.instrument : "");
    renderDetailVariants(s);
    $("#detail-equity-title").textContent = displayName + " · " + s.platform + " equity";
    renderStrategyProfile(s);
    renderIdentity(s);

    const canvas = $("#detail-canvas");
    setDetailTab(STATE.detailTab);
    attachChartObserver(canvas, () => renderStrategyCurve(STATE.detail), true);
    renderStrategyCurve(s);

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
  function detailMetricRows(s, allTime) {
    const ratio = value => Number.isFinite(value) ? fmtNum(value) : "—";
    const commission = value => {
      if (!allTime) return ["Commission", "—", ""];
      if (!Number.isFinite(value) || value === 0) return ["Commission", "In net P&L", ""];
      return ["Commission", fmtUsd(value), clsSign(value)];
    };
    return [
      ["Total net P&L", fmtUsd(s.total_net_pnl_usd), clsSign(s.total_net_pnl_usd)],
      ["Daily profit factor", ratio(s.daily_profit_factor), ""],
      ["Sharpe (252)", s.daily_sharpe_252.toFixed(2), ""],
      ["Max drawdown", fmtUsd(s.max_drawdown_usd, false), "neg"],
      ["P&L / max DD", ratio(s.net_profit_to_max_drawdown), ""],
      ["Positive days", s.positive_days_share.toFixed(1) + "%", ""],
      ["Best day", fmtUsd(s.best_day_usd), clsSign(s.best_day_usd)],
      ["Worst day", fmtUsd(s.worst_day_usd, false), "neg"],
      ["Daily P&L std", fmtUsd(s.daily_pnl_std_usd), ""],
      ["Source events", s.trades.toLocaleString(), ""],
      ["Closed trade / exit rows", s.closed_trades.toLocaleString(), ""],
      ["Active days", s.active_days.toLocaleString(), ""],
      ["First date", s.first_date, ""],
      ["Last date", s.last_date, ""],
      ["Status", s.status || "parsed", ""],
      commission(Number(s.commission_cashflow_sum_usd)),
      ["Positive active months", allTime && Number.isFinite(s.positive_active_month_share) ? s.positive_active_month_share.toFixed(1) + "%" : "—", ""]
    ];
  }
  function detailMetricCell(label, value, tone) {
    const cell = document.createElement("div");
    cell.className = "showcase-metric";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    if (tone) dd.classList.add(tone);
    cell.append(dt, dd);
    return cell;
  }
  /* Trade-ledger metrics are computed from the recorded trade rows only; no estimate when rows are absent. */
  function tradeLedgerMetrics(rows) {
    const wins = rows.filter(row => row.net_pnl > 0), losses = rows.filter(row => row.net_pnl < 0);
    const grossWin = wins.reduce((t, r) => t + r.net_pnl, 0);
    const grossLoss = -losses.reduce((t, r) => t + r.net_pnl, 0);
    const avgWin = wins.length ? grossWin / wins.length : 0;
    const avgLoss = losses.length ? grossLoss / losses.length : 0;
    let winStreak = 0, lossStreak = 0, runWin = 0, runLoss = 0;
    for (const row of rows) {
      if (row.net_pnl > 0) { runWin++; runLoss = 0; } else if (row.net_pnl < 0) { runLoss++; runWin = 0; } else { runWin = 0; runLoss = 0; }
      winStreak = Math.max(winStreak, runWin);
      lossStreak = Math.max(lossStreak, runLoss);
    }
    const largestWin = rows.reduce((best, row) => Math.max(best, row.net_pnl), -Infinity);
    const largestLoss = rows.reduce((worst, row) => Math.min(worst, row.net_pnl), Infinity);
    return {
      count: rows.length, wins: wins.length, losses: losses.length,
      winRate: rows.length ? wins.length / rows.length * 100 : 0,
      expectancy: rows.length ? (grossWin - grossLoss) / rows.length : 0,
      avgWin, avgLoss, payoff: avgLoss ? avgWin / avgLoss : null,
      profitFactor: grossLoss ? grossWin / grossLoss : null,
      winStreak, lossStreak, largestWin, largestLoss
    };
  }
  function renderTradeLedger(strategy, range) {
    const wrap = $("#detail-ledger"), list = $("#detail-ledger-metrics"), split = $("#detail-ledger-split"), title = $("#detail-ledger-title");
    if (!wrap || !list) return;
    wrap.hidden = true;
    list.replaceChildren();
    if (split) split.replaceChildren();
    return loadStrategyTrades().then(data => {
      if (STATE.detail !== strategy || STATE.timeRange !== range) return;
      const entry = data[strategy.platform + "::" + strategy.name];
      if (!entry || !entry.available || !Array.isArray(entry.rows) || !entry.rows.length) return;
      if (!entry.rows.every(row => Number.isFinite(row.net_pnl) && typeof row.exit_timestamp === "string")) return;
      const dates = new Set(detailSeries(strategy).map(point => point.d));
      const rows = range === "all" ? entry.rows : entry.rows.filter(row => dates.has(row.exit_timestamp.slice(0, 10)));
      if (!rows.length) return;
      const m = tradeLedgerMetrics(rows);
      const ratio = value => Number.isFinite(value) ? fmtNum(value) : "—";
      const cells = [
        ["Closed trades", m.count.toLocaleString(), ""],
        ["Win rate", m.winRate.toFixed(1) + "%", ""],
        ["Expectancy / trade", fmtUsd(m.expectancy), clsSign(m.expectancy)],
        ["Avg win", fmtUsd(m.avgWin), "pos"],
        ["Avg loss", fmtUsd(-m.avgLoss, false), "neg"],
        ["Avg R:R", m.payoff === null ? "—" : m.payoff.toFixed(2), ""],
        ["Trade profit factor", m.profitFactor === null ? "—" : ratio(m.profitFactor), ""],
        ["Win streak", String(m.winStreak), ""],
        ["Loss streak", String(m.lossStreak), ""],
        ["Largest win", fmtUsd(m.largestWin), "pos"],
        ["Largest loss", fmtUsd(m.largestLoss, false), "neg"]
      ];
      list.replaceChildren(...cells.map(([label, value, tone]) => detailMetricCell(label, value, tone)));
      if (title) title.textContent = "Trade ledger · " + m.count.toLocaleString() + " closed trades";
      if (split) renderWinLossSplit(split, m);
      wrap.hidden = false;
    }).catch(() => {});
  }
  /* --- Results tail: histogram, monthly heat, period table --- */
  var DETAIL_PERIOD_MODE = "yearly";
  var detailPeriodRows = [];
  var DETAIL_PERIOD_TITLES = { hourly: "Hourly", daily: "Daily", weekly: "Weekly", yearly: "Yearly", weekday: "Weekday" };
  var DETAIL_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function detailTradeReturnStats(rows) {
    var values = [], i;
    for (i = 0; i < rows.length; i += 1) if (Number.isFinite(rows[i].net_pnl)) values.push(rows[i].net_pnl);
    if (!values.length) return null;
    values.sort(function (a, b) { return a - b; });
    var n = values.length, sum = 0;
    for (i = 0; i < n; i += 1) sum += values[i];
    var mean = sum / n;
    var median = n % 2 ? values[(n - 1) / 2] : (values[n / 2 - 1] + values[n / 2]) / 2;
    var squares = 0;
    for (i = 0; i < n; i += 1) squares += Math.pow(values[i] - mean, 2);
    return {
      count: n, mean: mean, median: median,
      std: n > 1 ? Math.sqrt(squares / (n - 1)) : 0,
      best: values[n - 1], worst: values[0]
    };
  }

  /* Continuous alpha ramp, fitted from the reference: a = 0.15 + 0.6 * |v| / maxAbs,
     capped at 0.75. Colours are the theme's own positive/negative rgb tokens. */
  function monthlyHeatTone(value, maxAbs) {
    if (!Number.isFinite(value) || !(maxAbs > 0)) return "";
    var alpha = Math.min(0.75, 0.15 + 0.6 * Math.abs(value) / maxAbs);
    return { cls: value < 0 ? "heat-neg" : "heat-pos", a: alpha.toFixed(3) };
  }

  function renderTradeReturnDistribution(rows) {
    var section = $("#detail-trade-return"), body = $("#detail-tr-body"), empty = $("#detail-tr-empty");
    if (!section) return;
    var stats = detailTradeReturnStats(rows);
    if (!stats) {
      if (body) body.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = "No completed trade rows are recorded for this strategy in this scope, so there is no trade-return distribution to draw.";
      }
      section.hidden = false;
      return;
    }
    var bins = 12, i, j;
    var min = stats.worst, max = stats.best;
    if (!(max > min)) { min -= 1; max += 1; }
    var width = (max - min) / bins;
    var counts = [];
    for (i = 0; i < bins; i += 1) counts[i] = 0;
    for (i = 0; i < rows.length; i += 1) {
      var value = rows[i].net_pnl;
      if (!Number.isFinite(value)) continue;
      j = Math.floor((value - min) / width);
      if (j < 0) j = 0;
      if (j >= bins) j = bins - 1;
      counts[j] += 1;
    }
    var peak = 0;
    for (i = 0; i < bins; i += 1) if (counts[i] > peak) peak = counts[i];
    /* Zero line position from the bottom; a run that never crosses zero pins it to an edge. */
    var zero = 0;
    if (min < 0 && max > 0) zero = (0 - min) / (max - min) * 100;
    else if (max <= 0) zero = 100;
    var bars = "";
    for (i = 0; i < bins; i += 1) {
      var low = min + width * i, high = low + width, mid = (low + high) / 2;
      var share = peak ? counts[i] / peak : 0;
      var height = mid >= 0 ? share * (100 - zero) : share * zero;
      var bottom = mid >= 0 ? zero : zero - height;
      bars += "<span class='tr-bin' title='" + esc(compactUsd(low) + " to " + compactUsd(high) + " · " + counts[i] + " closed trades") + "'>" +
        "<span class='tr-bin-fill " + (mid >= 0 ? "pos" : "neg") + "' style='bottom:" + bottom.toFixed(2) + "%;height:" + (counts[i] ? Math.max(height, 0.8) : 0).toFixed(2) + "%'></span></span>";
    }
    var hist = $("#detail-tr-hist");
    if (hist) {
      hist.innerHTML = bars + (min < 0 && max > 0 ? "<span class='tr-zero' aria-hidden='true' style='bottom:" + zero.toFixed(2) + "%'></span>" : "");
      hist.setAttribute("aria-label", stats.count.toLocaleString() + " completed trades in " + bins + " equal-width bins from " + fmtUsd(min) + " to " + fmtUsd(max) + ". Hover a bar for its bin range and trade count.");
    }
    var axis = $("#detail-tr-axis");
    if (axis) {
      axis.innerHTML = "<span>" + esc(compactUsd(min)) + "</span>" +
        (min < 0 && max > 0 ? "<span class='tr-axis-zero' style='left:" + zero.toFixed(2) + "%'>$0</span>" : "") +
        "<span>" + esc(compactUsd(max)) + "</span>";
    }
    var statsList = $("#detail-tr-stats");
    if (statsList) {
      statsList.replaceChildren(
        detailMetricCell("Mean", fmtUsd(stats.mean), clsSign(stats.mean)),
        detailMetricCell("Median", fmtUsd(stats.median), clsSign(stats.median)),
        detailMetricCell("Std Dev", fmtUsd(stats.std, false), ""),
        detailMetricCell("Best", fmtUsd(stats.best), "pos"),
        detailMetricCell("Worst", fmtUsd(stats.worst, false), "neg")
      );
    }
    var note = $("#detail-tr-note");
    if (note) note.textContent = stats.count.toLocaleString() + " completed trades in " + bins + " equal-width bins. Net P&L is shown in USD: these exports record no account-equity or notional base, so RoboQuant's per-trade percentage axis has no EdgeOS source.";
    if (body) body.hidden = false;
    if (empty) empty.hidden = true;
    section.hidden = false;
  }

  function detailPeriodStamp(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(value || ""));
    if (!match) return null;
    return { year: match[1], month: match[2], day: match[3], hour: match[4] };
  }

  function detailWeekStart(year, month, day) {
    var ms = Date.UTC(+year, +month - 1, +day);
    var offset = (new Date(ms).getUTCDay() + 6) % 7;
    return new Date(ms - offset * 86400000).toISOString().slice(0, 10);
  }

  function detailPeriodBucket(row, mode) {
    var p = detailPeriodStamp(row.exit_timestamp);
    if (!p) return null;
    var date = p.year + "-" + p.month + "-" + p.day;
    if (mode === "hourly") return { key: date + " " + p.hour, label: date + " " + p.hour + ":00", sort: date + " " + p.hour };
    if (mode === "daily") return { key: date, label: date, sort: date };
    if (mode === "weekly") {
      var monday = detailWeekStart(p.year, p.month, p.day);
      return { key: monday, label: monday, sort: monday };
    }
    if (mode === "weekday") {
      var index = (new Date(Date.UTC(+p.year, +p.month - 1, +p.day)).getUTCDay() + 6) % 7;
      return { key: DETAIL_WEEKDAYS[index], label: DETAIL_WEEKDAYS[index], sort: String(index) };
    }
    return { key: p.year, label: p.year, sort: p.year };
  }

  function detailPeriodGroups(rows, mode) {
    var map = Object.create(null), list = [], i;
    for (i = 0; i < rows.length; i += 1) {
      var row = rows[i], bucket = detailPeriodBucket(row, mode);
      if (!bucket || !Number.isFinite(row.net_pnl)) continue;
      if (!map[bucket.key]) {
        map[bucket.key] = { key: bucket.key, label: bucket.label, sort: bucket.sort, net: 0, count: 0, wins: 0 };
        list.push(map[bucket.key]);
      }
      var group = map[bucket.key];
      group.net += row.net_pnl;
      group.count += 1;
      if (row.net_pnl > 0) group.wins += 1;
    }
    list.sort(function (a, b) {
      if (mode === "weekday") return a.sort < b.sort ? -1 : 1;
      return a.sort < b.sort ? 1 : -1;
    });
    return list;
  }

  function renderDetailPeriod() {
    var section = $("#detail-period"), body = $("#detail-period-body"), empty = $("#detail-period-empty");
    if (!section) return;
    var rows = detailPeriodRows, i, valid = 0, total = 0;
    var totalEl = $("#detail-period-total");
    for (i = 0; i < rows.length; i += 1) if (Number.isFinite(rows[i].net_pnl)) { valid += 1; total += rows[i].net_pnl; }
    if (!valid) {
      if (totalEl) { totalEl.textContent = ""; totalEl.className = ""; }
      if (body) body.hidden = true;
      if (empty) {
        empty.hidden = false;
        empty.textContent = "No completed trade rows are recorded for this strategy in this scope, so there is no period net P&L to group.";
      }
      section.hidden = false;
      return;
    }
    var groups = detailPeriodGroups(rows, DETAIL_PERIOD_MODE);
    if (totalEl) {
      totalEl.textContent = fmtUsd(total);
      totalEl.className = clsSign(total);
    }
    var titleEl = $("#detail-period-title");
    if (titleEl) titleEl.textContent = (DETAIL_PERIOD_TITLES[DETAIL_PERIOD_MODE] || "Yearly") + " closed-trade net P&L";
    var tbody = $("#detail-period-rows");
    if (tbody) tbody.innerHTML = groups.map(function (group) {
      var avg = group.count ? group.net / group.count : 0;
      var winRate = (group.count ? (group.wins / group.count * 100).toFixed(1) : "0.0") + "%";
      return "<tr><th scope='row'>" + esc(group.label) +
        "<div class='period-sub'><div>" + group.count.toLocaleString() + " trades · " + winRate + " wins</div>" +
        "<div>Avg / trade " + fmtUsd(avg) + "</div></div></th>" +
        "<td class='" + clsSign(group.net) + "'>" + fmtUsd(group.net) + "</td>" +
        "<td class='period-hide-sm'>" + group.count.toLocaleString() + "</td>" +
        "<td class='period-hide-sm'>" + winRate + "</td>" +
        "<td class='period-hide-sm " + clsSign(avg) + "'>" + fmtUsd(avg) + "</td></tr>";
    }).join("");
    var note = $("#detail-period-note");
    if (note) note.textContent = DETAIL_PERIOD_MODE === "weekday"
      ? "Weekdays are ordered Monday to Sunday. Win rate counts closed trades with net P&L above zero."
      : "Newest periods first. First and last periods may cover only part of the calendar period.";
    $$("#detail-period-modes button").forEach(function (button) {
      var selected = button.getAttribute("data-period-mode") === DETAIL_PERIOD_MODE;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (body) body.hidden = false;
    if (empty) empty.hidden = true;
    section.hidden = false;
  }


  /* Results analytics are computed from EdgeOS data only; an input the export
     does not carry becomes an explicit unavailable state, never a guess. */

  /* --- equity basis: daily recorded curve or cumulative net P&L per closed trade --- */
  function detailPerTradeSeries(strategy) {
    const key = strategy.platform + "::" + strategy.name;
    const entry = strategyTradesData && strategyTradesData[key];
    if (!entry || !entry.available || !Array.isArray(entry.rows)) return [];
    let rows = entry.rows.filter(row => Number.isFinite(row.net_pnl) && typeof row.exit_timestamp === "string");
    if (STATE.timeRange !== "all") {
      const dates = new Set(equityCurve([strategy]).map(point => point.d));
      rows = rows.filter(row => dates.has(row.exit_timestamp.slice(0, 10)));
    }
    if (!rows.length) return [];
    const sorted = rows.slice().sort((a, b) => a.exit_timestamp.localeCompare(b.exit_timestamp));
    let total = 0;
    return sorted.map((row, index) => {
      total += row.net_pnl;
      const day = row.exit_timestamp.slice(0, 10);
      return { d: day, v: total, tip: "Trade " + (index + 1) + " of " + sorted.length + " · " + day };
    });
  }
  function detailBasisSeries(strategy) {
    return STATE.detailBasis === "trade" ? detailPerTradeSeries(strategy) : detailSeries(strategy);
  }
  function detailBasisKey() { return STATE.detailBasis === "trade" ? "trade" : "daily"; }

  /* --- stat strip: commission footer + the capital-based gaps RoboQuant shows --- */
  function renderDetailCommission(strategy) {
    const node = $("#detail-commission");
    if (!node) return;
    const recorded = Number(strategy.commission_cashflow_sum_usd);
    if (!Number.isFinite(recorded) || !recorded) {
      node.textContent = "Commission is not recorded as a separate cashflow in this report.";
      return;
    }
    node.textContent = "Commission " + fmtUsd(recorded, false) +
      " · already netted in the recorded P&L (" + (strategy.quality && strategy.quality.profit_semantics ? strategy.quality.profit_semantics : "net of commission") + ")";
  }
  const DETAIL_RATIO_GAPS = [
    ["Return %", "no account equity"],
    ["CAGR", "no starting capital"],
    ["Max drawdown %", "no equity peak to divide by"],
    ["Calmar", "needs CAGR"],
    ["Sortino", "not recorded; no downside convention"]
  ];
  function renderDetailRatios() {
    const list = $("#detail-ratios"), note = $("#detail-ratios-note");
    if (!list) return;
    list.replaceChildren(...DETAIL_RATIO_GAPS.map(([label]) => detailMetricCell(label, "—")));
    if (note) note.textContent = "This report records dollar P&L and dollar drawdown, not account equity, starting capital or a dated return series, so return %, CAGR, drawdown % and Calmar have no denominator. Sortino is not recorded and is not derived from a convention the export does not state.";
  }

  /* --- win / loss split, matching the observed reference: percentages inside the
     segments, counts beneath. (The reference renders a stacked bar, not a ring.) --- */
  function renderWinLossSplit(container, m) {
    container.replaceChildren();
    const total = m.wins + m.losses;
    if (!total) {
      const empty = document.createElement("p");
      empty.className = "chart-caption";
      empty.textContent = "No non-zero closed trades to split.";
      container.append(empty);
      return;
    }
    const winShare = m.wins / total * 100, lossShare = 100 - winShare;
    const bar = document.createElement("div");
    bar.className = "showcase-split-bar";
    const win = document.createElement("span");
    win.className = "showcase-split-win";
    win.style.width = winShare.toFixed(2) + "%";
    win.textContent = Math.round(winShare) + "%";
    const loss = document.createElement("span");
    loss.className = "showcase-split-loss";
    loss.style.width = lossShare.toFixed(2) + "%";
    loss.textContent = Math.round(lossShare) + "%";
    bar.append(win, loss);
    const legend = document.createElement("p");
    legend.className = "showcase-split-legend";
    legend.textContent = "Win / loss: " + m.wins.toLocaleString() + " wins · " + m.losses.toLocaleString() + " losses";
    container.append(bar, legend);
  }

  /* --- drawdown periods & recovery, measured on the saved daily equity curve --- */
  function detailDrawdownPeriods(series) {
    const raw = [];
    let peak = -Infinity, peakDate = null, peakValue = 0, trough = Infinity, troughDate = null, open = false;
    for (const point of series) {
      const value = money(point.v);
      if (value >= peak) {
        if (open) { raw.push({ peak: peakDate, trough: troughDate, recovered: point.d, depth: peakValue - trough }); open = false; }
        peak = value; peakDate = point.d; peakValue = value;
      } else if (!open) {
        open = true; trough = value; troughDate = point.d;
      } else if (value < trough) {
        trough = value; troughDate = point.d;
      }
    }
    if (open) raw.push({ peak: peakDate, trough: troughDate, recovered: null, depth: peakValue - trough });
    const last = series.length ? series[series.length - 1].d : null;
    const days = (from, to) => {
      const a = Date.parse(from), b = Date.parse(to);
      return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 864e5) : null;
    };
    return raw.map(episode => ({
      peak: episode.peak, trough: episode.trough, recovered: episode.recovered, depth: episode.depth,
      decline: days(episode.peak, episode.trough),
      recovery: episode.recovered ? days(episode.trough, episode.recovered) : null,
      underwater: days(episode.peak, episode.recovered || last)
    })).sort((a, b) => b.depth - a.depth);
  }
  function detailDuration(days, fallback) {
    return Number.isFinite(days) ? days.toLocaleString() + "d" : (fallback || "—");
  }
  const DETAIL_PERIOD_PAGE = 5;
  let detailPeriodsPage = 0;
  let detailPeriodsCache = [];
  function renderDetailPeriodsPage(strategy) {
    const body = $("#detail-recovery-rows");
    if (!body) return;
    const pages = Math.max(1, Math.ceil(detailPeriodsCache.length / DETAIL_PERIOD_PAGE));
    detailPeriodsPage = Math.max(0, Math.min(detailPeriodsPage, pages - 1));
    const start = detailPeriodsPage * DETAIL_PERIOD_PAGE;
    const visible = detailPeriodsCache.slice(start, start + DETAIL_PERIOD_PAGE);
    body.innerHTML = visible.map(episode =>
      "<tr><th scope='row'>" + esc(episode.peak) + "</th>" +
      "<td>" + esc(episode.trough) + "</td>" +
      "<td>" + esc(episode.recovered || "Ongoing") + "</td>" +
      "<td class='neg'>" + fmtUsd(-episode.depth, false) + "</td>" +
      "<td>" + esc(detailDuration(episode.decline)) + "</td>" +
      "<td>" + esc(episode.recovered ? detailDuration(episode.recovery) : "—") + "</td>" +
      "<td>" + esc(detailDuration(episode.underwater)) + "</td></tr>"
    ).join("");
    const label = $("#detail-recovery-page");
    if (label) label.textContent = detailPeriodsCache.length
      ? (start + 1) + "–" + (start + visible.length) + " of " + detailPeriodsCache.length.toLocaleString() + " periods"
      : "No drawdown periods in this scope";
    const prev = $("#detail-recovery-prev"), next = $("#detail-recovery-next");
    if (prev) prev.disabled = detailPeriodsPage === 0;
    if (next) next.disabled = start + DETAIL_PERIOD_PAGE >= detailPeriodsCache.length;
    const pager = $("#detail-recovery-pager");
    if (pager) pager.hidden = detailPeriodsCache.length <= DETAIL_PERIOD_PAGE;
  }
  function renderDetailDrawdownPeriods(strategy) {
    const section = $("#detail-recovery");
    if (!section) return;
    const series = detailSeries(strategy);
    if (series.length < 2) { section.hidden = true; return; }
    const episodes = detailDrawdownPeriods(series);
    detailPeriodsCache = episodes;
    const recovered = episodes.filter(episode => episode.recovered);
    const ongoing = episodes.filter(episode => !episode.recovered);
    const longest = episodes.reduce((max, episode) => Math.max(max, episode.underwater || 0), 0);
    const avgRecovery = recovered.length
      ? recovered.reduce((sum, episode) => sum + (episode.recovery || 0), 0) / recovered.length : null;
    const summary = $("#detail-recovery-summary");
    if (summary) {
      summary.replaceChildren(
        detailMetricCell("Periods", episodes.length.toLocaleString()),
        detailMetricCell("Longest underwater", detailDuration(longest)),
        detailMetricCell("Avg recovery", avgRecovery === null ? "—" : detailDuration(Math.round(avgRecovery))),
        detailMetricCell("Ongoing at run end", ongoing.length ? detailDuration(Math.max(...ongoing.map(episode => episode.underwater || 0))) : "—")
      );
    }
    const note = $("#detail-recovery-note");
    if (note) note.textContent = "Deepest periods first. Average recovery includes recovered periods only. Calculated on the saved daily equity curve (" +
      series.length.toLocaleString() + " daily closes); the export has no intraday curve, so durations carry day, not hour, precision.";
    renderDetailPeriodsPage(strategy);
    section.hidden = false;
  }

  /* --- bootstrap confidence intervals: 5 columns, trade-shuffle only --- */
  function detailBootstrapMetrics(values) {
    let total = 0, peak = 0, drawdown = 0, wins = 0, grossWin = 0, grossLoss = 0;
    for (const value of values) {
      total += value;
      peak = Math.max(peak, total);
      drawdown = Math.max(drawdown, peak - total);
      if (value > 0) { wins += 1; grossWin += value; } else { grossLoss -= value; }
    }
    return {
      expectancy: values.length ? total / values.length : 0,
      winRate: values.length ? wins / values.length : 0,
      profitFactor: grossLoss ? grossWin / grossLoss : null,
      total, drawdown
    };
  }
  function renderDetailBootstrap(rows) {
    const body = $("#detail-interval-rows"), section = $("#detail-interval"), note = $("#detail-interval-note");
    if (!body || !section) return;
    const values = rows.map(row => row.net_pnl).filter(Number.isFinite);
    if (values.length < 20) {
      section.hidden = true;
      return;
    }
    const paths = 2000, state = { value: 41729 };
    const random = () => { state.value ^= state.value << 13; state.value ^= state.value >>> 17; state.value ^= state.value << 5; return (state.value >>> 0) / 4294967296; };
    const sample = new Array(values.length);
    const draws = { expectancy: [], winRate: [], profitFactor: [], total: [], drawdown: [] };
    for (let path = 0; path < paths; path++) {
      for (let index = 0; index < values.length; index++) sample[index] = values[Math.floor(random() * values.length)];
      const pathMetrics = detailBootstrapMetrics(sample);
      draws.expectancy.push(pathMetrics.expectancy);
      draws.winRate.push(pathMetrics.winRate);
      if (pathMetrics.profitFactor !== null) draws.profitFactor.push(pathMetrics.profitFactor);
      draws.total.push(pathMetrics.total);
      draws.drawdown.push(pathMetrics.drawdown);
    }
    const recorded = detailBootstrapMetrics(values);
    const percentile = (list, part) => {
      if (!list.length) return null;
      const sorted = list.slice().sort((a, b) => a - b);
      return sorted[Math.max(0, Math.ceil(part * sorted.length) - 1)];
    };
    const rowsOut = [
      ["Expectancy / trade", fmtUsd(recorded.expectancy), draws.expectancy, value => fmtUsd(value)],
      ["Win rate", (recorded.winRate * 100).toFixed(1) + "%", draws.winRate, value => (value * 100).toFixed(1) + "%"],
      ["Profit factor", recorded.profitFactor === null ? "—" : recorded.profitFactor.toFixed(2), draws.profitFactor, value => value.toFixed(2)],
      ["Total net P&L", fmtUsd(recorded.total), draws.total, value => fmtUsd(value)],
      ["Max drawdown", fmtUsd(-recorded.drawdown, false), draws.drawdown, value => fmtUsd(-value, false)]
    ];
    body.innerHTML = rowsOut.map(([label, actual, list, format]) => {
      const low = percentile(list, 0.025), median = percentile(list, 0.5), high = percentile(list, 0.975);
      return "<tr><th scope='row'>" + esc(label) + "</th>" +
        "<td>" + esc(actual) + "</td>" +
        "<td>" + esc(low === null ? "—" : format(low)) + "</td>" +
        "<td>" + esc(median === null ? "—" : format(median)) + "</td>" +
        "<td>" + esc(high === null ? "—" : format(high)) + "</td></tr>";
    }).join("");
    if (note) note.textContent = paths.toLocaleString() + " trade-shuffle resamples with replacement of the " +
      values.length.toLocaleString() + " recorded closed-trade rows (seed 41729). Drawdown is measured inside each resampled sequence. " +
      "Bounds are the 2.5th, 50th and 97.5th resampled percentiles and describe this recorded sample, not a forecast. " +
      "Sharpe, Sortino and percentage returns are not resampled: a shuffled sequence has no dates and no capital base, and the export records one timestamp per trade rather than a holding period.";
    section.hidden = false;
  }

  /* --- blocks the recorded export cannot support, with the exact missing input --- */
  function renderDetailUnavailableBlocks(strategy) {
    const key = strategy.platform + "::" + strategy.name;
    const entry = strategyTradesData && strategyTradesData[key];
    const rows = entry && entry.available && Array.isArray(entry.rows) ? entry.rows : [];
    const withPrices = rows.length > 0 && rows.every(row => Number.isFinite(row.entry_price) && Number.isFinite(row.exit_price));
    const excursion = $("#detail-excursions-state");
    if (excursion) excursion.textContent = withPrices
      ? "Per-trade entry and exit prices are recorded, but this report has no intrabar extremes, so a maximum adverse and maximum favourable excursion cannot be measured for either side of each trade."
      : "This report records closed-trade net P&L and timestamps only — no entry price, exit price or intrabar extremes — so maximum adverse excursion (MAE) and maximum favourable excursion (MFE) cannot be computed. A scattershot of P&L in points would be invented data, so no scatter is drawn.";
    const alpha = $("#detail-alpha-beta-state");
    if (alpha) alpha.innerHTML =
      "<p>Alpha, beta, R², buy &amp; hold return, PSR, skew and kurtosis are all per-bar regressions of strategy returns on the instrument's buy-and-hold returns.</p>" +
      "<p>This report carries a daily P&amp;L series and closed-trade rows for " + esc(strategy.instrument || "the instrument") +
      ", but no bar prices for it — EdgeOS records no open/high/low/close series here — so the regression has no independent variable and no scatter is drawn.</p>" +
      "<p class='chart-caption'>If these were ever computed: beta is the regression slope, alpha the intercept annualised, R² the explained variance, and PSR the probability that true Sharpe exceeds zero after correcting for sample length, skew and fat tails. Those definitions are descriptions of the measure, not a claim of edge.</p>";
    const regime = $("#detail-regime-state");
    if (regime) regime.textContent = rows.length
      ? "Regimes are labelled from the instrument's 50-bar lookback percent change (bull / bear / range), then each trade is assigned by its entry time. No bar series for " +
        (strategy.instrument || "the instrument") + " is recorded in this export, so no trade can be labelled and no regime table is drawn. The recorded groupings that do exist are under “Trades by side and instrument”."
      : "No closed-trade rows are recorded for this report, so there is nothing to assign to a regime.";
  }

  /* --- single hook, called after the existing Results sections render --- */
  function renderDetailResultsExtras(strategy) {
    if (!strategy) return;
    renderDetailCommission(strategy);
    renderDetailRatios();
    renderDetailUnavailableBlocks(strategy);
    renderDetailDrawdownPeriods(strategy);
    const range = STATE.timeRange;
    return loadStrategyTrades().then(data => {
      if (STATE.detail !== strategy || STATE.timeRange !== range) return;
      const entry = data[strategy.platform + "::" + strategy.name];
      const rows = entry && entry.available && Array.isArray(entry.rows) ? entry.rows : [];
      const dates = new Set(detailSeries(strategy).map(point => point.d));
      const scoped = range === "all" ? rows : rows.filter(row => row.exit_timestamp && dates.has(String(row.exit_timestamp).slice(0, 10)));
      renderDetailBootstrap(scoped);
      renderDetailUnavailableBlocks(strategy);
    }).catch(() => {
      const section = $("#detail-interval");
      if (section) section.hidden = true;
    });
  }

  /* --- controls: equity basis toggle and the drawdown pager --- */
  const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const compactUsd = v => {
    v = Math.round(money(v));
    const abs = Math.abs(v).toLocaleString("en-US");
    return (v > 0 ? "+$" : v < 0 ? "−$" : "$") + abs;
  };
  /* Monthly grid, daily distribution and side/instrument split all derive from the
     recorded rows only; each section hides itself when the report has no rows.
     The trade-return histogram, USD heat legend and period table use the same rows. */
  function renderDetailResultsSections(strategy) {
    var sections = ["#detail-monthly", "#detail-distribution", "#detail-breakdown", "#detail-timing", "#detail-recovery", "#detail-interval", "#detail-yearly", "#detail-holding", "#detail-trade-return", "#detail-period"].map(function (id) { return $(id); }).filter(Boolean);
    sections.forEach(function (section) { section.hidden = true; });
    var range = STATE.timeRange;
    return loadStrategyTrades().then(function (data) {
      if (STATE.detail !== strategy || STATE.timeRange !== range) return;
      var entry = data[strategy.platform + "::" + strategy.name];
      if (!entry || !entry.available || !Array.isArray(entry.rows) || !entry.rows.length) {
        detailPeriodRows = [];
        renderTradeReturnDistribution([]);
        renderDetailPeriod();
        return;
      }
      var valid = entry.rows.every(function (row) { return Number.isFinite(row.net_pnl) && typeof row.exit_timestamp === "string"; });
      if (!valid) {
        detailPeriodRows = [];
        renderTradeReturnDistribution([]);
        renderDetailPeriod();
        return;
      }
      var dates = new Set(detailSeries(strategy).map(function (point) { return point.d; }));
      var rows = range === "all" ? entry.rows : entry.rows.filter(function (row) { return dates.has(row.exit_timestamp.slice(0, 10)); });
      var activity = (entry.daily_activity || []).filter(function (day) { return dates.has(day.date); });
      if (!rows.length || !activity.length) {
        detailPeriodRows = rows;
        renderTradeReturnDistribution(rows);
        renderDetailPeriod();
        return;
      }

      var months = new Map();
      for (var d = 0; d < activity.length; d += 1) {
        var day = activity[d], monthKey = day.date.slice(0, 7);
        months.set(monthKey, (months.get(monthKey) || 0) + day.net_pnl);
      }
      var years = [];
      months.forEach(function (value, key) {
        var year = key.slice(0, 4);
        if (years.indexOf(year) === -1) years.push(year);
      });
      years.sort();
      var maxAbsMonth = 0;
      months.forEach(function (value) { if (Math.abs(value) > maxAbsMonth) maxAbsMonth = Math.abs(value); });
      if (years.length && $("#detail-monthly")) {
        $("#detail-monthly-head").innerHTML = "<tr><th>Year</th>" + MONTH_LABELS.map(function (label) { return "<th>" + label + "</th>"; }).join("") + "<th>Year total</th></tr>";
        $("#detail-monthly-rows").innerHTML = years.map(function (year) {
          var cells = MONTH_LABELS.map(function (_, index) {
            var key = year + "-" + String(index + 1).padStart(2, "0");
            if (!months.has(key)) return ["—", "", ""];
            var value = months.get(key);
            return [compactUsd(value), clsSign(value), monthlyHeatTone(value, maxAbsMonth)];
          });
          var total = 0;
          months.forEach(function (value, key) { if (key.indexOf(year + "-") === 0) total += value; });
          cells.push([compactUsd(total), clsSign(total), monthlyHeatTone(total, maxAbsMonth)]);
          return "<tr><th scope='row'>" + year + "</th>" + cells.map(function (cell) {
            var heat = cell[2];
            var cls = (cell[1] || "") + (heat ? " " + heat.cls : "");
            return "<td class='" + cls + "'" + (heat ? " style='--heat-a:" + heat.a + "'" : "") + ">" + esc(cell[0]) + "</td>";
          }).join("") + "</tr>";
        }).join("");
        var legendLo = $("#detail-monthly-legend-lo"), legendHi = $("#detail-monthly-legend-hi");
        if (legendLo && legendHi && maxAbsMonth > 0) {
          legendLo.textContent = fmtUsd(-maxAbsMonth);
          legendHi.textContent = fmtUsd(maxAbsMonth);
        }
        $("#detail-monthly-note").textContent = "Monthly net P&L in USD, summed from the recorded daily activity. RoboQuant shows percent returns; these exports record no account-equity base, so the cells and the colour scale stay in USD, bound to the largest absolute month in this scope. A dash means the month has no recorded observations.";
        $("#detail-monthly").hidden = false;
      }

      var active = activity.filter(function (day) { return day.closed_rows > 0; }).map(function (day) { return day.net_pnl; });
      if (active.length && $("#detail-distribution")) {
        var values = active.slice().sort(function (a, b) { return a - b; });
        var median = values.length % 2 ? values[(values.length - 1) / 2] : (values[values.length / 2 - 1] + values[values.length / 2]) / 2;
        var mean = values.reduce(function (sum, value) { return sum + value; }, 0) / values.length;
        var bound = Math.max(Math.abs(values[0]), Math.abs(values[values.length - 1])) || 1;
        var buckets = [];
        for (var b = 0; b < 9; b += 1) {
          var low = -bound + (2 * bound) * b / 9, high = -bound + (2 * bound) * (b + 1) / 9;
          buckets.push({
            low: low, high: high,
            count: values.filter(function (value) { return value >= low && (b === 8 ? value <= high : value < high); }).length
          });
        }
        var peak = Math.max.apply(null, buckets.map(function (bucket) { return bucket.count; })) || 1;
        $("#detail-distribution-rows").innerHTML = buckets.map(function (bucket) {
          return "<li><span class='dist-range'>" + compactUsd(bucket.low) + " to " + compactUsd(bucket.high) + "</span><span class='dist-bar " + clsSign(bucket.low + bucket.high) + "' style='width:" + (bucket.count / peak * 100).toFixed(2) + "%'></span><span class='dist-count'>" + bucket.count + "</span></li>";
        }).join("");
        $("#detail-distribution-note").textContent = active.length.toLocaleString() + " active days · mean " + fmtUsd(mean) + " · median " + fmtUsd(median) + " · best " + fmtUsd(values[values.length - 1]) + " · worst " + fmtUsd(values[0]) + ". Active days only; flat days carry no trade.";
        $("#detail-distribution").hidden = false;
      }

      var statRow = function (label, list) {
        var wins = list.filter(function (row) { return row.net_pnl > 0; }).length;
        var net = list.reduce(function (sum, row) { return sum + row.net_pnl; }, 0);
        return "<tr><th scope='row'>" + esc(label) + "</th><td>" + list.length.toLocaleString() + "</td><td>" + (wins / list.length * 100).toFixed(1) + "%</td><td class='" + clsSign(net) + "'>" + fmtUsd(net) + "</td></tr>";
      };
      var group = function (label, key, list) { return list.length ? statRow(label + " " + key, list) : ""; };
      var byKey = function (key) {
        var map = new Map();
        for (var r = 0; r < rows.length; r += 1) {
          var value = key(rows[r]);
          if (typeof value !== "string" || !value) continue;
          if (!map.has(value)) map.set(value, []);
          map.get(value).push(rows[r]);
        }
        return Array.from(map).sort(function (a, b) { return b[1].length - a[1].length; });
      };
      var bySide = byKey(function (row) { return row.side; });
      var byInstrument = byKey(function (row) { return row.instrument; });
      var body = bySide.map(function (pair) { return group("Side", pair[0], pair[1]); }).join("") + byInstrument.map(function (pair) { return group("Instrument", pair[0], pair[1]); }).join("");
      if (body && $("#detail-breakdown")) {
        $("#detail-breakdown-rows").innerHTML = body;
        $("#detail-breakdown-note").textContent = rows.length.toLocaleString() + " recorded closed-trade rows in this scope, grouped from the exported side and instrument fields. Win rate counts rows with net P&L above zero.";
        $("#detail-breakdown").hidden = false;
      }

      var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      var bucket = function (keyFn, order) {
        var map = new Map();
        for (var r = 0; r < rows.length; r += 1) {
          var key = keyFn(rows[r]);
          if (key === null) continue;
          if (!map.has(key)) map.set(key, []);
          map.get(key).push(rows[r]);
        }
        return order ? order.filter(function (key) { return map.has(key); }).map(function (key) { return [key, map.get(key)]; }) : Array.from(map);
      };
      var weekday = bucket(function (row) {
        var parsed = new Date(String(row.entry_timestamp).slice(0, 10) + "T00:00:00Z");
        return Number.isNaN(parsed.getTime()) ? null : WEEKDAYS[parsed.getUTCDay()];
      }, WEEKDAYS);
      var hour = bucket(function (row) {
        return /^\d{4}-\d{2}-\d{2} \d{2}/.test(String(row.entry_timestamp)) ? String(row.entry_timestamp).slice(11, 13) + ":00" : null;
      }).sort(function (a, b) { return a[0].localeCompare(b[0]); });
      if ((weekday.length || hour.length) && $("#detail-timing")) {
        $("#detail-timing-weekday").innerHTML = weekday.map(function (pair) { return statRow(pair[0], pair[1]); }).join("") || "<tr><td colspan='4'>No recorded weekday field.</td></tr>";
        $("#detail-timing-hour").innerHTML = hour.map(function (pair) { return statRow(pair[0], pair[1]); }).join("") || "<tr><td colspan='4'>No recorded entry timestamp.</td></tr>";
        $("#detail-timing-note").textContent = rows.length.toLocaleString() + " recorded closed-trade rows in this scope. Weekdays and hours come from the recorded entry timestamp exactly as exported, without timezone conversion.";
        $("#detail-timing").hidden = false;
      }

      var byYear = new Map();
      for (var y = 0; y < rows.length; y += 1) {
        var year = String(rows[y].exit_timestamp).slice(0, 4);
        if (!/^\d{4}$/.test(year)) continue;
        if (!byYear.has(year)) byYear.set(year, []);
        byYear.get(year).push(rows[y]);
      }
      if (byYear.size && $("#detail-yearly")) {
        var yearOrder = Array.from(byYear.keys()).sort();
        $("#detail-yearly-rows").innerHTML = yearOrder.map(function (yearKey) {
          var list = byYear.get(yearKey), wins = list.filter(function (row) { return row.net_pnl > 0; }).length;
          var net = list.reduce(function (sum, row) { return sum + row.net_pnl; }, 0);
          var draw = 0;
          try { draw = researchRisk(list).maxDrawdown; } catch (error) { draw = 0; }
          return "<tr><th scope='row'>" + yearKey + "</th><td>" + list.length.toLocaleString() + "</td><td>" + (wins / list.length * 100).toFixed(1) + "%</td><td class='" + clsSign(net) + "'>" + fmtUsd(net) + "</td><td class='neg'>−" + fmtUsd(draw, false) + "</td></tr>";
        }).join("");
        $("#detail-yearly-note").textContent = "Recorded closed trades grouped by the calendar year of the recorded exit timestamp. Drawdown is measured from the running peak inside each year, so it restarts every January.";
        $("#detail-yearly").hidden = false;
      }

      var spans = rows.map(function (row) {
        var start = Date.parse(String(row.entry_timestamp).replace(" ", "T") + "Z");
        var end = Date.parse(String(row.exit_timestamp).replace(" ", "T") + "Z");
        return Number.isFinite(start) && Number.isFinite(end) && end >= start ? end - start : null;
      }).filter(function (value) { return value !== null; });
      if (spans.length && $("#detail-holding")) {
        var bands = [[0, 6e4, "Under 1 minute"], [6e4, 36e5, "1 to 60 minutes"], [36e5, 144e5, "1 to 4 hours"], [144e5, 432e5, "4 to 12 hours"], [432e5, 864e5, "12 to 24 hours"], [864e5, 2592e5, "1 to 3 days"], [2592e5, Infinity, "Over 3 days"]];
        var bandCounts = bands.map(function (band) { return spans.filter(function (value) { return value >= band[0] && value < band[1]; }).length; });
        var bandPeak = Math.max.apply(null, bandCounts) || 1;
        $("#detail-holding-rows").innerHTML = bands.map(function (band, index) {
          return "<li><span class='dist-range'>" + band[2] + "</span><span class='dist-bar plain' style='width:" + (bandCounts[index] / bandPeak * 100).toFixed(2) + "%'></span><span class='dist-count'>" + bandCounts[index] + "</span></li>";
        }).join("");
        $("#detail-holding-note").textContent = spans.length.toLocaleString() + " recorded closed-trade rows with usable entry and exit timestamps · median " + Math.round(spans.slice().sort(function (a, b) { return a - b; })[Math.floor(spans.length / 2)] / 60000) + " minutes. Clock difference between the exported timestamps, not trading time.";
        $("#detail-holding").hidden = false;
      }

      /* Same recorded rows, no extra source. */
      renderTradeReturnDistribution(rows);
      detailPeriodRows = rows;
      renderDetailPeriod();
    }).catch(function () {
      detailPeriodRows = [];
      renderTradeReturnDistribution([]);
      renderDetailPeriod();
    });
  }


  async function renderDetailMetrics(strategy) {
    const list = $("#detail-metrics"), note = $("#detail-metrics-note");
    let s = strategy;
    const range = STATE.timeRange;
    if (range !== "all") {
      list.replaceChildren(detailMetricCell("Loading period metrics…", ""));
      if (note) note.textContent = "";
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
        list.replaceChildren(detailMetricCell("Period metrics could not load. Select the period again to retry.", ""));
        if (note) note.textContent = "";
        return;
      }
    }
    const rows = detailMetricRows(s, range === "all");
    list.replaceChildren(...rows.map(([label, value, tone]) => detailMetricCell(label, value, tone)));
    if (note) note.textContent = range === "all"
      ? "Daily net P&L aggregates from the recorded report. “Source events” counts exported events; “closed trade / exit rows” counts exit rows, not round-trip trades. Commission and positive active months are recorded for the full report."
      : "Daily net P&L aggregates over the selected period. “Source events” counts exported events; “closed trade / exit rows” counts exit rows, not round-trip trades. Commission and positive active months are not recalculated for a partial period.";
    renderTradeLedger(strategy, range);
    renderDetailResultsSections(strategy);
    renderDetailResultsExtras(strategy);
  }

  (function initDetailBasisControls() {
    if (STATE.detailBasis !== "trade") STATE.detailBasis = "daily";
    const group = $("#detail-basis");
    if (group) {
      const sync = basis => {
        $$("#detail-basis button").forEach(button => {
          const on = button.dataset.basis === basis;
          button.classList.toggle("active", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
        });
      };
      group.addEventListener("click", event => {
        const button = event.target.closest("button[data-basis]");
        if (!button) return;
        STATE.detailBasis = button.dataset.basis === "trade" ? "trade" : "daily";
        sync(STATE.detailBasis);
        if (STATE.detail) renderStrategyCurve(STATE.detail);
      });
      sync(STATE.detailBasis);
    }
    $("#detail-recovery-prev")?.addEventListener("click", () => {
      detailPeriodsPage -= 1;
      if (STATE.detail) renderDetailPeriodsPage(STATE.detail);
    });
    $("#detail-recovery-next")?.addEventListener("click", () => {
      detailPeriodsPage += 1;
      if (STATE.detail) renderDetailPeriodsPage(STATE.detail);
    });
  })();

  function detailDrawdownSeries(series) {
    let peak = -Infinity;
    return series.map(point => {
      const value = money(point.v);
      peak = Math.max(peak, value);
      return { d: point.d, v: value - peak, tip: point.tip };
    });
  }
  function renderStrategyCurve(s) {
    if (!s) return;
    const base = detailBasisSeries(s);
    const drawdown = detailDrawdownSeries(base);
    const note = $("#detail-equity-note");
    if (note) note.textContent = !base.length ? "No dated observations"
      : STATE.detailBasis === "trade"
        ? base.length.toLocaleString() + " closed trades · cumulative net P&L · x-axis follows trade order" + (STATE.timeRange === "all" ? "" : " (active range)")
        : base[0].d + " to " + base.at(-1).d + " · daily net P&L, drawdown below";
    const dataSource = STATE.timeRange === "all" ? s : strategyTradesData?.[s.platform + "::" + s.name]?.daily_activity || s;
    const canvas = $("#detail-canvas"), ddCanvas = $("#detail-dd-canvas");
    /* The two plots share one x-axis: the equity plot draws the vertical grid, the
       drawdown plot under it draws the single date row and reuses the same padding. */
    renderEquityChart(canvas, dataSource, detailBasisKey() + "|" + STATE.timeRange + "|equity", () => base, null, s, { variant: "equity", xLabels: false });
    if (!canvas || !ddCanvas) return;
    const pad = canvas._equityLayout ? { left: canvas._equityLayout.leftPad, right: canvas._equityLayout.rightPad } : null;
    renderEquityChart(ddCanvas, dataSource, detailBasisKey() + "|" + STATE.timeRange + "|drawdown", () => drawdown, null, s, { variant: "drawdown", pad, xLabels: true });
  }
  let strategyProfilesPromise;
  async function renderStrategyProfile(strategy) {
    $("#profile-summary").textContent = "Loading strategy profile…";
    $("#profile-version-note").textContent = "";
    $("#profile-version-note").hidden = true;
    $("#profile-rules").hidden = false;
    $("#profile-details").open = false;
    $("#profile-parameter-details").open = false;
    $("#profile-asset").textContent = strategy.instrument || "Not recorded";
    $("#profile-period").textContent = strategy.first_date && strategy.last_date ? strategy.first_date + " to " + strategy.last_date : "Not recorded";
    $("#profile-period-hint").textContent = Number.isFinite(strategy.active_days) && strategy.active_days > 0 ? strategy.active_days + " active days" : "";
    $("#profile-variant").textContent = strategy.platform;
    $("#profile-parameter-label").textContent = "Platform parameters";
    $("#profile-parameter-summary").textContent = "Checking recorded information…";
    $("#profile-parameter-count").textContent = "";
    for (const id of ["profile-thesis", "profile-rules", "profile-source-note", "profile-parameter-note", "profile-parameters"]) $("#" + id).textContent = "";
    try {
      if (!strategyProfilesPromise) strategyProfilesPromise = fetch("data/strategy-profiles.json?v=61e88761b181").then(response => {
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
      $("#profile-parameter-count").textContent = profile.parameters.length ? profile.parameters.length + " values" : "";
      $("#profile-parameter-note").textContent = profile.parameter_note || "";
      $("#profile-parameters").innerHTML = profile.parameters.map(item => "<dt>" + esc(item.name) + "</dt><dd>" + esc(item.value) + "</dd>").join("");
    } catch {
      if (STATE.detail !== strategy) return;
      $("#profile-summary").textContent = "Detailed strategy notes are unavailable. The asset and period above come from the recorded results.";
      $("#profile-parameter-summary").textContent = "Not captured in the available record";
      $("#profile-parameter-count").textContent = "";
    }
  }
  /* Prop-firm evaluation. Presets are published firm rule sets applied in dollars
     to the recorded daily closes. Recorded data is end-of-day only: anything a firm
     enforces intraday cannot be proven from closes, so each rule reports what the
     closes show and never a compliance certificate. */
  const PROP_PRESETS = {
    "ftmo-2step": {
      label: "FTMO CFD \u00b7 2-Step",
      kind: "static",
      source: "FTMO 2-Step Challenge and FTMO Account trading objectives",
      url: "https://ftmo.com/en/trading-objectives/",
      retrieved: "2026-12-07",
      notes: "Profit target 10% (Verification 5%), Maximum Daily Loss 5% of initial capital measured from the 00:00 CE(S)T balance, Maximum Loss 10% of initial capital as a static floor, 4 minimum trading days in both phases and none on the FTMO Account, no consistency rule on 2-Step, unlimited trading period, reward up to 90%.",
      sizes: [10000, 25000, 50000, 100000, 200000].map(value => ({
        value,
        target: value * 0.1,
        maxDaily: value * 0.05,
        maxTotal: value * 0.1,
        minDays: 4,
        maxContracts: null
      }))
    },
    "apex-eod": {
      label: "Apex EOD",
      kind: "eod",
      source: "Apex Trader Funding EOD Evaluation, EOD Performance Account and EOD payouts",
      url: "https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/",
      retrieved: "2026-12-07",
      notes: "EOD Evaluation: the 30 consecutive calendar days run from account purchase, so that row stays unavailable until an account start date is entered and is never inferred from the first recorded trade. The EOD threshold is recalculated at each 4:59:59 PM ET close from the highest EOD balance, never moves down, and is enforced intraday for the next session, so it is computable from daily closes while an intraday dip that recovered by the close is not. No minimum trading days and no consistency rule during evaluation. A passing evaluation must be activated as a Performance Account within 7 days. Evaluation drawdown trails uncapped on Tradovate and locks at the target balance on Rithmic and WealthCharts. The EOD Performance Account pays 100% with 5 qualifying days at the per-size minimum daily profit, a $500 minimum payout, 50% consistency and at most 6 payouts; its daily loss limit is tier-based and not published per size.",
      sizes: [
        { value: 25000, target: 1500, maxEod: 1000, maxDaily: 500, maxContracts: 4, minDailyProfit: 100, minPayout: 500, minBalance: 26600 },
        { value: 50000, target: 3000, maxEod: 2000, maxDaily: 1000, maxContracts: 6, minDailyProfit: 250, minPayout: 500, minBalance: 52600 },
        { value: 100000, target: 6000, maxEod: 3000, maxDaily: 1500, maxContracts: 8, minDailyProfit: 300, minPayout: 500, minBalance: 103600 },
        { value: 150000, target: 9000, maxEod: 4000, maxDaily: 2000, maxContracts: 12, minDailyProfit: 350, minPayout: 500, minBalance: 154600 }
      ]
    }
  };
  let propPath = "challenge", propFirm = "ftmo-2step", propSize = 100000, propStart = "", propPlatform = "tradovate";
  function propDailyIncrements(strategy) {
    const out = [];
    let previous = 0;
    for (const point of detailSeries(strategy)) { out.push({ d: point.d, net: point.v - previous }); previous = point.v; }
    return out;
  }
  function evaluatePropRun(daily, size, preset, funded, platform) {
    const trailing = preset.kind === "eod";
    const drawdown = trailing ? size.maxEod : size.maxTotal;
    const lock = trailing && (funded ? size.value + 100 : platform === "tradovate" ? null : size.value + size.target);
    let balance = size.value, peak = size.value, threshold = size.value - drawdown,
      worstDay = 0, worstDayDate = null, maxDrop = 0, targetDate = null, breachDate = null,
      room = null, roomDate = null, qualifyingDays = 0;
    for (const day of daily) {
      const start = balance;
      balance += day.net;
      const loss = start - balance;
      if (loss > worstDay) { worstDay = loss; worstDayDate = day.d; }
      if (balance <= threshold && !breachDate) breachDate = day.d;
      if (room === null || balance - threshold < room) { room = balance - threshold; roomDate = day.d; }
      if (peak - balance > maxDrop) maxDrop = peak - balance;
      if (size.minDailyProfit != null && day.net >= size.minDailyProfit) qualifyingDays++;
      if (balance > peak) {
        peak = balance;
        threshold = Math.max(threshold, lock == null ? peak - drawdown : Math.min(peak - drawdown, lock));
      }
      if (size.target != null && !targetDate && balance - size.value >= size.target) targetDate = day.d;
    }
    const best = daily.reduce((a, b) => (b.net > a.net ? b : a), daily[0] || { net: 0, d: null });
    const net = balance - size.value;
    return {
      size: size.value, net, end: balance, days: daily.length, worstDay, worstDayDate, maxDrop,
      targetDate, breachDate, room, roomDate, qualifyingDays, best,
      bestPct: net > 0 ? (best.net / net) * 100 : null
    };
  }
  const propMoney = value => (value < 0 ? "-$" : "$") + Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function propRuleRows(preset, size, path, run, lastDay, startDate) {
    const rows = [];
    const add = (rule, limit, recorded, state) => rows.push({ rule, limit, recorded, state });
    const worstDay = run.worstDay ? "-" + propMoney(run.worstDay) + " worst close-to-close day" : "No losing close";
    const dailyState = run.worstDay > size.maxDaily ? "fail" : "pass";
    const floorRoom = run.room == null ? "n/a" : propMoney(run.room) + " above the threshold on " + run.roomDate;
    if (preset.kind === "eod") {
      if (path === "challenge") {
        add("Profit target", propMoney(size.target) + " (6%)", run.targetDate ? propMoney(run.net) + " reached " + run.targetDate : propMoney(run.net) + " of " + propMoney(size.target), run.targetDate ? "pass" : "fail");
        add("Daily loss limit", propMoney(size.maxDaily) + ", fixed during the session", worstDay, dailyState);
        add("EOD drawdown", propMoney(size.maxEod) + ", trailing at each close", run.breachDate ? "touched on " + run.breachDate : "closest close " + floorRoom, run.breachDate ? "fail" : "pass");
        const elapsed = startDate ? Math.round((Date.parse(lastDay) - Date.parse(startDate)) / 86400000) + 1 : null;
        add("Access period", "30 days from account purchase",
          elapsed === null ? "Unavailable without an account start date" : elapsed + " calendar days to the last recorded close",
          elapsed === null ? "na" : (elapsed <= 30 ? "pass" : "fail"));
        if (run.targetDate) add("PA activation", "7 days after passing", "Passed " + run.targetDate + "; activation not recorded", "na");
        add("Minimum trading days", "None, may pass in one day", run.days + " recorded trading days", "na");
        add("Consistency", "Not applied during evaluation", "n/a", "na");
        add("Max contracts", String(size.maxContracts), "Recorded data carries no contract count", "na");
      } else {
        add("EOD drawdown", propMoney(size.maxEod) + ", trailing, locks at " + propMoney(size.value + 100), run.breachDate ? "touched on " + run.breachDate : "closest close " + floorRoom, run.breachDate ? "fail" : "pass");
        add("Daily loss limit", "Tier-based, not published per size", "Cannot be evaluated from this source", "na");
        add("Payout qualifying days", "5 days of at least " + propMoney(size.minDailyProfit), run.qualifyingDays + " recorded days met it", run.qualifyingDays >= 5 ? "pass" : "fail");
        add("Minimum balance to request", propMoney(size.minBalance), "Ending balance " + propMoney(run.end), run.end >= size.minBalance ? "pass" : "fail");
        add("Consistency", "No day at 50% or more of profit since the last payout", run.bestPct === null ? "Not measurable: the run has no net profit" : run.bestPct.toFixed(1) + "% (" + propMoney(run.best.net) + " on " + run.best.d + ")", run.bestPct === null ? "na" : (run.bestPct < 50 ? "pass" : "fail"));
        add("Minimum payout", propMoney(size.minPayout), "No payout ledger inside this report", "na");
        add("Max payouts", "6 per account", "No payout ledger inside this report", "na");
        add("Payout split", "100%", "Not evaluable from a daily curve", "na");
      }
    } else if (path === "challenge") {
      add("Profit target", propMoney(size.target) + " (10%)", run.targetDate ? propMoney(run.net) + " reached " + run.targetDate : propMoney(run.net) + " of " + propMoney(size.target), run.targetDate ? "pass" : "fail");
      add("Maximum daily loss", propMoney(size.maxDaily) + " (5% of initial capital, 00:00 CE(S)T balance)", worstDay, dailyState);
      add("Maximum loss", propMoney(size.maxTotal) + " (10% static floor)", run.breachDate ? "floor touched on " + run.breachDate : "closest close " + floorRoom, run.breachDate ? "fail" : "pass");
      add("Minimum trading days", String(size.minDays), run.days + " recorded trading days", run.days >= size.minDays ? "pass" : "fail");
      add("Consistency", "Not applied on 2-Step", "n/a", "na");
      add("Trading period", "Unlimited", "Last recorded close " + lastDay, "na");
      add("Reward split", "Up to 90%", "Not evaluable from a daily curve", "na");
    } else {
      add("Profit target", "None on the FTMO Account", "Funded accounts do not re-qualify", "na");
      add("Maximum daily loss", propMoney(size.maxDaily) + " (5% of initial capital)", worstDay, dailyState);
      add("Maximum loss", propMoney(size.maxTotal) + " (10% static floor)", run.breachDate ? "floor touched on " + run.breachDate : "closest close " + floorRoom, run.breachDate ? "fail" : "pass");
      add("Minimum trading days", "None on the FTMO Account", run.days + " recorded trading days", "na");
      add("Consistency", "Not applied on 2-Step", "n/a", "na");
      add("Trading period", "Unlimited", "Last recorded close " + lastDay, "na");
      add("Reward split", "Up to 90%", "Not evaluable from a daily curve", "na");
    }
    return rows;
  }
  function renderDetailProp() {
    const strategy = STATE.detail;
    if (!strategy) return;
    const preset = PROP_PRESETS[propFirm];
    const sizeSelect = $("#prop-size");
    if (!preset.sizes.some(entry => entry.value === propSize)) propSize = preset.sizes[Math.min(2, preset.sizes.length - 1)].value;
    if (sizeSelect && sizeSelect.dataset.firm !== propFirm) {
      sizeSelect.dataset.firm = propFirm;
      sizeSelect.replaceChildren(...preset.sizes.map(entry => new Option("$" + entry.value.toLocaleString("en-US"), String(entry.value))));
    }
    if (sizeSelect) sizeSelect.value = String(propSize);
    const eod = preset.kind === "eod";
    const startField = $("#prop-start-field"), platformField = $("#prop-platform-field");
    if (startField) startField.hidden = !(eod && propPath === "challenge");
    if (platformField) platformField.hidden = !(eod && propPath === "challenge");
    const startInput = $("#prop-start"), platformSelect = $("#prop-platform");
    if (startInput) startInput.value = propStart;
    if (platformSelect) platformSelect.value = propPlatform;
    const status = $("#detail-prop-status"), body = $("#prop-rule-rows"), summary = $("#prop-summary"), provenance = $("#prop-provenance");
    if (!body) return;
    body.replaceChildren();
    const daily = propDailyIncrements(strategy);
    if (!daily.length) {
      if (status) status.textContent = "This report has no recorded daily activity inside the selected period, so no prop rule can be evaluated for it.";
      if (summary) summary.hidden = true;
      if (provenance) provenance.textContent = "";
      return;
    }
    const size = preset.sizes.find(entry => entry.value === propSize) || preset.sizes[0];
    const funded = propPath === "funded";
    const run = evaluatePropRun(daily, size, preset, funded, propPlatform);
    for (const row of propRuleRows(preset, size, propPath, run, daily[daily.length - 1].d, propStart)) {
      const tr = document.createElement("tr");
      const labels = { pass: "Pass at closes", fail: "Breach at closes", na: "Unavailable" };
      [row.rule, row.limit, row.recorded, labels[row.state]].forEach((text, index) => {
        const cell = document.createElement(index === 3 ? "th" : "td");
        cell.textContent = text;
        if (index === 3) { cell.scope = "row"; cell.className = "prop-" + row.state; }
        tr.append(cell);
      });
      body.append(tr);
    }
    if (status) status.textContent = "Recorded run applied 1:1 in dollars onto a " + propMoney(size.value) + " " + (funded ? "funded" : "evaluation") + " account. Only end-of-day closes are recorded, so a limit exceeded intraday and recovered by the close cannot be detected here." + (preset.kind === "eod" && !funded ? (propPlatform === "tradovate" ? " Evaluation drawdown is applied uncapped, the conservative reading; Apex locks it at the target balance on Rithmic and WealthCharts." : " Evaluation drawdown is locked at the target balance, as Apex does on Rithmic and WealthCharts.") : "");
    if (summary) {
      summary.hidden = false;
      const items = [
        ["Path", funded ? "Funded" : "Challenge", null],
        ["Net on account", propMoney(run.net), null],
        ["Ending balance", propMoney(run.end), null],
        ["Worst day", run.worstDay ? "-" + propMoney(run.worstDay) : "No losing close", run.worstDay && run.worstDayDate ? "on " + run.worstDayDate : null],
        ["Max drawdown", "-" + propMoney(run.maxDrop), "peak to trough"]
      ];
      summary.replaceChildren(...items.map(([term, value, sub]) => {
        const wrap = document.createElement("div");
        const dt = document.createElement("dt"); dt.textContent = term;
        const dd = document.createElement("dd"); dd.textContent = value;
        if (sub) {
          const note = document.createElement("span");
          note.className = "prop-sub";
          note.textContent = sub;
          dd.append(note);
        }
        wrap.append(dt, dd);
        return wrap;
      }));
    }
    if (provenance) provenance.textContent = preset.source + ", retrieved " + preset.retrieved + ". " + preset.notes + " Source: " + preset.url;
  }
  document.querySelectorAll(".prop-path").forEach(button => button.addEventListener("click", () => {
    propPath = button.dataset.propPath === "funded" ? "funded" : "challenge";
    document.querySelectorAll(".prop-path").forEach(item => item.setAttribute("aria-pressed", String(item.dataset.propPath === propPath)));
    renderDetailProp();
  }));
  $("#prop-firm")?.addEventListener("change", event => { propFirm = PROP_PRESETS[event.target.value] ? event.target.value : "ftmo-2step"; renderDetailProp(); });
  $("#prop-size")?.addEventListener("change", event => { propSize = Number(event.target.value) || propSize; renderDetailProp(); });
  $("#prop-start")?.addEventListener("change", event => { propStart = event.target.value || ""; renderDetailProp(); });
  $("#prop-platform")?.addEventListener("change", event => { propPlatform = event.target.value === "rithmic" ? "rithmic" : "tradovate"; renderDetailProp(); });
  function setDetailTab(tab) {
    if (!["results", "chart", "trades", "risk", "prop"].includes(tab)) tab = "results";
    STATE.detailTab = tab;
    $$("#detail-tabs button").forEach(button => {
      const selected = button.dataset.detailTab === tab;
      setButtonSelected(button, selected);
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    for (const id of ["results", "chart", "trades", "risk", "prop"]) {
      const panel = $("#detail-" + id);
      if (panel) panel.hidden = tab !== id;
    }
    if (tab === "trades") renderStrategyTrades();
    else if (tab === "risk") renderDetailRisk();
    else if (tab === "prop") renderDetailProp();
  }
  $$("#detail-tabs button").forEach(button => button.addEventListener("click", () => setDetailTab(button.dataset.detailTab)));

  $$("#detail-period-modes button").forEach(function (button) {
    button.addEventListener("click", function () {
      DETAIL_PERIOD_MODE = button.getAttribute("data-period-mode") || "yearly";
      renderDetailPeriod();
    });
  });
  function setEquityCollapsed(collapsed) {
    const toggle = $("#detail-equity-toggle"), body = $("#detail-equity-body");
    if (!toggle || !body) return;
    STATE.equityCollapsed = collapsed;
    body.hidden = collapsed;
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.setAttribute("aria-label", collapsed ? "Expand chart" : "Collapse chart");
    toggle.title = collapsed ? "Expand chart" : "Collapse chart";
    toggle.textContent = collapsed ? "+" : "\u2212";
    if (!collapsed) renderStrategyCurve(STATE.detail);
  }
  $("#detail-equity-toggle")?.addEventListener("click", () => setEquityCollapsed(!STATE.equityCollapsed));
  let strategyTradesPromise;
  let strategyTradesData;
  function loadStrategyTrades() {
    if (!strategyTradesPromise) strategyTradesPromise = fetch("data/strategy-trades.json?v=014d91a181a4").then(response => {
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
      renderTradeList($("#detail-trades-list"), visible, "No completed trades in this period.", row => tradeTile({ symbol: row.instrument, side: row.side, pnl: row.net_pnl, meta: [tradeWindow(row.entry_timestamp, row.exit_timestamp), "Qty " + row.quantity] }));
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

  /* monitor sort: one native select, so the tile grid never fakes a table header */
  function syncMonitorSort() {
    const select = $("#monitor-sort");
    if (select) select.value = STATE.sort.key;
  }
  const monitorSort = $("#monitor-sort");
  if (monitorSort) monitorSort.addEventListener("change", () => {
    const key = monitorSort.value;
    STATE.sort.key = key;
    STATE.sort.dir = key === "strategy" ? 1 : -1;
    syncMonitorSort();
    const status = $("#monitor-sort-status");
    if (status) status.textContent = "Sorted by " + monitorSort.options[monitorSort.selectedIndex].text + (STATE.sort.dir === 1 ? ", ascending." : ", descending.");
    if (STATE.active === "overview") renderMonitorTable(true);
    else if (STATE.active === "live-monitor") renderLiveMonitor();
  });
  syncMonitorSort();

  const rowCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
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
      if (typeof av === "string" || typeof bv === "string") return rowCollator.compare(String(av), String(bv)) * STATE.sort.dir;
      return av < bv ? -STATE.sort.dir : STATE.sort.dir;
    });
  }

  $("#lib-platform").addEventListener("click", event => {
    const button = event.target.closest("button[data-lib-platform]");
    if (button) setLibPlatform(button.dataset.libPlatform);
  });
  $("#lib-filter").addEventListener("input", event => {
    updateLibrarySearchClear();
    if (event.target.value === (STATE.libFilter || "")) return;
    STATE.libFilter = event.target.value; clearLibraryCurves(true);
    if (STATE.active === "strategy-library" && STATE.libSubTab === "library") renderLibrary();
  });
  $("#lib-search-clear").addEventListener("click", () => {
    const input = $("#lib-filter");
    if (!input) return;
    input.value = "";
    STATE.libFilter = ""; clearLibraryCurves(true);
    updateLibrarySearchClear();
    if (STATE.active === "strategy-library" && STATE.libSubTab === "library") renderLibrary();
    input.focus({ preventScroll: true });
  });
  $("#lib-search-toggle").addEventListener("click", () => {
    setLibrarySearch($("#lib-search-toggle").getAttribute("aria-expanded") !== "true");
  });
  syncLibraryPlatformHome();
  if (LIB_PLATFORM_IN_CARD.addEventListener) LIB_PLATFORM_IN_CARD.addEventListener("change", syncLibraryPlatformHome);
  else if (LIB_PLATFORM_IN_CARD.addListener) LIB_PLATFORM_IN_CARD.addListener(syncLibraryPlatformHome);
  $("#lib-filter").addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.isComposing) { event.preventDefault(); setLibrarySearch(false); }
  });
  const libraryOptions = $("#lib-options"), libraryOptionsToggle = $("#lib-options-toggle");
  libraryOptionsToggle.addEventListener("click", () => {
    updateLibraryControls(); libraryOptions.showModal(); libraryOptionsToggle.setAttribute("aria-expanded", "true");
  });
  libraryOptions.addEventListener("change", event => {
    if (event.target.dataset.libView) setLibView(event.target.dataset.libView);
    if (event.target.dataset.libPlatform) setLibPlatform(event.target.dataset.libPlatform);
    if (event.target.id === "lib-sort") {
      librarySort = listSortMode(librarySortModes, event.target.value, "name-asc");
      const count = reorderListNodes($("#library-cards"), librarySortModes[librarySort]);
      markListSortHead($("#library-cards"), librarySortModes[librarySort]);
      announceListSort(event.target, $("#lib-sort-status"), count, "strategy groups");
    }
  });
  $$("[data-lib-view-btn]").forEach(button => button.addEventListener("click", () => setLibView(button.dataset.libViewBtn)));
  libraryOptions.addEventListener("close", () => { libraryOptions.returnValue = ""; libraryOptionsToggle.setAttribute("aria-expanded", "false"); });

  $("#btn-refresh").addEventListener("click", async () => {
    const btn = $("#btn-refresh");
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = "Refreshing…";
    const ok = await load();
    btn.textContent = ok ? "Refreshed" : "Retry";
    setTimeout(() => { btn.textContent = "Refresh"; btn.disabled = false; }, 1400);
  });
  $("#app-load-retry").addEventListener("click", () => load());

  $("#detail-variant").addEventListener("change", (event) => {
    const next = STATE.strategies.find((strategy) => strategy.name === event.target.value && strategy.platform === (STATE.detail && STATE.detail.platform));
    if (!next || next === STATE.detail) return;
    STATE.detail = next; STATE.tradePage = 0;
    const entry = history.state?.edgeosLibraryDetail;
    if (entry) saveDrillDownParent({ edgeosLibraryDetail: { ...entry, platform: next.platform, name: next.name } }, detailHash(next));
    else { try { history.replaceState(history.state, "", detailHash(next)); } catch (_) { /* variant still renders */ } }
    renderDetail();
  });

  $("#detail-close").addEventListener("click", () => {
    if (history.state?.edgeosLibraryDetail?.fromList) { history.back(); return; }
    restoreLibraryList(libraryListReturn);
    try { history.replaceState({ edgeosLibraryList: libraryListReturn }, "", "#strategy-library"); } catch (_) { /* in-page Close still works */ }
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
        else if (STATE.detailTab === "risk") renderDetailRisk();
      }
    });
  });

  $("#profile-details").addEventListener("toggle", () => {
    if (!$("#profile-details").open) $("#profile-parameter-details").open = false;
  });

  /* The page body is locked and .canvas is the actual scroller, so the native
     browser gesture cannot reach all pages. This is a bounded pull from the very
     top; charts, tables and trade frames keep their own gestures. */
  (function installPullToRefresh() {
    const scroller = $(".canvas"), indicator = $("#pull-refresh"), label = $("#pull-refresh-text");
    if (!scroller || !indicator || !label) return;
    const threshold = 56, maximum = 84;
    let startX = 0, startY = 0, distance = 0, pulling = false, active = false, refreshing = false, hideTimer;
    let readingPanes = [];
    function hideSoon() {
      indicator.classList.remove("is-visible", "is-ready", "is-refreshing");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (!indicator.classList.contains("is-visible")) indicator.hidden = true; }, 220);
    }
    function reset() {
      pulling = false; active = false; distance = 0; readingPanes = [];
      label.textContent = "Pull to refresh";
      if (!refreshing) hideSoon();
    }
    function interactive(target) {
      if (!(target instanceof Element)) return false;
      return !!target.closest("dialog, canvas, .tablewrap, .trade-frame, .monitor-frame, [data-pull='off'], input, select, textarea, button, a, summary, [role='button'], [contenteditable='true']");
    }
    function scrollOwners(target) {
      const panes = [];
      for (let node = target instanceof Element ? target : null; node && node !== scroller; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight + 1 && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) panes.push(node);
      }
      return panes;
    }
    function pageOwnsPull() {
      return scroller.scrollTop <= 0 && readingPanes.every(pane => pane.scrollTop <= 0) && !document.querySelector("dialog[open]");
    }
    scroller.addEventListener("touchstart", (event) => {
      if (!MOBILE || refreshing) return;
      // Snapshot the reading scrollports at gesture start. Reaching the top
      // halfway through a normal scroll must not turn it into a refresh.
      readingPanes = scrollOwners(event.target);
      if (event.touches.length !== 1 || !pageOwnsPull() || interactive(event.target)) {
        if (pulling) reset();
        else readingPanes = [];
        return;
      }
      const touch = event.touches[0];
      startX = touch.clientX; startY = touch.clientY; distance = 0; pulling = true; active = false;
    }, { passive: true });
    scroller.addEventListener("touchmove", (event) => {
      if (!pulling) return;
      if (event.touches.length !== 1 || !pageOwnsPull()) { reset(); return; }
      const touch = event.touches[0], dy = touch.clientY - startY, dx = touch.clientX - startX;
      if (!active) {
        if (dy <= 0 || dy < 10 || Math.abs(dx) > dy * 0.8) { if (dy < 0 || Math.abs(dx) > 8) reset(); return; }
        active = true;
        indicator.hidden = false;
        requestAnimationFrame(() => { if (active && pageOwnsPull()) indicator.classList.add("is-visible"); });
      }
      if (event.cancelable) event.preventDefault();
      distance = Math.max(0, Math.min(maximum, dy * 0.55));
      const ready = distance >= threshold;
      indicator.classList.toggle("is-ready", ready);
      label.textContent = ready ? "Release to refresh" : "Pull to refresh";
    }, { passive: false });
    function finish(event) {
      if (!pulling) return;
      const shouldRefresh = active && distance >= threshold && event.touches.length === 0 && pageOwnsPull();
      pulling = false; active = false;
      if (!shouldRefresh) { reset(); return; }
      refreshing = true;
      indicator.classList.add("is-refreshing");
      indicator.classList.remove("is-ready");
      label.textContent = "Refreshing…";
      setTimeout(() => {
        // A sheet opened between finger-up and the delayed reload still owns the screen.
        if (pageOwnsPull()) location.reload();
        else { refreshing = false; reset(); }
      }, 180);
    }
    scroller.addEventListener("touchend", finish, { passive: true });
    scroller.addEventListener("touchcancel", reset, { passive: true });
    // Disarm immediately if anything moves the pane away from the top, even
    // before the next touchmove arrives.
    scroller.addEventListener("scroll", () => { if (pulling && !pageOwnsPull()) reset(); }, { passive: true, capture: true });
  })();

  document.addEventListener("submit", (event) => {
    if (event.target && event.target.id === "acc-opening-form") event.preventDefault();
  }, true);
  stripLegacyAccountQuery();
  if (document.documentElement.dataset.startup === "boot") document.documentElement.dataset.startup = "data";
  /* ============================================================================
     Batch 1a-v2 — RoboQuant Results TOP HALF port (updated reference).

     Insert inside the app.js IIFE immediately before the final `  load();` line.
     Duplicate function declarations hoist; these later declarations win, so the
     original Results helpers below stay untouched for everything else.

     Overrides:
       renderDetailMetrics   -> new top half orchestration
       renderWinLossSplit    -> big share % + unlabelled 16px bar + counts
       renderDetailBootstrap -> "Bootstrap Confidence Intervals (95%)", Mean column,
                                unavailable rows kept explicit
     New helpers: detailScopedTradeRows, detailRecentStamp, detailOrderResultsSections.

     All values derive from EdgeOS data only; missing inputs render an explicit
     unavailable state naming the missing input.
     ============================================================================ */
  const DETAIL_SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

  function detailStatCell(label, value, sub, tone) {
    const cell = document.createElement("div");
    cell.className = "showcase-metric";
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    if (tone) dd.classList.add(tone);
    cell.append(dt, dd);
    if (sub) {
      const small = document.createElement("span");
      small.className = "showcase-metric-sub";
      small.textContent = sub;
      cell.append(small);
    }
    return cell;
  }

  /* Recorded rows for the current range. Exit timestamps are used exactly as exported. */
  function detailScopedTradeRows(strategy, data) {
    const entry = data && data[strategy.platform + "::" + strategy.name];
    if (!entry || !entry.available || !Array.isArray(entry.rows) || !entry.rows.length) return [];
    if (!entry.rows.every(row => Number.isFinite(row.net_pnl) && typeof row.exit_timestamp === "string")) return [];
    if (STATE.timeRange === "all") return entry.rows.slice();
    const dates = new Set(detailSeries(strategy).map(point => point.d));
    return entry.rows.filter(row => dates.has(row.exit_timestamp.slice(0, 10)));
  }

  /* "02 Oct, 10:01" from the exported timestamp, without Date parsing or timezone shift. */
  function detailRecentStamp(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(value || ""));
    if (!match) return String(value || "—");
    const month = DETAIL_SHORT_MONTHS[Number(match[2]) - 1] || match[2];
    return match[3] + " " + month + ", " + match[4] + ":" + match[5];
  }

  /* Reference top-half order from the live updated Results tab; EdgeOS-only extras
     follow the reference 1b blocks. Runs after every Results renderer has filled in. */
  function detailOrderResultsSections() {
    const host = $("#detail-results");
    if (!host) return;
    const order = [
      "detail-rolls", "detail-metrics", "detail-metrics-note",
      "detail-recent", "detail-all-metrics", "detail-commission",
      "detail-recovery", "detail-excursions", "detail-alpha-beta", "detail-interval",
      "detail-regime", "detail-wl", "detail-trade-return", "detail-monthly", "detail-period",
      "detail-distribution", "detail-breakdown", "detail-timing", "detail-yearly", "detail-holding"
    ];
    order.forEach(id => {
      const node = document.getElementById(id);
      if (node && node.parentElement === host) host.appendChild(node);
    });
  }

  async function renderDetailMetrics(strategy) {
    const list = $("#detail-metrics"), note = $("#detail-metrics-note");
    if (!list) return;
    const range = STATE.timeRange;
    let s = strategy;
    if (range !== "all") {
      list.replaceChildren(detailMetricCell("Loading period metrics…", ""));
      if (note) note.textContent = "";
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
        list.replaceChildren(detailMetricCell("Period metrics could not load. Select the period again to retry.", ""));
        if (note) note.textContent = "";
        return;
      }
    }

    const rolls = $("#detail-rolls");
    if (rolls) {
      rolls.textContent = "Contract rolls: unavailable — the NinjaTrader export records no contract-roll events or roll gap, so rolled contracts and roll dates cannot be listed.";
    }

    let data = null;
    try { data = await loadStrategyTrades(); } catch (_) { data = null; }
    if (STATE.detail !== strategy || STATE.timeRange !== range) return;
    const scoped = data ? detailScopedTradeRows(strategy, data) : [];
    const m = scoped.length ? tradeLedgerMetrics(scoped) : null;
    const netTotal = scoped.reduce((total, row) => total + row.net_pnl, 0);
    const hasRange = Number.isFinite(Number(s.daily_sharpe_252));
    const payoffText = m && m.payoff !== null ? m.payoff.toFixed(2) : "—";

    /* Top 7-cell grid: reference labels and sublines, EdgeOS values where recorded. */
    const topCells = [
      detailStatCell("Net P&L", m ? fmtUsd(netTotal) : "—", "Return % unavailable — no account equity", m ? clsSign(netTotal) : ""),
      detailStatCell("Total Trades", m ? m.count.toLocaleString() : "—", m ? m.wins.toLocaleString() + " trades won" : "no closed-trade rows"),
      detailStatCell("Win Rate", m ? m.winRate.toFixed(1) + "%" : "—", "Avg R:R " + payoffText),
      detailStatCell("Profit Factor", m && m.profitFactor !== null ? m.profitFactor.toFixed(2) : "—", m ? "Expectancy " + fmtUsd(m.expectancy) : "no closed-trade rows"),
      detailStatCell("Max DD", Number.isFinite(Number(s.max_drawdown_usd)) ? fmtUsd(-Number(s.max_drawdown_usd), false) : "—", "Calmar unavailable — needs CAGR", "neg"),
      detailStatCell("Sharpe", hasRange ? Number(s.daily_sharpe_252).toFixed(2) : "—", "Daily series (252)"),
      detailStatCell("Sortino", "—", "Not recorded in export")
    ];
    list.replaceChildren(...topCells);
    if (note) {
      note.textContent = "Computed from the recorded closed-trade rows, which are already net of commission. Return %, CAGR and Calmar need an account-equity base this export does not carry; Sortino is not recorded. Max DD is the recorded dollar drawdown (not a percentage).";
    }

    /* Recent trades: newest exit first, five rows, recorded clock string untouched. */
    const recentSection = $("#detail-recent"), recentList = $("#detail-recent-list"),
      recentAll = $("#detail-recent-all"), recentNote = $("#detail-recent-note");
    if (recentSection && recentList) {
      if (!m) {
        recentList.replaceChildren();
        recentSection.hidden = true;
      } else {
        const ordered = scoped.slice().sort((a, b) => {
          const left = String(a.exit_timestamp), right = String(b.exit_timestamp);
          return left < right ? 1 : left > right ? -1 : 0;
        });
        const rowsHtml = ordered.slice(0, 5).map(row => {
          const side = String(row.side || "").toUpperCase() === "SHORT" ? "Short"
            : String(row.side || "").toUpperCase() === "LONG" ? "Long" : String(row.side || "—");
          return "<li><span class='recent-date'>" + esc(detailRecentStamp(row.exit_timestamp)) + "</span>" +
            "<span class='recent-side'>" + esc(side) + "</span>" +
            "<span class='recent-pnl " + clsSign(row.net_pnl) + "'>" + esc(fmtUsd(row.net_pnl)) + "</span></li>";
        }).join("");
        recentList.innerHTML = rowsHtml;
        if (recentAll) {
          recentAll.textContent = "All " + m.count.toLocaleString() + " trades";
          recentAll.onclick = () => { const tab = $("#detail-trades-tab"); if (tab) tab.click(); };
        }
        if (recentNote) recentNote.textContent = "Most recent closed trades first, by exported exit timestamp with no timezone conversion.";
        recentSection.hidden = false;
      }
    }

    /* All metrics: reference 12-cell order; missing inputs stay "—". */
    const allList = $("#detail-all-metrics-list"), allSection = $("#detail-all-metrics"), allNote = $("#detail-all-metrics-note");
    if (allList) {
      const cells = m ? [
        detailStatCell("Return %", "—", "no account equity"),
        detailStatCell("Sortino", "—", "not recorded"),
        detailStatCell("Calmar", "—", "needs CAGR"),
        detailStatCell("Expectancy", fmtUsd(m.expectancy), "", clsSign(m.expectancy)),
        detailStatCell("Avg Win", fmtUsd(m.avgWin), "", "pos"),
        detailStatCell("Avg Loss", fmtUsd(-m.avgLoss, false), "", "neg"),
        detailStatCell("Avg R:R", payoffText, "", ""),
        detailStatCell("Win Streak", String(m.winStreak), "", ""),
        detailStatCell("Loss Streak", String(m.lossStreak), "", ""),
        detailStatCell("Largest Win", fmtUsd(m.largestWin), "", "pos"),
        detailStatCell("Largest Loss", fmtUsd(m.largestLoss, false), "", "neg"),
        detailStatCell("CAGR", "—", "no starting capital")
      ] : [];
      if (m) {
        allList.replaceChildren(...cells);
        if (allNote) allNote.textContent = "Unavailable: Return % (no account-equity base), Sortino (not recorded), Calmar (needs CAGR), CAGR (no starting capital). Values are net USD P&L per closed trade.";
        if (allSection) allSection.hidden = false;
      } else {
        allList.replaceChildren(detailStatCell("Closed trades", "—", "no valid closed-trade rows in this range"));
        if (allSection) allSection.hidden = false;
      }
    }

    /* Win / Loss split: updated design from the live updated Results tab. */
    const wlHost = $("#detail-wl-split"), wlSection = $("#detail-wl");
    if (wlHost) {
      renderWinLossSplit(wlHost, m || { wins: 0, losses: 0 });
      if (wlSection) wlSection.hidden = false;
    }

    renderDetailResultsSections(strategy);
    renderDetailResultsExtras(strategy);
    detailOrderResultsSections();
  }

  /* Win / Loss: big win-share percentage, unlabelled 16px bar, counts below.
     Values come from tradeLedgerMetrics over the scoped recorded rows. */
  function renderWinLossSplit(container, m) {
    container.replaceChildren();
    const total = (m.wins || 0) + (m.losses || 0);
    if (!total) {
      const empty = document.createElement("p");
      empty.className = "chart-caption";
      empty.textContent = "No non-zero closed trades to split in this range.";
      container.append(empty);
      return;
    }
    const winShare = m.wins / total * 100, lossShare = 100 - winShare;
    const share = document.createElement("strong");
    share.className = "showcase-wl-share";
    share.textContent = Math.round(winShare) + "%";
    const bar = document.createElement("div");
    bar.className = "showcase-split-bar showcase-wl-bar";
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", m.wins.toLocaleString() + " wins and " + m.losses.toLocaleString() + " losses (" + Math.round(winShare) + "% / " + Math.round(lossShare) + "%)");
    const win = document.createElement("span");
    win.className = "showcase-split-win";
    win.style.width = winShare.toFixed(2) + "%";
    const loss = document.createElement("span");
    loss.className = "showcase-split-loss";
    loss.style.width = lossShare.toFixed(2) + "%";
    bar.append(win, loss);
    const counts = document.createElement("p");
    counts.className = "showcase-wl-counts";
    const winCount = document.createElement("span");
    winCount.className = "wl-wins";
    winCount.textContent = m.wins.toLocaleString() + " wins";
    const lossCount = document.createElement("span");
    lossCount.className = "wl-losses";
    lossCount.textContent = m.losses.toLocaleString() + " losses";
    counts.append(winCount, lossCount);
    const caption = document.createElement("p");
    caption.className = "chart-caption showcase-wl-note";
    caption.textContent = "Share of non-zero closed trades: " + m.wins.toLocaleString() + " wins / " + total.toLocaleString() + " trades. Net P&L is recorded per trade; the export carries no percentage-return base.";
    container.append(share, bar, counts, caption);
  }

  /* Bootstrap confidence intervals (95%): reference title, 5 columns with Mean
     (resample mean), reference row order, explicit unavailable rows. */
  function renderDetailBootstrap(rows) {
    const body = $("#detail-interval-rows"), section = $("#detail-interval"), note = $("#detail-interval-note");
    if (!body || !section) return;
    const title = $("#detail-interval-title");
    if (title) title.textContent = "Bootstrap Confidence Intervals (95%)";
    const thead = section.querySelector("thead");
    if (thead) thead.innerHTML = "<tr><th>Metric</th><th>Mean</th><th>Low (2.5%)</th><th>Median</th><th>High (97.5%)</th></tr>";
    const values = rows.map(row => row.net_pnl).filter(Number.isFinite);
    if (values.length < 20) { section.hidden = true; return; }
    const paths = 2000, state = { value: 41729 };
    const random = () => { state.value ^= state.value << 13; state.value ^= state.value >>> 17; state.value ^= state.value << 5; return (state.value >>> 0) / 4294967296; };
    const sample = new Array(values.length);
    const draws = { expectancy: [], winRate: [], profitFactor: [], total: [], drawdown: [] };
    for (let path = 0; path < paths; path++) {
      for (let index = 0; index < values.length; index++) sample[index] = values[Math.floor(random() * values.length)];
      const pathMetrics = detailBootstrapMetrics(sample);
      draws.expectancy.push(pathMetrics.expectancy);
      draws.winRate.push(pathMetrics.winRate);
      if (pathMetrics.profitFactor !== null) draws.profitFactor.push(pathMetrics.profitFactor);
      draws.total.push(pathMetrics.total);
      draws.drawdown.push(pathMetrics.drawdown);
    }
    const percentile = (list, part) => {
      if (!list.length) return null;
      const sorted = list.slice().sort((a, b) => a - b);
      return sorted[Math.max(0, Math.ceil(part * sorted.length) - 1)];
    };
    const mean = list => list.length ? list.reduce((total, value) => total + value, 0) / list.length : null;
    const rowsOut = [
      ["Sharpe", null, null],
      ["Sortino", null, null],
      ["Max DD %", null, null],
      ["Total Return %", null, null],
      ["Win Rate", draws.winRate, value => (value * 100).toFixed(1) + "%"],
      ["Profit Factor", draws.profitFactor, value => value.toFixed(2)],
      ["Expectancy", draws.expectancy, value => fmtUsd(value)],
      ["Total P&L", draws.total, value => fmtUsd(value)],
      ["Max DD ($)", draws.drawdown, value => fmtUsd(-value, false)]
    ];
    body.innerHTML = rowsOut.map(([label, list, format]) => {
      if (!list) {
        return "<tr><th scope='row'>" + esc(label) + "</th>" +
          "<td>—</td><td>—</td><td>—</td><td>—</td></tr>";
      }
      const middle = mean(list), low = percentile(list, 0.025), median = percentile(list, 0.5), high = percentile(list, 0.975);
      return "<tr><th scope='row'>" + esc(label) + "</th>" +
        "<td>" + esc(middle === null ? "—" : format(middle)) + "</td>" +
        "<td>" + esc(low === null ? "—" : format(low)) + "</td>" +
        "<td>" + esc(median === null ? "—" : format(median)) + "</td>" +
        "<td>" + esc(high === null ? "—" : format(high)) + "</td></tr>";
    }).join("");
    if (note) note.textContent = paths.toLocaleString() + " trade-shuffle resamples with replacement of the " +
      values.length.toLocaleString() + " recorded closed-trade rows (seed 41729). " +
      "Mean is the resample mean; Low/Median/High are the 2.5th, 50th and 97.5th percentiles. Drawdown is measured inside each resampled sequence. " +
      "Sharpe, Sortino, Max DD % and Total Return % cannot be resampled: there is no dated return series, no account-equity base and no market-bar series in this export. " +
      "Bounds describe this recorded sample, not a forecast.";
    section.hidden = false;
  }
  /* ============================================================================
     Batch 2a + candles — RoboQuant-style Chart tab port.

     Draws 5-minute OHLC candles from data/candles/<SYMBOL>/<YYYY>.bin (gzip-compressed, built
     from canonical M1 datasets by scripts/build_candles.py) with recorded closed
     trade entry/exit markers on top. Clock: New York wall clock stored as
     pseudo-UTC by the builder; trade markers use recorded timestamps without
     timezone conversion. Contract-roll events are not recorded and stay an
     explicit unavailable line. Nothing here invents prices or gaps.
     ============================================================================ */
  const DETAIL_CHART_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DETAIL_CHART_SYMBOLS = ["XAUUSD", "USTEC", "DE40", "USDJPY", "EURJPY", "GBPJPY", "NQ", "GC"];
  const CHART_STATE = {
    key: "", symbol: "", decimals: 3, rows: [], end: -1, count: 50, focus: null, hover: -1,
    hoverBar: -1, hoverTrade: -1, bars: [], years: "", rangeKey: "", loading: false, error: "", shiftDays: 0
  };
  const CHART_BARS_CACHE = {};
  let CHART_CATALOG = null;

  function detailChartParse(ts) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(String(ts || ""));
    if (!m) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  }
  function detailChartStamp(ts) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(String(ts || ""));
    if (!m) return String(ts || "—");
    return m[3] + " " + (DETAIL_CHART_MONTHS[+m[2] - 1] || m[2]) + " " + m[1] + " " + m[4] + ":" + m[5];
  }
  function detailChartSymbol(instrument) {
    const text = String(instrument || "").toUpperCase();
    for (const sym of DETAIL_CHART_SYMBOLS) {
      if (text === sym || text.startsWith(sym + " ")) return sym;
    }
    return "";
  }
  function detailChartWindow() {
    const rows = CHART_STATE.rows, total = rows.length;
    if (!total) return { shown: [], start: 0, end: -1 };
    const end = Math.max(0, Math.min(total - 1, CHART_STATE.end < 0 ? total - 1 : CHART_STATE.end));
    const count = Math.max(1, Math.min(total, CHART_STATE.count || 50));
    const start = Math.max(0, end - count + 1);
    return { shown: rows.slice(start, end + 1).map((row, i) => ({ row, index: start + i })), start, end };
  }
  function detailChartTheme() {
    const css = getComputedStyle(document.documentElement);
    const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
    return {
      pos: get("--positive", "#3a9b76"), neg: get("--negative", "#d14d5c"),
      rule: get("--rule", "#272c36"), muted: get("--muted", "#9aa1ae"),
      text: get("--text", "#e9ebef"), accent: get("--accent", "#4b8ff7"), surface: get("--surface", "#11151c")
    };
  }
  function detailChartFocus() {
    const total = CHART_STATE.rows.length;
    if (!total) return null;
    const win = detailChartWindow();
    const pick = CHART_STATE.focus != null ? CHART_STATE.focus : win.end;
    const row = CHART_STATE.rows[pick];
    return row ? { row, index: pick } : null;
  }
  async function detailChartCatalog() {
    if (CHART_CATALOG) return CHART_CATALOG;
    const res = await fetch("data/candles/manifest.json");
    if (!res.ok) throw new Error("catalog " + res.status);
    CHART_CATALOG = await res.json();
    return CHART_CATALOG;
  }
  function detailChartGunzip(buffer) {
    if (typeof DecompressionStream === "undefined") return Promise.reject(new Error("gzip unsupported"));
    const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }
  function detailChartDecodeBars(buffer) {
    const view = new DataView(buffer);
    const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
    if (magic !== "EOC1") throw new Error("bar format");
    const decimals = view.getUint8(4);
    const count = view.getUint32(8, true);
    const bars = new Array(count);
    let off = 16;
    for (let i = 0; i < count; i++, off += 24) {
      bars[i] = {
        t: view.getUint32(off, true) * 60000,
        o: view.getInt32(off + 4, true) / 1000, h: view.getInt32(off + 8, true) / 1000,
        l: view.getInt32(off + 12, true) / 1000, c: view.getInt32(off + 16, true) / 1000,
        v: view.getUint32(off + 20, true)
      };
    }
    return { decimals, bars };
  }
  async function detailChartBarYear(symbol, year) {
    const key = symbol + "::" + year;
    if (key in CHART_BARS_CACHE) return CHART_BARS_CACHE[key];
    const promise = (async () => {
      const res = await fetch("data/candles/" + symbol + "/" + year + ".bin");
      if (!res.ok) throw new Error("bars " + symbol + " " + year + " HTTP " + res.status);
      let buf = await res.arrayBuffer();
      const head = new Uint8Array(buf, 0, Math.min(2, buf.byteLength));
      if (head.length >= 2 && head[0] === 0x1f && head[1] === 0x8b) buf = await detailChartGunzip(buf);
      return detailChartDecodeBars(buf);
    })();
    CHART_BARS_CACHE[key] = promise;
    try { return await promise; } catch (error) { delete CHART_BARS_CACHE[key]; throw error; }
  }
  function detailChartRange() {
    const win = detailChartWindow();
    if (!win.shown.length) return null;
    let lo = Infinity, hi = -Infinity;
    for (const point of win.shown) {
      const a = detailChartParse(point.row.entry_timestamp);
      const b = detailChartParse(point.row.exit_timestamp);
      const start = a != null ? a : b, end = b != null ? b : a;
      if (start != null && start < lo) lo = start;
      if (end != null && end > hi) hi = end;
    }
    if (!isFinite(lo) || !isFinite(hi)) return null;
    const pad = 2 * 86400000, shift = (CHART_STATE.shiftDays || 0) * 86400000;
    return { lo: lo - pad + shift, hi: hi + pad + shift };
  }
  function detailChartYears(range) {
    if (!range) return [];
    const years = [];
    const y0 = new Date(range.lo).getUTCFullYear(), y1 = new Date(range.hi).getUTCFullYear();
    for (let y = y0; y <= y1; y++) years.push(y);
    return years;
  }
  function detailChartPrice(value) {
    return Number(value).toFixed(CHART_STATE.decimals);
  }
  function detailChartReadout() {
    const readout = $("#detail-chart-readout"), page = $("#detail-chart-page");
    const total = CHART_STATE.rows.length, win = detailChartWindow();
    const focus = detailChartFocus();
    if (page) page.textContent = total ? ((focus ? focus.index : win.end) + 1) + " / " + total : "– / –";
    if (!readout) return;
    const canvas = $("#detail-chart-canvas");
    const layout = canvas && canvas._chartLayout;
    if (CHART_STATE.hoverTrade >= 0 && CHART_STATE.rows[CHART_STATE.hoverTrade] && layout && layout.marks) {
      const mark = layout.marks.filter(m => m.tradeIndex === CHART_STATE.hoverTrade)[0];
      const row = CHART_STATE.rows[CHART_STATE.hoverTrade];
      if (row && mark && mark.bar) {
        const b = mark.bar;
        readout.textContent = "Trade " + (CHART_STATE.hoverTrade + 1) + " / " + total + " · " + String(row.side || "—") + " · " +
          String(row.instrument || "—") + " · Qty " + row.quantity + " · " + detailChartStamp(row.exit_timestamp) +
          " · Net " + fmtUsd(row.net_pnl) + "  |  O " + detailChartPrice(b.o) + " H " + detailChartPrice(b.h) +
          " L " + detailChartPrice(b.l) + " C " + detailChartPrice(b.c);
        return;
      }
    }
    if (layout && layout.candles && layout.candles.length) {
      const idx = CHART_STATE.hoverBar >= 0 && CHART_STATE.hoverBar < layout.candles.length ? CHART_STATE.hoverBar : layout.candles.length - 1;
      const b = layout.candles[idx];
      const change = b.c - b.o, pct = b.o ? change / b.o * 100 : 0;
      const sign = change >= 0 ? "+" : "";
      readout.textContent = "O " + detailChartPrice(b.o) + " H " + detailChartPrice(b.h) + " L " + detailChartPrice(b.l) +
        " C " + detailChartPrice(b.c) + "  " + sign + detailChartPrice(change) + " (" + sign + pct.toFixed(2) + "%)  · " +
        detailChartStamp(new Date(b.t).toISOString().slice(0, 19).replace("T", " "));
      return;
    }
    readout.textContent = CHART_STATE.loading ? "Loading 5-minute bars…" : (CHART_STATE.error || "OHLC readout unavailable — no market bars loaded");
  }
  function detailChartDraw() {
    const canvas = $("#detail-chart-canvas");
    if (!canvas || !CHART_STATE.rows.length) return;
    const wrap = canvas.parentElement;
    const w = wrap.clientWidth || 0, h = wrap.clientHeight || 0;
    if (!w || !h) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const range = detailChartRange(), bars = CHART_STATE.bars;
    canvas._chartLayout = null;
    if (!range || !bars.length) return;
    let i0 = 0, i1 = bars.length;
    while (i0 < i1) { const mid = (i0 + i1) >> 1; if (bars[mid].t < range.lo) i0 = mid + 1; else i1 = mid; }
    const startIdx = i0;
    i1 = bars.length;
    while (i0 < i1) { const mid = (i0 + i1) >> 1; if (bars[mid].t <= range.hi) i0 = mid + 1; else i1 = mid; }
    const view = bars.slice(startIdx, i0);
    if (!view.length) {
      ctx.fillStyle = detailChartTheme().muted;
      ctx.font = "11px \"IBM Plex Mono\", monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("No 5-minute bars in the visible window. Use Go or Fit to return to the trades.", w / 2, h / 2);
      return;
    }
    const theme = detailChartTheme();
    const left = w <= 600 ? 54 : 78, right = 10, top = 12, bottom = 26;
    const plotW = Math.max(10, w - left - right), plotH = Math.max(10, h - top - bottom);
    const targetCandles = Math.max(8, Math.floor(plotW / 4));
    const step = view.length > targetCandles ? Math.ceil(view.length / targetCandles) : 1;
    const candles = [];
    let minL = Infinity, maxH = -Infinity;
    for (let i = 0; i < view.length; i += step) {
      const chunkEnd = Math.min(view.length, i + step);
      let hi = -Infinity, lo = Infinity, v = 0;
      for (let k = i; k < chunkEnd; k++) {
        const b = view[k];
        if (b.h > hi) hi = b.h;
        if (b.l < lo) lo = b.l;
        if (b.v) v += b.v;
      }
      const c = { t: view[i].t, o: view[i].o, h: hi, l: lo, c: view[chunkEnd - 1].c, v };
      c._barIndex = i;
      candles.push(c);
      if (hi > maxH) maxH = hi;
      if (lo < minL) minL = lo;
    }
    if (!(maxH > minL)) { maxH += 1; minL -= 1; }
    const span = maxH - minL, lo = minL - span * 0.07, hi = maxH + span * 0.07;
    const yAt = value => top + (1 - (value - lo) / (hi - lo)) * plotH;
    const slot = plotW / candles.length;
    const xAt = idx => left + (idx + 0.5) * slot;
    const bodyW = Math.max(1, Math.min(14, slot * 0.64));
    ctx.font = "10px \"IBM Plex Mono\", monospace";
    ctx.lineWidth = 1;
    for (let k = 0; k <= 4; k++) {
      const value = lo + (hi - lo) * (k / 4), y = Math.round(yAt(value)) + 0.5;
      ctx.strokeStyle = theme.rule;
      ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(w - right, y); ctx.stroke();
      ctx.fillStyle = theme.muted; ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(detailChartPrice(value), left - 6, y);
    }
    const labelCount = Math.max(1, Math.min(6, Math.floor(plotW / 110) + 1));
    ctx.fillStyle = theme.muted; ctx.textBaseline = "top"; ctx.textAlign = "center";
    for (let k = 0; k < labelCount; k++) {
      const idx = labelCount === 1 ? 0 : Math.round(k * (candles.length - 1) / (labelCount - 1));
      const d = new Date(candles[idx].t);
      const label = d.getUTCDate() + " " + DETAIL_CHART_MONTHS[d.getUTCMonth()] + (slot < 10 ? " " + String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") : "");
      ctx.fillText(label, xAt(idx), top + plotH + 8);
    }
    candles.forEach((b, idx) => {
      const x = Math.round(xAt(idx)) + 0.5;
      const up = b.c >= b.o;
      const color = up ? theme.pos : theme.neg;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(x, yAt(b.h)); ctx.lineTo(x, yAt(b.l)); ctx.stroke();
      const yO = yAt(b.o), yC = yAt(b.c);
      const topBody = Math.min(yO, yC), bodyH = Math.max(1, Math.abs(yC - yO));
      ctx.fillRect(Math.round(x - bodyW / 2), Math.round(topBody), Math.max(1, Math.round(bodyW)), Math.round(bodyH));
    });
    const findBarIdx = t => {
      let a = 0, b = view.length;
      while (a < b) { const mid = (a + b) >> 1; if (view[mid].t < t) a = mid + 1; else b = mid; }
      if (a >= view.length) a = view.length - 1;
      if (a > 0 && Math.abs(view[a - 1].t - t) < Math.abs(view[a].t - t)) a--;
      return a;
    };
    const marks = [];
    const win = detailChartWindow();
    const focus = detailChartFocus();
    win.shown.forEach(point => {
      const row = point.row;
      const entryT = detailChartParse(row.entry_timestamp), exitT = detailChartParse(row.exit_timestamp);
      if (entryT == null || exitT == null) return;
      if (exitT < range.lo || entryT > range.hi) return;
      const entryBarIdx = findBarIdx(entryT), exitBarIdx = findBarIdx(exitT);
      const entryCandle = Math.min(candles.length - 1, Math.floor(entryBarIdx / step));
      const exitCandle = Math.min(candles.length - 1, Math.floor(exitBarIdx / step));
      const entryBar = view[entryBarIdx], exitBar = view[exitBarIdx];
      const side = String(row.side || "").toUpperCase();
      const long = side === "LONG" || side === "BUY" || side === "B";
      const xE = xAt(entryCandle), xX = xAt(exitCandle);
      const yE = yAt(entryBar.c), yX = yAt(exitBar.c);
      const focused = focus && focus.index === point.index;
      ctx.globalAlpha = focused ? 1 : 0.78;
      ctx.strokeStyle = focused ? theme.accent : theme.text;
      ctx.lineWidth = focused ? 1.4 : 1;
      ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.moveTo(xE, yE); ctx.lineTo(xX, yX); ctx.stroke();
      ctx.setLineDash([]);
      const color = long ? theme.pos : theme.neg;
      ctx.fillStyle = color;
      if (long) {
        ctx.beginPath(); ctx.moveTo(xE, yE - 2); ctx.lineTo(xE - 4, yE - 9); ctx.lineTo(xE + 4, yE - 9); ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(xE, yE + 2); ctx.lineTo(xE - 4, yE + 9); ctx.lineTo(xE + 4, yE + 9); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = Number(row.net_pnl) >= 0 ? theme.pos : theme.neg;
      ctx.beginPath(); ctx.moveTo(xX, yX - 4); ctx.lineTo(xX + 4, yX); ctx.lineTo(xX, yX + 4); ctx.lineTo(xX - 4, yX); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      marks.push({ tradeIndex: point.index, x: xX, y: yX, bar: exitBar });
      marks.push({ tradeIndex: point.index, x: xE, y: yE, bar: entryBar });
    });
    let hoverMark = -1;
    if (CHART_STATE.hoverTrade >= 0) {
      marks.forEach(m => { if (m.tradeIndex === CHART_STATE.hoverTrade) hoverMark = m.tradeIndex; });
    }
    if (CHART_STATE.hoverBar >= 0 && CHART_STATE.hoverBar < candles.length) {
      const hx = Math.round(xAt(CHART_STATE.hoverBar)) + 0.5;
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(hx, top); ctx.lineTo(hx, top + plotH); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    canvas._chartLayout = { candles, marks, xs: candles.map((_, idx) => xAt(idx)), start: 0, end: 0, hoverTrade: hoverMark };
    const sym = CHART_STATE.symbol || "market";
    canvas.setAttribute("aria-label", sym + " 5-minute candlestick chart, " + view.length + " bars with " +
      win.shown.length + " recorded trades overlaid from " + detailChartStamp(new Date(range.lo).toISOString().slice(0, 19).replace("T", " ")) +
      " to " + detailChartStamp(new Date(range.hi).toISOString().slice(0, 19).replace("T", " ")) + ".");
  }
  function detailChartUpdate() {
    const total = CHART_STATE.rows.length;
    if (!total) { detailChartUnavailable("No completed trades are available to plot."); return; }
    const win = detailChartWindow(), shown = win.shown.length;
    const notice = $("#detail-chart-notice");
    if (notice) notice.textContent = shown >= total
      ? "Showing " + total + " of " + total + " trades: the chart has loaded the bars for every recorded trade."
      : "Showing " + shown + " of " + total + " trades: the chart has loaded the bars for " + shown + " of them. Scroll to load more bars.";
    detailChartReadout();
    detailChartDraw();
    detailChartEnsureBars();
  }
  async function detailChartEnsureBars() {
    const symbol = CHART_STATE.symbol, range = detailChartRange(), owner = CHART_STATE.key;
    if (!symbol || !range) return;
    const years = detailChartYears(range);
    const key = owner + "|" + symbol + "|" + years.join(",");
    if (CHART_STATE.rangeKey === key && !CHART_STATE.loading) return;
    CHART_STATE.rangeKey = key;
    CHART_STATE.loading = true;
    CHART_STATE.error = "";
    detailChartReadout();
    try {
      const catalog = await detailChartCatalog();
      const meta = catalog.symbols && catalog.symbols[symbol];
      if (!meta) throw new Error("no candle catalog entry for " + symbol);
      const have = years.filter(y => meta.years && meta.years[String(y)]);
      if (!have.length) throw new Error("no candle files for " + symbol + " in " + years.join("-"));
      const decoded = await Promise.all(have.map(y => detailChartBarYear(symbol, y)));
      if (CHART_STATE.key !== owner || CHART_STATE.symbol !== symbol) return;
      const bars = [];
      decoded.forEach(part => { CHART_STATE.decimals = part.decimals; for (const b of part.bars) bars.push(b); });
      bars.sort((a, b) => a.t - b.t);
      CHART_STATE.bars = bars;
      CHART_STATE.years = have.join(",");
      CHART_STATE.loading = false;
      detailChartDraw();
      detailChartReadout();
    } catch (error) {
      if (CHART_STATE.key !== owner || CHART_STATE.symbol !== symbol) return;
      CHART_STATE.loading = false;
      CHART_STATE.error = "Market bars could not load: " + (error && error.message ? error.message : "unavailable");
      detailChartDraw();
      detailChartReadout();
    }
  }
  function detailChartUnavailable(message) {
    const shell = $("#detail-chart-shell"), status = $("#detail-chart-status"), wrap = $("#detail-chart-wrap");
    if (shell && shell.classList.contains("is-fullscreen")) detailChartToggleFull(false);
    if (shell) shell.classList.add("is-unavailable");
    if (status) { status.hidden = false; status.textContent = message; }
    if (wrap) wrap.hidden = true;
    $$("#detail-chart-shell button").forEach(b => { b.disabled = true; });
    const readout = $("#detail-chart-readout"); if (readout) readout.textContent = "OHLC readout unavailable";
    const page = $("#detail-chart-page"); if (page) page.textContent = "– / –";
    const notice = $("#detail-chart-notice"); if (notice) notice.textContent = "";
    const canvas = $("#detail-chart-canvas"); if (canvas) canvas._chartLayout = null;
  }
  function detailChartReady() {
    const shell = $("#detail-chart-shell"), status = $("#detail-chart-status"), wrap = $("#detail-chart-wrap");
    if (shell) shell.classList.remove("is-unavailable");
    if (status) { status.hidden = true; status.textContent = ""; }
    if (wrap) wrap.hidden = false;
    $$("#detail-chart-shell button").forEach(b => { b.disabled = false; });
  }
  function detailChartFit() {
    const total = CHART_STATE.rows.length;
    if (!total) return;
    CHART_STATE.count = total;
    CHART_STATE.end = total - 1;
    CHART_STATE.focus = null;
    CHART_STATE.hover = -1;
    CHART_STATE.hoverBar = -1;
    CHART_STATE.hoverTrade = -1;
    CHART_STATE.shiftDays = 0;
    detailChartUpdate();
  }
  function detailChartStep(delta) {
    const total = CHART_STATE.rows.length;
    if (!total) return;
    const win = detailChartWindow();
    const base = CHART_STATE.focus != null ? CHART_STATE.focus : win.end;
    const next = Math.max(0, Math.min(total - 1, base + delta));
    CHART_STATE.focus = next;
    CHART_STATE.hover = -1;
    CHART_STATE.hoverBar = -1;
    CHART_STATE.hoverTrade = -1;
    CHART_STATE.shiftDays = 0;
    if (next < win.start) CHART_STATE.end = Math.min(total - 1, next + CHART_STATE.count - 1);
    else if (next > win.end) CHART_STATE.end = next;
    detailChartUpdate();
  }
  function detailChartShift(days) {
    if (!CHART_STATE.rows.length || !days) return;
    CHART_STATE.shiftDays = (CHART_STATE.shiftDays || 0) + days;
    CHART_STATE.hoverBar = -1;
    CHART_STATE.hoverTrade = -1;
    detailChartUpdate();
  }
  function detailChartGo() {
    if (!CHART_STATE.rows.length) return;
    CHART_STATE.end = CHART_STATE.rows.length - 1;
    CHART_STATE.focus = null;
    CHART_STATE.hover = -1;
    CHART_STATE.hoverBar = -1;
    CHART_STATE.hoverTrade = -1;
    CHART_STATE.shiftDays = 0;
    detailChartUpdate();
  }
  function detailChartLoadEarlier() {
    const total = CHART_STATE.rows.length, win = detailChartWindow();
    if (!total || win.start === 0) return;
    CHART_STATE.count = Math.min(total, (win.end - win.start + 1) + 25);
    detailChartUpdate();
  }
  function detailChartToggleFull(force) {
    const shell = $("#detail-chart-shell"), button = $("#detail-chart-fullscreen");
    if (!shell || !button) return;
    const next = force != null ? !!force : !shell.classList.contains("is-fullscreen");
    shell.classList.toggle("is-fullscreen", next);
    button.setAttribute("aria-pressed", String(next));
    button.title = next ? "Restore chart from full screen" : "Maximize chart to full screen";
    button.textContent = next ? "Exit full screen" : "Full screen";
    if (next) CHART_STATE.hoverBar = -1;
    if (CHART_STATE.rows.length) { detailChartReadout(); detailChartDraw(); }
  }
  function detailChartPointer(event) {
    const canvas = $("#detail-chart-canvas"), layout = canvas && canvas._chartLayout;
    if (!layout || !layout.xs || !layout.xs.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    let nearTrade = -1, bestDist = 15;
    if (layout.marks) {
      for (const mark of layout.marks) {
        const d = Math.abs(mark.x - x) + Math.abs(mark.y - y) * 0.5;
        if (d < bestDist) { bestDist = d; nearTrade = mark.tradeIndex; }
      }
    }
    let best = -1, dist = Infinity;
    layout.xs.forEach((px, i) => { const d = Math.abs(px - x); if (d < dist) { dist = d; best = i; } });
    const barIdx = best;
    if (barIdx !== CHART_STATE.hoverBar || nearTrade !== CHART_STATE.hoverTrade) {
      CHART_STATE.hoverBar = barIdx;
      CHART_STATE.hoverTrade = nearTrade;
      detailChartReadout();
      detailChartDraw();
    }
  }
  async function renderDetailChart() {
    const strategy = STATE.detail;
    const shell = $("#detail-chart-shell"), status = $("#detail-chart-status");
    if (!strategy || !shell || !status) return;
    const key = strategy.platform + "::" + strategy.name + "|" + STATE.timeRange;
    const fresh = CHART_STATE.key !== key;
    if (fresh) {
      CHART_STATE.key = key; CHART_STATE.symbol = ""; CHART_STATE.rows = []; CHART_STATE.end = -1; CHART_STATE.count = 50;
      CHART_STATE.focus = null; CHART_STATE.hover = -1; CHART_STATE.hoverBar = -1; CHART_STATE.hoverTrade = -1;
      CHART_STATE.bars = []; CHART_STATE.years = ""; CHART_STATE.rangeKey = ""; CHART_STATE.shiftDays = 0; CHART_STATE.loading = false;
      if (shell.classList.contains("is-fullscreen")) detailChartToggleFull(false);
    }
    const rolls = $("#detail-chart-rolls");
    if (rolls) rolls.textContent = "Contract rolls: unavailable — the export records no contract-roll events or roll gap, so rolled contracts and roll dates cannot be plotted.";
    if (fresh || !CHART_STATE.rows.length) {
      status.hidden = false; status.textContent = "Loading completed trades…";
      const wrap = $("#detail-chart-wrap"); if (wrap) wrap.hidden = true;
    }
    try {
      const range = STATE.timeRange;
      const data = await loadStrategyTrades();
      if (STATE.detail !== strategy || STATE.detailTab !== "chart" || STATE.timeRange !== range || CHART_STATE.key !== key) return;
      const entry = data[strategy.platform + "::" + strategy.name];
      if (!entry || entry.platform !== strategy.platform || entry.strategy !== strategy.name || !Array.isArray(entry.rows)) throw new Error("Invalid trade data");
      if (!entry.available) {
        CHART_STATE.rows = []; CHART_STATE.end = -1;
        detailChartUnavailable("No completed trade rows are recorded for this report, so there are no trade markers to plot. The daily equity curve sits in the card above.");
        return;
      }
      const dates = new Set(detailSeries(strategy).map(point => point.d));
      const rows = (range === "all" ? entry.rows : entry.rows.filter(row => dates.has(row.exit_timestamp.slice(0, 10))))
        .slice().sort((a, b) => String(a.exit_timestamp).localeCompare(String(b.exit_timestamp)));
      if (!rows.every(row => Number.isFinite(row.net_pnl) && Number.isFinite(row.quantity) && row.quantity > 0 && [row.entry_timestamp, row.exit_timestamp, row.instrument, row.side].every(value => typeof value === "string"))) throw new Error("Invalid trade rows");
      if (!rows.length) {
        CHART_STATE.rows = []; CHART_STATE.end = -1;
        detailChartUnavailable("No completed trades fall inside the selected period, so there are no recorded trade points to plot. The equity curve sits in the card above.");
        return;
      }
      CHART_STATE.rows = rows;
      if (CHART_STATE.end < 0 || CHART_STATE.end >= rows.length) {
        CHART_STATE.end = rows.length - 1;
        CHART_STATE.count = Math.min(rows.length, 50);
      }
      CHART_STATE.symbol = detailChartSymbol(rows[0].instrument);
      if (!CHART_STATE.symbol) {
        CHART_STATE.bars = []; CHART_STATE.symbol = "";
        detailChartUnavailable("No 5-minute market bars are served for instrument " + String(rows[0].instrument || "—") + ". The recorded trades sit in the Trades tab and the equity curve in the card above.");
        return;
      }
      detailChartReady();
      detailChartUpdate();
      const credit = $("#detail-chart-credit");
      if (credit) {
        try {
          const catalog = await detailChartCatalog();
          const meta = catalog.symbols && catalog.symbols[CHART_STATE.symbol];
          if (meta && meta.attribution && STATE.detail === strategy && CHART_STATE.symbol === detailChartSymbol(rows[0].instrument)) credit.textContent = meta.attribution;
        } catch (_) { /* the load error path reports missing catalogs in the readout */ }
      }
      const note = $("#detail-chart-note");
      if (note) note.textContent = "Candles are 5-minute OHLC bars aggregated from the canonical M1 dataset for " + CHART_STATE.symbol + " on the New York clock. Trade markers show recorded entry (triangle) and exit (diamond) timestamps at the nearest bar's close; the marker line joins them. The readout follows the cursor bar (O/H/L/C, change versus open) or the trade under the cursor. Times use the recorded clock without timezone conversion. Contract-roll gaps are not recorded.";
    } catch (_) {
      strategyTradesPromise = null;
      if (STATE.detail !== strategy || STATE.detailTab !== "chart") return;
      CHART_STATE.rows = []; CHART_STATE.end = -1;
      detailChartUnavailable("Completed trades could not load, so the chart cannot be drawn. Select the Chart tab again to retry.");
    }
  }

  /* Batch 2a hooks: the later binding wraps setDetailTab for every caller (tab
     click, renderDetail, variant change); time-range changes redraw separately. */
  const detailChartSetDetailTab = setDetailTab;
  setDetailTab = function (tab) {
    detailChartSetDetailTab(tab);
    if (tab === "chart") { if (STATE.detail) renderDetailChart(); }
    else { const shell = $("#detail-chart-shell"); if (shell && shell.classList.contains("is-fullscreen")) detailChartToggleFull(false); }
  };
  $$("#detail-time-range .time-btn[data-range]").forEach(btn => btn.addEventListener("click", () => {
    if (STATE.detail && STATE.detailTab === "chart") renderDetailChart();
  }));
  $("#detail-chart-fit")?.addEventListener("click", detailChartFit);
  $("#detail-chart-fullscreen")?.addEventListener("click", () => detailChartToggleFull());
  $("#detail-chart-prev")?.addEventListener("click", () => detailChartStep(-1));
  $("#detail-chart-next")?.addEventListener("click", () => detailChartStep(1));
  $("#detail-chart-go")?.addEventListener("click", detailChartGo);
  $$("#detail-chart-shell .chart-shift").forEach(btn => btn.addEventListener("click", () => {
    if (CHART_STATE.rows.length) detailChartShift(Number(btn.dataset.chartShift) || 0);
  }));
  const detailChartCanvas = $("#detail-chart-canvas");
  if (detailChartCanvas) {
    detailChartCanvas.addEventListener("pointermove", detailChartPointer);
    detailChartCanvas.addEventListener("pointerleave", () => {
      if (CHART_STATE.hoverBar !== -1 || CHART_STATE.hoverTrade !== -1) {
        CHART_STATE.hoverBar = -1; CHART_STATE.hoverTrade = -1; detailChartReadout(); detailChartDraw();
      }
    });
    detailChartCanvas.addEventListener("wheel", event => {
      if (!CHART_STATE.rows.length) return;
      if (event.deltaX < 0 || event.deltaY < 0) { event.preventDefault(); detailChartLoadEarlier(); }
    }, { passive: false });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && $("#detail-chart-shell")?.classList.contains("is-fullscreen")) {
      event.preventDefault();
      detailChartToggleFull(false);
    }
  });
  if (window.MutationObserver) {
    new MutationObserver(() => {
      if (STATE.detailTab === "chart" && STATE.active === "detail" && CHART_STATE.rows.length) detailChartDraw();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
  if (window.ResizeObserver) {
    const detailChartWrap = $("#detail-chart-wrap");
    if (detailChartWrap) {
      let chartResizeFrame = 0;
      new ResizeObserver(() => {
        if (chartResizeFrame) return;
        chartResizeFrame = requestAnimationFrame(() => {
          chartResizeFrame = 0;
          if (STATE.detailTab === "chart" && STATE.active === "detail" && CHART_STATE.rows.length) detailChartDraw();
        });
      }).observe(detailChartWrap);
    }
  }

  /* ============================================================================
     Stage 5 — strategy risk profile (Validation SOP v2.4 §12.4, Slice 1).

     Evidence is the recorded completed-trade sample for the selected scope.
     Nothing runs on load: both methods start only on an explicit Run, are
     time-sliced with progress and Cancel, and are cached against the exact
     identity that produced them.

     Method A — dependence-preserving block bootstrap: 5,000 deterministic
     paths at block lengths 5/10/20 trades; conservative DD95 is the largest of
     the three. Path length L = round(N x 252 / D) trades, D = recorded
     trading-day count (zero-trade days preserved). DD95*: 500 outer block-10
     resamples x 5,000 inner block-10 paths, 90th percentile of the 500 DD95
     estimates.

     Method B — 10,000 deterministic trade-order permutations without
     replacement. Fixed-size systems permute the exact realized net P&L, so the
     multiset and the final aggregate P&L are preserved. Variable sizing needs
     the native sizing formula; where the export cannot reconstruct it the
     permutation result is UNAVAILABLE, never approximated by shuffling dollars.

     Seeds: int(sha256(strategy_version + config_hash + feed_revision_hash +
     cost_hash + stage_code)[:8], 16), one stage code per method, no manual
     seed. Missing identity components are recorded as missing, never invented.

     Chrome 101 compatible: no color-mix, no :has, no structuredClone,
     no Array.prototype.toSorted, no Object.hasOwn.
     ============================================================================ */
  const RK_HELP = {
    risk_of_ruin: {
      label: "Risk of Ruin",
      summary: "Chance the strategy would exhaust a defensible capital base.",
      formula: "RoR = #(paths where equity ≤ ruin level) ÷ #paths",
      note: "UNAVAILABLE here. No verified ruin definition is recorded, and most reports carry no reference balance to apply one to. Nothing is estimated or back-filled."
    },
    expectancy: {
      label: "Expectancy",
      summary: "Average money you can expect to make or lose per trade.",
      formula: "Expectancy = W × AvgWin − (1 − W) × |AvgLoss|, W = win rate",
      note: "A trade with net P&L of exactly 0 counts as a loss."
    },
    kelly: {
      label: "Kelly Fraction",
      summary: "Theoretical share of capital to risk per trade to maximize long-run growth. Most traders use a fraction of it.",
      formula: "Kelly = W − (1 − W) ÷ Payoff, Payoff = AvgWin ÷ |AvgLoss|",
      note: 'Computed in your browser from the reported win rate and averages. Full Kelly; negative means no edge. Shows "–" when the payoff is 0 or undefined.'
    },
    payoff: {
      label: "Payoff Ratio (Avg R:R)",
      summary: "How big the average win is compared with the average loss.",
      formula: "Payoff = AvgWin ÷ |AvgLoss|",
      note: 'With no losing trades it is undefined and shows "–".'
    },
    dd95: {
      label: "Conservative DD95",
      summary: "A bad-but-plausible drawdown, kept conservative across three block lengths.",
      formula: "DD95(b) = 95th percentile of path max drawdown over 5,000 block-bootstrap paths\nconservative DD95 = max over b = 5, 10, 20 trades\nL = round(N × 252 ÷ D) trades per path",
      note: "Blocks keep short runs of consecutive recorded trades together, so serial dependence survives resampling. Absolute USD drawdown of cumulative recorded net trade P&L from a zero P&L baseline, not account-equity or percentage drawdown; a percentage form needs a reference balance."
    },
    stage5: {
      label: "Stage 5 risk profile",
      summary: "Both SOP v2.4 Monte Carlo methods on the recorded sample: dependence-preserving block bootstrap and trade-order permutations.",
      formula: "A: 5,000 paths × blocks 5/10/20; DD95* = 90th percentile of 500 outer block-10 resamples × 5,000 inner paths\nB: 10,000 permutations without replacement of the same realized trades",
      note: "Runs only on explicit Run, is cancellable, and is cached against the exact identity. Every result carries its evidence class; a legacy/recorded sample is not a research validation gate."
    }
  };

  /* RISK5-ENGINE-START */
  const RK5 = {
    blocks: [5, 10, 20],
    paths: 5000,
    outer: 500,
    outerBlock: 10,
    innerBlock: 10,
    permutations: 10000,
    samplePaths: 60,
    stageA: "stage5-block-bootstrap-v1",
    stageB: "stage5-trade-order-permutations-v1"
  };
  const RK5_SHA_K = ("428a2f98 71374491 b5c0fbcf e9b5dba5 3956c25b 59f111f1 923f82a4 ab1c5ed5 " +
    "d807aa98 12835b01 243185be 550c7dc3 72be5d74 80deb1fe 9bdc06a7 c19bf174 " +
    "e49b69c1 efbe4786 0fc19dc6 240ca1cc 2de92c6f 4a7484aa 5cb0a9dc 76f988da " +
    "983e5152 a831c66d b00327c8 bf597fc7 c6e00bf3 d5a79147 06ca6351 14292967 " +
    "27b70a85 2e1b2138 4d2c6dfc 53380d13 650a7354 766a0abb 81c2c92e 92722c85 " +
    "a2bfe8a1 a81a664b c24b8b70 c76c51a3 d192e819 d6990624 f40e3585 106aa070 " +
    "19a4c116 1e376c08 2748774c 34b0bcb5 391c0cb3 4ed8aa4a 5b9cca4f 682e6ff3 " +
    "748f82ee 78a5636f 84c87814 8cc70208 90befffa a4506ceb bef9a3f7 c67178f2").split(" ").map(h => parseInt(h, 16));

  /* Pure-JS SHA-256: crypto.subtle is unavailable on insecure origins and in
     vm-based tests. Inputs here are short, so the 64-bit length high word is 0. */
  function rkSha256Hex(input) {
    const str = String(input);
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xd800 || c >= 0xe000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else {
        const cp = 0x10000 + ((c - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00);
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      }
    }
    const bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(0, 0, 0, 0, (bitLength >>> 24) & 255, (bitLength >>> 16) & 255, (bitLength >>> 8) & 255, bitLength & 255);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < bytes.length; off += 64) {
      for (let i = 0; i < 16; i++) {
        const p = off + i * 4;
        w[i] = ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + RK5_SHA_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map(v => ("00000000" + v.toString(16)).slice(-8)).join("");
  }

  /* Same LCG as the recorded reference implementation, so a seed reproduces
     the same stream across runs and browsers. State 0 is a valid start; the
     SOP seed is used exactly as computed, with no zero-to-one remap. */
  function rk5Rng(seed) {
    let state = seed >>> 0;
    return () => { state = (1664525 * state + 0x3c6ef35f) >>> 0; return state / 0x100000000; };
  }
  /* Nearest-rank percentile on an ascending array-like. */
  function rk5Quantile(sorted, q) {
    return sorted[Math.max(0, Math.min(sorted.length - 1, Math.floor(sorted.length * q)))];
  }
  function rk5Percentiles(sorted) {
    const out = {};
    [0.01, 0.05, 0.10, 0.25, 0.50, 0.75, 0.90, 0.95, 0.99].forEach(q => { out[String(Math.round(q * 100))] = rk5Quantile(sorted, q); });
    return out;
  }

  /* Identity manifest: only values the record actually carries. */
  function rkStage5Identity(strategy, profile, rows) {
    const missing = [];
    const configPayload = profile && Array.isArray(profile.parameters) && profile.parameters.length
      ? JSON.stringify({ platform: strategy.platform, instrument: strategy.instrument || null, parameters: profile.parameters }) : null;
    if (!configPayload) missing.push("config_hash — no recorded parameter set in the strategy profile");
    const feedPayload = rows.length
      ? rows.map(row => row.exit_timestamp + "\u0001" + row.net_pnl).join("\u0002") : null;
    if (!feedPayload) missing.push("feed_revision_hash — no completed trades in this scope");
    const commission = Number(strategy.commission_cashflow_sum_usd);
    const costPayload = Number.isFinite(commission)
      ? commission.toFixed(2) + "|" + String((strategy.quality && strategy.quality.profit_semantics) || "")
      : null;
    if (!costPayload) missing.push("cost_hash — no recorded commission or profit semantics");
    missing.push("strategy_version — no version field in the recorded export or the Library record");
    return {
      strategyKey: strategy.platform + "::" + strategy.name,
      platform: strategy.platform,
      instrument: strategy.instrument || null,
      evidenceClass: "LEGACY-RISK-EVIDENCE",
      evidenceBasis: "Recorded completed-trade export (NT8 Strategy Analyzer / MT5 normalized ledger). Risk-only profile; not a research validation gate.",
      identityComplete: false,
      components: {
        strategy_version: null,
        config_hash: configPayload ? rkSha256Hex(configPayload) : null,
        feed_revision_hash: feedPayload ? rkSha256Hex(feedPayload) : null,
        cost_hash: costPayload ? rkSha256Hex(costPayload) : null
      },
      missing,
      concatOrder: "strategy_version|config_hash|feed_revision_hash|cost_hash|stage_code",
      encoding: "UTF-8; absent component encoded as the empty string; components joined by |"
    };
  }
  function rkStage5Seed(identity, stageCode) {
    const c = identity.components;
    const text = [
      c.strategy_version === null ? "" : c.strategy_version,
      c.config_hash === null ? "" : c.config_hash,
      c.feed_revision_hash === null ? "" : c.feed_revision_hash,
      c.cost_hash === null ? "" : c.cost_hash,
      stageCode
    ].join("|");
    const seed = parseInt(rkSha256Hex(text).slice(0, 8), 16) >>> 0;
    return seed;
  }

  /* Max drawdown in USD from the recorded zero baseline, plus the worst losing
     streak and the trade counts to trough and to recovery. */
  function rk5PathMetrics(values, length) {
    let equity = 0, peak = 0, dd = 0, troughAt = 0, recoveryAt = null, peakAtTrough = 0, tracking = false;
    let streak = 0, worstStreak = 0;
    for (let i = 0; i < length; i++) {
      const v = values[i];
      equity += v;
      if (equity >= peak) peak = equity;
      if (v < 0) { streak++; if (streak > worstStreak) worstStreak = streak; } else streak = 0;
      const drop = peak - equity;
      if (drop > dd) { dd = drop; troughAt = i + 1; peakAtTrough = peak; tracking = true; recoveryAt = null; }
      else if (tracking && equity >= peakAtTrough) { recoveryAt = i + 1; tracking = false; }
    }
    return { maxDd: dd, worstStreak, troughAt, recoveryAt, final: equity };
  }

  /* One year of observed activity, in trades: round(N x 252 / D). D must be a
     complete platform trading-day count for the selected scope, including
     zero-trade sessions. */
  function rk5PathLength(tradeCount, tradingDays) {
    return tradingDays > 0 ? Math.round(tradeCount * 252 / tradingDays) : 0;
  }

  /* Trading-day denominator D for Method A. A verified calendar is declared per
     platform in the same clock as the exported timestamps: `boundary` is the
     time at which a session rolls to the next trading date ("00:00" means the
     timestamp's own date), and `sessions` lists every trading date in scope,
     including zero-trade and partial sessions, excluding holidays and closed
     weekends. Weekday rules and active strategy dates never define D. */
  const RK5_BOUNDARY = /^([01]\d|2[0-3]):[0-5]\d$/;
  const RK5_TIMESTAMP = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?![\s\S])/;
  /* A declared calendar is only usable when its boundary is an explicit real
     HH:MM clock and its sessions are real ISO dates in strictly ascending order.
     Malformed declarations fail closed instead of defaulting to midnight,
     repairing order or inflating D. */
  function rk5CalendarError(platform, calendar) {
    if (!calendar || typeof calendar !== "object") {
      return "UNAVAILABLE — the declared " + platform + " trading-day calendar is missing.";
    }
    const boundary = calendar.boundary;
    if (typeof boundary !== "string" || !boundary.length) {
      return "UNAVAILABLE — the declared " + platform + " trading-day calendar must state an explicit HH:MM session boundary; a missing boundary never defaults to midnight.";
    }
    if (!RK5_BOUNDARY.test(boundary)) {
      return "UNAVAILABLE — the declared " + platform + " trading-day calendar boundary " + JSON.stringify(boundary) + " is not a valid HH:MM clock time.";
    }
    if (!Array.isArray(calendar.sessions) || !calendar.sessions.length) {
      return "UNAVAILABLE — the declared " + platform + " trading-day calendar lists no session dates.";
    }
    let previous = null;
    for (const session of calendar.sessions) {
      if (typeof session !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(session)) {
        return "UNAVAILABLE — the declared " + platform + " trading-day calendar contains an invalid session date " + JSON.stringify(session) + ".";
      }
      const t = Date.parse(session + "T00:00:00Z");
      if (!isFinite(t) || new Date(t).toISOString().slice(0, 10) !== session) {
        return "UNAVAILABLE — the declared " + platform + " trading-day calendar contains the non-existent date " + session + ".";
      }
      if (previous !== null && session === previous) {
        return "UNAVAILABLE — the declared " + platform + " trading-day calendar lists " + session + " more than once, so D would be inflated.";
      }
      if (previous !== null && session < previous) {
        return "UNAVAILABLE — the declared " + platform + " trading-day calendar is not in strictly ascending session order at " + session + "; malformed calendars are not repaired.";
      }
      previous = session;
    }
    return null;
  }
  function rk5SessionDate(timestamp, calendar) {
    if (!calendar || !Array.isArray(calendar.sessions)) return null;
    const boundary = calendar.boundary;
    if (typeof boundary !== "string" || !RK5_BOUNDARY.test(boundary)) return null;
    const match = RK5_TIMESTAMP.exec(String(timestamp === undefined || timestamp === null ? "" : timestamp));
    if (!match) return null;
    const date = match[1];
    const day = Date.parse(date + "T00:00:00Z");
    if (!isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date) return null;
    if (Number(match[2]) > 23 || Number(match[3]) > 59 || (match[4] !== undefined && Number(match[4]) > 59)) return null;
    const time = match[2] + ":" + match[3];
    let target = date;
    if (boundary !== "00:00" && time >= boundary) {
      target = new Date(day + 86400000).toISOString().slice(0, 10);
    }
    const sessions = calendar.sessions;
    let lo = 0, hi = sessions.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sessions[mid] < target) lo = mid + 1; else hi = mid;
    }
    return lo < sessions.length && sessions[lo] === target ? target : null;
  }
  function rk5TradingDayBasis(platform, timestamps, calendar) {
    const missing = "UNAVAILABLE — no verified " + platform + " trading-day calendar is recorded for this scope. The exported daily_activity is a generic Monday–Friday calendar unioned with event dates (build_strategy_trades.py), not platform session rules, so D cannot be established and Method A path length/results are not computed.";
    if (!calendar || !Array.isArray(calendar.sessions) || !calendar.sessions.length) return { available: false, days: null, reason: missing };
    if (calendar.platform !== platform) return { available: false, days: null, reason: "UNAVAILABLE — the declared trading-day calendar is for " + String(calendar.platform) + ", not " + platform + "." };
    const invalid = rk5CalendarError(platform, calendar);
    if (invalid) return { available: false, days: null, reason: invalid };
    const sessions = calendar.sessions;
    if (!timestamps || !timestamps.length) return { available: false, days: null, reason: "UNAVAILABLE — the selected scope has no completed trades, so no trading-day range exists." };
    let first = null, last = null;
    for (const ts of timestamps) {
      const session = rk5SessionDate(ts, calendar);
      if (!session) return { available: false, days: null, reason: "UNAVAILABLE — timestamp " + JSON.stringify(ts) + " cannot be reliably assigned to a declared " + platform + " trading session; export timestamps must be valid YYYY-MM-DD HH:MM[:SS] values." };
      if (first === null || session < first) first = session;
      if (last === null || session > last) last = session;
    }
    let days = 0;
    for (const session of sessions) if (session >= first && session <= last) days++;
    if (!(days > 0)) return { available: false, days: null, reason: "UNAVAILABLE — the declared calendar has no " + platform + " sessions inside the selected scope." };
    return { available: true, days, firstSession: first, lastSession: last, boundary: calendar.boundary, basis: platform + " declared session calendar · boundary " + calendar.boundary + " in export clock" };
  }
  function rk5ActivityDayCounts(activity) {
    let active = 0, zero = 0;
    for (const day of (activity || [])) {
      if (Number(day && day.closed_rows) > 0 || Number(day && day.source_events) > 0) active++; else zero++;
    }
    return { recorded: active + zero, active, zero };
  }

  /* Fill `out` with `length` trades drawn as whole consecutive blocks of
     `block` trades. Blocks wrap at the sample end only through the start index,
     so every copied run stays contiguous in the source. */
  function rk5FillBlocks(src, block, length, rng, out) {
    const maxStart = src.length - block;
    if (maxStart < 0) throw new Error("Block length exceeds sample length");
    let filled = 0;
    while (filled < length) {
      const start = Math.floor(rng() * (maxStart + 1));
      const take = Math.min(block, length - filled);
      for (let k = 0; k < take; k++) out[filled++] = src[start + k];
    }
    return out;
  }

  async function rk5BlockBootstrap(src, block, length, seed, options, ctl) {
    const opts = options || {};
    const paths = opts.paths || RK5.paths;
    if (!(block > 0) || block > src.length || block > length) throw new Error("Block length exceeds sample length");
    const rng = rk5Rng(seed);
    const path = new Float64Array(length);
    const dds = new Float64Array(paths);
    let steps = null, bands = null, samples = null, stride = 1;
    if (opts.bands) {
      const stepsN = Math.max(1, Math.min(length, 140));
      steps = [];
      for (let e = 0; e <= stepsN; e++) steps.push(Math.round(e / stepsN * length));
      bands = steps.map(() => new Float64Array(paths));
      stride = Math.max(1, Math.floor(paths / RK5.samplePaths));
      samples = [];
    }
    for (let p = 0; p < paths; p++) {
      rk5FillBlocks(src, block, length, rng, path);
      dds[p] = rk5PathMetrics(path, length).maxDd;
      if (bands) {
        let equity = 0, stepIdx = 0;
        if (steps[0] === 0) { bands[0][p] = 0; stepIdx = 1; }
        const sample = p % stride === 0 && samples.length < RK5.samplePaths ? [0] : null;
        for (let i = 0; i < length; i++) {
          equity += path[i];
          while (stepIdx < steps.length && steps[stepIdx] === i + 1) {
            bands[stepIdx][p] = equity;
            if (sample) sample.push(equity);
            stepIdx++;
          }
        }
        if (sample) samples.push(sample);
      }
      if (ctl && (p & 511) === 511) await ctl.tick(p + 1, paths);
    }
    const sorted = Float64Array.from(dds).sort();
    const result = {
      block, paths, length,
      dd95: rk5Quantile(sorted, 0.95),
      p50: rk5Quantile(sorted, 0.50),
      p99: rk5Quantile(sorted, 0.99),
      percentiles: rk5Percentiles(sorted)
    };
    if (bands) {
      const sortedBands = bands.map(arr => Float64Array.from(arr).sort());
      result.chart = {
        steps, sims: paths, method: "block bootstrap · " + block + "-trade blocks",
        p5: sortedBands.map(a => rk5Quantile(a, 0.05)),
        p25: sortedBands.map(a => rk5Quantile(a, 0.25)),
        p50: sortedBands.map(a => rk5Quantile(a, 0.50)),
        p75: sortedBands.map(a => rk5Quantile(a, 0.75)),
        p95: sortedBands.map(a => rk5Quantile(a, 0.95)),
        samples
      };
    }
    return result;
  }

  async function rk5Dd95Star(src, length, seed, ctl, options) {
    const opts = options || {};
    const outer = opts.outer || RK5.outer;
    const paths = opts.paths || RK5.paths;
    const outerBlock = opts.outerBlock || RK5.outerBlock;
    const innerBlock = opts.innerBlock || RK5.innerBlock;
    const rng = rk5Rng(seed);
    const sample = new Float64Array(src.length);
    const path = new Float64Array(length);
    const inner = new Float64Array(paths);
    const estimates = new Float64Array(outer);
    for (let o = 0; o < outer; o++) {
      rk5FillBlocks(src, outerBlock, src.length, rng, sample);
      for (let p = 0; p < paths; p++) {
        rk5FillBlocks(sample, innerBlock, length, rng, path);
        inner[p] = rk5PathMetrics(path, length).maxDd;
      }
      inner.sort();
      estimates[o] = rk5Quantile(inner, 0.95);
      if (ctl) await ctl.tick(o + 1, outer);
    }
    const sorted = Float64Array.from(estimates).sort();
    return {
      outer, paths, outerBlock, innerBlock,
      dd95Star: rk5Quantile(sorted, 0.90),
      median: rk5Quantile(sorted, 0.50),
      p05: rk5Quantile(sorted, 0.05)
    };
  }

  async function rk5Permutations(src, seed, ctl, options) {
    const opts = options || {};
    const paths = opts.paths || RK5.permutations;
    const n = src.length;
    if (n < 2) throw new Error("Permutations need at least 2 trades");
    const rng = rk5Rng(seed);
    const work = Float64Array.from(src);
    const dds = new Float64Array(paths), streaks = new Float64Array(paths), troughs = new Float64Array(paths);
    const recoveries = [];
    for (let p = 0; p < paths; p++) {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const t = work[i]; work[i] = work[j]; work[j] = t;
      }
      const m = rk5PathMetrics(work, n);
      dds[p] = m.maxDd; streaks[p] = m.worstStreak; troughs[p] = m.troughAt;
      if (m.recoveryAt !== null) recoveries.push(m.recoveryAt);
      if (ctl && (p & 255) === 255) await ctl.tick(p + 1, paths);
    }
    const historical = rk5PathMetrics(src, n);
    const lastFinal = rk5PathMetrics(work, n).final;
    recoveries.sort((a, b) => a - b);
    return {
      paths,
      finalNet: historical.final,
      lastFinal,
      historical: { maxDd: historical.maxDd, worstStreak: historical.worstStreak, troughAt: historical.troughAt, recoveryAt: historical.recoveryAt },
      percentiles: {
        maxDd: rk5Percentiles(Float64Array.from(dds).sort()),
        streak: rk5Percentiles(Float64Array.from(streaks).sort()),
        trough: rk5Percentiles(Float64Array.from(troughs).sort()),
        recovery: rk5Percentiles(recoveries)
      },
      recoveredShare: recoveries.length / paths
    };
  }
  async function rk5Analyse(ctx, ctl, setPhase, options) {
    const tune = options || {};
    const result = {
      identity: ctx.identity,
      scope: ctx.scope,
      seeds: {},
      methodA: { available: false, blocks: [], unavailable: [] },
      methodB: { available: false },
      historical: rk5PathMetrics(ctx.values, ctx.values.length),
      unavailable: []
    };
    result.seeds.methodA = rkStage5Seed(ctx.identity, RK5.stageA);
    result.seeds.methodB = rkStage5Seed(ctx.identity, RK5.stageB);

    const tradingReady = !!(ctx.trading && ctx.trading.available) && ctx.length > 0;
    const usable = tradingReady ? RK5.blocks.filter(b => b <= ctx.values.length && b <= ctx.length && b > 0) : [];
    if (!ctx.trading || !ctx.trading.available) {
      result.methodA.unavailable.push(ctx.trading && ctx.trading.reason ? ctx.trading.reason : "UNAVAILABLE — the trading-day denominator D is not established for this scope, so Method A path length/results are not computed.");
    } else if (!(ctx.length > 0)) {
      result.methodA.unavailable.push("UNAVAILABLE — the selected scope has no established trading days, so the 252-day path length cannot be derived.");
    } else {
      RK5.blocks.forEach(b => {
        if (usable.indexOf(b) < 0) result.methodA.unavailable.push(b + "-trade blocks — block length exceeds the " + ctx.values.length + "-trade sample or the " + ctx.length + "-trade path length.");
      });
      if (usable.length) {
        setPhase("Block bootstrap");
        let chart = null;
        for (let i = 0; i < usable.length; i++) {
          const run = await rk5BlockBootstrap(ctx.values, usable[i], ctx.length, result.seeds.methodA, { paths: tune.paths, bands: usable[i] === RK5.innerBlock }, ctl);
          result.methodA.blocks.push(run);
          if (run.chart) chart = run.chart;
          await ctl.tick(i + 1, usable.length);
        }
        result.methodA.conservativeDd95 = result.methodA.blocks.reduce((worst, run) => Math.max(worst, run.dd95), 0);
        result.methodA.chart = chart;
        setPhase("DD95*");
        result.methodA.dd95Star = await rk5Dd95Star(ctx.values, ctx.length, result.seeds.methodA, ctl, { outer: tune.outer, paths: tune.paths });
        result.methodA.available = true;
      }
    }

    setPhase("Trade-order permutations");
    if (ctx.variable) {
      result.methodB.reason = "UNAVAILABLE — this report sizes each trade differently (" + ctx.quantityNote + "). The SOP requires permuting normalized per-unit outcomes and reapplying the frozen native sizing formula; the export records no per-trade stop distance, range or contract specification, so that formula cannot be reconstructed. Dollar P&L is not shuffled in its place.";
    } else if (ctx.values.length < 2) {
      result.methodB.reason = "UNAVAILABLE — fewer than 2 completed trades in this scope.";
    } else {
      const perms = await rk5Permutations(ctx.values, result.seeds.methodB, ctl, { paths: tune.permutations });
      perms.available = true;
      result.methodB = perms;
    }

    result.unavailable = result.unavailable.concat(ctx.unavailable);
    result.methodA.unavailable.forEach(line => result.unavailable.push(line));
    if (result.methodB.reason) result.unavailable.push(result.methodB.reason);
    return result;
  }

  /* RISK5-ENGINE-END */

  /* ---------------------------------------------------------------------------
     DOM helpers
     --------------------------------------------------------------------------- */
  function rkEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function rkUsdPlain(v) {
    if (!Number.isFinite(v)) return "—";
    return (v < 0 ? "-" : "") + "$" + Math.abs(v).toFixed(0);
  }

  /* Help popovers: one shared element appended to body; shown on hover/focus
     of any [data-help] trigger and positioned fixed inside the viewport. */
  let rkHelpPop = null;
  let rkHelpOwner = null;
  function rkCloseHelp() {
    if (rkHelpPop) rkHelpPop.hidden = true;
    if (rkHelpOwner) rkHelpOwner.setAttribute("aria-expanded", "false");
    rkHelpOwner = null;
  }
  function rkShowHelp(trigger) {
    if (!rkHelpPop || !trigger) return;
    const info = RK_HELP[trigger.dataset.help];
    if (!info) return;
    rkHelpPop.replaceChildren();
    rkHelpPop.append(rkEl("p", "showcase-help-label", info.label));
    if (info.summary) rkHelpPop.append(rkEl("p", "showcase-help-summary", info.summary));
    if (info.formula) rkHelpPop.append(rkEl("pre", "showcase-help-formula", info.formula));
    if (info.note) rkHelpPop.append(rkEl("p", "showcase-help-note", info.note));
    rkHelpPop.hidden = false;
    rkHelpOwner = trigger;
    trigger.setAttribute("aria-expanded", "true");
    const r = trigger.getBoundingClientRect();
    const pop = rkHelpPop;
    const pw = pop.offsetWidth || 280, ph = pop.offsetHeight || 120;
    let left = r.left + r.width / 2 - pw / 2;
    const maxLeft = Math.max(8, innerWidth - pw - 8);
    if (left < 8) left = 8;
    if (left > maxLeft) left = maxLeft;
    let top = r.top - ph - 8;
    if (top < 8) top = r.bottom + 8;
    const maxTop = Math.max(8, innerHeight - ph - 8);
    if (top > maxTop) top = maxTop;
    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
  }
  function rkInitHelp() {
    if (rkHelpPop || !document.body) return;
    rkHelpPop = rkEl("div", "showcase-help-pop");
    rkHelpPop.id = "detail-risk-help-pop";
    rkHelpPop.setAttribute("role", "tooltip");
    rkHelpPop.hidden = true;
    document.body.append(rkHelpPop);
    document.addEventListener("pointerover", e => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-help]") : null;
      if (trigger) rkShowHelp(trigger);
    });
    document.addEventListener("pointerout", e => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-help]") : null;
      if (trigger && trigger === rkHelpOwner) rkCloseHelp();
    });
    document.addEventListener("focusin", e => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-help]") : null;
      if (trigger) rkShowHelp(trigger);
    });
    document.addEventListener("focusout", e => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-help]") : null;
      if (trigger && trigger === rkHelpOwner) rkCloseHelp();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && rkHelpOwner) rkCloseHelp();
    });
    window.addEventListener("resize", () => { if (rkHelpOwner) rkCloseHelp(); });
  }

  function rkSetCell(id, text, tone) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = "showcase-rk-value" + (tone ? " " + tone : "");
  }
  function rkPaintCosts(el, commission) {
    const amount = rkEl("span", "showcase-rk-cost-amt", (commission >= 0 ? "+$" : "-$") + Math.abs(commission).toFixed(2));
    el.replaceChildren(document.createTextNode("Commission "), amount, document.createTextNode(" · included in Net P&L"));
    el.hidden = false;
  }
  /* Risk card stats: W = win rate, Payoff = AvgWin / |AvgLoss|,
     Kelly = W - (1 - W) / Payoff. Expectancy comes from the same ledger
     metrics as the Results tab. */
  function rkRiskStats(metrics) {
    const w = (metrics.winRate || 0) / 100;
    const avgWin = metrics.avgWin || 0;
    const avgLoss = Math.abs(metrics.avgLoss || 0);
    const payoff = avgLoss > 0 ? avgWin / avgLoss : null;
    const kellyPct = payoff && payoff > 0 ? 100 * (w - (1 - w) / payoff) : null;
    return { kellyPct, payoff, expectancy: metrics.expectancy || 0 };
  }

  function rk5Table(host, head, rows) {
    if (!host) return;
    const table = host.parentNode && host.parentNode.tagName === "TABLE" ? host.parentNode : null;
    const thead = rkEl("thead"), htr = rkEl("tr");
    head.forEach(h => htr.append(rkEl("th", "", h)));
    thead.append(htr);
    if (table) {
      if (table.tHead) table.replaceChild(thead, table.tHead);
      else table.insertBefore(thead, host);
      host.replaceChildren();
    }
    rows.forEach(cells => {
      const tr = rkEl("tr");
      cells.forEach(cell => tr.append(rkEl("td", "", cell)));
      host.append(tr);
    });
  }
  function rk5MetricList(host, fields) {
    if (!host) return;
    host.replaceChildren();
    fields.forEach(pair => {
      const row = rkEl("div"), dt = rkEl("dt", "", pair[0]), dd = rkEl("dd", "", pair[1]);
      row.append(dt, dd);
      host.append(row);
    });
  }

  /* Fixed SOP v2.4 §12.4 configuration, shown before Run and bound to this scope. */
  function rk5ConfigRows(ctx) {
    const trading = ctx ? ctx.trading : null;
    const dText = trading
      ? (trading.available ? trading.days.toLocaleString() + " trading days · " + trading.basis : trading.reason)
      : "UNAVAILABLE — declared trading-day calendar is not loaded for this scope";
    const lText = trading && trading.available
      ? rk5PathLength(ctx.values.length, trading.days).toLocaleString() + " trades = round(" + ctx.values.length.toLocaleString() + " × 252 ÷ " + trading.days.toLocaleString() + " trading days)"
      : "UNAVAILABLE — trading-day count D is not established";
    const rows = [
      ["Method A · block bootstrap", RK5.paths.toLocaleString() + " deterministic paths · blocks " + RK5.blocks.join(" / ") + " trades · DD95 = 95th percentile of path max drawdown · conservative DD95 = max over blocks"],
      ["Sample size N", ctx ? ctx.values.length.toLocaleString() + " completed trades in the selected scope" : "completed trades in the selected scope"],
      ["Trading days D", dText],
      ["Path length L", lText],
      ["DD95*", RK5.outer + " outer block-" + RK5.outerBlock + " resamples × " + RK5.paths.toLocaleString() + " inner paths · 90th percentile of the " + RK5.outer + " DD95 estimates"],
      ["Method B · permutations", RK5.permutations.toLocaleString() + " permutations without replacement of recorded trade outcomes · sequence sensitivity only"],
      ["Percentiles", "1 / 5 / 10 / 25 / 50 / 75 / 90 / 95 / 99 (nearest rank)"],
      ["Seed", "int(sha256(strategy_version|config_hash|feed_revision_hash|cost_hash|stage_code)[:8], 16) · no manual seed"],
      ["Stage codes", RK5.stageA + " · " + RK5.stageB],
      ["Seeds A / B", ctx ? rkStage5Seed(ctx.identity, RK5.stageA).toLocaleString() + " / " + rkStage5Seed(ctx.identity, RK5.stageB).toLocaleString() + " (decimal, same inputs as the formula)" : "computed from the identity components when the scope loads"],
      ["Evidence class", ctx ? ctx.identity.evidenceClass + " · " + (ctx.identity.missing.length ? "identity incomplete — " + ctx.identity.missing.join("; ") : "identity complete") : "LEGACY-RISK-EVIDENCE · risk-only profile, not a research gate"],
      ["Identity hashes", ctx ? "config " + String(ctx.identity.components.config_hash || "—").slice(0, 16) + " · feed " + String(ctx.identity.components.feed_revision_hash || "—").slice(0, 16) + " · cost " + String(ctx.identity.components.cost_hash || "—").slice(0, 16) + " · strategy_version —" : "sha256 of recorded config, feed and cost inputs"],
      ["Drawdown basis", "Absolute USD drawdown of cumulative recorded net trade P&L from a zero cumulative-P&L baseline — not account-equity drawdown, not percentage drawdown; no starting capital, margin or account balance is inferred."],
      ["Recorded scope", ctx ? ctx.scope + " · " + ctx.scopeDetail : "from recorded completed trades"]
    ];
    return rows;
  }
  function rk5RenderConfig(ctx) {
    rk5MetricList(document.getElementById("detail-rk-config-list"), rk5ConfigRows(ctx));
  }

  function rkOriginalSeries(rows, steps) {
    const cum = [0];
    for (const row of rows) cum.push(cum[cum.length - 1] + row.net_pnl);
    return steps.map(s => cum[Math.max(0, Math.min(s, rows.length))]);
  }
  /* Block-bootstrap fan: SVG, x = trade # (0..L), y = USD P&L from zero. */
  function rk5RenderChart(output, rows) {
    const host = document.getElementById("detail-rk-chart");
    if (!host) return;
    host.replaceChildren();
    if (!output) return;
    const steps = output.steps;
    const lastStep = steps[steps.length - 1] || 1;
    const original = rows && rows.length ? rkOriginalSeries(rows, steps) : null;
    let min = Infinity, max = -Infinity;
    const hit = v => { if (v < min) min = v; if (v > max) max = v; };
    for (const arr of [output.p5, output.p95].concat(output.samples)) for (const v of arr) hit(v);
    if (original) for (const v of original) hit(v);
    hit(0);
    if (!Number.isFinite(min) || !Number.isFinite(max)) { min = -1; max = 1; }
    if (min === max) { min -= 1; max += 1; }
    const pad = (max - min) * 0.06;
    min -= pad; max += pad;
    const y = v => (1 - (v - min) / (max - min)) * 300;
    const path = arr => arr.map((v, i) => (i ? "L" : "M") + (steps[Math.min(i, steps.length - 1)] / lastStep * 1000).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
    const svgNS = "http://www.w3.org/2000/svg";
    const make = (name, attrs) => {
      const el = document.createElementNS(svgNS, name);
      for (const k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    };
    const wrap = rkEl("div", "showcase-mc-chart-wrap");
    const legend = rkEl("div", "showcase-mc-legend");
    const legendItem = (cls, text) => {
      const item = rkEl("span", "showcase-mc-legend-item");
      item.append(rkEl("i", "swatch " + cls), document.createTextNode(text));
      return item;
    };
    legend.append(
      legendItem("swatch-original", "Recorded order"),
      legendItem("swatch-samples", "Block-bootstrap paths (" + output.samples.length + " of " + output.sims.toLocaleString() + " shown)"),
      legendItem("swatch-median", "Median")
    );
    const plot = rkEl("div", "showcase-mc-plot");
    const svg = make("svg", { viewBox: "0 0 1000 300", preserveAspectRatio: "none", width: "100%", height: "100%", "aria-hidden": "true", class: "showcase-mc-svg" });
    for (let t = 0; t <= 4; t++) {
      const gv = min + (max - min) * t / 4;
      svg.append(make("line", { x1: 0, x2: 1000, y1: y(gv).toFixed(1), y2: y(gv).toFixed(1), stroke: "currentColor", "stroke-opacity": "0.08", "vector-effect": "non-scaling-stroke" }));
    }
    svg.append(make("line", { x1: 0, x2: 1000, y1: y(0).toFixed(1), y2: y(0).toFixed(1), stroke: "currentColor", "stroke-opacity": "0.45", "stroke-dasharray": "4 4", "vector-effect": "non-scaling-stroke" }));
    output.samples.forEach((arr, i) => {
      svg.append(make("path", { d: path(arr), fill: "none", stroke: "currentColor", "stroke-width": "1", "stroke-opacity": "0.5", "vector-effect": "non-scaling-stroke", class: "mc-sample mc-sample-" + (i % 8) }));
    });
    svg.append(make("path", { d: path(output.p95), fill: "none", stroke: "currentColor", "stroke-opacity": "0.25", "stroke-width": "1", "vector-effect": "non-scaling-stroke", class: "mc-band" }));
    svg.append(make("path", { d: path(output.p5), fill: "none", stroke: "currentColor", "stroke-opacity": "0.25", "stroke-width": "1", "vector-effect": "non-scaling-stroke", class: "mc-band" }));
    svg.append(make("path", { d: path(output.p50), fill: "none", stroke: "currentColor", "stroke-opacity": "0.7", "stroke-width": "1.2", "stroke-dasharray": "5 4", "vector-effect": "non-scaling-stroke", class: "mc-median" }));
    if (original) svg.append(make("path", { d: path(original), fill: "none", stroke: "currentColor", "stroke-width": "2.5", "vector-effect": "non-scaling-stroke", class: "mc-original" }));
    plot.append(svg);
    const axis = rkEl("div", "showcase-mc-axis");
    for (let t = 0; t <= 4; t++) {
      const v = min + (max - min) * t / 4;
      axis.append(rkEl("span", "", (v < 0 ? "-" : "+") + "$" + Math.abs(v).toFixed(0)));
    }
    wrap.append(legend, plot, axis, rkEl("p", "showcase-mc-foot", "Cumulative net trade P&L in USD from a zero start — not account equity (dashed = start) · Trade # (0 to " + lastStep.toLocaleString() + ") · " + output.method + " · 5–95% outline"));
    host.append(wrap);
  }

  /* ---------------------------------------------------------------------------
     State, run control and render
     --------------------------------------------------------------------------- */
  const rk5State = { token: 0, busy: false, ctx: null, cache: new Map() };
  let rk5ProfilesPromise = null;
  function rk5LoadProfiles() {
    if (!rk5ProfilesPromise) {
      rk5ProfilesPromise = fetch("data/strategy-profiles.json?v=61e88761b181")
        .then(response => response.ok ? response.json() : null)
        .catch(() => null);
    }
    return rk5ProfilesPromise;
  }
  function rk5SetBusy(busy) {
    const run = document.getElementById("detail-rk-run");
    const cancel = document.getElementById("detail-rk-cancel");
    if (run) { run.disabled = busy; run.textContent = busy ? "Running…" : "Run"; }
    if (cancel) cancel.hidden = !busy;
  }
  function rk5Cache(ctx, result) {
    const cache = rk5State.cache;
    cache.set(ctx.key, result);
    if (cache.size > 8) cache.delete(cache.keys().next().value);
  }

  function rk5Render(result) {
    const a = result.methodA, b = result.methodB;
    const grid = document.getElementById("detail-rk-summary");
    if (grid) {
      const cells = [
        { label: "Conservative DD95 (P&L USD)", value: a.available ? rkUsdPlain(a.conservativeDd95) : "UNAVAILABLE", tone: a.available ? "neg" : "warn" },
        { label: "DD95* (P&L USD)", value: a.available && a.dd95Star ? rkUsdPlain(a.dd95Star.dd95Star) : "UNAVAILABLE", tone: a.available ? "neg" : "warn" },
        { label: "Historical max P&L drawdown (USD)", value: rkUsdPlain(result.historical.maxDd), tone: "neg" },
        { label: "Shuffled max P&L drawdown · P50", value: b.available ? rkUsdPlain(b.percentiles.maxDd["50"]) : "UNAVAILABLE", tone: b.available ? "neg" : "warn" }
      ];
      grid.replaceChildren(...cells.map(c => {
        const cell = rkEl("div", "showcase-rk-cell");
        cell.append(rkEl("div", "showcase-rk-label", c.label));
        cell.append(rkEl("div", "showcase-rk-value" + (c.tone ? " " + c.tone : ""), c.value));
        return cell;
      }));
    }

    const dd95El = document.getElementById("detail-rk-dd95");
    if (dd95El) dd95El.textContent = a.available ? rkUsdPlain(a.conservativeDd95) + " USD · " + a.blocks.length + " block lengths · absolute USD P&L drawdown from zero" : "UNAVAILABLE — trading-day count D not established";

    const id = result.identity;
    const c = id.components;
    rk5MetricList(document.getElementById("detail-rk-manifest"), [
      ["Evidence class", id.evidenceClass + " · " + (id.identityComplete ? "complete identity" : "identity incomplete")],
      ["Strategy", id.strategyKey + " · " + (id.instrument || "instrument not recorded")],
      ["Scope", result.scope],
      ["Sample", result.scopeDetail],
      ["Path length", a.available ? a.blocks[0].length + " trades (round(N × 252 ÷ D))" : "UNAVAILABLE — " + (a.unavailable[0] || "trading-day count D not established")],
      ["Drawdown basis", "Absolute USD drawdown of cumulative recorded net trade P&L from a zero cumulative-P&L baseline — not account-equity drawdown, not percentage drawdown"],
      ["Seeds", "A " + result.seeds.methodA + " · B " + result.seeds.methodB],
      ["strategy_version", c.strategy_version === null ? "missing — recorded as absent" : c.strategy_version],
      ["config_hash", c.config_hash || "missing"],
      ["feed_revision_hash", c.feed_revision_hash || "missing"],
      ["cost_hash", c.cost_hash || "missing"],
      ["Seed input order", id.concatOrder + " · " + id.encoding],
      ["Mean / median trade P&L", result.meanMedian]
    ]);

    const blockRows = a.blocks.map(run => [run.block + " trades", run.paths.toLocaleString(), run.length.toLocaleString(), rkUsdPlain(run.dd95), rkUsdPlain(run.p50), rkUsdPlain(run.p99)])
      .concat(a.available ? [["DD95*", (a.dd95Star.outer * a.dd95Star.paths).toLocaleString() + " inner", a.blocks[0].length.toLocaleString(), rkUsdPlain(a.dd95Star.dd95Star), "median " + rkUsdPlain(a.dd95Star.median), "p05 " + rkUsdPlain(a.dd95Star.p05)]] : []);
    if (!blockRows.length) blockRows.push(["UNAVAILABLE — " + (a.unavailable[0] || "trading-day count D not established"), "—", "—", "—", "—", "—"]);
    rk5Table(document.getElementById("detail-rk-blocks"),
      ["Block", "Paths", "Path length", "DD95", "P50", "P99"],
      blockRows);

    const hist = result.historical;
    const rows = [];
    const push = (label, key, historical, usd) => {
      if (!b.available) { rows.push([label, historical, "—", "—", "—", "—"]); return; }
      const p = b.percentiles[key];
      const fmt = usd ? rkUsdPlain : String;
      rows.push([label, historical, fmt(p["50"]), fmt(p["90"]), fmt(p["95"]), fmt(p["99"])]);
    };
    push("Max drawdown (USD)", "maxDd", rkUsdPlain(hist.maxDd), true);
    push("Longest losing streak (trades)", "streak", String(hist.worstStreak));
    push("Trades to trough", "trough", String(hist.troughAt));
    push("Trades trough → recovery", "recovery", hist.recoveryAt === null ? "not recovered" : String(hist.recoveryAt - hist.troughAt));
    rk5Table(document.getElementById("detail-rk-perms"),
      ["Metric", "Recorded", "P50", "P90", "P95", "P99"],
      rows);

    rk5RenderChart(a.chart, result.rows);

    const list = document.getElementById("detail-rk-unavailable");
    if (list) {
      list.replaceChildren();
      result.unavailable.forEach(line => list.append(rkEl("li", "", line)));
    }
  }

  async function rk5Run() {
    if (rk5State.busy) return;
    const ctx = rk5State.ctx;
    const status = document.getElementById("detail-rk-status");
    const out = document.getElementById("detail-rk-out");
    if (!ctx) {
      if (status) status.textContent = "Open the Risk tab for a strategy with completed trades first.";
      return;
    }
    const cached = rk5State.cache.get(ctx.key);
    if (cached) {
      rk5Render(cached);
      if (out) out.hidden = false;
      if (status) status.textContent = "Cached Stage 5 profile for this exact scope and identity. Change scope, identity or method to invalidate it.";
      return;
    }
    const token = ++rk5State.token;
    rk5State.busy = true;
    rk5SetBusy(true);
    let phase = "Stage 5";
    const started = Date.now();
    let lastYield = 0;
    const ctl = {
      async tick(done, total) {
        const now = Date.now();
        if (now - lastYield < 50 && done < total) return;
        lastYield = now;
        if (rk5State.token !== token) throw new Error("cancelled");
        if (status) status.textContent = phase + " · " + Math.round(100 * done / total) + "%";
        await new Promise(resolve => setTimeout(resolve, 0));
      }
    };
    try {
      const result = await rk5Analyse(ctx, ctl, name => { phase = name; });
      if (rk5State.token !== token) return;
      result.rows = ctx.rows;
      result.scopeDetail = ctx.scopeDetail;
      result.meanMedian = ctx.meanMedian;
      rk5Cache(ctx, result);
      rk5Render(result);
      if (out) out.hidden = false;
      if (status) status.textContent = "Stage 5 profile complete in " + (Date.now() - started) + " ms · " + result.identity.evidenceClass + " · seeds A " + result.seeds.methodA + " / B " + result.seeds.methodB + " · no manual seed, no saved performance.";
    } catch (err) {
      if (rk5State.token === token) {
        const cancelled = String(err && err.message) === "cancelled";
        if (status) status.textContent = cancelled ? "Stage 5 run cancelled. No partial result is kept." : "Stage 5 could not run: " + String(err && err.message || err);
      }
    } finally {
      if (rk5State.token === token) {
        rk5State.busy = false;
        rk5SetBusy(false);
      }
    }
  }

  function rkBindControls() {
    const run = document.getElementById("detail-rk-run");
    if (run && !run._rkBound) {
      run._rkBound = true;
      run.addEventListener("click", () => { rk5Run(); });
    }
    const cancel = document.getElementById("detail-rk-cancel");
    if (cancel && !cancel._rkBound) {
      cancel._rkBound = true;
      cancel.addEventListener("click", () => {
        if (!rk5State.busy) return;
        rk5State.token++;
        rk5State.busy = false;
        rk5SetBusy(false);
        const status = document.getElementById("detail-rk-status");
        if (status) status.textContent = "Stage 5 run cancelled. No partial result is kept.";
      });
    }
  }

  async function renderDetailRisk() {
    rkInitHelp();
    rkBindControls();
    const strategy = STATE.detail;
    if (!strategy) return;
    const status = document.getElementById("detail-risk-status");
    const oldDd = document.getElementById("detail-dd-detail");
    const costs = document.getElementById("detail-risk-costs");
    const metricsBox = document.getElementById("detail-risk-metrics");
    const mcBox = document.getElementById("detail-risk-mc");
    const out = document.getElementById("detail-rk-out");
    const runStatus = document.getElementById("detail-rk-status");
    rk5State.token++;
    rk5State.busy = false;
    rk5State.ctx = null;
    rk5SetBusy(false);
    const runBtn = document.getElementById("detail-rk-run");
    if (runBtn) runBtn.disabled = true;
    if (status) status.textContent = "Loading completed trades…";
    [oldDd, costs, metricsBox, mcBox].forEach(el => { if (el) el.hidden = true; });
    if (out) out.hidden = true;
    try {
      const data = await loadStrategyTrades();
      if (STATE.detail !== strategy || STATE.detailTab !== "risk") return;
      const key = strategy.platform + "::" + strategy.name;
      const entry = data[key];
      if (!entry || entry.platform !== strategy.platform || entry.strategy !== strategy.name || !Array.isArray(entry.rows)) throw new Error("Invalid trade data");
      if (!entry.available) {
        if (status) status.textContent = "Completed trades are unavailable for this report. Its source records individual deal cashflows and daily activity, not completed trade rows, so no risk profile can be computed. No risk values are estimated.";
        return;
      }
      const commission = Number(strategy.commission_cashflow_sum_usd);
      if (costs && Number.isFinite(commission) && commission !== 0) rkPaintCosts(costs, commission);
      const dates = new Set(detailSeries(strategy).map(point => point.d));
      const allRows = entry.rows.slice().sort((a, b) => a.exit_timestamp.localeCompare(b.exit_timestamp));
      const rows = STATE.timeRange === "all" ? allRows : allRows.filter(row => dates.has(row.exit_timestamp.slice(0, 10)));
      if (!rows.length) {
        if (status) status.textContent = "No completed trades fall inside the selected period, so no risk profile can be computed for it.";
        return;
      }
      if (!rows.every(row => Number.isFinite(row.net_pnl))) throw new Error("Invalid trade rows");
      const activity = (entry.daily_activity || []).filter(day => STATE.timeRange === "all" || dates.has(day.date));
      const scopeText = rows.length.toLocaleString() + " completed trades · " + (STATE.timeRange === "all" ? "all recorded dates" : "selected period, by exit date");
      if (status) status.textContent = scopeText + ". Timestamps as exported; timezone not converted.";

      const m = tradeLedgerMetrics(rows);
      const stats = rkRiskStats(m);
      /* Risk of Ruin needs a capital base and a ruin definition; the export
         carries neither, so the card keeps the reference null form "—". */
      rkSetCell("detail-rk-ror", "—", "");
      rkSetCell("detail-rk-ev", rkUsdPlain(stats.expectancy), stats.expectancy >= 0 ? "pos" : "neg");
      rkSetCell("detail-rk-kelly", stats.kellyPct === null ? "—" : stats.kellyPct.toFixed(1) + "%", "");
      rkSetCell("detail-rk-payoff", stats.payoff === null ? "—" : stats.payoff.toFixed(2), "");
      const dd95El = document.getElementById("detail-rk-dd95");
      if (dd95El) dd95El.textContent = "press Run";
      if (metricsBox) metricsBox.hidden = false;
      if (mcBox) mcBox.hidden = false;
      rk5RenderConfig(rk5State.ctx);
      if (runStatus) runStatus.textContent = "Press Run to compute both SOP v2.4 methods for this scope. Results are cached against the exact identity.";

      const risk = researchRisk(rows);
      const body = document.getElementById("detail-dd-rows");
      if (body) {
        body.replaceChildren();
        risk.episodes.slice(0, 10).forEach(episode => {
          const tr = document.createElement("tr");
          [fmtUsd(episode.depth, false), episode.peak, episode.trough, episode.recovery || "Not recovered at end of record", episode.recoveryTrades === null ? "Not recovered" : episode.recoveryTrades].forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            tr.append(td);
          });
          body.append(tr);
        });
      }
      const ddStatus = document.getElementById("detail-dd-status");
      if (ddStatus) ddStatus.textContent = risk.episodes.length
        ? "Deepest " + Math.min(10, risk.episodes.length) + " of " + risk.episodes.length + " drawdown periods. Durations use completed-trade counts; calendar durations need a day-preserving path and are deferred."
        : "No trade-close drawdown in this recorded scope.";
      if (oldDd) oldDd.hidden = false;

      const profiles = await rk5LoadProfiles();
      if (STATE.detail !== strategy || STATE.detailTab !== "risk") return;
      const values = Float64Array.from(rows.map(row => row.net_pnl));
      const trading = rk5TradingDayBasis(strategy.platform, rows.map(row => row.exit_timestamp), entry.trading_calendar || null);
      const activityCounts = rk5ActivityDayCounts(activity);
      const days = trading.available ? trading.days : null;
      const length = trading.available ? rk5PathLength(values.length, trading.days) : null;
      const quantities = rows.map(row => row.quantity);
      const distinct = quantities.filter((q, i) => quantities.indexOf(q) === i);
      const variable = distinct.length > 1;
      const sortedPnl = Array.from(values).sort((a, b) => a - b);
      const meanPnl = rows.reduce((total, row) => total + row.net_pnl, 0) / rows.length;
      const identity = rkStage5Identity(strategy, profiles ? profiles[key] : null, rows);
      const settings = (strategy.quality && strategy.quality.settings) || {};
      const balance = Number(settings.initial_deposit || settings.starting_balance);
      const unavailable = [
        "Risk of Ruin / percentage returns — " + (Number.isFinite(balance) && balance > 0
          ? "a reference balance of " + rkUsdPlain(balance) + " is recorded, but no verified ruin definition (level and treatment of open exposure) is supplied, so no ruin probability is estimated."
          : "no reference balance is recorded for this scope, and no verified ruin definition is supplied."),
        "Cumulative account/firm drawdown breach probability — no verified account or firm drawdown limit is supplied, so no breach probability is computed from either method.",
        "Daily-loss breach probability — no verified daily-loss threshold is supplied, and date-preserving daily aggregation of bootstrap paths is deferred to the next slice; historical daily activity is reported separately, never from shuffled paths.",
        "Cost stress (gross / 1x / 2x) and break-even cost multiple — the export records one aggregate commission figure only; per-trade spread and slippage are not recorded, so the cost layers cannot be scaled or solved.",
        "MAE/MFE, MFE capture, trade duration and exit-reason P&L — the completed-trade export carries no intratrade excursion, bar data or exit-reason field.",
        "63/126-trading-day rolling annualized Sharpe and rolling standard deviation versus a frozen baseline — deferred; no baseline Run ID/hash is frozen for this scope yet.",
        "Hour-of-entry, weekday and month expectancy buckets with 95% block-bootstrap confidence intervals — deferred to the next slice; no bucket recommendation is made.",
        "Worst week and worst month — deferred with the calendar aggregation above; the recorded worst day is available from daily activity.",
        "Drawdown recovery durations in calendar days — the recorded table counts completed trades; calendar durations need a day-preserving path."
      ];
      rk5State.ctx = {
        key: [key, STATE.timeRange, trading.available ? length : "unavailable", values.length, trading.available ? days : "unavailable", identity.components.config_hash, identity.components.feed_revision_hash, identity.components.cost_hash, variable ? "variable" : "fixed"].join("|"),
        identity, values, rows, length, days, variable, trading,
        quantityNote: variable ? distinct.length + " distinct quantities from " + Math.min.apply(null, distinct) + " to " + Math.max.apply(null, distinct) : "",
        scope: scopeText,
        scopeDetail: values.length.toLocaleString() + " trades · " + (trading.available ? days.toLocaleString() + " trading days (D)" : "trading days D UNAVAILABLE") + " · " + activityCounts.active.toLocaleString() + " active / " + activityCounts.zero.toLocaleString() + " zero-trade recorded activity rows · " + (variable ? "variable sizing" : "fixed size " + distinct[0]),
        meanMedian: rkUsdPlain(meanPnl) + " / " + rkUsdPlain(rk5Quantile(sortedPnl, 0.5)),
        unavailable
      };
      rk5RenderConfig(rk5State.ctx);
      rk5SetBusy(false);
    } catch {
      strategyTradesPromise = null;
      if (STATE.detail !== strategy || STATE.detailTab !== "risk") return;
      if (status) status.textContent = "Risk analysis could not load because the completed trades could not be read. Select the Risk tab again to retry.";
    }
  }

  if (document.body) rkInitHelp();
  else document.addEventListener("DOMContentLoaded", rkInitHelp);
/* ============================================================================
   Batch 3a — RoboQuant Prop Firm controls + challenge simulation engine.
   Splice point: immediately before "\n  load();\n})();" in js/app.js, so this
   runs inside the existing app.js IIFE and can read STATE, PROP_PRESETS,
   detailSeries, loadStrategyTrades and strategyTradesData.

   Contract emitted (also window.__prop3aResult()):
     ok, reason, method, runs, trades, days, preset{firm,firmLabel,productLabel,
     size,target,maxDaily,maxTotal,minDays,timeLimitDays,trailing}, stats{...},
     attempts[{outcome,days,path,target,initialFloor}], windows[{startDate,outcome}],
     failures{timeExpired,maxDrawdown,dailyLoss}, simulatedPassRate, breachRate,
     timeoutRate, avgDaysToPass, historicalWindows, historicalPassed,
     historicalPassRate, provenance{unavailable[],notes[]}.
   Rates are fractions (0..1). Chrome 101 safe: no structuredClone, Array.at,
   Object.hasOwn, optional-chaining on call results or :has/color-mix CSS.
   ============================================================================ */
  var PROP3A_SEED = 20261219;
  var PROP3A_BLOCK = 5;
  var PROP3A_NO_LIMIT_HORIZON = 250;
  var PROP3A_SIMS_DEFAULT = 1000;
  var PROP3A_SIMS_MIN = 100;
  var PROP3A_SIMS_MAX = 5000;
  var PROP3A_FIRM_LABEL = { "ftmo-2step": "FTMO", "apex-eod": "Apex Trader Funding" };
  var prop3aState = { result: null, mult: 1, busy: false, key: "", token: 0 };

  function prop3aId(id) { return document.getElementById(id); }
  function prop3aNum(v) { var n = typeof v === "number" ? v : Number(v); return isFinite(n) ? n : null; }
  function prop3aRound2(v) { return Math.round(v * 100) / 100; }
  function prop3aVal(id) {
    var el = prop3aId(id);
    if (!el) return null;
    var raw = String(el.value == null ? "" : el.value).trim();
    if (!raw) return null;
    var n = Number(raw);
    return isFinite(n) ? n : null;
  }
  function prop3aFirm() {
    var el = prop3aId("prop3a-firm");
    var v = el ? String(el.value || "") : "";
    return PROP_PRESETS[v] ? v : "ftmo-2step";
  }
  function prop3aPresetSize(firm, value) {
    var preset = PROP_PRESETS[firm];
    if (!preset) return null;
    for (var i = 0; i < preset.sizes.length; i++) if (Number(preset.sizes[i].value) === Number(value)) return preset.sizes[i];
    return null;
  }
  function prop3aShortMoney(v) {
    var n = prop3aNum(v) || 0;
    if (n >= 1000) return "$" + Math.round(n / 1000) + "K";
    return "$" + Math.round(n);
  }
  function prop3aProductLabel(firm, sizeValue) {
    var preset = PROP_PRESETS[firm];
    if (!preset) return "";
    var head = firm === "apex-eod" ? "EOD Evaluation" : "2-Step Challenge";
    return head + " \u00b7 " + prop3aShortMoney(sizeValue);
  }
  function prop3aDrawdownOf(size) {
    if (!size) return null;
    return size.maxEod != null ? size.maxEod : size.maxTotal;
  }

  /* ---------- seeded PRNG (mulberry32) ---------- */
  function prop3aRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function prop3aShuffle(arr, rand) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
  }

  /* ---------- dense calendar-day series ----------
     daily_activity has rows only on active days; the calendar span is filled
     with net 0 / traded false so a calendar-day horizon and calendar-day
     sampling are meaningful. No trading value is altered. */
  function prop3aDenseDays(strategy) {
    var key = strategy.platform + "::" + strategy.name;
    var entry = strategyTradesData && strategyTradesData[key];
    var rows = entry && Array.isArray(entry.daily_activity) ? entry.daily_activity : null;
    var source = [];
    var basis;
    if (rows && rows.length) {
      basis = "daily_activity";
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || !r.date) continue;
        source.push({ date: String(r.date).slice(0, 10), net: Number(r.net_pnl) || 0, traded: Number(r.closed_rows) > 0 });
      }
    } else {
      basis = "curve";
      var curve = detailSeries(strategy);
      if (!curve || !curve.length) return null;
      var prev = 0;
      for (var c = 0; c < curve.length; c++) {
        var p = curve[c];
        var net = c === 0 ? 0 : (Number(p.v) || 0) - prev;
        prev = Number(p.v) || 0;
        source.push({ date: String(p.d).slice(0, 10), net: c === 0 ? 0 : net, traded: net !== 0 && c > 0 });
      }
    }
    source.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    if (source.length < 2) return null;
    var byDate = {};
    for (var s = 0; s < source.length; s++) byDate[source[s].date] = source[s];
    var first = Date.parse(source[0].date + "T00:00:00Z");
    var last = Date.parse(source[source.length - 1].date + "T00:00:00Z");
    if (!isFinite(first) || !isFinite(last) || last <= first) return null;
    var dense = [];
    for (var t = first; t <= last; t += 86400000) {
      var iso = new Date(t).toISOString().slice(0, 10);
      var hit = byDate[iso];
      dense.push(hit ? { date: iso, net: hit.net, traded: hit.traded } : { date: iso, net: 0, traded: false });
    }
    var tradedDays = 0;
    for (var k = 0; k < dense.length; k++) if (dense[k].traded) tradedDays++;
    return {
      dense: dense, basis: basis, recordedDays: source.length, tradedDays: tradedDays,
      firstDate: source[0].date, lastDate: source[source.length - 1].date,
      rows: entry && Array.isArray(entry.rows) ? entry.rows.length : 0
    };
  }

  /* ---------- one deterministic rule pass over a day picker ---------- */
  function prop3aPass(cfg, horizon, pick, keepPath) {
    var equity = cfg.size, peak = cfg.size, floor = cfg.initialFloor;
    var path = keepPath ? [prop3aRound2(equity)] : null;
    var tradedDays = 0, bestDay = 0, forgivenLeft = cfg.forgiven, steps = 0;
    var outcome = null, reason = null, minEq = equity, maxEq = equity;
    var push = function (v) { if (keepPath) path.push(v); };
    for (var i = 0; i < horizon; i++) {
      var day = pick(i);
      if (!day) { outcome = "timeout"; reason = "noData"; break; }
      steps++;
      if (day.traded) tradedDays++;
      var net = day.net * cfg.mult;
      if (cfg.maxDaily !== null && -net > cfg.maxDaily) {
        if (cfg.dailyBehavior === "fail") {
          outcome = "breach"; reason = "dailyLoss";
          equity = prop3aRound2(equity - cfg.maxDaily);
          push(equity);
          if (equity < minEq) minEq = equity;
          if (equity > maxEq) maxEq = equity;
          break;
        }
        if (forgivenLeft !== null) {
          if (forgivenLeft <= 0) {
            outcome = "breach"; reason = "dailyLoss";
            equity = prop3aRound2(equity - cfg.maxDaily);
            push(equity);
            if (equity < minEq) minEq = equity;
            if (equity > maxEq) maxEq = equity;
            break;
          }
          forgivenLeft--;
        }
        net = -cfg.maxDaily;
      }
      equity = prop3aRound2(equity + net);
      if (equity < minEq) minEq = equity;
      if (equity > maxEq) maxEq = equity;
      if (net > bestDay) bestDay = net;
      push(equity);
      if (equity <= floor) { outcome = "breach"; reason = "maxDrawdown"; break; }
      if (equity > peak) {
        peak = equity;
        if (cfg.trailing) {
          var next = Math.min(peak - cfg.maxTotal, cfg.size);
          if (next > floor) floor = next;
        }
      }
      if (cfg.target !== null && equity - cfg.size >= cfg.target) {
        var enoughDays = tradedDays >= cfg.minDays;
        var okConsistency = true;
        if (cfg.consistency > 0) {
          var profit = equity - cfg.size;
          okConsistency = profit > 0 && (bestDay / profit) * 100 <= cfg.consistency;
        }
        if (enoughDays && okConsistency) { outcome = "pass"; reason = null; break; }
      }
    }
    if (!outcome) { outcome = "timeout"; reason = "timeExpired"; }
    return {
      outcome: outcome, reason: reason, days: steps, path: path,
      terminal: equity, minEq: minEq, maxEq: maxEq
    };
  }

  function prop3aPicker(dense, method, rand) {
    if (method === "reshuffle") {
      var bag = dense.slice();
      var at = bag.length;
      return function () {
        if (at >= bag.length) { prop3aShuffle(bag, rand); at = 0; }
        return bag[at++];
      };
    }
    var block = [], bi = 0;
    return function () {
      if (bi >= block.length) {
        block = [];
        var start = Math.floor(rand() * dense.length);
        for (var k = 0; k < PROP3A_BLOCK; k++) block.push(dense[(start + k) % dense.length]);
        bi = 0;
      }
      return block[bi++];
    };
  }

  /* ---------- build the contract ---------- */
  function prop3aCompute(strategy, cfg) {
    var series = prop3aDenseDays(strategy);
    if (!series || !series.dense || !series.dense.length) {
      return { ok: false, reason: "No recorded daily activity or equity curve for this strategy, so the challenge simulation cannot run.", provenance: { unavailable: ["Recorded daily activity and equity curve"], notes: [] } };
    }
    var dense = series.dense;
    var horizon = cfg.timeLimit === null ? Math.min(dense.length, PROP3A_NO_LIMIT_HORIZON) : Math.max(1, Math.min(Math.round(cfg.timeLimit), dense.length));
    var preset = PROP_PRESETS[cfg.firm];
    var runs = cfg.runs;
    var rand = prop3aRng(PROP3A_SEED);
    var failures = { timeExpired: 0, maxDrawdown: 0, dailyLoss: 0 };
    var counts = { pass: 0, breach: 0, timeout: 0 };
    var attempts = [], terminal = [], minEq = Infinity, maxEq = -Infinity;
    var passDays = 0;
    for (var r = 0; r < runs; r++) {
      var res = prop3aPass(cfg, horizon, prop3aPicker(dense, cfg.method, rand), true);
      attempts.push({
        outcome: res.outcome, days: res.days, path: res.path,
        target: prop3aRound2(cfg.size + (cfg.target === null ? 0 : cfg.target)),
        initialFloor: prop3aRound2(cfg.initialFloor), reason: res.reason
      });
      counts[res.outcome] += 1;
      terminal.push(res.terminal);
      if (res.minEq < minEq) minEq = res.minEq;
      if (res.maxEq > maxEq) maxEq = res.maxEq;
      if (res.outcome === "pass") passDays += res.days;
      else if (res.outcome === "breach") failures[res.reason === "dailyLoss" ? "dailyLoss" : "maxDrawdown"] += 1;
      else failures.timeExpired += 1;
    }
    var windows = [];
    var historicalPassed = 0;
    var starts = dense.length - horizon + 1;
    if (starts < 0) starts = 0;
    for (var st = 0; st < starts; st++) {
      var outcome = prop3aHistoricalWindow(cfg, dense, horizon, st);
      if (outcome === "pass") historicalPassed++;
      windows.push({ startDate: dense[st].date, outcome: outcome });
    }
    terminal.sort(function (a, b) { return a - b; });
    var median = terminal.length === 0 ? null : (terminal.length % 2
      ? terminal[(terminal.length - 1) / 2]
      : prop3aRound2((terminal[terminal.length / 2 - 1] + terminal[terminal.length / 2]) / 2));

    var unavailable = [
      "Intraday MAE/MFE per trade: EdgeOS records end-of-day closes only, so a limit breached inside a session and recovered by the close is not visible.",
      "Max loss per position: requires each trade's worst open loss (intraday MAE). The control is disabled and the rule is not evaluated.",
      "Phase 2 (multi-phase challenge): requires an evaluation start/phase split; EdgeOS records one continuous backtest per strategy. The control is disabled.",
      "Contract counts, OHLC, prices, slippage and per-contract commission: multipliers scale the recorded dollar P&L linearly instead of re-running contract sizing."
    ];
    if (!series.rows) unavailable.push("Per-trade rows (data/strategy-trades.json rows): this strategy carries daily_activity only, so trade count is unavailable.");

    var notes = [];
    notes.push("Simulation uses recorded close-to-close net P&L from data/strategy-trades.json " + series.basis + " (" + series.recordedDays + " activity days, " + series.firstDate + " to " + series.lastDate + ", expanded to " + dense.length + " calendar days; missing days carry $0 and do not count as trading days). Rules are evaluated at each daily close only.");
    notes.push("Method " + (cfg.method === "reshuffle" ? "reshuffle: recorded calendar days are shuffled and replayed without replacement." : "block bootstrap: contiguous " + PROP3A_BLOCK + "-calendar-day blocks are drawn with replacement and concatenated.") + " Seed " + PROP3A_SEED + ".");
    if (cfg.timeLimit === null) {
      notes.push("Time limit left blank: simulated over a " + horizon + "-calendar-day cap (recorded span " + dense.length + " days) and counted as timed out if no verdict is reached.");
    } else {
      notes.push("Time limit " + horizon + " calendar days; an attempt still open at the end of the horizon is counted as timed out.");
    }
    notes.push(cfg.trailing
      ? "Trailing drawdown: the loss floor trails the end-of-day high-water mark by " + prop3aRound2(cfg.maxTotal) + " and caps at the starting equity; it never moves down."
      : "Static drawdown: fixed loss floor at account size minus max total loss.");
    notes.push(cfg.dailyBehavior === "fail"
      ? "Daily loss behavior: Fail challenge on daily loss; a day losing more than the limit breaches immediately."
      : "Daily loss behavior: Pause until next session; a day losing more than the limit is capped at the limit and the challenge continues." + (cfg.forgiven === null ? " Forgiven breaches empty = unlimited." : " Forgiven breaches allowed: " + cfg.forgiven + "; the next one fails."));
    if (cfg.consistency > 0) notes.push("Consistency limit " + cfg.consistency + "% checked only at the profit target; an unmet limit keeps the attempt open until it complies or the horizon ends.");
    if (cfg.minDays > 0) notes.push("Minimum trading days " + cfg.minDays + ": counts simulated days with at least one closed trade.");
    if (cfg.mult !== 1) notes.push("Position sizing multiplier " + cfg.mult + "x scales every recorded day's dollar P&L linearly; account size and dollar rules are unchanged.");
    if (cfg.target !== null && cfg.target <= 0) notes.push("Profit target is 0, so no attempt can pass.");
    if (preset && preset.kind === "eod") notes.push("Apex EOD threshold is enforced intraday by the firm; EdgeOS can only test it at recorded closes.");

    var presetOut = {
      firm: cfg.firm, firmLabel: PROP3A_FIRM_LABEL[cfg.firm] || cfg.firm, productLabel: cfg.productLabel,
      size: cfg.size, target: cfg.target === null ? 0 : cfg.target, maxDaily: cfg.maxDaily,
      maxTotal: cfg.maxTotal, minDays: cfg.minDays, timeLimitDays: horizon, trailing: cfg.trailing
    };
    var histRate = windows.length ? historicalPassed / windows.length : null;
    return {
      ok: true, reason: null, method: cfg.method, runs: runs, trades: series.rows || 0, days: dense.length,
      preset: presetOut,
      simulatedPassRate: counts.pass / runs,
      breachRate: counts.breach / runs,
      timeoutRate: counts.timeout / runs,
      avgDaysToPass: counts.pass > 0 ? prop3aRound2(passDays / counts.pass) : null,
      historicalWindows: windows.length,
      historicalPassed: historicalPassed,
      historicalPassRate: histRate,
      failures: failures,
      attempts: attempts,
      windows: windows,
      stats: {
        medianTerminalEquity: median, minEquity: prop3aRound2(minEq), maxEquity: prop3aRound2(maxEq),
        target: prop3aRound2(cfg.size + (cfg.target === null ? 0 : cfg.target)),
        initialFloor: prop3aRound2(cfg.initialFloor)
      },
      provenance: { unavailable: unavailable, notes: notes }
    };
  }
  function prop3aHistoricalWindow(cfg, dense, horizon, start) {
    var res = prop3aPass(cfg, horizon, function (i) { return dense[start + i]; }, false);
    return res.outcome;
  }

  /* ---------- live controls ---------- */
  function prop3aPopulateProducts(firm, wantValue, silent) {
    var preset = PROP_PRESETS[firm];
    var product = prop3aId("prop3a-product");
    if (!preset || !product) return;
    var chosen = null;
    for (var i = 0; i < preset.sizes.length; i++) if (Number(preset.sizes[i].value) === Number(wantValue)) chosen = preset.sizes[i];
    if (!chosen) chosen = preset.sizes[Math.min(2, preset.sizes.length - 1)];
    product.replaceChildren();
    for (var s = 0; s < preset.sizes.length; s++) {
      var size = preset.sizes[s];
      product.appendChild(new Option(prop3aProductLabel(firm, size.value), String(size.value)));
    }
    product.value = String(chosen.value);
    prop3aApplySize(firm, chosen.value, silent);
  }
  function prop3aApplySize(firm, sizeValue, silent) {
    var preset = PROP_PRESETS[firm];
    var size = prop3aPresetSize(firm, sizeValue) || (preset ? preset.sizes[0] : null);
    if (!size) return;
    var sizeEl = prop3aId("prop3a-size");
    if (sizeEl) sizeEl.value = String(size.value);
    prop3aSetMoney("target", size.target, size.value);
    prop3aSetMoney("daily", size.maxDaily, size.value);
    var dd = prop3aDrawdownOf(size);
    prop3aSetMoney("total", dd, size.value);
    var tl = prop3aId("prop3a-time-limit");
    if (tl) tl.value = preset.kind === "eod" ? "30" : "";
    var md = prop3aId("prop3a-min-days");
    if (md) md.value = String(size.minDays == null ? 0 : size.minDays);
    var tr = prop3aId("prop3a-trailing");
    if (tr) tr.checked = preset.kind === "eod";
    var edgeSize = prop3aId("prop-size");
    if (!silent && edgeSize && edgeSize.value !== String(size.value)) {
      edgeSize.value = String(size.value);
      try { edgeSize.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { /* sync is best-effort */ }
    }
    prop3aUpdateNotes();
  }
  function prop3aSetMoney(which, amount, accountSize) {
    var usdEl = prop3aId("prop3a-" + which + "-usd");
    var pctEl = prop3aId("prop3a-" + which + "-pct");
    var n = amount == null ? null : Number(amount);
    if (usdEl) usdEl.value = n === null || !isFinite(n) ? "" : String(prop3aRound2(n));
    if (pctEl) pctEl.value = n === null || !isFinite(n) || !(accountSize > 0) ? "" : String(prop3aRound2((n / accountSize) * 100));
  }
  function prop3aUpdateNotes() {
    var firm = prop3aFirm();
    var preset = PROP_PRESETS[firm];
    if (!preset) return;
    var meta = prop3aId("prop3a-meta");
    if (meta) {
      var sizeEl = prop3aId("prop3a-product");
      var sizeVal = sizeEl ? Number(sizeEl.value) : 0;
      var size = prop3aPresetSize(firm, sizeVal);
      var bits = [];
      if (size && size.maxContracts != null) bits.push(size.maxContracts + " max contracts");
      var tl = prop3aVal("prop3a-time-limit");
      bits.push(tl === null ? "No time limit" : tl + " days");
      bits.push(prop3aId("prop3a-trailing") && prop3aId("prop3a-trailing").checked ? "EOD trailing drawdown" : "Static drawdown");
      var md = prop3aVal("prop3a-min-days");
      if (md) bits.push(md + " min trading days");
      meta.textContent = bits.join(" \u00b7 ");
    }
    var methodHint = prop3aId("prop3a-method-hint");
    if (methodHint) {
      var m = prop3aId("prop3a-method");
      methodHint.textContent = m && m.value === "reshuffle"
        ? "Shuffles the recorded calendar days without replacement."
        : "Samples contiguous \u00b7 " + PROP3A_BLOCK + "-day blocks with replacement to preserve short winning and losing streaks.";
    }
    var dailyHint = prop3aId("prop3a-daily-hint");
    var behavior = prop3aId("prop3a-daily-behavior");
    if (dailyHint) {
      dailyHint.textContent = behavior && behavior.value === "fail"
        ? "Fails the simulated challenge immediately when a day loses more than the limit."
        : "Caps the simulated day at the limit and continues the challenge.";
    }
    var forgiven = prop3aId("prop3a-forgiven");
    if (forgiven) forgiven.disabled = !!(behavior && behavior.value === "fail");
    var note = prop3aId("prop3a-behavior-note");
    if (note) {
      note.textContent = behavior && behavior.value === "fail"
        ? "Simulation: a daily loss breach fails the challenge immediately, matching the official hard rule. Forgiven breaches apply only to Pause until next session."
        : "Simulation: a daily loss hit pauses the session and caps that day at the limit instead of failing. The firm's official rule treats a daily loss breach as a failure; the recorded-run table below is unchanged.";
    }
    var multInput = prop3aId("prop3a-mult-custom");
    if (multInput && !multInput.value) multInput.placeholder = String(prop3aState.mult);
  }
  function prop3aSetMult(value, fromButton) {
    var v = Number(value);
    if (!isFinite(v) || v <= 0) v = 1;
    v = Math.min(100, Math.max(0.01, v));
    prop3aState.mult = prop3aRound2(v);
    var buttons = document.querySelectorAll("#prop3a-mult [data-prop3a-mult]");
    for (var i = 0; i < buttons.length; i++) {
      var active = Number(buttons[i].getAttribute("data-prop3a-mult")) === prop3aState.mult;
      buttons[i].setAttribute("aria-pressed", String(active));
    }
    if (fromButton) {
      var custom = prop3aId("prop3a-mult-custom");
      if (custom) custom.value = "";
    }
    prop3aMarkDirty();
  }
  function prop3aMarkDirty() {
    var status = prop3aId("prop3a-status");
    if (status && prop3aState.result) status.textContent = "Challenge settings changed. Press Re-run Analysis to recompute.";
    prop3aUpdateNotes();
  }

  /* ---------- read config from controls ---------- */
  function prop3aReadConfig() {
    var firm = prop3aFirm();
    var preset = PROP_PRESETS[firm];
    if (!preset) return { error: "Preset unavailable." };
    var size = prop3aVal("prop3a-size");
    if (size === null || !(size > 0)) return { error: "Account size must be a positive number." };
    var target = prop3aVal("prop3a-target-usd");
    var maxDaily = prop3aVal("prop3a-daily-usd");
    var maxTotal = prop3aVal("prop3a-total-usd");
    if (maxTotal === null || maxTotal < 0) maxTotal = 0;
    var timeLimit = prop3aVal("prop3a-time-limit");
    if (timeLimit !== null && timeLimit <= 0) timeLimit = null;
    var minDays = prop3aVal("prop3a-min-days");
    if (minDays === null || minDays < 0) minDays = 0;
    var consistency = prop3aVal("prop3a-consistency");
    if (consistency === null || consistency < 0) consistency = 0;
    if (consistency > 100) consistency = 100;
    var forgiven = prop3aVal("prop3a-forgiven");
    if (forgiven !== null && forgiven < 0) forgiven = 0;
    if (forgiven !== null) forgiven = Math.floor(forgiven);
    var runs = prop3aVal("prop3a-sims");
    if (runs === null) runs = PROP3A_SIMS_DEFAULT;
    runs = Math.max(PROP3A_SIMS_MIN, Math.min(PROP3A_SIMS_MAX, Math.round(runs)));
    var behaviorEl = prop3aId("prop3a-daily-behavior");
    var dailyBehavior = behaviorEl && behaviorEl.value === "fail" ? "fail" : "pause";
    var methodEl = prop3aId("prop3a-method");
    var method = methodEl && methodEl.value === "reshuffle" ? "reshuffle" : "block-bootstrap";
    var trailingEl = prop3aId("prop3a-trailing");
    var trailing = trailingEl ? !!trailingEl.checked : preset.kind === "eod";
    var productEl = prop3aId("prop3a-product");
    var sizeVal = productEl && Number(productEl.value) ? Number(productEl.value) : size;
    return {
      firm: firm, productLabel: prop3aProductLabel(firm, sizeVal),
      size: size, target: target, maxDaily: maxDaily, maxTotal: maxTotal,
      initialFloor: size - maxTotal,
      timeLimit: timeLimit, minDays: Math.floor(minDays), consistency: consistency,
      forgiven: dailyBehavior === "fail" ? null : forgiven,
      dailyBehavior: dailyBehavior, method: method, trailing: trailing,
      mult: prop3aState.mult, runs: runs
    };
  }

  function prop3aRenderSummary(result) {
    var status = prop3aId("prop3a-status");
    var footer = prop3aId("prop3a-runfooter");
    if (footer && result && result.ok) {
      footer.textContent = Number(result.runs).toLocaleString("en-US") + " simulations \u00b7 " +
        (result.trades ? Number(result.trades).toLocaleString("en-US") + " trades" : "trades unavailable") + " \u00b7 " +
        Number(result.days).toLocaleString("en-US") + " days of data";
    }
    if (!status) return;
    if (!result || !result.ok) {
      status.textContent = "Simulation unavailable" + (result && result.reason ? ": " + result.reason : ".");
      return;
    }
    var pct = function (v) { return v === null || v === undefined || !isFinite(v) ? "\u2014" : (v * 100).toFixed(1) + "%"; };
    status.textContent = (result.method === "reshuffle" ? "Reshuffle" : "Block bootstrap") + ": " +
      pct(result.simulatedPassRate) + " of " + Number(result.runs).toLocaleString("en-US") + " simulated attempts passed (" +
      pct(result.breachRate) + " breached, " + pct(result.timeoutRate) + " timed out). Historical: " +
      (result.historicalPassRate === null ? "\u2014" : pct(result.historicalPassRate)) +
      " (" + result.historicalPassed + " of " + result.historicalWindows + " recorded start windows passed).";
  }

  async function prop3aRun() {
    var strategy = STATE && STATE.detail;
    var status = prop3aId("prop3a-status");
    if (!strategy) { if (status) status.textContent = "Open a strategy to run the challenge simulation."; return; }
    var cfg = prop3aReadConfig();
    if (cfg.error) { if (status) status.textContent = "Simulation unavailable: " + cfg.error; return; }
    var token = ++prop3aState.token;
    prop3aState.busy = true;
    if (status) status.textContent = "Running " + cfg.runs.toLocaleString("en-US") + " simulations\u2026";
    try {
      if (!strategyTradesData) { try { await loadStrategyTrades(); } catch (e) { /* fall back to curve */ } }
      if (token !== prop3aState.token) return;
      var result = prop3aCompute(strategy, cfg);
      if (token !== prop3aState.token) return;
      prop3aState.result = result;
      window.__prop3aResult = function () { return prop3aState.result; };
      prop3aState.key = strategy.platform + "::" + strategy.name;
      prop3aRenderSummary(result);
      try { document.dispatchEvent(new CustomEvent("edgeos-prop3a-result", { detail: result })); } catch (e) { /* custom event unsupported */ }
    } catch (err) {
      if (token !== prop3aState.token) return;
      var failed = { ok: false, reason: "Simulation failed: " + (err && err.message ? err.message : String(err)), provenance: { unavailable: [], notes: [] } };
      prop3aState.result = failed;
      window.__prop3aResult = function () { return prop3aState.result; };
      prop3aRenderSummary(failed);
      try { document.dispatchEvent(new CustomEvent("edgeos-prop3a-result", { detail: failed })); } catch (e2) { /* ignore */ }
    } finally {
      if (token === prop3aState.token) prop3aState.busy = false;
    }
  }
  function prop3aAutoRun() {
    var panel = prop3aId("detail-prop");
    if (!panel || panel.hidden) return;
    if (prop3aState.busy) return;
    var strategy = STATE && STATE.detail;
    if (!strategy) return;
    if (prop3aState.key === strategy.platform + "::" + strategy.name && prop3aState.result && prop3aState.result.ok) return;
    prop3aRun();
  }

  /* ---------- wire controls ---------- */
  function prop3aSyncFirmFromSelect() {
    var ours = prop3aId("prop3a-firm");
    if (!ours) return;
    var edgeFirm = prop3aId("prop-firm");
    if (edgeFirm && PROP_PRESETS[edgeFirm.value]) ours.value = edgeFirm.value;
    var edgeSize = prop3aId("prop-size");
    prop3aPopulateProducts(ours.value, edgeSize ? Number(edgeSize.value) : null);
    prop3aMarkDirty();
  }
  function prop3aSyncSizeFromSelect() {
    var edgeSize = prop3aId("prop-size");
    var product = prop3aId("prop3a-product");
    if (!edgeSize || !product) return;
    var firm = prop3aFirm();
    if (!prop3aPresetSize(firm, Number(edgeSize.value))) return;
    product.value = String(Number(edgeSize.value));
    prop3aApplySize(firm, Number(edgeSize.value));
    prop3aMarkDirty();
  }
  function prop3aWire() {
    if (!prop3aId("prop3a")) return;
    var firmSelect = prop3aId("prop3a-firm");
    if (firmSelect) {
      firmSelect.addEventListener("change", function () {
        var edgeFirm = prop3aId("prop-firm");
        var want = PROP_PRESETS[firmSelect.value] ? firmSelect.value : "ftmo-2step";
        if (edgeFirm && edgeFirm.value !== want) {
          edgeFirm.value = want;
          try { edgeFirm.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { prop3aSyncFirmFromSelect(); }
          return;
        }
        prop3aSyncFirmFromSelect();
      });
    }
    var edgeFirm = prop3aId("prop-firm");
    if (edgeFirm) edgeFirm.addEventListener("change", function () {
      var ours = prop3aId("prop3a-firm");
      if (ours && PROP_PRESETS[edgeFirm.value]) {
        ours.value = edgeFirm.value;
        var edgeSize = prop3aId("prop-size");
        prop3aPopulateProducts(ours.value, edgeSize ? Number(edgeSize.value) : null);
        prop3aMarkDirty();
      }
    });
    var productSelect = prop3aId("prop3a-product");
    if (productSelect) productSelect.addEventListener("change", function () {
      prop3aApplySize(prop3aFirm(), Number(productSelect.value));
      prop3aMarkDirty();
    });
    var edgeSize = prop3aId("prop-size");
    if (edgeSize) edgeSize.addEventListener("change", prop3aSyncSizeFromSelect);
    var multHost = prop3aId("prop3a-mult");
    if (multHost) multHost.addEventListener("click", function (event) {
      var btn = event.target && event.target.closest ? event.target.closest("[data-prop3a-mult]") : null;
      if (!btn) return;
      prop3aSetMult(Number(btn.getAttribute("data-prop3a-mult")), true);
    });
    var custom = prop3aId("prop3a-mult-custom");
    if (custom) custom.addEventListener("input", function () {
      var v = Number(custom.value);
      if (isFinite(v) && v > 0) {
        prop3aState.mult = prop3aRound2(Math.min(100, Math.max(0.01, v)));
        var buttons = document.querySelectorAll("#prop3a-mult [data-prop3a-mult]");
        for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute("aria-pressed", "false");
        prop3aMarkDirty();
      }
    });
    var runBtn = prop3aId("prop3a-run");
    if (runBtn) runBtn.addEventListener("click", function () { prop3aRun(); });
    var root = prop3aId("prop3a");
    if (root) {
      root.addEventListener("input", function (event) {
        var t = event.target;
        if (!t || !t.id) return;
        var which = null;
        if (t.id === "prop3a-target-usd") which = "target";
        else if (t.id === "prop3a-target-pct") which = "target";
        else if (t.id === "prop3a-daily-usd") which = "daily";
        else if (t.id === "prop3a-daily-pct") which = "daily";
        else if (t.id === "prop3a-total-usd") which = "total";
        else if (t.id === "prop3a-total-pct") which = "total";
        else if (t.id === "prop3a-size") which = "size";
        if (which) prop3aSyncPair(which, t);
        if (t.id !== "prop3a-mult-custom") prop3aMarkDirty();
      });
      root.addEventListener("change", function (event) {
        var t = event.target;
        if (!t) return;
        if (t.id === "prop3a-daily-behavior" || t.id === "prop3a-method" || t.id === "prop3a-trailing" ||
            t.id === "prop3a-time-limit" || t.id === "prop3a-min-days" || t.id === "prop3a-consistency" ||
            t.id === "prop3a-forgiven" || t.id === "prop3a-sims") prop3aMarkDirty();
      });
    }
    var edgeRows = prop3aId("prop-rule-rows");
    if (edgeRows && typeof MutationObserver === "function") {
      try {
        var rowsMo = new MutationObserver(function () { prop3aAutoRun(); });
        rowsMo.observe(edgeRows, { childList: true });
      } catch (e) { /* observers are optional */ }
    }
    var panel = prop3aId("detail-prop");
    if (panel && typeof MutationObserver === "function") {
      try {
        var panelMo = new MutationObserver(function () { if (!panel.hidden) prop3aAutoRun(); });
        panelMo.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
      } catch (e2) { /* optional */ }
    }
    var tabs = prop3aId("detail-tabs");
    if (tabs) tabs.addEventListener("click", function () {
      setTimeout(prop3aAutoRun, 0);
    });
    window.addEventListener("hashchange", function () { setTimeout(prop3aAutoRun, 0); });
  }
  function prop3aSyncPair(which, target) {
    var sizeEl = prop3aId("prop3a-size");
    var size = sizeEl ? Number(sizeEl.value) : NaN;
    if (!(size > 0)) return;
    if (which === "size") {
      var t = prop3aVal("prop3a-target-pct"), d = prop3aVal("prop3a-daily-pct"), tot = prop3aVal("prop3a-total-pct");
      if (t !== null) { var te = prop3aId("prop3a-target-usd"); if (te) te.value = String(prop3aRound2(size * t / 100)); }
      if (d !== null) { var de = prop3aId("prop3a-daily-usd"); if (de) de.value = String(prop3aRound2(size * d / 100)); }
      if (tot !== null) { var ble = prop3aId("prop3a-total-usd"); if (ble) ble.value = String(prop3aRound2(size * tot / 100)); }
      prop3aUpdateNotes();
      return;
    }
    if (target.id === "prop3a-" + which + "-pct") {
      var pct = prop3aNum(target.value);
      var usdEl = prop3aId("prop3a-" + which + "-usd");
      if (usdEl && pct !== null) usdEl.value = String(prop3aRound2(size * pct / 100));
    } else if (target.id === "prop3a-" + which + "-usd") {
      var usd = prop3aNum(target.value);
      var pctEl = prop3aId("prop3a-" + which + "-pct");
      if (pctEl && usd !== null) pctEl.value = String(prop3aRound2(usd / size * 100));
    }
  }

  /* ---------- init ---------- */
  window.__prop3aResult = window.__prop3aResult || function () { return prop3aState.result; };
  prop3aWire();
  (function prop3aBoot() {
    if (!prop3aId("prop3a")) return;
    var firm = PROP_PRESETS[propFirm] ? propFirm : "ftmo-2step";
    var firmSelect = prop3aId("prop3a-firm");
    if (firmSelect) firmSelect.value = firm;
    prop3aPopulateProducts(firm, propSize, true);
    var mult = prop3aId("prop3a-mult");
    if (mult) {
      var active = mult.querySelector('[data-prop3a-mult="1"]');
      if (active) active.setAttribute("aria-pressed", "true");
    }
    prop3aUpdateNotes();
  })();

  /* ============================================================================
     Batch 3b — RoboQuant Prop Firm results/visuals port (patch.js spliced
     before load(); inside the existing app.js IIFE).

     Rendering only. The challenge simulation itself is owned by patch 3a and
     reaches this renderer through:
       - document event "edgeos-prop3a-result" (e.detail = result contract)
       - window.__prop3aResult() / window.__prop3aResult on #detail-prop open
     With no result, an explicit unavailable state is shown; no numbers are
     invented. Every displayed value comes from the contract object.
     Rates are fractions (0..1); a value above 1 is treated as already percent.
     Chrome 101 compatible: no structuredClone, Array.at, Object.hasOwn, :has,
     color-mix, or Element.checkVisibility.
     ============================================================================ */
  var PROP3B_MAX_PATHS = 120;
  var prop3bState = { result: null, filter: "all" };

  function prop3bId(id) { return document.getElementById(id); }
  function prop3bText(id, text) { var el = prop3bId(id); if (el) el.textContent = text == null ? "" : String(text); }
  function prop3bNum(v) { return typeof v === "number" && isFinite(v) ? v : null; }

  function prop3bRatePct(v) {
    var n = prop3bNum(v);
    if (n === null) return null;
    return n <= 1 ? n * 100 : n;
  }
  function prop3bFmtPct(n, digits) {
    if (n === null) return "\u2014";
    return n.toFixed(digits == null ? 1 : digits) + "%";
  }
  function prop3bPct(v, digits) { return prop3bFmtPct(prop3bRatePct(v), digits); }
  function prop3bPctOf(count, total) {
    var c = prop3bNum(count), t = prop3bNum(total);
    if (c === null || t === null || !(t > 0)) return null;
    return (c / t) * 100;
  }
  function prop3bCountText(n) {
    if (prop3bNum(n) === null) return "\u2014";
    return Math.round(n).toLocaleString("en-US");
  }
  function prop3bMoney(v) {
    var n = prop3bNum(v);
    if (n === null) return "\u2014";
    var abs = Math.abs(n);
    var body = Number.isInteger(abs) ? abs.toLocaleString("en-US") : abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? "-$" : "$") + body;
  }
  function prop3bCompactMoney(v) {
    var n = prop3bNum(v);
    if (n === null) return "\u2014";
    var sign = n < 0 ? "-" : "";
    var abs = Math.abs(n);
    if (abs >= 1000000) return sign + "$" + (abs / 1000000).toFixed(abs % 1000000 === 0 ? 0 : 2) + "M";
    if (abs >= 1000) return sign + "$" + (abs / 1000).toFixed(1).replace(/\.0$/, "") + "K";
    return sign + "$" + Math.round(abs);
  }

  /* Outcome counts from attempts when recorded, else runs x contract rates. */
  function prop3bOutcomeCounts(result) {
    var attempts = result && Array.isArray(result.attempts) ? result.attempts : [];
    var runs = prop3bNum(result && result.runs);
    var counts = { pass: null, breach: null, timeout: null, total: runs !== null ? runs : (attempts.length || null) };
    if (attempts.length) {
      counts.pass = 0; counts.breach = 0; counts.timeout = 0;
      attempts.forEach(function (a) {
        var o = a && a.outcome;
        if (o === "pass" || o === "breach" || o === "timeout") counts[o] += 1;
      });
      if (!counts.total) counts.total = attempts.length;
      return counts;
    }
    var total = counts.total;
    if (!(total > 0)) return counts;
    var p = prop3bRatePct(result.simulatedPassRate);
    var br = prop3bRatePct(result.breachRate);
    var to = prop3bRatePct(result.timeoutRate);
    if (p !== null) counts.pass = Math.round(total * p / 100);
    if (br !== null) counts.breach = Math.round(total * br / 100);
    if (to !== null) counts.timeout = Math.round(total * to / 100);
    return counts;
  }

  /* Failure counts from result.failures; when absent, fall back to outcome counts. */
  function prop3bFailureCounts(result, counts) {
    var f = result && result.failures && typeof result.failures === "object" ? result.failures : {};
    var dd = prop3bNum(f.maxDrawdown), daily = prop3bNum(f.dailyLoss), time = prop3bNum(f.timeExpired);
    var provided = dd !== null || daily !== null || time !== null;
    if (!provided) {
      dd = counts && counts.breach !== null ? counts.breach : null;
      time = counts && counts.timeout !== null ? counts.timeout : null;
      daily = null;
    }
    return { maxDrawdown: dd, dailyLoss: daily, timeExpired: time, provided: provided };
  }

  function prop3bSample(list, max) {
    if (list.length <= max) return list.slice();
    var out = [];
    var n = list.length;
    for (var i = 0; i < max; i++) out.push(list[Math.floor(i * (n - 1) / (max - 1))]);
    return out;
  }

  function prop3bColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, fallback) {
      var s = cs ? cs.getPropertyValue(name) : "";
      s = s ? s.trim() : "";
      return s || fallback;
    }
    return {
      positive: v("--positive", "#15803d"),
      negative: v("--negative", "#b91c1c"),
      warning: v("--warning", "#b45309"),
      accent: v("--accent", "#2563eb"),
      text: v("--text", "#101726"),
      muted: v("--muted", "#5a687c"),
      rule: v("--rule", "#e2e7f0"),
      surface: v("--surface", "#ffffff"),
      font: v("--font-ui", "system-ui, sans-serif")
    };
  }
  function prop3bOutcomeColor(outcome, colors) {
    if (outcome === "pass") return colors.positive;
    if (outcome === "breach") return colors.negative;
    if (outcome === "timeout") return colors.warning;
    return colors.muted;
  }
  function prop3bMethodLabel(method) {
    if (method === "block-bootstrap") return "Block bootstrap";
    if (method === "reshuffle") return "Reshuffle";
    return "Method unavailable";
  }
  function prop3bMethodDesc(method) {
    if (method === "block-bootstrap") return "Samples contiguous day blocks with replacement to preserve short winning and losing streaks.";
    if (method === "reshuffle") return "Shuffles the recorded completed trades into new orders without replacement.";
    return "The simulation result did not name its sampling method.";
  }
  function prop3bTrailingLabel(trailing) {
    if (trailing === true) return "Trailing EOD drawdown";
    if (trailing === false) return "Static drawdown";
    return "Drawdown model unavailable";
  }
  function prop3bTrailingNote(trailing) {
    if (trailing === true) return "The reference line shows the initial drawdown floor; under this preset each path's floor trails its end-of-day high-water mark.";
    if (trailing === false) return "The reference line shows the initial drawdown floor; the drawdown floor is static under this preset.";
    return "The reference line shows the initial drawdown floor; paths may carry their own trailing floor where the preset applies one.";
  }

  function prop3bSetupCanvas(canvas, cssW, cssH) {
    var dpr = window.devicePixelRatio || 1;
    if (!(dpr >= 1)) dpr = 1;
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = "100%";
    canvas.style.height = cssH + "px";
    var ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function prop3bSetChip(id, label, tone) {
    var el = prop3bId(id);
    if (!el) return;
    el.textContent = label;
    el.className = "prop3b-chip" + (tone ? " prop3b-chip-" + tone : "");
  }

  function prop3bFilterButtons() {
    var buttons = document.querySelectorAll("#prop3b-filters [data-prop3b-filter]");
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      b.setAttribute("aria-pressed", String(b.getAttribute("data-prop3b-filter") === prop3bState.filter));
    }
  }

  function prop3bRender(detail) {
    var content = prop3bId("prop3b-content");
    var empty = prop3bId("prop3b-empty");
    if (!content || !empty) return;
    var ok = !!(detail && detail.ok === true);
    prop3bState.result = ok ? detail : null;
    if (!ok) {
      prop3bState.filter = "all";
      content.hidden = true;
      empty.hidden = false;
      var reason = detail && detail.reason ? String(detail.reason) : "";
      empty.textContent = "Prop challenge simulation result unavailable" + (reason ? ": " + reason : "") +
        ". No simulated pass rates, equity paths or historical windows are shown. Run the local prop challenge simulation to populate this panel; the recorded-closes rule table above remains the only prop evaluation already computed.";
      prop3bFilterButtons();
      return;
    }
    empty.hidden = true;
    content.hidden = false;
    prop3bState.filter = "all";
    prop3bFilterButtons();

    var preset = detail.preset && typeof detail.preset === "object" ? detail.preset : {};
    var stats = detail.stats && typeof detail.stats === "object" ? detail.stats : {};
    var provenance = detail.provenance && typeof detail.provenance === "object" ? detail.provenance : {};
    var runs = prop3bNum(detail.runs);
    var pPct = prop3bRatePct(detail.simulatedPassRate);
    var brPct = prop3bRatePct(detail.breachRate);
    var toPct = prop3bRatePct(detail.timeoutRate);
    var histPct = prop3bRatePct(detail.historicalPassRate);
    var counts = prop3bOutcomeCounts(detail);
    var fail = prop3bFailureCounts(detail, counts);
    var total = counts.total;
    var method = detail.method === "block-bootstrap" || detail.method === "reshuffle" ? detail.method : null;
    var methodLabel = prop3bMethodLabel(method);
    var trailing = typeof preset.trailing === "boolean" ? preset.trailing : null;

    /* 1. Verdict + honest firm-ranking state. */
    var pctPass = prop3bPctOf(counts.pass, total);
    if (pctPass === null) pctPass = pPct;
    var pctTimeout = prop3bPctOf(counts.timeout, total);
    if (pctTimeout === null) pctTimeout = toPct;
    var pctDd = prop3bPctOf(fail.maxDrawdown, total);
    var pctDaily = prop3bPctOf(fail.dailyLoss, total);
    if (pctDd === null && pctDaily === null) {
      var breachPct = prop3bPctOf(counts.breach, total);
      if (breachPct === null) breachPct = brPct;
      pctDd = breachPct;
      if (pctDd === null) pctDd = 0;
    }
    if (pctPass === null) pctPass = 0;
    if (pctTimeout === null) pctTimeout = 0;
    if (pctDaily === null) pctDaily = 0;

    var verdictLabel, verdictTone, verdictReason;
    if (pPct === null) {
      verdictLabel = "UNAVAILABLE";
      verdictTone = "neutral";
      verdictReason = "Simulated pass rate unavailable for this result.";
    } else {
      if (pPct >= 60) { verdictLabel = "FAVORABLE"; verdictTone = "positive"; verdictReason = "High simulated pass probability."; }
      else if (pPct >= 35) { verdictLabel = "POSSIBLE"; verdictTone = "warning"; verdictReason = "Moderate pass probability."; }
      else { verdictLabel = "UNLIKELY"; verdictTone = "negative"; verdictReason = "Low simulated pass probability."; }

      var reasons = [
        { key: "timeExpired", name: "time expired", count: fail.timeExpired, advice: "Your strategy may not generate enough profit within the time window." },
        { key: "maxDrawdown", name: "max drawdown", count: fail.maxDrawdown, advice: "Drawdown from peak exceeded the total loss limit." },
        { key: "dailyLoss", name: "daily loss", count: fail.dailyLoss, advice: "A trading day exceeded the daily loss limit." }
      ];
      var dominant = null;
      reasons.forEach(function (r) {
        var c = prop3bNum(r.count);
        if (c !== null && c > 0 && (!dominant || c > dominant.count)) dominant = { name: r.name, count: c, advice: r.advice };
      });
      if (dominant) {
        var domPct = prop3bPctOf(dominant.count, total);
        verdictReason += " The #1 reason for failure is " + dominant.name +
          (domPct === null ? " (" + prop3bCountText(dominant.count) + " simulations)" : " (" + domPct.toFixed(0) + "% of simulations)") +
          ". " + dominant.advice;
      } else if (fail.provided) {
        verdictReason += " No failure reasons were recorded in this simulation result.";
      } else {
        verdictReason += " Failure-reason breakdown unavailable for this result.";
      }
    }
    prop3bSetChip("prop3b-verdict", verdictLabel, verdictTone);
    prop3bText("prop3b-verdict-reason", verdictReason);
    prop3bText("prop3b-ranking", "Ranking unavailable. EdgeOS has two recorded presets, FTMO 2-Step and Apex EOD; this simulation result provides no firm ranking or comparison data.");

    /* 2. Simulated Pass Rate. */
    prop3bText("prop3b-sim-rate", prop3bFmtPct(pPct));
    prop3bText("prop3b-sim-caption", prop3bMethodDesc(method) + (runs !== null ? " Evaluated across " + prop3bCountText(runs) + " attempts." : " Attempt count unavailable."));
    var avgDays = prop3bNum(detail.avgDaysToPass);
    prop3bText("prop3b-sim-days", avgDays !== null
      ? "When passing, takes " + avgDays.toFixed(1) + " calendar days on average."
      : "Average calendar days to pass unavailable for this result.");

    /* 3. Historical Pass Rate. */
    var windows = Array.isArray(detail.windows) ? detail.windows.filter(Boolean) : [];
    var histWindows = prop3bNum(detail.historicalWindows);
    if (histWindows === null && windows.length) histWindows = windows.length;
    var histPassed = prop3bNum(detail.historicalPassed);
    if (histPassed === null && windows.length) {
      histPassed = 0;
      windows.forEach(function (w) { if (w && w.outcome === "pass") histPassed += 1; });
    }
    if (histPct === null && histPassed !== null && histWindows !== null) histPct = prop3bPctOf(histPassed, histWindows);
    var histAvailable = histPct !== null && histWindows !== null && histWindows > 0;
    prop3bText("prop3b-hist-rate", histAvailable ? prop3bFmtPct(histPct) : "\u2014");
    prop3bText("prop3b-hist-caption", histAvailable
      ? "Tests every possible " + (prop3bNum(preset.timeLimitDays) !== null ? prop3bNum(preset.timeLimitDays) + "-day " : "") + "window in recorded history. " + prop3bCountText(histPassed) + " of " + prop3bCountText(histWindows) + " recorded windows passed."
      : "Historical pass rate unavailable for this result.");

    /* 4. Why Challenges Fail. */
    var failHead = "";
    if (fail.maxDrawdown === null && fail.timeExpired === null && fail.dailyLoss === null) {
      failHead = "Failure reasons unavailable for this simulation result.";
    } else {
      var topFail = null;
      var opts = [
        { name: "time expired", count: fail.timeExpired, advice: "Your strategy may not generate enough profit within the time window." },
        { name: "max drawdown", count: fail.maxDrawdown, advice: "Drawdown from peak exceeded the total loss limit." },
        { name: "daily loss", count: fail.dailyLoss, advice: "A trading day exceeded the daily loss limit." }
      ];
      var totalFails = 0;
      opts.forEach(function (o) {
        var c = prop3bNum(o.count);
        if (c !== null && c > 0) { totalFails += c; if (!topFail || c > topFail.count) topFail = { name: o.name, count: c, advice: o.advice }; }
      });
      if (topFail) {
        var tfPct = prop3bPctOf(topFail.count, total);
        failHead = "The #1 reason for failure is " + topFail.name +
          (tfPct === null ? " (" + prop3bCountText(topFail.count) + " simulations)." : " (" + tfPct.toFixed(0) + "% of simulations).") +
          " " + topFail.advice;
        if (totalFails === 0 && topFail) failHead = "";
      } else {
        failHead = "No failures were recorded in this simulation result.";
      }
    }
    prop3bText("prop3b-fail-headline", failHead);

    var bar = prop3bId("prop3b-failbar");
    if (bar) {
      while (bar.firstChild) bar.removeChild(bar.firstChild);
      var segs = [
        { label: "Passed", pct: pctPass, tone: "pass" },
        { label: "Max drawdown breach", pct: pctDd, tone: "breach" }
      ];
      if (pctDaily > 0) segs.push({ label: "Daily loss breach", pct: pctDaily, tone: "daily" });
      segs.push({ label: "Time expired", pct: pctTimeout, tone: "timeout" });
      var sum = 0;
      segs.forEach(function (s) { if (s.pct > 0) sum += s.pct; });
      segs.forEach(function (s) {
        if (!(s.pct > 0)) return;
        var seg = document.createElement("span");
        seg.className = "prop3b-failbar-seg prop3b-seg-" + s.tone;
        seg.style.width = (sum > 0 ? (s.pct / sum) * 100 : 0) + "%";
        seg.title = s.label + " " + prop3bFmtPct(s.pct);
        bar.appendChild(seg);
      });
    }

    var rowsHost = prop3bId("prop3b-fail-rows");
    if (rowsHost) {
      while (rowsHost.firstChild) rowsHost.removeChild(rowsHost.firstChild);
      var addRow = function (name, pct, count, desc, tone) {
        var row = document.createElement("div");
        row.className = "prop3b-fail-row";
        var dot = document.createElement("span");
        dot.className = "prop3b-dot prop3b-seg-" + tone;
        var main = document.createElement("div");
        main.className = "prop3b-fail-main";
        var title = document.createElement("strong");
        title.textContent = name;
        var sub = document.createElement("span");
        sub.textContent = desc;
        main.appendChild(title);
        main.appendChild(sub);
        var nums = document.createElement("div");
        nums.className = "prop3b-fail-nums";
        var pEl = document.createElement("strong");
        pEl.textContent = prop3bFmtPct(pct);
        var cEl = document.createElement("span");
        cEl.textContent = prop3bNum(count) === null ? "\u2014" : prop3bCountText(count) + " simulations";
        nums.appendChild(pEl);
        nums.appendChild(cEl);
        row.appendChild(dot);
        row.appendChild(main);
        row.appendChild(nums);
        rowsHost.appendChild(row);
      };
      var pctForRow = pctPass;
      addRow("Passed", pctForRow, counts.pass, "Hit profit target before time ran out", "pass");
      if (fail.maxDrawdown !== null) {
        var ddCount = fail.maxDrawdown;
        var ddPct = prop3bPctOf(ddCount, total);
        if (ddPct === null) ddPct = pctDd;
        addRow("Max Drawdown Breach", ddPct, ddCount,
          "Total drawdown from peak exceeded " + (prop3bNum(preset.maxTotal) !== null ? prop3bMoney(preset.maxTotal) : "the total loss limit"), "breach");
      }
      if (fail.dailyLoss !== null && fail.dailyLoss > 0) {
        addRow("Daily Loss Breach", pctDaily, fail.dailyLoss,
          "Daily loss exceeded " + (prop3bNum(preset.maxDaily) !== null ? prop3bMoney(preset.maxDaily) : "the daily loss limit"), "daily");
      }
      if (fail.timeExpired !== null) {
        var tePct = prop3bPctOf(fail.timeExpired, total);
        if (tePct === null) tePct = pctTimeout;
        addRow("Time Expired", tePct, fail.timeExpired, "Didn't reach profit target within the time limit", "timeout");
      }
    }

    /* 5. Challenge equity paths. */
    var meta = prop3bId("prop3b-meta");
    if (meta) {
      while (meta.firstChild) meta.removeChild(meta.firstChild);
      var chips = [methodLabel, prop3bTrailingLabel(trailing)];
      if (preset.firmLabel || preset.productLabel || preset.firm) {
        var pl = preset.productLabel || [preset.firmLabel || preset.firm, prop3bNum(preset.size) !== null ? prop3bMoney(preset.size) : null].filter(Boolean).join(" \u00b7 ");
        if (pl) chips.push(String(pl));
      } else if (preset.firm === undefined && prop3bNum(preset.size) !== null) {
        chips.push(prop3bMoney(preset.size));
      }
      chips.forEach(function (label) {
        var chip = document.createElement("span");
        chip.className = "prop3b-chip prop3b-chip-soft";
        chip.textContent = label;
        meta.appendChild(chip);
      });
    }
    prop3bText("prop3b-path-caption", "Each line is one challenge attempt sampled from the recorded daily P&L. Paths stop as soon as they pass, breach a rule, or reach the time limit.");

    var statsHost = prop3bId("prop3b-stats");
    if (statsHost) {
      while (statsHost.firstChild) statsHost.removeChild(statsHost.firstChild);
      var addStat = function (term, value, sub) {
        var wrap = document.createElement("div");
        wrap.className = "prop3b-stat";
        var dt = document.createElement("dt");
        dt.textContent = term;
        var dd = document.createElement("dd");
        var val = document.createElement("strong");
        val.textContent = value;
        var sm = document.createElement("span");
        sm.textContent = sub;
        dd.appendChild(val);
        dd.appendChild(sm);
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        statsHost.appendChild(wrap);
      };
      var breakdown = (fail.maxDrawdown !== null && fail.dailyLoss !== null)
        ? prop3bCountText(fail.dailyLoss) + " daily \u00b7 " + prop3bCountText(fail.maxDrawdown) + " max DD"
        : (fail.maxDrawdown !== null ? prop3bCountText(fail.maxDrawdown) + " max DD" : "failure breakdown unavailable");
      addStat("Pass probability", prop3bFmtPct(pPct), avgDays !== null ? avgDays.toFixed(1) + " avg calendar days to pass" : "average days to pass unavailable");
      addStat("Rule-breach probability", prop3bPct(detail.breachRate), breakdown);
      var horizon = prop3bNum(preset.timeLimitDays);
      addStat("Timeout probability", prop3bPct(detail.timeoutRate), horizon !== null ? horizon + " calendar-day challenge horizon" : "challenge horizon unavailable");
      var medEq = prop3bNum(stats.medianTerminalEquity);
      addStat("Median terminal equity", prop3bMoney(medEq), runs !== null ? prop3bCountText(runs) + " simulated attempts" : "attempt count unavailable");
    }

    prop3bText("prop3b-attempt-count", total !== null ? prop3bCountText(total) + " simulations" : "simulation count unavailable");
    var ocHost = prop3bId("prop3b-outcome-counts");
    if (ocHost) {
      while (ocHost.firstChild) ocHost.removeChild(ocHost.firstChild);
      var addOutcome = function (label, count, rate) {
        var row = document.createElement("div");
        row.className = "prop3b-outcome-row";
        var l = document.createElement("span");
        l.textContent = label + " ";
        var v = document.createElement("strong");
        var pct = prop3bPctOf(count, total);
        if (pct === null) pct = prop3bRatePct(rate);
        v.textContent = (count === null ? "\u2014" : prop3bCountText(count)) + " (" + prop3bFmtPct(pct) + ")";
        row.appendChild(l);
        row.appendChild(v);
        ocHost.appendChild(row);
      };
      addOutcome("Passed", counts.pass, detail.simulatedPassRate);
      addOutcome("Rule breach", counts.breach, detail.breachRate);
      addOutcome("Timed out", counts.timeout, detail.timeoutRate);
    }

    /* 7. Provenance / unavailable list. */
    var provHost = prop3bId("prop3b-provenance-list");
    if (provHost) {
      while (provHost.firstChild) provHost.removeChild(provHost.firstChild);
      var addLi = function (label, text) {
        var li = document.createElement("li");
        var strong = document.createElement("strong");
        strong.textContent = label + ": ";
        li.appendChild(strong);
        li.appendChild(document.createTextNode(String(text)));
        provHost.appendChild(li);
      };
      var unavailable = Array.isArray(provenance.unavailable) ? provenance.unavailable : [];
      var notes = Array.isArray(provenance.notes) ? provenance.notes : [];
      unavailable.forEach(function (item) { addLi("Unavailable", item); });
      notes.forEach(function (item) { addLi("Note", item); });
      if (!unavailable.length && !notes.length) {
        var li = document.createElement("li");
        li.textContent = "The simulation result carried no additional provenance notes.";
        provHost.appendChild(li);
      }
    }

    prop3bDrawAll();
  }

  /* -------------------------------------------------------------------------- */
  function prop3bDrawPaths() {
    var result = prop3bState.result;
    var canvas = prop3bId("prop3b-path-canvas");
    if (!canvas || !result) return;
    var wrap = canvas.parentNode;
    var cssW = wrap && wrap.clientWidth ? wrap.clientWidth : 0;
    if (!(cssW > 0)) return;
    var attempts = Array.isArray(result.attempts) ? result.attempts : [];
    var filter = prop3bState.filter;
    var filtered = attempts.filter(function (a) {
      if (!a) return false;
      return filter === "all" || a.outcome === filter;
    });
    var filteredAll = filtered;
    var shown = prop3bSample(filtered, PROP3B_MAX_PATHS);
    var preset = result.preset && typeof result.preset === "object" ? result.preset : {};
    var stats = result.stats && typeof result.stats === "object" ? result.stats : {};
    var colors = prop3bColors();

    var horizon = prop3bNum(preset.timeLimitDays);
    var maxLen = 0;
    attempts.forEach(function (a) { if (a && Array.isArray(a.path) && a.path.length > maxLen) maxLen = a.path.length; });
    if (!(horizon > 0)) horizon = maxLen > 0 ? maxLen - 1 : 0;

    var target = prop3bNum(stats.target);
    if (target === null && attempts.length) target = prop3bNum(attempts[0] && attempts[0].target);
    var floor = prop3bNum(stats.initialFloor);
    if (floor === null && attempts.length) floor = prop3bNum(attempts[0] && attempts[0].initialFloor);

    var yMin = Infinity, yMax = -Infinity;
    function see(v) { if (v !== null && isFinite(v)) { if (v < yMin) yMin = v; if (v > yMax) yMax = v; } }
    see(target); see(floor);
    shown.forEach(function (a) {
      if (!a || !Array.isArray(a.path)) return;
      a.path.forEach(function (v) { see(prop3bNum(v)); });
    });
    if (!(yMin < Infinity) || yMin === yMax) {
      var base = prop3bNum(preset.size);
      if (base === null) base = 0;
      if (yMin === Infinity) { yMin = base - 100; yMax = base + 100; }
      else { yMin -= 1; yMax += 1; }
    }

    var cssH = cssW < 480 ? 220 : 280;
    var ctx = prop3bSetupCanvas(canvas, cssW, cssH);
    if (!ctx) return;
    var left = cssW < 420 ? 50 : 62, right = 12, top = 12, bottom = 26;
    var plotW = Math.max(10, cssW - left - right);
    var plotH = Math.max(10, cssH - top - bottom);
    var pad = (yMax - yMin) * 0.08 || 1;
    var lo = yMin - pad, hi = yMax + pad;
    function xOf(day) {
      if (!(horizon > 0)) return left + plotW / 2;
      var d = day < 0 ? 0 : (day > horizon ? horizon : day);
      return left + (d / horizon) * plotW;
    }
    function yOf(v) {
      var c = v < lo ? lo : (v > hi ? hi : v);
      return top + ((hi - c) / (hi - lo)) * plotH;
    }

    ctx.clearRect(0, 0, cssW, cssH);
    ctx.font = "10px " + colors.font;
    ctx.textBaseline = "middle";

    /* Horizontal grid + y labels. */
    var yTicks = 5;
    for (var i = 0; i < yTicks; i++) {
      var val = hi - ((hi - lo) * i / (yTicks - 1));
      var y = top + (plotH * i / (yTicks - 1));
      ctx.strokeStyle = colors.rule;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.muted;
      ctx.textAlign = "right";
      ctx.fillText(prop3bCompactMoney(val), left - 6, y);
    }

    /* Vertical grid + x labels (calendar day). */
    var drawn = {};
    for (var j = 0; j < 5; j++) {
      var day = horizon > 0 ? Math.round(horizon * j / 4) : 0;
      if (drawn[day]) continue;
      drawn[day] = true;
      var x = xOf(day);
      ctx.strokeStyle = colors.rule;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + plotH);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.muted;
      ctx.textAlign = j === 0 ? "left" : (j === 4 ? "right" : "center");
      ctx.fillText(String(day), x, top + plotH + 12);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = colors.muted;
    ctx.fillText("Calendar day", left + plotW / 2, cssH - 6);

    /* Reference lines: target + initial drawdown floor. */
    function refLine(value, label, color) {
      if (value === null) return;
      if (value < lo || value > hi) return;
      var y = yOf(value);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + plotW, y);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.textAlign = "right";
      ctx.fillText(label, left + plotW - 2, y - 7);
    }
    refLine(target, "Target", colors.accent);
    if (floor !== null) refLine(floor, "Initial DD floor", colors.negative);

    /* Paths. */
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, plotW, plotH);
    ctx.clip();
    shown.forEach(function (a) {
      if (!a || !Array.isArray(a.path) || !a.path.length) return;
      ctx.strokeStyle = prop3bOutcomeColor(a.outcome, colors);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      var started = false;
      for (var d = 0; d < a.path.length; d++) {
        var v = prop3bNum(a.path[d]);
        if (v === null) continue;
        var px = xOf(d), py = yOf(v);
        if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
      }
      if (started) ctx.stroke();
    });
    ctx.restore();
    ctx.globalAlpha = 1;

    /* Border. */
    ctx.strokeStyle = colors.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(left + 0.5, top + 0.5, plotW - 1, plotH - 1);

    var note;
    if (!attempts.length) {
      note = "No simulated equity paths were supplied in this result.";
    } else if (!shown.length) {
      note = "No simulated paths match the selected filter.";
    } else {
      note = "Showing " + shown.length + " representative path" + (shown.length === 1 ? "" : "s") + " of " + filteredAll.length + " attempt" + (filteredAll.length === 1 ? "" : "s") + " in this filter.";
    }
    note += " EdgeOS recorded data has no intraday MAE/MFE, contract counts, OHLC or prices: each path plots one end-of-day equity point per recorded day, so a limit breached inside a session and recovered by the close is not visible. " + prop3bTrailingNote(preset.trailing);
    prop3bText("prop3b-chart-note", note);
  }

  function prop3bDrawTimeline() {
    var result = prop3bState.result;
    var canvas = prop3bId("prop3b-timeline-canvas");
    var wrap = prop3bId("prop3b-timeline");
    var empty = prop3bId("prop3b-timeline-empty");
    var meta = prop3bId("prop3b-timeline-meta");
    if (!canvas || !wrap) return;
    var windows = result && Array.isArray(result.windows) ? result.windows.filter(Boolean) : [];
    var has = windows.length > 0;
    if (empty) empty.hidden = has;
    wrap.hidden = !has;
    if (!has) {
      if (meta) meta.textContent = "";
      return;
    }
    var cssW = wrap.clientWidth;
    if (!(cssW > 0)) return;
    var colors = prop3bColors();
    var gap = 1;
    var cell = cssW < 420 ? 9 : 12;
    var cols = Math.max(1, Math.floor((cssW + gap) / (cell + gap)));
    var rows = Math.ceil(windows.length / cols);
    var h = rows * (cell + gap) - gap;
    var ctx = prop3bSetupCanvas(canvas, cssW, h);
    if (!ctx) return;
    ctx.clearRect(0, 0, cssW, h);
    for (var i = 0; i < windows.length; i++) {
      var w = windows[i];
      var col = i % cols, row = Math.floor(i / cols);
      var outcome = w && w.outcome;
      var color = prop3bOutcomeColor(outcome, colors);
      ctx.globalAlpha = (outcome === "pass" || outcome === "breach" || outcome === "timeout") ? 0.85 : 0.32;
      ctx.fillStyle = color;
      ctx.fillRect(col * (cell + gap), row * (cell + gap), cell, cell);
    }
    ctx.globalAlpha = 1;
    if (meta) {
      var dates = [];
      windows.forEach(function (win) { if (win && win.startDate) dates.push(String(win.startDate)); });
      dates.sort();
      var range = dates.length ? dates[0] + " \u2192 " + dates[dates.length - 1] + " \u00b7 " : "";
      meta.textContent = range + windows.length + " recorded start window" + (windows.length === 1 ? "" : "s") + " tested";
    }
  }

  function prop3bPanelVisible() {
    var panel = prop3bId("detail-prop");
    return !!(panel && !panel.hidden);
  }
  function prop3bDrawAll() {
    if (!prop3bPanelVisible()) return;
    if (!prop3bState.result) return;
    prop3bDrawPaths();
    prop3bDrawTimeline();
  }
  var prop3bDrawQueued = false;
  function prop3bQueueDraw() {
    if (prop3bDrawQueued) return;
    prop3bDrawQueued = true;
    var run = function () { prop3bDrawQueued = false; prop3bDrawAll(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run); else setTimeout(run, 16);
  }

  function prop3bPullFromWindow() {
    var fn = window.__prop3aResult;
    var result = null;
    try {
      if (typeof fn === "function") result = fn();
      else if (fn && typeof fn === "object") result = fn;
    } catch (e) { result = null; }
    if (result && typeof result === "object") prop3bRender(result);
  }

  (function prop3bInit() {
    var panel = prop3bId("detail-prop");
    if (!panel) return;
    document.addEventListener("edgeos-prop3a-result", function (e) {
      prop3bRender(e && e.detail ? e.detail : null);
    });
    var filters = prop3bId("prop3b-filters");
    if (filters) {
      filters.addEventListener("click", function (e) {
        var btn = e.target && e.target.closest ? e.target.closest("[data-prop3b-filter]") : null;
        if (!btn) return;
        var f = btn.getAttribute("data-prop3b-filter");
        prop3bState.filter = (f === "pass" || f === "breach" || f === "timeout") ? f : "all";
        prop3bFilterButtons();
        prop3bDrawPaths();
      });
    }
    window.addEventListener("resize", prop3bQueueDraw);
    if (typeof ResizeObserver === "function") {
      try {
        var ro = new ResizeObserver(prop3bQueueDraw);
        ro.observe(panel);
      } catch (e) { /* resize listener still covers it */ }
    }
    if (typeof MutationObserver === "function") {
      try {
        var mo = new MutationObserver(function () {
          if (!panel.hidden) {
            prop3bPullFromWindow();
            prop3bQueueDraw();
          }
        });
        mo.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
        var themeMo = new MutationObserver(prop3bQueueDraw);
        themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
      } catch (e) { /* drawing still runs on render/open */ }
    }
    if (!panel.hidden) {
      prop3bPullFromWindow();
      prop3bDrawAll();
    }
  })();
  load();
})();
