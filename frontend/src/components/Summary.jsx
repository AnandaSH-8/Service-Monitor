import { compact, dateLabel, format, metricInfo, pct, usd } from '../format.js';
import { offset } from '../metrics.js';
import { Icon } from './Icon.jsx';
import { Sparkline } from './Charts.jsx';

export function Summary({ summary, points, hasRows }) {
  const values = {
    requests: compact.format(summary.requests),
    rate: pct(summary.rate),
    cost: summary.cost === null ? 'N/A' : usd.format(summary.cost),
  };
  const details = {
    requests: points.filter((p) => p.requests !== null).length + ' days with data',
    rate: format.format(summary.errors) + ' total errors',
    cost: 'USD · excludes flagged costs',
  };
  return (
    <section className="kpis grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Period totals">
      {Object.entries(metricInfo).map(([metric, [title, symbol, color, tint]]) => (
        <article className="kpi" key={metric} style={{ '--color': color, '--tint': tint }}>
          <h2 className="kpi-heading">
            <i className="chip">
              <Icon name={symbol} />
            </i>
            {title}
          </h2>
          <strong className="kpi-number">{hasRows ? values[metric] : '—'}</strong>
          <span className="kpi-detail">{hasRows ? details[metric] : 'No observations'}</span>
          <Sparkline points={points} metric={metric} color={color} />
        </article>
      ))}
    </section>
  );
}

export function Insight({ change, service, end, inspect }) {
  return (
    <section className="insight">
      <div className="insight-kicker">
        <i>
          <Icon name="pulse" />
        </i>
        Reliability watch
      </div>
      <div>
        {change?.delta > 0 ? (
          <>
            <h3>{change.service} error rate rose</h3>
            <p>
              From <strong>{pct(change.before.rate)}</strong> to <strong>{pct(change.now.rate)}</strong>{' '}
              across {compact.format(change.now.requests)} requests in the latest week.
            </p>
            <p className="period">
              {dateLabel(offset(end, -6))} – {dateLabel(end)} vs. prior 7 days
            </p>
            {!service && (
              <button onClick={() => inspect(change.service)}>Inspect {change.service}</button>
            )}
          </>
        ) : (
          <>
            <h3>{change ? 'No rising error rate' : 'Comparison unavailable'}</h3>
            <p>
              {change
                ? 'No comparable service recorded a higher error rate in the latest week.'
                : 'Select two complete weeks with daily observations to compare error rates.'}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
