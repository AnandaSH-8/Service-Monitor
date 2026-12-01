import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareUsage } from '../backend/usage.js';
import { daily, totals, weeklyChanges } from '../frontend/src/metrics.js';
import { createApp } from '../backend/server.js';
import { once } from 'node:events';

const raw = JSON.parse(readFileSync(new URL('../service-usage.json', import.meta.url)));
const data = prepareUsage(raw);

test('removes the exact duplicate without overwriting the conflicting service identity', () => {
  assert.equal(data.duplicateCount, 1);
  assert.equal(data.rows.length, 240);
  const oct19 = data.rows.filter((r) => r.date === '2026-10-19');
  assert.equal(oct19.find((r) => r.service === 'payments-api').requests, 95398);
  assert.equal(oct19.find((r) => r.service === 'unresolved').source_service, 'Payments-API');
  assert.equal(raw.filter((r) => r.service === 'Payments-API').length, 1);
});

test('keeps missing latency, negative costs, and weighted totals', () => {
  assert.equal(data.rows.filter((r) => r.p95_ms === null).length, 2);
  assert.equal(data.rows.find((r) => r.cost_usd < 0).cost_usd, -130.28);
  const result = totals(data.rows);
  assert.equal(result.requests, 44817354);
  assert.equal(result.errors, 168255);
  assert.equal(result.rate, (100 * 168255) / 44817354);
  assert.equal(result.cost, 16860.28);
  assert.equal(totals([]).rate, null);
});

test('averages observed latency only and weights error rates by request volume', () => {
  const a = { requests: 1, errors: 1, p95_ms: null, cost_usd: -130.28 };
  const b = { requests: 99, errors: 0, p95_ms: 120, cost_usd: 5 };
  assert.equal(totals([a, b]).averageDailyP95, 120);
  assert.equal(totals([a]).averageDailyP95, null);
  assert.equal(totals([a]).cost, null);
  assert.equal(totals([a, b]).rate, 1);
  assert.equal(totals([{ ...a, requests: 0, errors: 0 }]).rate, null);
});

test('rejects invalid dates, missing traffic and impossible counts', () => {
  const sample = raw[0];
  const result = prepareUsage([
    { ...sample, date: '2026-02-30' },
    { ...sample, requests: null },
    { ...sample, errors: sample.requests + 1 },
    { ...sample, requests: 0, errors: 0 },
  ]);
  assert.equal(result.rows.length, 1);
  assert.equal(result.issues.filter((i) => i.kind === 'invalid-row').length, 3);
  assert.ok(result.issues.some((i) => i.kind === 'zero-requests'));
});

test('missing service days appear as gaps and do not qualify for weekly comparisons', () => {
  const gateway = data.rows.filter((r) => r.service === 'web-gateway');
  const days = daily(gateway, '2026-10-18', '2026-10-20');
  assert.equal(days.length, 3);
  assert.equal(days[1].requests, null);
  const changes = weeklyChanges(data.rows, data.end);
  assert.ok(!changes.some((c) => c.service === 'web-gateway' || c.service === 'unresolved'));
  assert.equal(changes[0].service, 'search');
  assert.equal(changes[0].before.rate.toFixed(2), '0.84');
  assert.equal(changes[0].now.rate.toFixed(2), '2.70');
  assert.deepEqual(
    weeklyChanges(
      data.rows.filter((r) => r.date >= '2026-10-24'),
      data.end,
    ),
    [],
  );
});

test('Express serves the cleaned dataset and rejects unsupported routes', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(origin + '/api/usage');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await response.json(), data);
  assert.equal((await fetch(origin + '/api/usage', { method: 'POST' })).status, 405);
  assert.equal((await fetch(origin + '/service-usage.json')).status, 404);
});
