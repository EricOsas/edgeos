/**
 * Accounts analytics: pure functions over closed-trade history.
 *
 * Nothing here reads the current account balance, the clock, the network or storage.
 * The caller supplies history and startEquity; every exclusion or adjustment is
 * reported in an `issues` array rather than being silently dropped.
 *
 * Close times without an offset are treated as UTC so the result never depends on
 * the host timezone.
 */

const UNATTRIBUTED = 'unattributed';
const CLOSE_TIME = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function finite(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function text(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function firstText(...values) {
  for (const value of values) {
    const candidate = text(value);
    if (candidate !== null) return candidate;
  }
  return null;
}

function firstValue(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return null;
}

function picked(row, keys) {
  let present = false;
  let fallback = null;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(row, key)) continue;
    present = true;
    const value = row[key];
    if (value !== undefined && value !== null && value !== '') return { present: true, value };
    fallback = value;
  }
  return present ? { present: true, value: typeof fallback === 'string' && !fallback.trim() ? null : fallback } : { present: false, value: undefined };
}

function issue(code, message, details = {}) {
  return { code, message, ...details };
}

function isoDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

function parseCloseTime(value) {
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? { ms, date: isoDay(ms) } : null;
  }
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!input) return null;
  const match = CLOSE_TIME.exec(input);
  if (!match) {
    const parsed = Date.parse(input);
    return Number.isFinite(parsed) ? { ms: parsed, date: isoDay(parsed) } : null;
  }

  const [, yearText, monthText, dayText, hourText, minuteText, secondText, millisecondText, zone] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = hourText === undefined ? 0 : Number(hourText);
  const minute = minuteText === undefined ? 0 : Number(minuteText);
  const second = secondText === undefined ? 0 : Number(secondText);
  const millisecond = millisecondText === undefined ? 0 : Number(millisecondText.padEnd(3, '0'));
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;

  let ms = Date.UTC(year, month - 1, day, hour, minute, second, millisecond);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;

  if (zone && zone !== 'Z') {
    const sign = zone[0] === '-' ? -1 : 1;
    const digits = zone.slice(1).replace(':', '');
    const offsetHours = Number(digits.slice(0, 2));
    const offsetMinutes = Number(digits.slice(2, 4));
    if (offsetHours > 23 || offsetMinutes > 59) return null;
    ms -= sign * (offsetHours * 60 + offsetMinutes) * 60 * 1000;
  }
  return { ms, date: isoDay(ms) };
}

function readTicket(row) {
  const value = firstValue(row.ticket, row.id);
  if (typeof value === 'string' && value.trim()) return value.trim();
  const numeric = finite(value);
  return numeric === null ? null : String(numeric);
}

