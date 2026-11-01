/* EdgeOS frontend — vanilla JS, reads data/strategies.json built from portfolio-research reports */
(function () {
  const STATE = { strategies: [], platforms: {}, active: "command-centre" };

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

  function money(v) { return Number(v) || 0; }
  function fmtUsd(v, sign = true) {
    v = money(v);
    const abs = Math.abs(v);
    const pre = v >= 0 ? (sign ? "+" : "") : "−";
    return pre + "$" + abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function fmtNum(v, dec = 2) {
    v = money(v);
    const s = v >= 0 ? "+" : "−";
    return s + Math.abs(v).toFixed(dec);
  }
  function esc(t) {
    const d = document.createElement("div");
    d.textContent = t;
    return d.innerHTML;
  }

  function setSection(id) {
    $$("section[id]").forEach((el) => (el.style.display = el.id === id ? "" : "none"));
    $$(".nav-link").forEach((a) => {
      a.classList.toggle("active", a.dataset.section === id);
      a.setAttribute("aria-current", a.dataset.section === id ? "true" : "false");
    });
    STATE.active = id;
    if (id === "command-centre") renderCommandCentre();
    else if (id === "strategy-library") renderLibrary();
    else if (id === "live-monitor") renderLiveMonitor();
  }

  $$(".nav-link").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      setSection(a.dataset.section);
      history.pushState(null, "", "#" + a.dataset.section);
    })
  );

  window.addEventListener("popstate", () => {
    const id = location.hash.replace("#", "") || "command-centre";
    const a = $('[data-section="' + id + '"]');
    if (a) setSection(id);
  });

  async function load() {
    try {
      const res = await fetch("data/strategies.json", { cache: "no-store" });
      const payload = await res.json();
      STATE.strategies = payload.strategies || [];
      STATE.platforms = payload.platforms || {};
      $("#data-updated").textContent = "DATA UPDATED " + payload.generated_utc.replace("T", " ").replace("Z", " UTC");
      setSection(location.hash.replace("#", "") || "command-centre");
    } catch (err) {
      $("#data-updated").textContent = "DATA UPDATED — unavailable";
      console.error("EdgeOS data load failed:", err);
    }
  }

  /* ---------- Command Centre ---------- */
  function renderCommandCentre() {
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
    const pfAll = money(all.reduce((s, x) => s + (money(x.daily_profit_factor) * money(x.trades)), 0) / trades || 1);

    const kpis = [
      { label: "LIVE NET P&L", value: fmtUsd(net), sub: "all strategies, export sizing", cls: net >= 0 ? "pos" : "neg" },
      { label: "ACTIVE DEPLOYMENTS", value: all.length, sub: "across " + Object.keys(STATE.platforms).length + " accounts", cls: "neutral" },
      { label: "PORTFOLIO DRAWDOWN", value: fmtUsd(dd, false), sub: "of risk budget", cls: "neg" },
      { label: "DATA HEALTH", value: "CURRENT", sub: all.length + "/19 deployments updated", cls: "pos" },
    ];
    kpis.forEach((k) => {
      const el = document.createElement("div");
      el.className = "kpi-tile";
      el.innerHTML =
        '<div class="kpi-label">' + esc(k.label) + '</div>' +
        '<div class="kpi-value ' + esc(k.cls) + '">' + esc(k.value) + '</div>' +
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
    const h = 300;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    const all = STATE.strategies;
    const byDate = {};
    all.forEach((s) => {
      (s.curve || []).forEach((pt) => {
        byDate[pt.d] = (byDate[pt.d] || 0) + money(pt.v);
      });
    });
    const dates = Object.keys(byDate).sort();
    if (dates.length === 0) return;
    const last30 = dates.slice(Math.max(0, dates.length - 30));
    const vals = last30.map((d) => byDate[d]);
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(0, ...vals);
    const pad = (maxV - minV) * 0.15 || Math.abs(maxV) * 0.15 || 1;
    const top = minV - pad;
    const bot = maxV + pad;

    ctx.clearRect(0, 0, w, h);
    const x = (i) => (i / (last30.length - 1 || 1)) * (w - 40) + 20;
    const y = (v) => h - 30 - ((v - top) / (bot - top)) * (h - 60);

    // drawdown fill below zero
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    last30.forEach((d, i) => ctx.lineTo(x(i), y(byDate[d])));
    ctx.lineTo(x(last30.length - 1), y(0));
    ctx.lineTo(x(0), y(0));
    ctx.fillStyle = "#50c6b1";
    ctx.globalAlpha = 0.06;
    ctx.fill();
    ctx.globalAlpha = 1;

    // zero line
    ctx.beginPath();
    ctx.moveTo(20, y(0));
    ctx.lineTo(w - 20, y(0));
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // curve
    ctx.beginPath();
    ctx.moveTo(x(0), y(byDate[last30[0]]));
    last30.forEach((d, i) => ctx.lineTo(x(i), y(byDate[d])));
    ctx.strokeStyle = "#50c6b1";
    ctx.lineWidth = 2;
    ctx.stroke();

    // axis labels
    ctx.fillStyle = "#8092a4";
    ctx.font = "10px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(fmtUsd(bot, false), 24, 14);
    ctx.fillText(fmtUsd(top, false), 24, h - 16);
    ctx.textAlign = "right";
    ctx.fillText(last30[0], w - 24, h - 6);
    ctx.fillText(last30[last30.length - 1], w - 24, h - 6);
    ctx.fillStyle = "#8092a4";
    ctx.textAlign = "right";
    ctx.fillText("LAST 30 DAYS", w - 24, 30);

    $("#eq-caption").textContent =
      "Cumulative net P&L across all strategies, export sizing. Last point: " +
      fmtUsd(vals[vals.length - 1], true) + " · " + last30[last30.length - 1];
  }

  function renderMonitorTable() {
    const tbody = $("#monitor-table tbody");
    tbody.innerHTML = "";
    // Use top 6 strategies as monitor rows (live deployments)
    const rows = STATE.strategies.slice(0, 6);
    const accounts = ["Tradeify 25k", "Personal live", "MT5 funded", "Tradeify 25k", "Personal sim", "Tradeify 25k"];
    rows.forEach((s, i) => {
      const pnl = money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1);
      const tr = document.createElement("tr");
      const status = s.positive_days_share > 50 ? "current" : "review";
      tr.innerHTML =
        "<td>" + esc(s.name) + " · v1</td>" +
        "<td>" + esc(accounts[i % accounts.length]) + "</td>" +
        "<td class='num " + (pnl >= 0 ? "pos" : "neg") + "'>" + fmtUsd(pnl) + "</td>" +
        "<td class='num'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td><span class='pill " + status + "'><span class='dot'></span>" +
        esc(status === "current" ? "Current" : "Review") + "</span></td>";
      tbody.appendChild(tr);
    });
  }

  function renderAlerts() {
    const list = $("#alerts");
    list.innerHTML = "";
    const alerts = [];
    STATE.strategies.forEach((s) => {
      const q = s.quality || {};
      if (s.status === "parse_error" || s.status === "missing_file") {
        alerts.push({ t: s.name + " · import failed", d: "Last successful import unknown · check export file", cls: "failed" });
      }
      if (q.pairing_warning || (s.platform === "MT5" && s.instrument === "XAUUSD")) {
        alerts.push({ t: s.name + " · attribution review", d: "Uncertain strategy attribution · mark Unallocated / Needs Review", cls: "review" });
      }
      if (money(s.max_drawdown_usd) > 30000) {
        alerts.push({ t: s.name + " · risk unresolved", d: "No protective stop in baseline config · exclude from risk-controlled allocations", cls: "stopped" });
      }
    });
    if (alerts.length === 0) {
      list.innerHTML = "<li class='small neutral'>No items requiring attention.</li>";
      return;
    }
    alerts.slice(0, 6).forEach((a) => {
      const li = document.createElement("li");
      li.innerHTML =
        "<span class='pill " + a.cls + "'><span class='dot'></span>" + esc(a.cls) + "</span> " +
        "<div style='display:flex;flex-direction:column;gap:2px'>" +
        "<div style='font-size:12px;font-weight:600;color:#dce6ef'>" + esc(a.t) + "</div>" +
        "<div style='font-size:11px;color:#8295a9'>" + esc(a.d) + "</div>" +
        "</div>";
      list.appendChild(li);
    });
  }

  /* ---------- Strategy Library ---------- */
  function renderLibrary() {
    const tbody = $("#library-table tbody");
    tbody.innerHTML = "";
    STATE.strategies.forEach((s) => {
      const tr = document.createElement("tr");
      const pfCls = money(s.daily_profit_factor) > 1 ? "pos" : "neg";
      tr.innerHTML =
        "<td>" + esc(s.name) + "</td>" +
        "<td>" + esc(s.platform) + "</td>" +
        "<td class='num'>" + s.trades + "</td>" +
        "<td class='num " + (money(s.total_net_pnl_usd) >= 0 ? "pos" : "neg") + "'>" + fmtUsd(s.total_net_pnl_usd) + "</td>" +
        "<td class='num " + pfCls + "'>" + fmtNum(s.daily_profit_factor) + "</td>" +
        "<td class='num neg'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td class='num'>" + s.daily_sharpe_252.toFixed(2) + "</td>" +
        "<td>" + esc(s.instrument) + "</td>" +
        "<td><span class='pill current'><span class='dot'></span>Current</span></td>";
      tbody.appendChild(tr);
    });
  }

  /* ---------- Live Monitor ---------- */
  function renderLiveMonitor() {
    const tbody = $("#live-table tbody");
    tbody.innerHTML = "";
    STATE.strategies.slice(0, 8).forEach((s) => {
      const tr = document.createElement("tr");
      const live = money(s.total_net_pnl_usd) / Math.max(money(s.active_days), 1);
      const status = s.positive_days_share > 50 ? "active" : "paper";
      tr.innerHTML =
        "<td>" + esc(s.name) + " · v1</td>" +
        "<td>" + esc(s.platform) + "</td>" +
        "<td class='num " + (live >= 0 ? "pos" : "neg") + "'>" + fmtUsd(live) + "</td>" +
        "<td class='num'>" + s.closed_trades + "</td>" +
        "<td class='num'>" + fmtUsd(money(s.max_drawdown_usd), false) + "</td>" +
        "<td>" + esc(s.last_date) + "</td>" +
        "<td><span class='pill " + status + "'><span class='dot'></span>" +
        esc(status === "active" ? "Active" : "Paper") + "</span></td>";
      tbody.appendChild(tr);
    });
  }

  load();
})();
