import { daily, groupBy, totals } from '../metrics.js';
import { format, label, pct, services, usd } from '../format.js';
import { Sparkline } from './Charts.jsx';
import { Icon } from './Icon.jsx';

export default function ServiceTable({ rows, from, to, search, setSearch, inspect, watchService }) {
  const servicesByRate = [...groupBy(rows, 'service')]
    .map(([service, records]) => ({
      service,
      records,
      ...totals(records),
    }))
    .sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1));
  const matching = servicesByRate.filter((row) =>
    label(row.service).toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <section className="panel breakdown" id="services">
      <div className="panel-heading">
        <div>
          <h2>Service breakdown</h2>
          <p>Ranked by error rate over the selected period.</p>
        </div>
        <label className="search">
          <i>
            <Icon name="search" />
          </i>
          <input
            type="search"
            aria-label="Search services"
            placeholder="Search services…"
            value={search}
            onInput={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {[
                'Service',
                'Requests',
                'Errors',
                'Error rate',
                'Total cost',
                'Average daily p95 latency',
                'Daily error rate',
              ].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matching.map((row) => {
              const [symbol, color, tint] = services[row.service] ?? ['flag', '#775c3e', '#f3ede6'];
              return (
                <tr key={row.service}>
                  <td>
                    <button className="service-link" onClick={() => inspect(row.service)}>
                      <i className="symbol" style={{ '--color': color, '--tint': tint }}>
                        <Icon name={symbol} />
                      </i>
                      {label(row.service)}
                    </button>
                  </td>
                  <td>{format.format(row.requests)}</td>
                  <td>{format.format(row.errors)}</td>
                  <td>
                    <span className={'rate ' + (watchService === row.service ? 'watch-rate' : '')}>
                      {pct(row.rate)}
                    </span>
                  </td>
                  <td>{row.cost === null ? 'N/A' : usd.format(row.cost)}</td>
                  <td>
                    {row.averageDailyP95 === null
                      ? 'N/A'
                      : format.format(Math.round(row.averageDailyP95)) + ' ms'}
                  </td>
                  <td>
                    <Sparkline points={daily(row.records, from, to)} metric="rate" color={color} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!matching.length && (
        <p className="p-5 text-sm text-slate-600">
          {rows.length ? 'No services match your search.' : 'No observations in this period.'}
        </p>
      )}
    </section>
  );
}
