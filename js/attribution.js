(function (root) {
  function strategyKey(row) {
    if (row.magic != null) return `Magic #${row.magic}`;
    return row.comment || null;
  }

  function realizedCurves(rows) {
    const history = Array.isArray(rows) ? rows : [];
    if (history.some(row => !row || typeof row !== 'object' || Array.isArray(row))) {
      throw new TypeError('Trade history rows must be objects');
    }
    const valid = history
      .map(row => ({ ...row, time: Date.parse(row.timeText || ''), key: strategyKey(row) }))
      .filter(row => row.key && Number.isFinite(row.profit) && Number.isFinite(row.time))
      .sort((a, b) => a.time - b.time);
    const groups = new Map();
    let total = 0;
    const combined = valid.map(row => {
      total += row.profit;
      if (!groups.has(row.key)) groups.set(row.key, { key: row.key, trades: 0, net: 0, points: [] });
      const group = groups.get(row.key);
      group.trades += 1;
      group.net += row.profit;
      group.points.push({ t: row.time, v: group.net });
      return { t: row.time, v: total };
    });
    return { series: [...groups.values()], combined, skipped: history.length - valid.length };
  }

  root.EdgeOSAttribution = { strategyKey, realizedCurves };
})(globalThis);