function readMagic(row) {
  const value = firstValue(row.magic, row.magic_number, row.magicNumber, row.magic_id, row.magicId);
  if (value === null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : null;
  if (typeof value === 'string' && value.trim()) return value.trim();
  return null;
}

function readComment(row) {
  return firstText(row.comment, row.commentary, row.comment_text);
}

/*
 * Shared normalisation keeps the equity curve and attribution on exactly the same
 * population of realized trades, so reconcile() is meaningful rather than cosmetic.
 */
function normalizeHistory(history) {
  const issues = [];
  const trades = [];
  const floatingByDate = new Map();
  let floatingPnl = 0;

  if (history == null) {
    issues.push(issue('missing-history', 'No closed-trade history was supplied; the curve has no points.'));
    return { trades, floatingByDate, floatingPnl, issues };
  }
  if (!Array.isArray(history)) {
    issues.push(issue('invalid-history', 'Closed-trade history must be an array; the curve has no points.'));
    return { trades, floatingByDate, floatingPnl, issues };
  }

  const seenTickets = new Map();
  let maxCloseMs = null;
  let maxCloseIndex = null;

  history.forEach((row, index) => {
    if (!isObject(row)) {
      issues.push(issue('invalid-row', 'History row is not an object and cannot be read.', { index }));
      return;
    }

    const ticket = readTicket(row);
    if (ticket === null) {
      issues.push(issue('missing-ticket', 'History row has no ticket; it is included but cannot be deduplicated.', { index }));
    }

    const realizedField = picked(row, ['profit', 'pnl', 'realized_pnl']);
    const realized = realizedField.present ? finite(realizedField.value) : null;
    const floatingField = picked(row, ['floating_pl', 'floating_pnl', 'unrealized_pl', 'unrealized_pnl']);
    const floating = floatingField.present ? finite(floatingField.value) : null;

    if (floatingField.present && floating === null) {
      issues.push(issue('invalid-floating-pnl', 'History row has a non-numeric floating P&L; it is excluded from floating totals.', { index, ticket }));
    }
    if (floating !== null) floatingPnl += floating;

    const closeField = picked(row, ['close_at', 'closed_at', 'closeTime', 'closedAt', 'close_time', 'time']);
    const parsedClose = closeField.present ? parseCloseTime(closeField.value) : null;

    if (floating !== null && parsedClose) {
      floatingByDate.set(parsedClose.date, (floatingByDate.get(parsedClose.date) ?? 0) + floating);
    }

    if (realized === null) {
      if (realizedField.present && !(typeof realizedField.value === 'string' && realizedField.value.trim() === '') && realizedField.value !== null) {
        issues.push(issue('invalid-pnl', 'History row has a non-numeric realized P&L and is not part of the realized curve.', { index, ticket }));
      } else if (floating !== null) {
        issues.push(issue('floating-only', 'History row has floating P&L but no realized P&L; it stays out of the realized curve.', { index, ticket }));
      } else {
        issues.push(issue('missing-pnl', 'History row has no realized P&L and is not part of the realized curve.', { index, ticket }));
      }
      return;
    }

    if (!closeField.present || closeField.value === null || (typeof closeField.value === 'string' && !closeField.value.trim())) {
      issues.push(issue('missing-close-time', 'History row has realized P&L but no close time; it cannot be placed on the curve.', { index, ticket }));
      return;
    }
    if (!parsedClose) {
      issues.push(issue('invalid-close-time', 'History row has an unreadable close time; it cannot be placed on the curve.', { index, ticket, close_at: closeField.value }));
      return;
    }

    if (ticket !== null) {
      const prior = seenTickets.get(ticket);
      if (prior !== undefined) {
        const conflict = prior.realized_pnl !== realized || prior.close_ms !== parsedClose.ms;
        issues.push(issue('duplicate', 'Duplicate ticket was excluded from the realized curve to avoid double-counting.', { index, ticket, first_index: prior.index, conflict }));
        return;
      }
    }

    if (maxCloseMs !== null && parsedClose.ms < maxCloseMs) {
      issues.push(issue('out-of-order', 'History row arrived after a later trade; points are sorted chronologically.', { index, ticket, close_at: closeField.value, later_index: maxCloseIndex }));
    }
    if (maxCloseMs === null || parsedClose.ms > maxCloseMs) {
      maxCloseMs = parsedClose.ms;
      maxCloseIndex = index;
    }

    if (ticket !== null) seenTickets.set(ticket, { index, realized_pnl: realized, close_ms: parsedClose.ms });
    trades.push({
      index,
      ticket,
      close_ms: parsedClose.ms,
      date: parsedClose.date,
      realized_pnl: realized,
      floating_pnl: floating ?? 0,
      magic: readMagic(row),
      comment: readComment(row)
    });
  });

  trades.sort((a, b) => a.close_ms - b.close_ms || a.index - b.index);
  return { trades, floatingByDate, floatingPnl, issues };
}

export function buildEquityCurve({ history, startEquity } = {}) {
  const issues = [];
  let start = finite(startEquity);
  if (start === null) {
    const supplied = startEquity !== undefined && startEquity !== null;
    issues.push(issue(supplied ? 'invalid-start-equity' : 'missing-start-equity', supplied
      ? 'startEquity must be a finite number; the curve starts at 0.'
      : 'startEquity was not supplied; the curve starts at 0.'));
    start = 0;
  }

  const normalized = normalizeHistory(history);
  issues.push(...normalized.issues);

  const byDate = new Map();
  let cumulative = 0;
  let realized = 0;
  for (const trade of normalized.trades) {
    cumulative += trade.realized_pnl;
    realized += trade.realized_pnl;
    let point = byDate.get(trade.date);
    if (!point) {
      point = { date: trade.date, realized_equity: start, cumulative_pnl: 0, daily_pnl: 0, floating_pnl: 0, trades: 0 };
      byDate.set(trade.date, point);
    }
    point.cumulative_pnl = cumulative;
    point.realized_equity = start + cumulative;
    point.daily_pnl += trade.realized_pnl;
    point.trades += 1;
  }

  const points = [...byDate.values()];
  for (const point of points) {
    point.floating_pnl = normalized.floatingByDate.get(point.date) ?? 0;
  }

  return {
    start_equity: start,
    realized_pnl: realized,
    floating_pnl: normalized.floatingPnl,
    ending_equity: start + realized,
    points,
    issues
  };
}

function magicKey(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : null;
  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim();
    return /^-?\d+$/.test(trimmed) ? String(Number(trimmed)) : trimmed;
  }
  return null;
}

