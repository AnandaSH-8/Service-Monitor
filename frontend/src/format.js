export const services = {
  'auth-api': ['shield', '#4e66ab', '#edf1fc'],
  'payments-api': ['card', '#398269', '#e8f5ed'],
  search: ['search', '#8053be', '#f2eafa'],
  notifications: ['bell', '#ac681d', '#fff1de'],
  reports: ['chart', '#476da8', '#eaf1fd'],
  'media-resize': ['image', '#a34f7a', '#faeaf1'],
  'web-gateway': ['globe', '#3e8092', '#e8f4f6'],
  ledger: ['book', '#77714b', '#f4f2e6'],
};
export const metricInfo = {
  requests: ['Total requests', 'traffic', '#6d4ed5', '#efebfc'],
  rate: ['Error rate', 'pulse', '#bb632e', '#fff0e4'],
  cost: ['Total cost', 'cost', '#328366', '#e5f4eb'],
};
export const format = new Intl.NumberFormat('en-US');
export const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
export const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const pct = (n) => (n == null ? '—' : n.toFixed(2) + '%');
export const dateLabel = (s, year = false) =>
  new Date(s + 'T00:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(year ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  });
export const label = (service) => (service === 'unresolved' ? 'Unresolved identity' : service);
