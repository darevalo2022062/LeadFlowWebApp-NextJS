'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface DayData {
  day: number;   // día del mes (1–31)
  leads: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: number;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-stone-500 dark:text-stone-400 mb-0.5">Día {label}</p>
      <p className="text-stone-900 dark:text-white font-semibold">{payload[0].value} leads</p>
    </div>
  );
}

export default function DailyLeadsChart({ data }: { data: DayData[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-32">
        <p className="text-stone-400 dark:text-stone-500 text-sm">Sin datos para este mes todavía</p>
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.leads), 1);

  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
        <XAxis
          dataKey="day"
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-stone-400 dark:text-stone-500"
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-stone-400 dark:text-stone-500"
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(232,64,28,0.06)' }} />
        <Bar dataKey="leads" radius={[3, 3, 0, 0]} maxBarSize={28}>
          {data.map((entry, i) => (
            <Cell
              key={i}
              fill={
                entry.leads === max
                  ? '#E8401C'
                  : entry.leads > max * 0.5
                  ? '#E8401C99'
                  : '#E8401C44'
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
