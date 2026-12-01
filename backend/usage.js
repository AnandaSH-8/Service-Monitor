// Keep the source rows intact. Only an exact match across all source fields is a duplicate.
export function prepareUsage(input) {
  const seen = new Set();
  const rows = [];
  const issues = [];
  let duplicateCount = 0;
  for (const [index, record] of input.entries()) {
    const fields = ['date', 'service', 'region', 'requests', 'errors'];
    const missing = fields.filter((field) => record?.[field] == null);
    const day = new Date(record?.date + 'T00:00:00Z');
    if (
      missing.length ||
      !/^\d{4}-\d{2}-\d{2}$/.test(record.date) ||
      !Number.isFinite(day.getTime()) ||
      day.toISOString().slice(0, 10) !== record.date ||
      ![record.service, record.region].every((value) => typeof value === 'string' && value.trim()) ||
      ![record.requests, record.errors].every((value) => Number.isSafeInteger(value) && value >= 0) ||
      record.errors > record.requests
    ) {
      issues.push({ kind: 'invalid-row', sourceRow: index + 1, missing });
      continue;
    }
    const signature = JSON.stringify(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));
    if (seen.has(signature)) {
      duplicateCount++;
      continue;
    }
    seen.add(signature);
    rows.push({ ...record });
  }

  const identities = new Map();
  for (const row of rows) {
    const key = JSON.stringify([row.date, row.region, row.service.toLowerCase()]);
    const names = identities.get(key) ?? new Set();
    names.add(row.service);
    identities.set(key, names);
  }
  for (const row of rows) {
    const source = row.service;
    const canonical = source.toLowerCase();
    const key = JSON.stringify([row.date, row.region, canonical]);
    if (source !== canonical && identities.get(key).has(canonical)) {
      row.source_service = source;
      row.service = 'unresolved';
      issues.push({ kind: 'identity', date: row.date, source });
    } else {
      row.service = canonical;
    }
    if (row.requests === 0) issues.push({ kind: 'zero-requests', date: row.date, service: row.service });
    if (!Number.isFinite(row.p95_ms) || row.p95_ms < 0) row.p95_ms = null;
    if (!Number.isFinite(row.cost_usd)) {
      issues.push({ kind: 'cost', date: row.date, service: row.service });
      row.cost_usd = null;
    }
    if (row.p95_ms === null) issues.push({ kind: 'latency', date: row.date, service: row.service });
    if (row.cost_usd < 0)
      issues.push({ kind: 'cost', date: row.date, service: row.service, value: row.cost_usd });
  }
  const dates = rows.map((row) => row.date).sort();
  return { rows, sourceCount: input.length, duplicateCount, issues, start: dates[0], end: dates.at(-1) };
}
