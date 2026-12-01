export function offset(date, days) {
  const time = new Date(date + 'T00:00:00Z');
  time.setUTCDate(time.getUTCDate() + days);
  return time.toISOString().slice(0, 10);
}

export function totals(rows) {
  let requests = 0,
    errors = 0,
    cents = 0;
  let costs = 0,
    latencyTotal = 0,
    latencies = 0;
  for (const row of rows) {
    requests += row.requests;
    errors += row.errors;
    if (Number.isFinite(row.cost_usd) && row.cost_usd >= 0) {
      cents += Math.round(row.cost_usd * 100);
      costs++;
    }
    if (Number.isFinite(row.p95_ms) && row.p95_ms >= 0) {
      latencyTotal += row.p95_ms;
      latencies++;
    }
  }
  return {
    requests,
    errors,
    rate: requests ? (100 * errors) / requests : null,
    cost: costs ? cents / 100 : null,
    averageDailyP95: latencies ? latencyTotal / latencies : null,
  };
}

export function daily(rows, from, to) {
  const groups = groupBy(rows, 'date');
  const points = [];
  for (let date = from; date <= to; date = offset(date, 1)) {
    const records = groups.get(date);
    points.push({
      date,
      ...(records ? totals(records) : { requests: null, errors: null, rate: null, cost: null }),
    });
  }
  return points;
}

export function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key], []);
    groups.get(row[key]).push(row);
  }
  return groups;
}

// Rank comparable services by percentage-point change across two complete weeks.
export function weeklyChanges(rows, end) {
  const recent = offset(end, -6),
    prior = offset(end, -13);
  const changes = [];
  for (const [service, records] of groupBy(rows, 'service')) {
    if (service === 'unresolved') continue;
    const current = records.filter((r) => r.date >= recent && r.date <= end);
    const previous = records.filter((r) => r.date >= prior && r.date < recent);
    if ([current, previous].some((week) => new Set(week.map((r) => r.date)).size !== 7)) continue;
    const now = totals(current),
      before = totals(previous);
    if (now.rate === null || before.rate === null) continue;
    changes.push({ service, now, before, delta: now.rate - before.rate });
  }
  return changes.sort((a, b) => b.delta - a.delta);
}
