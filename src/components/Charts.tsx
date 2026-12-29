'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Point } from '../types';

/** Single-series bar chart with a text table as the accessible alternative. */
export function BarCard({
  title,
  data,
  format = String,
}: {
  title: string;
  data: Point[];
  format?: (value: number) => string;
}) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {data.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">No data yet</p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="#e4ede2" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={11}
                width={52}
                allowDecimals={false}
              />
              <Tooltip
                formatter={(value) => [format(Number(value)), title]}
                cursor={{ fill: '#d5e5d155' }}
              />
              <Bar
                dataKey="value"
                fill="#137000"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
          <details className="mt-2 text-xs text-muted">
            <summary>View as table</summary>
            <table className="mt-2 w-full">
              <tbody>
                {data.map((point) => (
                  <tr key={point.label}>
                    <th className="text-left font-normal">{point.label}</th>
                    <td className="text-right">{format(point.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
