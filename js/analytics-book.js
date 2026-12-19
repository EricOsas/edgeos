/* EdgeOS analytics: deployment-book analytics, strategy/book handout payloads
   and the 4-page PNG/PDF/JSON export. Pure computation + canvas rendering;
   no DOM reads, no fetch. Loaded before js/app.js; exposes EdgeOSAnalytics. */
(function (root) {
  "use strict";

  var SCHEMA = "edgeos.analytics-handout/1";
  var BLOCKS = [5, 10, 20];
  var MC_PATHS = 5000;
  var MC_HORIZON = 252;
  var OUTER_SAMPLES = 500;
  var OUTER_BLOCK = 10;

  function finite(v) { return typeof v === "number" && Number.isFinite(v); }
  function num(v) { return finite(v) ? v : 0; }
  function round(v, d) { var p = Math.pow(10, d == null ? 2 : d); return Math.round(v * p) / p; }
  function sum(arr) { var t = 0; for (var i = 0; i < arr.length; i++) t += arr[i]; return t; }
  function mean(arr) { return arr.length ? sum(arr) / arr.length : 0; }
  function std(arr) {
    if (arr.length < 2) return 0;
    var m = mean(arr), t = 0;
    for (var i = 0; i < arr.length; i++) { var d = arr[i] - m; t += d * d; }
    return Math.sqrt(t / (arr.length - 1));
  }
  function quantile(sorted, p) {
    if (!sorted.length) return 0;
    var idx = p * (sorted.length - 1), lo = Math.floor(idx), hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  }
  function sortedCopy(arr) { return Array.prototype.slice.call(arr).sort(function (a, b) { return a - b; }); }

  /* ---- deterministic seed: sha256(identity)[:8] as int (SOP §12.4) ---- */
  function sha256Hex(str) {
    function rr(v, n) { return (v >>> n) | (v << (32 - n)); }
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(0, 0, 0, 0, (bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);
    var W = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (var t = 0; t < 16; t++) W[t] = (bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3];
      for (t = 16; t < 64; t++) {
        var s0 = rr(W[t - 15], 7) ^ rr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
        var s1 = rr(W[t - 2], 17) ^ rr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c2 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        var maj = (a & b) ^ (a & c2) ^ (b & c2);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c2; c2 = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c2) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (v) { return (v >>> 0).toString(16).padStart(8, "0"); }).join("");
  }
  function seedFrom(identity) {
    return parseInt(sha256Hex(identity).slice(0, 8), 16) >>> 0;
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---- daily series helpers ---- */
  function dailyFromStrategy(strategy, tradesData) {
    var key = strategy.platform + "::" + strategy.name;
    var entry = tradesData && tradesData[key];
    if (entry && Array.isArray(entry.daily_activity) && entry.daily_activity.length) {
      return entry.daily_activity
        .filter(function (d) { return d && typeof d.date === "string" && finite(d.net_pnl); })
        .map(function (d) { return { date: d.date, pnl: d.net_pnl }; });
    }
    var curve = Array.isArray(strategy.curve) ? strategy.curve : [];
    var out = [], prev = 0;
    for (var i = 0; i < curve.length; i++) {
      var v = num(curve[i].v);
      out.push({ date: curve[i].d, pnl: v - prev });
      prev = v;
    }
    return out;
  }
  function drawdownSeries(equity) {
    var peak = -Infinity, out = [], maxDD = 0;
    for (var i = 0; i < equity.length; i++) {
      peak = Math.max(peak, equity[i]);
      var dd = equity[i] - peak;
      if (dd < maxDD) maxDD = dd;
      out.push(dd);
    }
    return { series: out, maxDD: -maxDD };
  }

  /* ---- deployment book ---- */
  function buildBook(keys, strategies, tradesData, limits) {
    var list = [];
    (keys || []).forEach(function (key) {
      var s = (strategies || []).find(function (x) { return x.platform + "::" + x.name === key; });
      if (s) list.push(s);
    });
    var sleeves = list.map(function (s) {
      var key = s.platform + "::" + s.name;
      var daily = dailyFromStrategy(s, tradesData);
      var entry = tradesData && tradesData[key];
      var byDate = {};
      daily.forEach(function (d) { byDate[d.date] = d.pnl; });
      var curve = Array.isArray(s.curve) ? s.curve : [];
      var curveLast = curve.length ? num(curve[curve.length - 1].v) : null;
      var activitySum = daily.reduce(function (t, d) { return t + d.pnl; }, 0);
      return {
        key: key, platform: s.platform, name: s.name, instrument: s.instrument || "",
        daily: daily, byDate: byDate,
        net: activitySum, activeDays: daily.length,
        first: daily.length ? daily[0].date : null, last: daily.length ? daily[daily.length - 1].date : null,
        grossActivity: daily.reduce(function (t, d) { return t + Math.abs(d.pnl); }, 0),
        tradesRows: !!(entry && entry.available && Array.isArray(entry.rows) && entry.rows.length),
        closedTrades: finite(s.closed_trades) ? s.closed_trades : null,
        curveLast: curveLast,
        reconciliation: curveLast == null ? "no curve" : (Math.abs(curveLast - activitySum) < 0.01 ? "ok" : "mismatch")
      };
    });
    var dateSet = {};
    sleeves.forEach(function (sl) { sl.daily.forEach(function (d) { dateSet[d.date] = true; }); });
    var calendar = Object.keys(dateSet).sort();
    var n = calendar.length;
    var bookDaily = new Array(n), activeCount = new Array(n);
    for (var i = 0; i < n; i++) { bookDaily[i] = 0; activeCount[i] = 0; }
    var indexOf = {};
    calendar.forEach(function (d, idx) { indexOf[d] = idx; });
    sleeves.forEach(function (sl) {
      sl.aligned = new Array(n);
      for (var i = 0; i < n; i++) sl.aligned[i] = 0;
      sl.daily.forEach(function (d) {
        var idx = indexOf[d.date];
        sl.aligned[idx] = d.pnl;
        bookDaily[idx] += d.pnl;
        activeCount[idx] += 1;
      });
    });
    var equity = new Array(n), running = 0;
    for (i = 0; i < n; i++) { running += bookDaily[i]; equity[i] = running; }
    var dd = drawdownSeries(equity);
    var bookNet = running;
    var bookStd = std(bookDaily);
    var bookVar = bookStd * bookStd;
    var totalGross = sleeves.reduce(function (t, sl) { return t + sl.grossActivity; }, 0);
    var totalAbsNet = sleeves.reduce(function (t, sl) { return t + Math.abs(sl.net); }, 0);
    var allocation = sleeves.map(function (sl) {
      var cov = 0;
      for (var i = 0; i < n; i++) cov += (sl.aligned[i] - mean(sl.aligned)) * (bookDaily[i] - mean(bookDaily));
      cov /= Math.max(1, n - 1);
      return {
        key: sl.key, platform: sl.platform, name: sl.name, instrument: sl.instrument,
        net: sl.net, shareOfNet: bookNet !== 0 ? sl.net / bookNet : null,
        shareOfAbsNet: totalAbsNet ? Math.abs(sl.net) / totalAbsNet : null,
        shareOfGrossActivity: totalGross ? sl.grossActivity / totalGross : null,
        varianceContribution: bookVar > 0 ? cov / bookVar : null,
        dailyStd: std(sl.aligned), activeDays: sl.activeDays,
        first: sl.first, last: sl.last, closedTrades: sl.closedTrades, tradesRows: sl.tradesRows
      };
    });
    var correlations = [];
    for (var a = 0; a < sleeves.length; a++) {
      var row = [];
      for (var b = 0; b < sleeves.length; b++) {
        if (a === b) { row.push(1); continue; }
        var sa = std(sleeves[a].aligned), sb = std(sleeves[b].aligned);
        if (!sa || !sb) { row.push(null); continue; }
        var ma = mean(sleeves[a].aligned), mb = mean(sleeves[b].aligned), c = 0;
        for (var k = 0; k < n; k++) c += (sleeves[a].aligned[k] - ma) * (sleeves[b].aligned[k] - mb);
        row.push(c / ((n - 1) * sa * sb));
      }
      correlations.push(row);
    }
    var overlapDays = 0, maxConcurrent = 0;
    for (i = 0; i < n; i++) { if (activeCount[i] >= 2) overlapDays++; if (activeCount[i] > maxConcurrent) maxConcurrent = activeCount[i]; }
    var topShare = allocation.reduce(function (m, x) { return Math.max(m, x.shareOfAbsNet || 0); }, 0);
    var hhi = allocation.reduce(function (t, x) { var s = x.shareOfAbsNet || 0; return t + s * s; }, 0);
    var lim = { dailyLossLimit: finite(limits && limits.dailyLossLimit) ? limits.dailyLossLimit : null, drawdownLimit: finite(limits && limits.drawdownLimit) ? limits.drawdownLimit : null };
    var worstDay = n ? Math.max.apply(null, bookDaily.map(function (v) { return -v; })) : 0;
    var bookId = sha256Hex(sleeves.map(function (s) { return s.key; }).join("|")).slice(0, 12);
    return {
      bookId: bookId, calendar: calendar, daily: bookDaily, equity: equity,
      drawdown: dd.series, maxDrawdown: dd.maxDD,
      net: bookNet, dailyStd: bookStd,
      dailySharpe252: bookStd ? mean(bookDaily) / bookStd * Math.sqrt(252) : 0,
      pnlToDD: dd.maxDD ? bookNet / dd.maxDD : null,
      activeDays: n, first: n ? calendar[0] : null, last: n ? calendar[n - 1] : null,
      worstDay: worstDay,
      sleeves: sleeves.map(function (s) { return { key: s.key, platform: s.platform, name: s.name, instrument: s.instrument, net: s.net, activeDays: s.activeDays, first: s.first, last: s.last, closedTrades: s.closedTrades, tradesRows: s.tradesRows, curveLast: s.curveLast, reconciliation: s.reconciliation }; }),
      allocation: allocation, correlations: correlations,
      overlap: { unionDays: n, overlapDays: overlapDays, maxConcurrent: maxConcurrent },
      concentration: { topAbsNetShare: topShare, hhi: hhi },
      limits: lim,
      dataQuality: {
        sleeves: sleeves.length,
        reconciled: sleeves.filter(function (s) { return s.reconciliation === "ok"; }).length,
        mismatched: sleeves.filter(function (s) { return s.reconciliation === "mismatch"; }).map(function (s) { return s.key; }),
        withTradeRows: sleeves.filter(function (s) { return s.tradesRows; }).length,
        withoutTradeRows: sleeves.filter(function (s) { return !s.tradesRows; }).map(function (s) { return s.key; })
      }
    };
  }

  /* ---- joint calendar-day block bootstrap (SOP §13.3) ---- */
  function blockBootstrapMaxDD(daily, blockLen, paths, horizon, rng) {
    var n = daily.length;
    var out = new Float64Array(paths);
    if (!n) return out;
    var maxStart = Math.max(0, n - blockLen);
    for (var p = 0; p < paths; p++) {
      var cum = 0, peak = 0, maxDD = 0, t = 0;
      while (t < horizon) {
        var start = Math.floor(rng() * (maxStart + 1));
        var end = Math.min(horizon, t + blockLen);
        for (var i = t; i < end; i++) {
          cum += daily[start + (i - t)];
          if (cum > peak) peak = cum;
          var dd = peak - cum;
          if (dd > maxDD) maxDD = dd;
        }
        t = end;
      }
      out[p] = maxDD;
    }
    return out;
  }
  function jointMonteCarlo(book, options) {
    var opts = options || {};
    var daily = book.daily;
    var n = daily.length;
    if (!n) return null;
    var paths = opts.paths || MC_PATHS;
    var horizon = opts.horizon || MC_HORIZON;
    var outerSamples = opts.outerSamples == null ? OUTER_SAMPLES : opts.outerSamples;
    /* The outer DD95* estimate repeats the bootstrap 500 times; 1,000 inner
       paths keep that estimate responsive while the reported DD95 uses 5,000. */
    var outerInnerPaths = opts.outerInnerPaths || 1000;
    var identity = "edgeos-book|" + book.bookId + "|" + book.sleeves.map(function (s) { return s.key; }).join(",") + "|STAGE5B";
    var seed = opts.seed || seedFrom(identity);
    var rng = mulberry32(seed);
    var perBlock = {};
    var conservative = null;
    BLOCKS.forEach(function (L) {
      var maxDDs = blockBootstrapMaxDD(daily, L, paths, horizon, rng);
      var sorted = sortedCopy(maxDDs);
      var dd95 = quantile(sorted, 0.95);
      var res = { blockLength: L, paths: paths, horizon: horizon, dd95: dd95, worst: sorted[sorted.length - 1], median: quantile(sorted, 0.5) };
      perBlock[L] = res;
      if (!conservative || res.dd95 > conservative.dd95) conservative = res;
    });
    /* daily-loss distribution from the conservative block length */
    var Lcons = conservative.blockLength;
    var rng2 = mulberry32(seed ^ 0x9e3779b9);
    var pathMaxLoss = new Float64Array(paths);
    var allDaily = new Float64Array(paths * horizon);
    var maxStart = Math.max(0, n - Lcons);
    for (var p = 0; p < paths; p++) {
      var t = 0, worst = 0;
      while (t < horizon) {
        var start = Math.floor(rng2() * (maxStart + 1));
        var end = Math.min(horizon, t + Lcons);
        for (var i = t; i < end; i++) {
          var v = daily[start + (i - t)];
          allDaily[p * horizon + i] = v;
          if (-v > worst) worst = -v;
        }
        t = end;
      }
      pathMaxLoss[p] = worst;
    }
    var sortedLoss = sortedCopy(pathMaxLoss);
    var p95DailyLoss = quantile(sortedLoss, 0.95);
    var sortedAll = sortedCopy(allDaily);
    var cut = Math.max(1, Math.floor(sortedAll.length * 0.05));
    var es5Daily = mean(sortedAll.slice(0, cut));
    var ddLimit = book.limits && finite(book.limits.drawdownLimit) ? book.limits.drawdownLimit : null;
    var dailyLimit = book.limits && finite(book.limits.dailyLossLimit) ? book.limits.dailyLossLimit : null;
    var breachDD = ddLimit == null ? null : sortedCopy(blockBootstrapMaxDD(daily, Lcons, paths, horizon, mulberry32(seed ^ 0x51ed270b))).filter(function (v) { return v >= ddLimit; }).length / paths;
    var breachDaily = dailyLimit == null ? null : sortedLoss.filter(function (v) { return v >= dailyLimit; }).length / paths;
    /* DD95*: 500 outer joint-calendar-day block-bootstrap samples of length 10 days */
    var outerRng = mulberry32(seed ^ 0xa5a5a5a5);
    var dd95s = [];
    var sampleLen = n;
    var maxOuterStart = Math.max(0, n - OUTER_BLOCK);
    for (var o = 0; o < outerSamples; o++) {
      var sample = new Array(sampleLen), filled = 0;
      while (filled < sampleLen) {
        var st = Math.floor(outerRng() * (maxOuterStart + 1));
        for (var j = 0; j < OUTER_BLOCK && filled < sampleLen; j++) sample[filled++] = daily[st + j];
      }
      var inner = blockBootstrapMaxDD(sample, OUTER_BLOCK, outerInnerPaths, horizon, mulberry32((seed + o * 2654435761) >>> 0));
      dd95s.push(quantile(sortedCopy(inner), 0.95));
    }
    var dd95Star = quantile(sortedCopy(dd95s), 0.9);
    return {
      seed: seed, paths: paths, horizon: horizon, blocks: perBlock,
      conservativeBlock: Lcons,
      dd95: conservative.dd95, dd95Star: dd95Star,
      p95DailyLoss: p95DailyLoss, es5Daily: es5Daily,
      worstPathDD: conservative.worst,
      breachDD: breachDD, breachDaily: breachDaily,
      outerSamples: outerSamples, outerBlock: OUTER_BLOCK, outerInnerPaths: outerInnerPaths
    };
  }

  /* ---- strategy payload ---- */
  function monthlyMatrix(daily) {
    var years = {}, out = [];
    daily.forEach(function (d) {
      var y = d.date.slice(0, 4), m = Number(d.date.slice(5, 7)) - 1;
      if (!years[y]) years[y] = new Array(12).fill(null);
      years[y][m] = (years[y][m] || 0) + d.pnl;
    });
    Object.keys(years).sort().forEach(function (y) { out.push({ year: y, months: years[y] }); });
    return out;
  }
  function tradeDiagnostics(rows) {
    if (!rows || !rows.length) return null;
    var pnls = rows.map(function (r) { return r.net_pnl; });
    var wins = pnls.filter(function (v) { return v > 0; }), losses = pnls.filter(function (v) { return v < 0; });
    var grossWin = sum(wins), grossLoss = -sum(losses);
    var weekday = [0, 1, 2, 3, 4, 5, 6].map(function () { return { n: 0, pnl: 0 }; });
    var hour = {};
    var spans = [];
    rows.forEach(function (r) {
      var ts = r.entry_timestamp || "";
      var dt = new Date(ts.replace(" ", "T"));
      if (!isNaN(dt.getTime())) { var wd = dt.getDay(); weekday[wd].n++; weekday[wd].pnl += r.net_pnl; }
      var h = ts.slice(11, 13);
      if (h) { hour[h] = hour[h] || { n: 0, pnl: 0 }; hour[h].n++; hour[h].pnl += r.net_pnl; }
      if (r.entry_timestamp && r.exit_timestamp) {
        var a = new Date(r.entry_timestamp.replace(" ", "T")), b = new Date(r.exit_timestamp.replace(" ", "T"));
        if (!isNaN(a.getTime()) && !isNaN(b.getTime()) && b >= a) spans.push((b - a) / 60000);
      }
    });
    spans.sort(function (a, b) { return a - b; });
    return {
      n: rows.length, wins: wins.length, losses: losses.length,
      winRate: wins.length / rows.length,
      avgWin: wins.length ? grossWin / wins.length : null,
      avgLoss: losses.length ? grossLoss / losses.length : null,
      profitFactor: grossLoss ? grossWin / grossLoss : null,
      mean: mean(pnls), median: quantile(sortedCopy(pnls), 0.5), std: std(pnls),
      best: Math.max.apply(null, pnls), worst: Math.min.apply(null, pnls),
      weekday: weekday, hour: hour,
      medianHoldMinutes: spans.length ? quantile(spans, 0.5) : null
    };
  }
  function buildStrategyPayload(strategy, tradesEntry, options) {
    var opts = options || {};
    var daily = dailyFromStrategy(strategy, tradesEntry);
    var equity = [], running = 0;
    daily.forEach(function (d) { running += d.pnl; equity.push({ d: d.date, v: running }); });
    var dd = drawdownSeries(equity.map(function (p) { return p.v; }));
    var rows = tradesEntry && tradesEntry.available && Array.isArray(tradesEntry.rows) ? tradesEntry.rows : null;
    var diag = tradeDiagnostics(rows);
    var monthly = monthlyMatrix(daily);
    var closed = finite(strategy.closed_trades) ? strategy.closed_trades : (finite(strategy.trades) ? strategy.trades : null);
    var sampleN = closed == null ? daily.length : closed;
    var limitations = [
      "Recorded export only: no immutable validation manifest, RUNLOG or era split (Search/OOS/HOLDOUT) is recorded.",
      "No capital denominator or account-equity base is recorded, so return %, CAGR, Calmar and drawdown % are unavailable.",
      "Cost layers (gross / 1x / 2x) are not recorded; net P&L is as exported.",
      "Timestamps are as exported; timezone not established or converted.",
      "No MAE/MFE, market bars or trend-regime labels are recorded."
    ];
    if (!diag) limitations.push("Completed trade rows are unavailable for this report; trade-level diagnostics are omitted.");
    var checks = [
      { label: "Sample size (closed trades ≥ 100)", status: sampleN >= 100 ? "PASS" : "INSUFFICIENT", detail: sampleN == null ? "not recorded" : String(sampleN) + " closed trades" },
      { label: "Net P&L positive", status: num(strategy.total_net_pnl_usd) > 0 ? "PASS" : "FAIL", detail: "recorded net P&L" },
      { label: "Daily profit factor > 1", status: num(strategy.daily_profit_factor) > 1 ? "PASS" : "FAIL", detail: finite(strategy.daily_profit_factor) ? strategy.daily_profit_factor.toFixed(2) : "not recorded" },
      { label: "Expectancy positive", status: num(strategy.average_event_net_pnl_usd) > 0 ? "PASS" : "FAIL", detail: "average event net P&L" },
      { label: "Era split (Search / OOS / HOLDOUT)", status: "INSUFFICIENT", detail: "not recorded in export" },
      { label: "Validation stages 0–8", status: "INFO", detail: "not run — no manifest/RUNLOG in export" }
    ];
    return {
      schema: SCHEMA, kind: "strategy", reportDate: opts.reportDate || new Date().toISOString().slice(0, 10),
      identity: {
        name: strategy.name, platform: strategy.platform, instrument: strategy.instrument || "",
        version: "recorded-export", runId: strategy.source_file || (strategy.platform + "::" + strategy.name),
        dataSource: "data/strategies.json" + (opts.generatedUtc ? " (generated " + opts.generatedUtc + ")" : ""),
        testedPeriod: (strategy.first_date || "—") + " → " + (strategy.last_date || "—"),
        costBasis: finite(strategy.commission_cashflow_sum_usd) && strategy.commission_cashflow_sum_usd !== 0 ? "Commission " + strategy.commission_cashflow_sum_usd + " USD; net P&L as exported" : "Net P&L as exported; commission not separately recorded",
        sampleSize: sampleN == null ? "not recorded" : sampleN + " closed trade / exit rows",
        status: strategy.status || "parsed"
      },
      verdict: { status: "INFO", label: "Recorded export — informational, not a validation verdict", checks: checks },
      metrics: {
        netPnl: num(strategy.total_net_pnl_usd), dailyPF: finite(strategy.daily_profit_factor) ? strategy.daily_profit_factor : null,
        sharpe252: finite(strategy.daily_sharpe_252) ? strategy.daily_sharpe_252 : null,
        maxDD: num(strategy.max_drawdown_usd), pnlToDD: finite(strategy.net_profit_to_max_drawdown) ? strategy.net_profit_to_max_drawdown : null,
        positiveDays: finite(strategy.positive_days_share) ? strategy.positive_days_share : null,
        bestDay: finite(strategy.best_day_usd) ? strategy.best_day_usd : null,
        worstDay: finite(strategy.worst_day_usd) ? strategy.worst_day_usd : null,
        dailyStd: finite(strategy.daily_pnl_std_usd) ? strategy.daily_pnl_std_usd : null,
        activeDays: finite(strategy.active_days) ? strategy.active_days : daily.length,
        sourceEvents: finite(strategy.trades) ? strategy.trades : null,
        closedTrades: closed,
        positiveMonths: finite(strategy.positive_active_month_share) ? strategy.positive_active_month_share : null,
        commission: finite(strategy.commission_cashflow_sum_usd) ? strategy.commission_cashflow_sum_usd : null
      },
      equity: equity, drawdown: dd.series, maxDrawdown: dd.maxDD,
      monthly: monthly, diagnostics: diag,
      limitations: limitations
    };
  }

  /* ---- book payload ---- */
  function buildBookPayload(book, mc, options) {
    var opts = options || {};
    var limitations = [
      "Joint calendar-day recorded outcomes: sleeves are combined by shared calendar date; days with no trades contribute zero.",
      "No account balance, capital denominator or firm rule set is recorded, so return %, payout probability and compliance are unavailable.",
      "Monte Carlo is a joint calendar-day block bootstrap over recorded daily P&L; it is not a forecast and not a validation gate.",
      "Sleeve sizing is held at the recorded export scale; no allocation overlay or contract economics are applied."
    ];
    if (!mc) limitations.push("Joint book Monte Carlo has not been run for this export.");
    var checks = [];
    if (mc) {
      if (book.limits.dailyLossLimit != null) checks.push({ label: "p95 daily loss vs limit", status: mc.p95DailyLoss <= book.limits.dailyLossLimit ? "PASS" : "FAIL", detail: "p95 " + fmtMoney(mc.p95DailyLoss, false) + " vs limit " + fmtMoney(book.limits.dailyLossLimit, false) });
      if (book.limits.drawdownLimit != null) checks.push({ label: "DD95* vs drawdown limit", status: mc.dd95Star <= book.limits.drawdownLimit ? "PASS" : "FAIL", detail: "DD95* " + fmtMoney(mc.dd95Star, false) + " vs limit " + fmtMoney(book.limits.drawdownLimit, false) });
    }
    if (!checks.length) checks.push({ label: "Account / firm limits", status: "INSUFFICIENT", detail: "no limits entered" });
    checks.push({ label: "Validation stages 0–8", status: "INFO", detail: "not run — recorded exports only" });
    return {
      schema: SCHEMA, kind: "book", reportDate: opts.reportDate || new Date().toISOString().slice(0, 10),
      identity: {
        name: "Deployment book", bookId: book.bookId,
        version: "recorded-export", runId: "book:" + book.bookId,
        dataSource: "data/strategies.json + data/strategy-trades.json daily_activity",
        testedPeriod: (book.first || "—") + " → " + (book.last || "—"),
        costBasis: "Recorded net P&L as exported; no new cost model",
        sampleSize: book.activeDays + " joint calendar days · " + book.sleeves.length + " sleeves",
        sleeves: book.sleeves.map(function (s) { return s.key; })
      },
      verdict: { status: "INFO", label: "Joint calendar-day recorded outcomes — informational, not a validation verdict", checks: checks },
      metrics: {
        netPnl: book.net, maxDD: book.maxDrawdown, pnlToDD: book.pnlToDD,
        dailySharpe252: book.dailySharpe252, dailyStd: book.dailyStd,
        activeDays: book.activeDays, sleeves: book.sleeves.length,
        worstDay: book.worstDay,
        overlapDays: book.overlap.overlapDays, maxConcurrent: book.overlap.maxConcurrent,
        topAbsNetShare: book.concentration.topAbsNetShare, hhi: book.concentration.hhi
      },
      equity: book.equity.map(function (v, i) { return { d: book.calendar[i], v: v }; }),
      drawdown: book.drawdown, maxDrawdown: book.maxDrawdown,
      monthly: monthlyMatrix(book.calendar.map(function (d, i) { return { date: d, pnl: book.daily[i] }; })),
      allocation: book.allocation, correlations: book.correlations,
      overlap: book.overlap, concentration: book.concentration,
      limits: book.limits, monteCarlo: mc || null, dataQuality: book.dataQuality,
      limitations: limitations
    };
  }

  /* ---- handout rendering: 4 dark-charcoal pages ---- */
  var THEME = {
    bg: "#16181c", card: "#1f2329", card2: "#252a32", line: "#343b46",
    text: "#e8ebf0", muted: "#9aa3b2", blue: "#4da3ff", coral: "#ff6b5e",
    amber: "#e5b04d", slate: "#7f8a9c", white: "#ffffff"
  };
  var PAGE_W = 1600, PAGE_H = 1131, SCALE = 2;
  function fmtMoney(v, sign) {
    if (!finite(v)) return "—";
    var abs = Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    var pre = v >= 0 ? (sign === false ? "" : "+") : "−";
    return pre + "$" + abs;
  }
  function fmtPct(v, d) { return finite(v) ? (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d == null ? 1 : d) + "%" : "—"; }
  function fmtRatio(v, d) { return finite(v) ? (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(d == null ? 2 : d) : "—"; }
  function fmtNum(v, d) { return finite(v) ? v.toFixed(d == null ? 2 : d) : "—"; }
  function tone(v) { return finite(v) ? (v >= 0 ? THEME.blue : THEME.coral) : THEME.slate; }

  function makePage() {
    var c = document.createElement("canvas");
    c.width = PAGE_W * SCALE; c.height = PAGE_H * SCALE;
    var ctx = c.getContext("2d");
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = THEME.bg; ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    return { canvas: c, ctx: ctx };
  }
  function text(ctx, s, x, y, size, color, weight, align, mono) {
    ctx.font = (weight || 400) + " " + (size || 14) + "px " + (mono ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" : "system-ui, -apple-system, Segoe UI, Roboto, sans-serif");
    ctx.fillStyle = color || THEME.text; ctx.textAlign = align || "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(String(s), x, y);
  }
  function wrap(ctx, s, x, y, maxW, size, color, lh) {
    ctx.font = "400 " + (size || 13) + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
    ctx.fillStyle = color || THEME.muted; ctx.textAlign = "left";
    var words = String(s).split(/\s+/), line = "", yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh || 18; line = words[i]; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
    return yy + (lh || 18);
  }
  function card(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill || THEME.card;
    ctx.strokeStyle = THEME.line; ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, h, 10); ctx.fill(); ctx.stroke();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function header(ctx, payload, pageNo, pageTitle) {
    text(ctx, "EdgeOS", 56, 58, 15, THEME.muted, 600);
    text(ctx, payload.identity.name, 56, 92, 30, THEME.text, 700);
    text(ctx, pageTitle, 56, 120, 16, THEME.blue, 600);
    text(ctx, payload.kind === "book" ? "Deployment book handout" : "Strategy handout", PAGE_W - 56, 58, 13, THEME.muted, 400, "right");
    text(ctx, "Page " + pageNo + " / 4", PAGE_W - 56, 80, 13, THEME.muted, 400, "right");
    ctx.strokeStyle = THEME.line; ctx.beginPath(); ctx.moveTo(56, 138); ctx.lineTo(PAGE_W - 56, 138); ctx.stroke();
  }
  function footer(ctx, payload) {
    ctx.strokeStyle = THEME.line; ctx.beginPath(); ctx.moveTo(56, PAGE_H - 62); ctx.lineTo(PAGE_W - 56, PAGE_H - 62); ctx.stroke();
    text(ctx, "Report date " + payload.reportDate + " · " + payload.identity.dataSource + " · " + payload.identity.testedPeriod, 56, PAGE_H - 38, 12, THEME.muted);
    text(ctx, "Schema " + payload.schema, PAGE_W - 56, PAGE_H - 38, 12, THEME.muted, 400, "right");
  }
  function identityStrip(ctx, payload, y) {
    var id = payload.identity;
    var items = [
      ["Platform / instrument", (id.platform || "—") + (id.instrument ? " · " + id.instrument : "")],
      ["Version", id.version], ["Run ID", id.runId], ["Tested period", id.testedPeriod],
      ["Cost basis", id.costBasis], ["Sample size", id.sampleSize]
    ];
    var colW = (PAGE_W - 112) / 3;
    items.forEach(function (it, i) {
      var col = i % 3, row = Math.floor(i / 3);
      var x = 56 + col * colW, yy = y + row * 54;
      text(ctx, it[0].toUpperCase(), x, yy, 11, THEME.muted, 600);
      text(ctx, String(it[1]), x, yy + 20, 14, THEME.text, 500);
    });
    return y + 2 * 54 + 8;
  }
  function tiles(ctx, items, x, y, w, cols) {
    var gap = 14, tw = (w - gap * (cols - 1)) / cols, th = 84;
    items.forEach(function (it, i) {
      var cx = x + (i % cols) * (tw + gap), cy = y + Math.floor(i / cols) * (th + gap);
      card(ctx, cx, cy, tw, th);
      text(ctx, it.label.toUpperCase(), cx + 16, cy + 26, 11, THEME.muted, 600);
      text(ctx, it.value, cx + 16, cy + 60, 22, it.color || THEME.text, 700, "left", true);
      if (it.sub) text(ctx, it.sub, cx + 16, cy + 76, 11, THEME.muted);
    });
    return y + Math.ceil(items.length / cols) * (th + gap);
  }
  function lineChart(ctx, series, x, y, w, h, opts) {
    opts = opts || {};
    card(ctx, x, y, w, h);
    var pad = { l: 74, r: 20, t: 34, b: 34 };
    var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    if (!series.length) { text(ctx, "No recorded series", x + 20, y + 40, 13, THEME.muted); return; }
    var vals = series.map(function (p) { return p.v; });
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (min === max) { min -= 1; max += 1; }
    var span = max - min;
    ctx.strokeStyle = THEME.line; ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gy = y + pad.t + (ih * g) / 4;
      ctx.beginPath(); ctx.moveTo(x + pad.l, gy); ctx.lineTo(x + pad.l + iw, gy); ctx.stroke();
      var gv = max - (span * g) / 4;
      text(ctx, opts.money === false ? gv.toFixed(1) : fmtMoney(gv, false), x + pad.l - 8, gy + 4, 11, THEME.muted, 400, "right", true);
    }
    ctx.strokeStyle = opts.color || THEME.blue; ctx.lineWidth = 2; ctx.beginPath();
    var n = series.length;
    for (var i = 0; i < n; i++) {
      var px = x + pad.l + (iw * i) / Math.max(1, n - 1);
      var py = y + pad.t + ih - ((vals[i] - min) / span) * ih;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    text(ctx, opts.title || "", x + pad.l, y + 22, 12, THEME.muted, 600);
    text(ctx, series[0].d, x + pad.l, y + h - 12, 11, THEME.muted);
    text(ctx, series[n - 1].d, x + pad.l + iw, y + h - 12, 11, THEME.muted, 400, "right");
  }
  function table(ctx, cols, rows, x, y, w, opts) {
    opts = opts || {};
    var rowH = opts.rowH || 26, headH = 28;
    var totalW = cols.reduce(function (t, c) { return t + c.w; }, 0);
    var scaleW = w / totalW;
    ctx.fillStyle = THEME.card2; ctx.fillRect(x, y, w, headH);
    var cx = x;
    cols.forEach(function (c) {
      var cw = c.w * scaleW;
      var ax = c.align === "right" ? cx + cw - 10 : c.align === "center" ? cx + cw / 2 : cx + 10;
      text(ctx, c.label, ax, y + 19, 11, THEME.muted, 600, c.align || "left");
      cx += cw;
    });
    var yy = y + headH;
    rows.forEach(function (r, ri) {
      if (ri % 2 === 1) { ctx.fillStyle = "rgba(255,255,255,0.02)"; ctx.fillRect(x, yy, w, rowH); }
      var cx2 = x;
      cols.forEach(function (c, ci) {
        var cw = c.w * scaleW;
        var cell = r[ci];
        var val = typeof cell === "object" && cell !== null ? cell.v : cell;
        var col = typeof cell === "object" && cell !== null && cell.color ? cell.color : (c.mono ? THEME.text : THEME.text);
        var ax = c.align === "right" ? cx2 + cw - 10 : c.align === "center" ? cx2 + cw / 2 : cx2 + 10;
        text(ctx, val, ax, yy + 18, 12, col, 400, c.align || "left", c.mono);
        cx2 += cw;
      });
      yy += rowH;
    });
    return yy;
  }
  function heatmap(ctx, monthly, x, y, w, opts) {
    opts = opts || {};
    var cellW = (w - 60) / 13, cellH = 24;
    var maxAbs = 0;
    monthly.forEach(function (row) { row.months.forEach(function (v) { if (finite(v)) maxAbs = Math.max(maxAbs, Math.abs(v)); }); });
    text(ctx, "MONTHLY NET P&L (USD)", x, y, 11, THEME.muted, 600);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Year"];
    months.forEach(function (m, i) { text(ctx, m, x + 60 + i * cellW + cellW / 2, y + 22, 10, THEME.muted, 600, "center"); });
    var yy = y + 30;
    monthly.forEach(function (row) {
      text(ctx, row.year, x + 4, yy + 16, 11, THEME.muted, 500, "left", true);
      var total = 0;
      row.months.forEach(function (v, i) {
        var cx = x + 60 + i * cellW;
        if (finite(v)) {
          var a = 0.15 + 0.6 * Math.abs(v) / (maxAbs || 1);
          ctx.fillStyle = v >= 0 ? "rgba(77,163,255," + a.toFixed(3) + ")" : "rgba(255,107,94," + a.toFixed(3) + ")";
          ctx.fillRect(cx + 1, yy + 1, cellW - 2, cellH - 2);
          total += v;
          text(ctx, Math.round(v).toLocaleString(), cx + cellW / 2, yy + 16, 9, THEME.text, 500, "center", true);
        } else {
          ctx.fillStyle = THEME.card2; ctx.fillRect(cx + 1, yy + 1, cellW - 2, cellH - 2);
        }
      });
      var tx = x + 60 + 12 * cellW;
      ctx.fillStyle = THEME.card2; ctx.fillRect(tx + 1, yy + 1, cellW - 2, cellH - 2);
      text(ctx, Math.round(total).toLocaleString(), tx + cellW / 2, yy + 16, 9, tone(total), 600, "center", true);
      yy += cellH;
    });
    return yy;
  }
  function verdictBlock(ctx, payload, x, y, w) {
    var v = payload.verdict;
    card(ctx, x, y, w, 64 + v.checks.length * 26 + 14);
    var badgeColor = v.status === "INFO" ? THEME.amber : THEME.blue;
    ctx.fillStyle = badgeColor; roundRect(ctx, x + 16, y + 14, 64, 24, 6); ctx.fill();
    text(ctx, v.status, x + 48, y + 31, 12, THEME.bg, 700, "center");
    text(ctx, v.label, x + 94, y + 31, 15, THEME.text, 600);
    var yy = y + 62;
    v.checks.forEach(function (c) {
      var col = c.status === "PASS" ? THEME.blue : c.status === "FAIL" ? THEME.coral : c.status === "INFO" ? THEME.amber : THEME.slate;
      text(ctx, c.label, x + 16, yy, 13, THEME.text, 500);
      text(ctx, c.status, x + w - 16, yy, 12, col, 700, "right", true);
      text(ctx, c.detail || "", x + w - 110, yy, 12, THEME.muted, 400, "right");
      yy += 26;
    });
    return y + 64 + v.checks.length * 26 + 14;
  }
  function limitationsBlock(ctx, payload, x, y, w, h) {
    card(ctx, x, y, w, h);
    text(ctx, "LIMITATIONS", x + 16, y + 24, 11, THEME.amber, 600);
    var yy = y + 46;
    payload.limitations.forEach(function (l) {
      if (yy > y + h - 16) return;
      yy = wrap(ctx, "• " + l, x + 16, yy, w - 32, 12, THEME.muted, 17);
    });
  }
  function renderStrategyPages(payload) {
    var pages = [];
    var m = payload.metrics;
    /* Page 1 — Overview and verdict */
    var p = makePage(), ctx = p.ctx;
    header(ctx, payload, 1, "Overview and verdict");
    var y = identityStrip(ctx, payload, 168);
    y = verdictBlock(ctx, payload, 56, y + 6, PAGE_W - 112);
    y = tiles(ctx, [
      { label: "Net P&L", value: fmtMoney(m.netPnl), color: tone(m.netPnl) },
      { label: "Daily profit factor", value: fmtRatio(m.dailyPF), color: m.dailyPF > 1 ? THEME.blue : THEME.coral },
      { label: "Sharpe (252)", value: fmtRatio(m.sharpe252), color: tone(m.sharpe252) },
      { label: "Max drawdown", value: fmtMoney(m.maxDD, false), color: THEME.coral },
      { label: "P&L / max DD", value: fmtRatio(m.pnlToDD), color: tone(m.pnlToDD) },
      { label: "Positive days", value: finite(m.positiveDays) ? m.positiveDays.toFixed(1) + "%" : "—" },
      { label: "Active days", value: finite(m.activeDays) ? m.activeDays.toLocaleString() : "—" },
      { label: "Closed trade rows", value: finite(m.closedTrades) ? m.closedTrades.toLocaleString() : "—" }
    ], 56, y + 8, PAGE_W - 112, 4);
    limitationsBlock(ctx, payload, 56, y + 8, PAGE_W - 112, PAGE_H - 62 - (y + 8) - 16);
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 2 — Performance and equity */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 2, "Performance and equity");
    y = 168;
    var eqH = 330;
    lineChart(ctx, payload.equity, 56, y, PAGE_W - 112, eqH, { title: "CUMULATIVE NET P&L (USD)", color: THEME.blue });
    var ddSeries = payload.drawdown.map(function (v, i) { return { d: payload.equity[i].d, v: v }; });
    lineChart(ctx, ddSeries, 56, y + eqH + 16, PAGE_W - 112, 230, { title: "DRAWDOWN FROM PEAK (USD)", color: THEME.coral });
    y = y + eqH + 16 + 230 + 20;
    y = tiles(ctx, [
      { label: "Net P&L", value: fmtMoney(m.netPnl), color: tone(m.netPnl) },
      { label: "Best day", value: fmtMoney(m.bestDay), color: THEME.blue },
      { label: "Worst day", value: fmtMoney(m.worstDay, false), color: THEME.coral },
      { label: "Daily P&L std", value: fmtMoney(m.dailyStd, false) }
    ], 56, y, PAGE_W - 112, 4);
    limitationsBlock(ctx, payload, 56, y + 8, PAGE_W - 112, PAGE_H - 62 - (y + 8) - 16);
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 3 — Quality and risk */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 3, "Quality and risk");
    y = 168;
    y = tiles(ctx, [
      { label: "Max drawdown", value: fmtMoney(m.maxDD, false), color: THEME.coral },
      { label: "P&L / max DD", value: fmtRatio(m.pnlToDD), color: tone(m.pnlToDD) },
      { label: "Positive days", value: finite(m.positiveDays) ? m.positiveDays.toFixed(1) + "%" : "—" },
      { label: "Positive active months", value: finite(m.positiveMonths) ? m.positiveMonths.toFixed(1) + "%" : "—" },
      { label: "Daily P&L std", value: fmtMoney(m.dailyStd, false) },
      { label: "Worst day", value: fmtMoney(m.worstDay, false), color: THEME.coral },
      { label: "Best day", value: fmtMoney(m.bestDay), color: THEME.blue },
      { label: "Commission", value: finite(m.commission) && m.commission !== 0 ? fmtMoney(m.commission, false) : "in net P&L" }
    ], 56, y, PAGE_W - 112, 4);
    y += 10;
    var hmBottom = heatmap(ctx, payload.monthly, 56, y, PAGE_W - 112);
    var d = payload.diagnostics;
    var diagY = Math.max(y + 40, hmBottom + 18);
    if (d) {
      card(ctx, 56, diagY, PAGE_W - 112, PAGE_H - 62 - diagY - 16);
      text(ctx, "TRADE DIAGNOSTICS (RECORDED ROWS)", 72, diagY + 24, 11, THEME.muted, 600);
      var items = [
        ["Trades", d.n.toLocaleString()], ["Win rate", (d.winRate * 100).toFixed(1) + "%"],
        ["Profit factor", fmtRatio(d.profitFactor)], ["Mean / median", fmtMoney(d.mean) + " / " + fmtMoney(d.median)],
        ["Avg win / avg loss", fmtMoney(d.avgWin) + " / " + fmtMoney(d.avgLoss == null ? null : -d.avgLoss)],
        ["Best / worst", fmtMoney(d.best) + " / " + fmtMoney(d.worst)],
        ["Median hold", finite(d.medianHoldMinutes) ? Math.round(d.medianHoldMinutes) + " min" : "—"]
      ];
      var colW = (PAGE_W - 112 - 32) / 4;
      items.forEach(function (it, i) {
        var cx = 72 + (i % 4) * colW, cy = diagY + 54 + Math.floor(i / 4) * 46;
        text(ctx, it[0].toUpperCase(), cx, cy, 10, THEME.muted, 600);
        text(ctx, it[1], cx, cy + 20, 13, THEME.text, 500, "left", true);
      });
    } else {
      card(ctx, 56, diagY, PAGE_W - 112, 90);
      text(ctx, "Completed trade rows are unavailable for this report; trade-level diagnostics are omitted.", 72, diagY + 40, 13, THEME.slate);
    }
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 4 — Strategy diagnostics / reliability */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 4, "Strategy diagnostics and reliability");
    y = 168;
    if (d) {
      var wdNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      var wdRows = d.weekday.map(function (w, i) { return [wdNames[i], String(w.n), fmtMoney(w.pnl), w.n < 30 ? { v: "low sample (n<30)", color: THEME.slate } : { v: "—", color: THEME.muted }]; });
      card(ctx, 56, y, (PAGE_W - 112 - 16) / 2, 300);
      text(ctx, "BY WEEKDAY (ENTRY TIMESTAMP AS EXPORTED)", 72, y + 24, 11, THEME.muted, 600);
      table(ctx, [{ label: "Day", w: 60 }, { label: "Trades", w: 70, align: "right", mono: true }, { label: "Net P&L", w: 120, align: "right", mono: true }, { label: "Sample", w: 120, align: "right" }], wdRows, 72, y + 38, (PAGE_W - 112 - 16) / 2 - 32, { rowH: 30 });
      var hourKeys = Object.keys(d.hour).sort();
      var hourRows = hourKeys.map(function (h) { var v = d.hour[h]; return [h + ":00", String(v.n), fmtMoney(v.pnl), v.n < 30 ? { v: "low sample (n<30)", color: THEME.slate } : { v: "—", color: THEME.muted }]; });
      var hx = 56 + (PAGE_W - 112 - 16) / 2 + 16;
      card(ctx, hx, y, (PAGE_W - 112 - 16) / 2, 300);
      text(ctx, "BY ENTRY HOUR (AS EXPORTED, NO TIMEZONE CONVERSION)", hx + 16, y + 24, 11, THEME.muted, 600);
      table(ctx, [{ label: "Hour", w: 60 }, { label: "Trades", w: 70, align: "right", mono: true }, { label: "Net P&L", w: 120, align: "right", mono: true }, { label: "Sample", w: 120, align: "right" }], hourRows.slice(0, 8), hx + 16, y + 38, (PAGE_W - 112 - 16) / 2 - 32, { rowH: 28 });
      y += 316;
    } else {
      card(ctx, 56, y, PAGE_W - 112, 70);
      text(ctx, "Completed trade rows are unavailable for this report; weekday/hour diagnostics are omitted.", 72, y + 40, 13, THEME.slate);
      y += 86;
    }
    card(ctx, 56, y, PAGE_W - 112, 150);
    text(ctx, "UNAVAILABLE IN THIS EXPORT", 72, y + 24, 11, THEME.amber, 600);
    wrap(ctx, "MAE / MFE excursions, alpha / beta vs buy & hold, trend-regime labels, percent-return bases, CAGR / Calmar / Sortino and cost layers (gross / 2x) are not recorded in the export and are not estimated.", 72, y + 48, PAGE_W - 112 - 32, 13, THEME.muted, 19);
    y += 166;
    limitationsBlock(ctx, payload, 56, y, PAGE_W - 112, PAGE_H - 62 - y - 16);
    footer(ctx, payload); pages.push(p.canvas);
    return pages;
  }
  function renderBookPages(payload) {
    var pages = [];
    var m = payload.metrics;
    /* Page 1 — Overview and verdict */
    var p = makePage(), ctx = p.ctx;
    header(ctx, payload, 1, "Overview and verdict");
    var y = identityStrip(ctx, payload, 168);
    y = verdictBlock(ctx, payload, 56, y + 6, PAGE_W - 112);
    y = tiles(ctx, [
      { label: "Book net P&L", value: fmtMoney(m.netPnl), color: tone(m.netPnl) },
      { label: "Max drawdown", value: fmtMoney(m.maxDD, false), color: THEME.coral },
      { label: "P&L / max DD", value: fmtRatio(m.pnlToDD), color: tone(m.pnlToDD) },
      { label: "Daily Sharpe (252)", value: fmtRatio(m.dailySharpe252), color: tone(m.dailySharpe252) },
      { label: "Sleeves", value: String(m.sleeves) },
      { label: "Joint calendar days", value: finite(m.activeDays) ? m.activeDays.toLocaleString() : "—" },
      { label: "Overlap days (≥2 sleeves)", value: finite(m.overlapDays) ? m.overlapDays.toLocaleString() : "—" },
      { label: "Top sleeve |net| share", value: finite(m.topAbsNetShare) ? (m.topAbsNetShare * 100).toFixed(1) + "%" : "—" }
    ], 56, y + 8, PAGE_W - 112, 4);
    limitationsBlock(ctx, payload, 56, y + 8, PAGE_W - 112, PAGE_H - 62 - (y + 8) - 16);
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 2 — Performance and equity */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 2, "Performance and equity");
    y = 168;
    lineChart(ctx, payload.equity, 56, y, PAGE_W - 112, 330, { title: "JOINT BOOK CUMULATIVE NET P&L (USD)", color: THEME.blue });
    var ddSeries = payload.drawdown.map(function (v, i) { return { d: payload.equity[i].d, v: v }; });
    lineChart(ctx, ddSeries, 56, y + 346, PAGE_W - 112, 230, { title: "JOINT BOOK DRAWDOWN FROM PEAK (USD)", color: THEME.coral });
    y = y + 346 + 230 + 20;
    y = tiles(ctx, [
      { label: "Book net P&L", value: fmtMoney(m.netPnl), color: tone(m.netPnl) },
      { label: "Worst joint day", value: fmtMoney(m.worstDay, false), color: THEME.coral },
      { label: "Daily P&L std", value: fmtMoney(m.dailyStd, false) },
      { label: "Max drawdown", value: fmtMoney(m.maxDD, false), color: THEME.coral }
    ], 56, y, PAGE_W - 112, 4);
    limitationsBlock(ctx, payload, 56, y + 8, PAGE_W - 112, PAGE_H - 62 - (y + 8) - 16);
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 3 — Quality and risk */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 3, "Quality and risk");
    y = 168;
    var mc = payload.monteCarlo;
    if (mc) {
      y = tiles(ctx, [
        { label: "DD95 (conservative block)", value: fmtMoney(mc.dd95, false), color: THEME.coral, sub: "block " + mc.conservativeBlock + " days · " + mc.paths + " paths" },
        { label: "DD95* (outer 90th pct)", value: fmtMoney(mc.dd95Star, false), color: THEME.coral, sub: mc.outerSamples + " outer samples · block " + mc.outerBlock },
        { label: "p95 daily loss", value: fmtMoney(mc.p95DailyLoss, false), color: THEME.coral },
        { label: "Daily loss ES5", value: fmtMoney(mc.es5Daily, false), color: THEME.coral },
        { label: "Breach prob (DD limit)", value: finite(mc.breachDD) ? (mc.breachDD * 100).toFixed(1) + "%" : "—", sub: finite(payload.limits.drawdownLimit) ? "limit " + fmtMoney(payload.limits.drawdownLimit, false) : "no limit entered" },
        { label: "Breach prob (daily limit)", value: finite(mc.breachDaily) ? (mc.breachDaily * 100).toFixed(1) + "%" : "—", sub: finite(payload.limits.dailyLossLimit) ? "limit " + fmtMoney(payload.limits.dailyLossLimit, false) : "no limit entered" },
        { label: "Worst simulated path DD", value: fmtMoney(mc.worstPathDD, false), color: THEME.coral },
        { label: "Seed", value: String(mc.seed) }
      ], 56, y, PAGE_W - 112, 4);
      y += 10;
      var blockRows = BLOCKS.map(function (L) { var b = mc.blocks[L]; return [L + " days", String(b.paths), fmtMoney(b.dd95, false), fmtMoney(b.median, false), fmtMoney(b.worst, false)]; });
      card(ctx, 56, y, PAGE_W - 112, 150);
      text(ctx, "JOINT CALENDAR-DAY BLOCK BOOTSTRAP — MOST CONSERVATIVE BLOCK LENGTH REPORTED", 72, y + 24, 11, THEME.muted, 600);
      table(ctx, [{ label: "Block", w: 90 }, { label: "Paths", w: 90, align: "right", mono: true }, { label: "DD95", w: 150, align: "right", mono: true }, { label: "Median max DD", w: 150, align: "right", mono: true }, { label: "Worst path DD", w: 150, align: "right", mono: true }], blockRows, 72, y + 38, PAGE_W - 112 - 32, { rowH: 28 });
      y += 166;
    } else {
      card(ctx, 56, y, PAGE_W - 112, 70);
      text(ctx, "Joint book Monte Carlo has not been run for this export.", 72, y + 40, 13, THEME.slate);
      y += 86;
    }
    var dq = payload.dataQuality;
    card(ctx, 56, y, PAGE_W - 112, 130);
    text(ctx, "DATA QUALITY AND RECONCILIATION", 72, y + 24, 11, THEME.muted, 600);
    text(ctx, "Sleeves " + dq.sleeves + " · reconciled to curve " + dq.reconciled + " / " + dq.sleeves + " · with completed trade rows " + dq.withTradeRows + " / " + dq.sleeves, 72, y + 52, 13, THEME.text);
    wrap(ctx, dq.mismatched.length ? "Curve/activity mismatch: " + dq.mismatched.join(", ") : "Every sleeve's daily activity sums to its recorded curve total.", 72, y + 76, PAGE_W - 112 - 32, 12, THEME.muted, 17);
    wrap(ctx, dq.withoutTradeRows.length ? "No completed trade rows (trade-level diagnostics omitted): " + dq.withoutTradeRows.join(", ") : "All sleeves carry completed trade rows.", 72, y + 100, PAGE_W - 112 - 32, 12, THEME.muted, 17);
    y += 146;
    limitationsBlock(ctx, payload, 56, y, PAGE_W - 112, PAGE_H - 62 - y - 16);
    footer(ctx, payload); pages.push(p.canvas);

    /* Page 4 — Book allocation and risk */
    p = makePage(); ctx = p.ctx;
    header(ctx, payload, 4, "Book allocation and risk");
    y = 168;
    var fitName = function (s, maxW, size, weight) {
      ctx.font = weight + " " + size + "px system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
      if (ctx.measureText(s).width <= maxW) return s;
      var t = s;
      while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
      return t + "…";
    };
    var leftW = 620, rightX = 56 + leftW + 16, rightW = PAGE_W - 56 - rightX;
    var allocRows = payload.allocation.map(function (a) {
      return [fitName(a.platform + " · " + a.name, 196 - 18, 12, 400), { v: fmtMoney(a.net), color: tone(a.net) }, finite(a.shareOfNet) ? (a.shareOfNet * 100).toFixed(1) + "%" : "—", finite(a.varianceContribution) ? (a.varianceContribution * 100).toFixed(1) + "%" : "—", String(a.activeDays), a.tradesRows ? "yes" : "no"];
    });
    var allocH = 38 + 28 + allocRows.length * 21 + 14;
    card(ctx, 56, y, leftW, allocH);
    text(ctx, "SLEEVE ALLOCATION AND CONTRIBUTION (RECORDED SCALE)", 72, y + 24, 10.5, THEME.muted, 600);
    table(ctx, [{ label: "Sleeve", w: 196 }, { label: "Net P&L", w: 134, align: "right", mono: true }, { label: "Share", w: 56, align: "right", mono: true }, { label: "Var. share", w: 76, align: "right", mono: true }, { label: "Days", w: 50, align: "right", mono: true }, { label: "Trades", w: 76, align: "right" }], allocRows, 72, y + 38, leftW - 32, { rowH: 21 });
    /* Correlation matrix as a heat grid: 25+ sleeves cannot fit text columns. */
    card(ctx, rightX, y, rightW, allocH);
    text(ctx, "DAILY P&L CORRELATION (JOINT CALENDAR DAYS)", rightX + 16, y + 24, 10.5, THEME.muted, 600);
    text(ctx, "Pearson r · cell shade scales with |r| · non-active days contribute zero", rightX + 16, y + 42, 9.5, THEME.slate);
    var labelW = 112, gridX = rightX + 16 + labelW, gridTop = y + 104;
    var nSl = payload.allocation.length;
    var gridW = rightW - 32 - labelW, cellW = gridW / nSl, gridH = allocH - 104 - 28, cellH = gridH / nSl;
    payload.allocation.forEach(function (a, j) {
      var xc = gridX + (j + 0.5) * cellW;
      ctx.save(); ctx.translate(xc, gridTop - 7); ctx.rotate(-Math.PI / 4);
      text(ctx, fitName(a.name, 78, 8, 600), 0, 0, 8, THEME.muted, 600, "left");
      ctx.restore();
    });
    for (var ci = 0; ci < nSl; ci++) {
      var rowY = gridTop + ci * cellH;
      text(ctx, fitName(payload.allocation[ci].name, labelW - 8, 8.5, 500), rightX + 16, rowY + cellH - 5, 8.5, THEME.muted, 500);
      for (var cj = 0; cj < nSl; cj++) {
        var rv = payload.correlations[ci][cj];
        var cx = gridX + cj * cellW;
        if (finite(rv)) {
          var alpha = 0.08 + 0.55 * Math.min(1, Math.abs(rv));
          ctx.fillStyle = rv >= 0 ? "rgba(77,163,255," + alpha.toFixed(3) + ")" : "rgba(255,107,94," + alpha.toFixed(3) + ")";
          ctx.fillRect(cx + 0.5, rowY + 0.5, cellW - 1, cellH - 1);
          text(ctx, rv.toFixed(2), cx + cellW / 2, rowY + cellH - 4.5, 8, THEME.text, 500, "center", true);
        } else {
          ctx.fillStyle = THEME.card2; ctx.fillRect(cx + 0.5, rowY + 0.5, cellW - 1, cellH - 1);
        }
      }
    }
    y += allocH + 16;
    var conc = payload.concentration;
    card(ctx, 56, y, PAGE_W - 112, 96);
    text(ctx, "CONCENTRATION AND OVERLAP", 72, y + 24, 11, THEME.muted, 600);
    text(ctx, "Top sleeve |net| share " + (conc.topAbsNetShare * 100).toFixed(1) + "% · HHI " + conc.hhi.toFixed(3) + " · overlap days " + payload.overlap.overlapDays + " / " + payload.overlap.unionDays + " · max concurrent sleeves " + payload.overlap.maxConcurrent, 72, y + 52, 13, THEME.text);
    text(ctx, "Limits: daily loss " + (finite(payload.limits.dailyLossLimit) ? fmtMoney(payload.limits.dailyLossLimit, false) : "not entered") + " · overall drawdown " + (finite(payload.limits.drawdownLimit) ? fmtMoney(payload.limits.drawdownLimit, false) : "not entered") + " · full-precision values, correlation matrix and monteCarlo diagnostics are in the structured JSON.", 72, y + 76, 12, THEME.muted);
    footer(ctx, payload); pages.push(p.canvas);
    return pages;
  }
  function renderHandout(payload) {
    var pages = payload.kind === "book" ? renderBookPages(payload) : renderStrategyPages(payload);
    return { pages: pages, json: JSON.stringify(payload, null, 2) };
  }

  /* ---- PDF writer: 4 JPEG pages, A4 landscape ---- */
  function canvasJpeg(canvas, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) { blob ? resolve(blob) : reject(new Error("JPEG encode failed")); }, "image/jpeg", quality || 0.92);
    });
  }
  function canvasPng(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) { blob ? resolve(blob) : reject(new Error("PNG encode failed")); }, "image/png");
    });
  }
  function buildPdf(jpegs, widthPx, heightPx) {
    var enc = new TextEncoder();
    var chunks = [], offsets = [0], length = 0;
    function push(u8) { chunks.push(u8); length += u8.length; }
    function pushStr(s) { push(enc.encode(s)); }
    var pageW = 842, pageH = 595;
    var nPages = jpegs.length;
    var kids = [];
    for (var i = 0; i < nPages; i++) kids.push((3 + i * 3) + " 0 R");
    var objs = [];
    objs.push({ id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" });
    objs.push({ id: 2, body: "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + nPages + " >>" });
    for (i = 0; i < nPages; i++) {
      var pageId = 3 + i * 3, imgId = pageId + 1, contentId = pageId + 2;
      objs.push({ id: pageId, body: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageW + " " + pageH + "] /Resources << /XObject << /Im0 " + imgId + " 0 R >> >> /Contents " + contentId + " 0 R >>" });
      objs.push({ id: imgId, image: jpegs[i], w: widthPx, h: heightPx });
      var content = "q " + pageW + " 0 0 " + pageH + " 0 0 cm /Im0 Do Q";
      objs.push({ id: contentId, stream: enc.encode(content) });
    }
    pushStr("%PDF-1.4\n");
    objs.forEach(function (o) {
      offsets[o.id] = length;
      if (o.image) {
        pushStr(o.id + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + o.w + " /Height " + o.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + o.image.length + " >>\nstream\n");
        push(o.image);
        pushStr("\nendstream\nendobj\n");
      } else if (o.stream) {
        pushStr(o.id + " 0 obj\n<< /Length " + o.stream.length + " >>\nstream\n");
        push(o.stream);
        pushStr("\nendstream\nendobj\n");
      } else {
        pushStr(o.id + " 0 obj\n" + o.body + "\nendobj\n");
      }
    });
    var xrefPos = length;
    var maxId = objs.length;
    var xref = "xref\n0 " + (maxId + 1) + "\n0000000000 65535 f \n";
    for (var id = 1; id <= maxId; id++) xref += String(offsets[id]).padStart(10, "0") + " 00000 n \n";
    pushStr(xref);
    pushStr("trailer\n<< /Size " + (maxId + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n");
    var out = new Uint8Array(length), pos = 0;
    chunks.forEach(function (c) { out.set(c, pos); pos += c.length; });
    return out;
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "handout"; }
  async function exportHandout(payload) {
    var rendered = renderHandout(payload);
    var pages = rendered.pages;
    var pngs = [], jpegs = [];
    for (var i = 0; i < pages.length; i++) {
      pngs.push(await canvasPng(pages[i]));
      jpegs.push(new Uint8Array(await (await canvasJpeg(pages[i], 0.92)).arrayBuffer()));
    }
    var pdfBytes = buildPdf(jpegs, pages[0].width, pages[0].height);
    var pdf = new Blob([pdfBytes], { type: "application/pdf" });
    var json = new Blob([rendered.json], { type: "application/json" });
    var base = "edgeos-" + payload.kind + "-" + slug(payload.identity.name);
    return { pngs: pngs, pdf: pdf, json: json, base: base, pages: pages };
  }
  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = filename; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }
  async function downloadHandout(payload) {
    var out = await exportHandout(payload);
    out.pngs.forEach(function (blob, i) { downloadBlob(blob, out.base + "-p" + (i + 1) + ".png"); });
    downloadBlob(out.pdf, out.base + ".pdf");
    downloadBlob(out.json, out.base + ".json");
    return out;
  }

  root.EdgeOSAnalytics = {
    SCHEMA: SCHEMA, BLOCKS: BLOCKS, MC_PATHS: MC_PATHS, MC_HORIZON: MC_HORIZON,
    sha256Hex: sha256Hex, seedFrom: seedFrom, mulberry32: mulberry32,
    buildBook: buildBook, jointMonteCarlo: jointMonteCarlo,
    buildStrategyPayload: buildStrategyPayload, buildBookPayload: buildBookPayload,
    renderHandout: renderHandout, exportHandout: exportHandout, downloadHandout: downloadHandout,
    buildPdf: buildPdf, fmtMoney: fmtMoney
  };
})(typeof window !== "undefined" ? window : globalThis);