function strategyIdentity(value, defaults = {}) {
  const ref = isObject(value.strategy) ? value.strategy : null;
  const id = firstText(
    defaults.strategy_id, value.strategy_id, value.strategyId,
    value.id, ref?.id, ref?.name, value.name,
    typeof value.strategy === 'string' ? value.strategy : null, defaults.strategy
  );
  if (!id) return null;
  const name = firstText(
    value.name, ref?.name, typeof value.strategy === 'string' ? value.strategy : null,
    defaults.strategy, id
  );
  return { id, name };
}

function registryEntry(raw, defaults = {}) {
  if (raw === null || raw === undefined) return null;
  let value = raw;
  if (typeof value === 'string') value = { strategy: value };
  if (!isObject(value)) return null;

  const identity = strategyIdentity(value, defaults);
  if (!identity) return null;

  const variantRaw = firstValue(value.variant, value.variant_key, value.variantKey, value.variant_id, value.variantId, defaults.variant);
  const variant = variantRaw === null ? null : String(variantRaw);
  const match = isObject(value.match) ? value.match : {};
  const magic = magicKey(firstValue(value.magic, value.magic_number, value.magicNumber, value.magic_id, value.magicId, match.magic, defaults.magic));
  const comment = firstText(value.comment, value.commentary, match.comment, defaults.comment);
  if (magic === null && comment === null) return null;
  return { strategy_id: identity.id, strategy: identity.name, variant, magic, comment };
}

function variantDefaults(parent, variantKey) {
  return { strategy_id: parent.strategy_id, strategy: parent.strategy, variant: variantKey };
}

