// Keep the source rows intact. Only an exact match across all source fields is a duplicate.
export function prepareUsage(input) {
  const seen = new Set();
  const rows = [];
  let duplicateCount = 0;
  for (const record of input) {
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
  const issues = [];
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
    if (row.p95_ms === null) issues.push({ kind: 'latency', date: row.date, service: row.service });
    if (row.cost_usd < 0)
      issues.push({ kind: 'cost', date: row.date, service: row.service, value: row.cost_usd });
  }
  const dates = rows.map((row) => row.date).sort();
  return { rows, duplicateCount, issues, start: dates[0], end: dates.at(-1) };
}
