import { useState } from 'react';
import { daily, offset, totals, weeklyChanges } from './metrics.js';
import { dateLabel, label } from './format.js';
import { Trend } from './components/Charts.jsx';
import DataNotes from './components/DataNotes.jsx';
import { Icon } from './components/Icon.jsx';
import { Insight, Summary } from './components/Summary.jsx';
import ServiceTable from './components/ServiceTable.jsx';

export default function Dashboard({ data }) {
  const [service, setService] = useState('');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('all');
  const [customStart, setCustomStart] = useState(data.start);
  const [customEnd, setCustomEnd] = useState(data.end);
  const [metric, setMetric] = useState('requests');
  const [section, setSection] = useState('overview');
  const services = [...new Set(data.rows.map((row) => row.service))].sort();
  const from =
    period === 'custom'
      ? customStart
      : period === 'all'
        ? data.start
        : offset(data.end, 1 - Number(period));
  const to = period === 'custom' ? customEnd : data.end;
  const valid = from && to && from >= data.start && to <= data.end && from <= to;
  const rows = valid
    ? data.rows.filter(
        (row) => row.date >= from && row.date <= to && (!service || row.service === service),
      )
    : [];
  const points = valid ? daily(rows, from, to) : [];
  const change = valid ? weeklyChanges(rows, to)[0] : null;

  function chooseService(value) {
    setService(value);
    setSearch('');
  }
  function inspect(value) {
    chooseService(value);
    setMetric('rate');
    setSection('overview');
    window.location.hash = 'overview';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  return (
    <>
      <header id="overview">
        <div className="bar">
          <a className="brand" href="#overview" onClick={() => setSection('overview')}>
            <img src="/mark.svg" alt="" width="31" height="31" />
            Service Monitor
          </a>
          <nav aria-label="Primary">
            {['overview', 'services'].map((item) => (
              <a
                key={item}
                href={'#' + item}
                className={section === item ? 'active' : ''}
                onClick={() => setSection(item)}
              >
                {item === 'overview' ? 'Overview' : 'Services'}
              </a>
            ))}
          </nav>
          <DataNotes data={data} />
        </div>
      </header>
      <main>
        <div className="heading">
          <div>
            <h1>Operations overview</h1>
            <p className="subtitle">Traffic, reliability, and spend across your services.</p>
          </div>
          <div className="filters">
            <label>
              <i>
                <Icon name="layers" />
              </i>
              <select
                aria-label="Filter by service"
                value={service}
                onChange={(e) => chooseService(e.target.value)}
              >
                <option value="">All services</option>
                {services.map((s) => (
                  <option key={s} value={s}>
                    {label(s)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <i>
                <Icon name="calendar" />
              </i>
              <select aria-label="Date range" value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="all">Full dataset</option>
                <option value="7">Last 7 days</option>
                <option value="14">Last 14 days</option>
                <option value="custom">Custom dates</option>
              </select>
            </label>
          </div>
        </div>
        {period === 'custom' && (
          <div id="custom">
            <label>
              From{' '}
              <input
                type="date"
                min={data.start}
                max={data.end}
                value={customStart}
                onInput={(e) => setCustomStart(e.target.value)}
              />
            </label>
            <label>
              Through{' '}
              <input
                type="date"
                min={data.start}
                max={data.end}
                value={customEnd}
                onInput={(e) => setCustomEnd(e.target.value)}
              />
            </label>
            {!valid && (
              <span id="range-error" role="status">
                Choose a valid range within the dataset.
              </span>
            )}
          </div>
        )}
        {valid && (
          <>
            <Summary summary={totals(rows)} points={points} hasRows={rows.length > 0} />
            <div className="analysis">
              <Trend
                points={points}
                metric={metric}
                setMetric={setMetric}
                subtitle={
                  dateLabel(from) +
                  ' – ' +
                  dateLabel(to, true) +
                  ' · ' +
                  (service ? label(service) : 'All services')
                }
              />
              <Insight change={change} service={service} end={to} inspect={inspect} />
            </div>
            <ServiceTable
              rows={rows}
              from={from}
              to={to}
              search={search}
              setSearch={setSearch}
              inspect={inspect}
              watchService={change?.delta > 0 ? change.service : null}
            />
          </>
        )}
        <footer>
          <span>
            <i>
              <Icon name="database" />
            </i>
            service-usage.json
          </span>
          <span>
            {dateLabel(data.start)} – {dateLabel(data.end, true)} · {data.rows.length} distinct records
          </span>
        </footer>
      </main>
    </>
  );
}