function normalizeRegistry(registry) {
  const entries = [];
  const issues = [];
  const add = (raw, defaults) => {
    const entry = registryEntry(raw, defaults);
    if (entry) {
      entries.push(entry);
    } else if (raw !== null && raw !== undefined) {
      issues.push(issue('invalid-registry-entry', 'Registry entry has no usable strategy identity or magic/comment match and was ignored.'));
    }
  };

  const visit = (node, defaults = {}) => {
    if (Array.isArray(node)) {
      node.forEach((item) => visit(item, defaults));
      return;
    }
    if (!isObject(node)) {
      add(node, defaults);
      return;
    }

    const variants = node.variants;
    const hasVariants = Array.isArray(variants) || isObject(variants);
    if (hasVariants) {
      const identity = strategyIdentity(node, defaults);
      if (!identity) {
        issues.push(issue('invalid-registry-entry', 'Strategy registry entry has no usable identity and its variants were ignored.'));
        return;
      }
      const parentDefaults = { strategy_id: identity.id, strategy: identity.name, variant: defaults.variant };
      if (Array.isArray(variants)) {
        variants.forEach((variant) => {
          const key = isObject(variant) ? firstValue(variant.key, variant.variant, variant.variant_key, variant.variantKey) : null;
          add(variant, variantDefaults(parentDefaults, key));
        });
      } else {
        Object.entries(variants).forEach(([key, variant]) => {
          if (typeof variant === 'number' || (typeof variant === 'string' && /^-?\d+$/.test(variant.trim()))) {
            add({ magic: variant }, variantDefaults(parentDefaults, key));
          } else if (typeof variant === 'string') {
            add({ comment: variant }, variantDefaults(parentDefaults, key));
          } else {
            add(variant, variantDefaults(parentDefaults, key));
          }
        });
      }
      if (node.magic !== undefined || node.comment !== undefined) add(node, parentDefaults);
      return;
    }
    add(node, defaults);
  };

  if (registry === null || registry === undefined) {
    issues.push(issue('missing-registry', 'No strategy registry was supplied; every realized trade is unattributed.'));
    return { entries, issues };
  }
  if (Array.isArray(registry)) {
    visit(registry);
    return { entries, issues };
  }
  if (!isObject(registry)) {
    issues.push(issue('invalid-registry', 'Strategy registry must be an object or array; every realized trade is unattributed.'));
    return { entries, issues };
  }

  if (Array.isArray(registry.strategies)) visit(registry.strategies);
  else if (isObject(registry.strategies)) {
    Object.entries(registry.strategies).forEach(([key, value]) => {
      if (isObject(value)) visit({ ...value, id: value.id ?? key, name: value.name ?? value.strategy ?? key }, { strategy_id: key, strategy: key });
      else visit(value, { strategy_id: key, strategy: key });
    });
  }
  if (Array.isArray(registry.entries)) visit(registry.entries);
  if (Array.isArray(registry.rules)) visit(registry.rules);

  const maps = [
    ['magic', registry.magic], ['magics', registry.magics],
    ['comment', registry.comments], ['comments', registry.comment]
  ];
  for (const [kind, map] of maps) {
    if (!isObject(map)) continue;
    Object.entries(map).forEach(([key, value]) => {
      const defaults = kind === 'magic' || kind === 'magics' ? { magic: key } : { comment: key };
      if (typeof value === 'string') add({ strategy: value }, defaults);
      else add(value, defaults);
    });
  }

  const reserved = new Set(['strategies', 'entries', 'rules', 'magic', 'magics', 'comment', 'comments']);
  Object.entries(registry).forEach(([key, value]) => {
    if (reserved.has(key)) return;
    const isMagic = /^-?\d+$/.test(key);
    if (isObject(value) && (Array.isArray(value.variants) || isObject(value.variants))) {
      visit({ ...value, id: value.id ?? key, name: value.name ?? value.strategy ?? key }, { strategy_id: key, strategy: key });
    } else if (typeof value === 'string') {
      add({ strategy: value, ...(isMagic ? { magic: key } : { comment: key }) });
    } else {
      add(value, isMagic ? { magic: key } : { comment: key });
    }
  });

  return { entries, issues };
}

function matchTrade(trade, magicIndex, commentIndex) {
  if (trade.magic !== null) {
    const byMagic = magicIndex.get(trade.magic);
    if (byMagic) return byMagic;
  }
  if (trade.comment !== null) {
    const byComment = commentIndex.get(trade.comment.toLowerCase());
    if (byComment) return byComment;
  }
  return null;
}

