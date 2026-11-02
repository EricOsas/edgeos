/* EdgeOS — data-terminal app (dark). Real data from portfolio-research export reports. */
(function () {
  const STATE = { strategies: [], platforms: {}, active: "overview", sort: { key: "pnl", dir: -1 }, detail: null };
  const SORT_KEYS = {
    "overview": ["strategy", "trades", "pnl", "pf", "dd", "status"],
    "library": ["strategy", "platform", "instrument", "trades", "net", "pf", "sharpe", "dd", "data"],
    "live-monitor": ["deployment", "platform", "live", "closed", "dd", "date", "status"],
  };

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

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

  async function load() {
    try {
      const res = await fetch("data/strategies.json", { cache: "no-store" });
      const payload = await res.json();
      STATE.strategies = payload.strategies || [];
      STATE.platforms = payload.platforms || {};
      $("#freshness-time").textContent = payload.generated_utc.replace("T", " ").replace("Z", " UTC");
      buildTabs();
      setSection(location.hash.replace("#", "") || "overview");
    } catch (err) {
      console.error("EdgeOS data load failed:", err);
    }
  }

  function buildTabs() {
    const box = $("#library-tabs");
    box.innerHTML = "";
    ["overview", "library", "live-monitor"].forEach((id) => {
      const b = document.createElement("button");
      b.textContent = id.charAt(0).toUpperCase() + id.slice(1);
      b.className = id === STATE.active ? "active" : "";
      b.addEventListener("click", () => setSection(id));
      box.appendChild(b);
    });
  }

  function setSection(id) {
    $$(".canvas > div[id]").forEach((el) => (el.style.display = el.id === id ? "block" : "none"));
    $$(".rail-link").forEach((a) => {
      const active = a.dataset.section === id;
      a.classList.toggle("active", active);
      a.setAttribute("aria-current", active ? "true" : "false");
    });
    STATE.active = id;
    if (id === "overview") renderOverview();
    else if (id === "library") renderLibrary();
    else if (id === "live-monitor") renderLiveMonitor();
    else if (id === "detail") renderDetail();
  }
  $$(".rail-link").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      setSection(a.dataset.section);
      history.pushState(null, "", "#" + a.dataset.section);
    })
  );
  window.addEventListener("popstate", () => {
    const id = location.hash.replace("#", "") || "overview";
    setSection(id);
  });

  /* ---------- helpers ---------- */
  function equityCurve() {
    // cumulative equity over the last 30 trading dates, summed across all strategies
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
    const last30 = dates.slice(Math.max(0, dates.length - 30));
    let running = 0;
    return last30.map((d) => { running += byDate[d] || 0; return { d, v: running }; });
  }

  /* ---------- overview ---------- */
  function renderOverview() {
    renderKpis();
    renderEquityCurve();
    renderMonitorTable();
    renderAlerts();
  }

  function renderKpis() {
    const box = $("#kpis");
    box.innerHTML = "";
    const all = STATE.strategies;
    const net = all.reduce((s, x) => s + money(x.total_net_pnl_usd), 0);
    const dd = Math.max(...all.map((x) => money(x.max_drawdown_usd)));
    const trades = all.reduce((s, x) => s + money(x.trades), 0);
    const series = equityCurve();
    const last30Net = series.length ? money(series[series.length - 1].v) : 0;

    const kpis = [
      { label: "LIVE NET P&L", value: fmtUsd(net), sub: "all strategies, export sizing" },
      { label: "LAST 30 DAYS", value: fmtUsd(last30Net), sub: "daily P&L summed, export sizing", cls: clsSign(last30Net) },
      { label: "ACTIVE DEPLOYMENTS", value: all.length, sub: Object.keys(STATE.platforms).length + " platforms" },
      { label: "PORTFOLIO MAX DD", value: fmtUsd(dd, false), sub: "largest single drawdown", cls: "neg" },
    ];
    kpis.forEach((k) => {
      const el = document.createElement("div");
      el.className = "kpi-cell";
      el.innerHTML =
        '<div class="kpi-label">' + esc(k.label) + "</div>" +
        '<div class="kpi-value ' + (k.cls || "") + '">' + esc(k.value) + "</div>" +
        '<div class="kpi-sub">' + esc(k.sub) + "</div>";
      box.appendChild(el);
    });
  }

  function renderEquityCurve() {
    const canvas = $("#eq-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const wrap = canvas.parentElement;
    const w = wrap.clientWidth || 700;
    const h = 200;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    const series = equityCurve();
    if (series.length === 0) return;
    const vals = series.map((x) => money(x.v));
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const range = maxV - minV || 1;
    const pad = range * 0.25;
    const top = maxV + pad;
    const bot = minV - pad;
    const zeroY = h - ((0 - bot) / (top - bot)) * (h - 40);

    const x = (i) => (i / (series.length - 1 || 1)) * (w - 40) + 20;
    const y = (v) => h - 20 - ((v - bot) / (top - bot)) * (h - 40);

    ctx.clearRect(0, 0, w, h);
    // gridlines
    ctx.strokeStyle = "#222224"; ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((f) => {
      const yy = h - 20 - ((f * (top - bot) + bot - bot) / (top - bot)) * (h - 40);
      ctx.beginPath(); ctx.moveTo(20, yy); ctx.lineTo(w - 20, yy); ctx.stroke();
    });
    // zero line
    ctx.beginPath(); ctx.moveTo(20, zeroY); ctx.lineTo(w - 20, zeroY);
    ctx.strokeStyle = "#444444"; ctx.lineWidth = 1; ctx.stroke();
    // curve
    ctx.beginPath();
    ctx.moveTo(x(0), y(series[0].v));
    series.forEach((pt, i) => ctx.lineTo(x(i), y(pt.v)));
    ctx.strokeStyle = "#4a8ad6"; ctx.lineWidth = 2; ctx.stroke();
    // fill below zero
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    series.forEach((pt, i) => ctx.lineTo(x(i), y(pt.v)));
    ctx.lineTo(x(series.length - 1), y(0));
    ctx.lineTo(x(0), y(0));
    ctx.fillStyle = series[series.length - 1].v >= 0 ? "#44a282" : "#e5566f";
    ctx.globalAlpha = 0.10; ctx.fill(); ctx.globalAlpha = 1;
    // axis labels
    ctx.fillStyle = "#8a8c92"; ctx.font = "11px IBM Plex Mono, monospace"; ctx.textAlign = "left";
    ctx.fillText(fmtUsd(top, false), 24, 14);
    ctx.fillText(fmtUsd(bot, false), 24, h - 6);
    ctx.textAlign = "right";
    ctx.fillText(series[0].d, w - 24, h - 6);
    ctx.fillText(series[series.length - 1].d, w - 24, h - 6);
    $("#equity-note").textContent = "Daily P&L summed across all 19 deployments — last point " +
      fmtUsd(vals[vals.length - 1], true) + " · " + series[series.length - 1].d;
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
        "<div style='font-size:12px;line-height:1.3'><div style='color:#c7c9d0;font-weight:500'>" + a.t + "</div>" +
        "<div style='color:var(--muted);font-size:11px'>" + a.d + "</div></div>";
      list.appendChild(li);
    });
  }

  /* ---------- library ---------- */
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
        "<td><span class='pill neu'>Current</span></td>";
      tr.addEventListener("click", () => {
        STATE.detail = s;
        setSection("detail");
        history.pushState(null, "", "#detail");
      });
      tbody.appendChild(tr);
    });
  }

  /* ---------- live monitor ---------- */
  function renderLiveMonitor() {
    const tbody = $("#live-table tbody");
    tbody.innerHTML = "";
    STATE.strategies.slice(0, 8).forEach((s) => {
      const tr = document.createElement("tr");
      tr.className = "clickable";
      tr.addEventListener("click", () => {
        $$("tr.selected").forEach((r) => r.classList.remove("selected"));
        tr.classList.toggle("selected");
      });
      const live = money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1);
      const status = money(s.positive_days_share) > 50 ? "neu" : "warn";
      tr.innerHTML =
        "<td>" + esc(s.name) + " · v1</td>" +
        "<td>" + esc(s.platform) + "</td>" +
        "<td class='num " + clsSign(live) + "'>" + fmtUsd(live) + "</td>" +
        "<td class='num'>" + s.closed_trades + "</td>" +
        "<td class='num neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td>" + esc(s.last_date) + "</td>" +
        "<td><span class='pill " + status + "'>" + (status === "neu" ? "Active" : "Paper") + "</span></td>";
      tbody.appendChild(tr);
    });
  }

  /* ---------- detail panel ---------- */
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
    canvas.style.width = w + "px"; canvas.style.height = h + "px";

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
    ctx.strokeStyle = "#222224"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(20, y(0)); ctx.lineTo(w - 20, y(0)); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x(0), y(curve[0].v));
    curve.forEach((pt, i) => ctx.lineTo(x(i), y(pt.v)));
    ctx.strokeStyle = "#4a8ad6"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#8a8c92"; ctx.font = "11px IBM Plex Mono, monospace"; ctx.textAlign = "right";
    ctx.fillText(fmtUsd(vals[vals.length - 1], true), w - 24, h - 6);
    ctx.fillText(curve[0].d, w - 24, h - 6);
  }

  /* ---------- column sort ---------- */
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
    setSection("library");
    history.pushState(null, "", "#library");
  });

  load();
})();
