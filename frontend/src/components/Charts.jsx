import { Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const INK = '#56627a';
const GRID = '#e4ddcf';
const SURFACE = '#fbf8f2';
export const SERIES = { blue: '#2f6ba8', rust: '#b86a4b' };
const tick = { fill: INK, fontSize: 14 };
const tooltip = {
  contentStyle: { background: '#1f2e49', border: 0, borderRadius: 0, color: '#fff', padding: '8px 12px' }, itemStyle: { color: '#fff' }, labelStyle: { color: '#fff' },
};

/** A titled chart with the same numbers available as a table. */
export function ChartFrame({ title, summary, columns, rows, empty, children }) {
  return (
    <section className="chart">
      <h2>{title}</h2>
      {summary && <p className="chart-summary">{summary}</p>}
      {empty ? <p className="chart-empty">{empty}</p> : (
        <>
          {children}
          <details><summary>View as table</summary>
            <table><thead><tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={columns[i]}>{cell}</td>)}</tr>)}</tbody></table>
          </details>
        </>
      )}
    </section>
  );
}

/** Horizontal bars. `series` holds one entry, or two for a stacked bar. */
export function Bars({ data, labelKey, series, format = (v) => v, labelWidth = 150 }) {
  const stacked = series.length > 1;
  return (
    <ResponsiveContainer width="100%" height={data.length * 40 + (stacked ? 64 : 30)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }} barSize={18}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey={labelKey} width={labelWidth} tick={tick} axisLine={{ stroke: GRID }} tickLine={false} interval={0} />
        <Tooltip {...tooltip} cursor={{ fill: 'rgb(31 46 73 / .06)' }} formatter={(value, name) => [format(value), name]} />
        {stacked && <Legend verticalAlign="top" align="left" height={34} iconType="square" itemSorter={null} formatter={(name) => <span style={{ color: INK }}>{name}</span>} />}
        {series.map((s, i) => (
          <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} stackId="all" stroke={SURFACE} strokeWidth={stacked ? 2 : 0} radius={i === series.length - 1 ? [0, 4, 4, 0] : 0} isAnimationActive={false}>
            {!stacked && <LabelList dataKey={s.key} position="right" formatter={format} fill="#1f2e49" fontSize={14} />}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

const shortDay = (day) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export function DailyLine({ data }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -20 }}>
        <CartesianGrid vertical={false} stroke={GRID} />
        <XAxis dataKey="day" tickFormatter={shortDay} tick={tick} axisLine={{ stroke: GRID }} tickLine={false} minTickGap={36} />
        <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
        <Tooltip {...tooltip} labelFormatter={shortDay} />
        <Line dataKey="count" name="Complaints" stroke={SERIES.blue} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
