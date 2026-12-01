import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compact, dateLabel, format, metricInfo, pct, usd } from '../format.js';

export function Sparkline({ points, metric, color }) {
  return (
    <div className="spark" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart
          data={points}
          accessibilityLayer={false}
          margin={{ top: 3, bottom: 3, left: 2, right: 2 }}
        >
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Line
            dataKey={metric}
            stroke={color}
            strokeWidth={1.65}
            dot={points.filter((p) => p[metric] != null).length === 1}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Trend({ points, metric, setMetric, subtitle }) {
  const [title, , color] = metricInfo[metric];
  const ticks = (value) => {
    if (metric === 'rate') return Number(value.toFixed(3)) + '%';
    return (metric === 'cost' ? '$' : '') + compact.format(value);
  };
  function tooltipValue(value) {
    if (metric === 'rate') return pct(value);
    return metric === 'cost' ? usd.format(value) : format.format(value);
  }
  return (
    <section className="panel trend min-w-0">
      <div className="panel-heading">
        <div>
          <h2>Usage trend</h2>
          <p>{subtitle}</p>
        </div>
        <label className="metric-select">
          <span className="sr">Trend metric</span>
          <select value={metric} onChange={(event) => setMetric(event.target.value)}>
            <option value="requests">Requests</option>
            <option value="rate">Error rate</option>
            <option value="cost">Total cost</option>
          </select>
        </label>
      </div>
      <div className="mt-5 h-44 min-w-0">
        {points.some((p) => p[metric] != null) ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart
              data={points}
              margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              title={title + ' by day'}
            >
              <defs>
                <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#e0e3ec" strokeDasharray="3 4" />
              <XAxis
                dataKey="date"
                tickFormatter={(date) => dateLabel(date)}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                minTickGap={28}
                tickMargin={9}
              />
              <YAxis
                width={46}
                tickFormatter={ticks}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                domain={([min, max]) => [Math.min(0, min), Math.max(0, max)]}
              />
              <Tooltip
                labelFormatter={(date) => dateLabel(date, true)}
                formatter={(value) => [tooltipValue(value), title]}
              />
              <Area
                dataKey={metric}
                stroke={color}
                fill="url(#trend-fill)"
                strokeWidth={2.4}
                dot={{ r: 2, fill: color }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-slate-600">No observations in this period.</p>
        )}
      </div>
    </section>
  );
}