export function attributeByStrategy({ history, registry } = {}) {
  const normalized = normalizeHistory(history);
  const declared = normalizeRegistry(registry);
  const issues = [...normalized.issues, ...declared.issues];
  const magicIndex = new Map();
  const commentIndex = new Map();

  for (const entry of declared.entries) {
    if (entry.magic !== null) {
      if (magicIndex.has(entry.magic)) {
        issues.push(issue('duplicate-registry-magic', 'Two registry entries claim the same magic; the first entry wins.', { magic: entry.magic }));
      } else {
        magicIndex.set(entry.magic, entry);
      }
    }
    if (entry.comment !== null) {
      const key = entry.comment.toLowerCase();
      if (commentIndex.has(key)) {
        issues.push(issue('duplicate-registry-comment', 'Two registry entries claim the same comment; the first entry wins.', { comment: entry.comment }));
      } else {
        commentIndex.set(key, entry);
      }
    }
  }

  const groups = new Map();
  const unattributed = { key: UNATTRIBUTED, strategy_id: null, strategy: UNATTRIBUTED, variant: null, realized_pnl: 0, trades: 0 };
  let total = 0;

  for (const trade of normalized.trades) {
    total += trade.realized_pnl;
    const entry = matchTrade(trade, magicIndex, commentIndex);
    if (!entry) {
      unattributed.realized_pnl += trade.realized_pnl;
      unattributed.trades += 1;
      issues.push(issue('unattributed', 'No registry match for this trade; its realized P&L is in the unattributed bucket.', {
        index: trade.index, ticket: trade.ticket, magic: trade.magic, comment: trade.comment
      }));
      continue;
    }

    const variant = entry.variant;
    const key = entry.strategy_id + '::' + (variant === null ? 'default' : variant);
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = { key, strategy_id: entry.strategy_id, strategy: entry.strategy, variant, realized_pnl: 0, trades: 0 };
      groups.set(key, bucket);
    }
    bucket.realized_pnl += trade.realized_pnl;
    bucket.trades += 1;
  }

  const buckets = [...groups.values()];
  if (unattributed.trades > 0) buckets.push(unattributed);
  return { total_pnl: total, buckets, unattributed, issues };
}

function curveTotal(curve) {
  if (!isObject(curve)) return null;
  const direct = finite(curve.realized_pnl ?? curve.total_pnl ?? curve.cumulative_pnl);
  if (direct !== null) return direct;
  const start = finite(curve.start_equity ?? curve.startEquity);
  const end = finite(curve.ending_equity ?? curve.endingEquity ?? curve.realized_equity);
  if (start !== null && end !== null) return end - start;
  if (Array.isArray(curve.points) && curve.points.length) {
    return finite(curve.points[curve.points.length - 1].cumulative_pnl);
  }
  return null;
}

function attributionTotal(attribution) {
  if (!isObject(attribution)) return null;
  if (!Array.isArray(attribution.buckets)) return finite(attribution.total_pnl ?? attribution.realized_pnl);

  let total = 0;
  let hasUnattributed = false;
  for (const bucket of attribution.buckets) {
    if (!isObject(bucket)) continue;
    total += finite(bucket.realized_pnl ?? bucket.pnl ?? bucket.total_pnl) ?? 0;
    if (bucket.strategy === UNATTRIBUTED || bucket.key === UNATTRIBUTED) hasUnattributed = true;
  }
  if (!hasUnattributed && isObject(attribution.unattributed)) {
    total += finite(attribution.unattributed.realized_pnl ?? attribution.unattributed.pnl) ?? 0;
  }
  return total;
}

export function reconcile({ curve, attribution } = {}) {
  const expected = curveTotal(curve);
  const actual = attributionTotal(attribution);
  const tolerance = expected === null || actual === null ? 0 : Math.max(1e-9, Math.abs(expected) * Number.EPSILON * 8, Math.abs(actual) * Number.EPSILON * 8);
  const ok = expected !== null && actual !== null && Math.abs(expected - actual) <= tolerance;
  return { ok, expected, actual };
}
