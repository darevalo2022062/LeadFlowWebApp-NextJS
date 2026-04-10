import { cn } from '@/lib/utils';

interface KPICardsProps {
  leadsThisMonth: number;
  vsLastMonth: number | null;
  soldThisMonth: number;
  conversionRate: number;
}

export default function KPICards({
  leadsThisMonth,
  vsLastMonth,
  soldThisMonth,
  conversionRate,
}: KPICardsProps) {
  const kpis = [
    {
      label: 'Leads del mes',
      value: leadsThisMonth.toString(),
      sub:
        vsLastMonth !== null
          ? vsLastMonth >= 0
            ? `+${vsLastMonth}% vs mes anterior`
            : `${vsLastMonth}% vs mes anterior`
          : 'Primer mes',
      subColor:
        vsLastMonth === null
          ? 'text-gray-500'
          : vsLastMonth >= 0
          ? 'text-green-400'
          : 'text-red-400',
    },
    {
      label: 'Vendidos',
      value: soldThisMonth.toString(),
      sub: 'Este mes',
      subColor: 'text-gray-500',
    },
    {
      label: 'Tasa de conversión',
      value: `${conversionRate}%`,
      sub: conversionRate >= 30 ? 'Excelente' : conversionRate >= 15 ? 'Buena' : 'Hay oportunidad',
      subColor:
        conversionRate >= 30
          ? 'text-green-400'
          : conversionRate >= 15
          ? 'text-yellow-400'
          : 'text-orange-400',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {kpis.map((kpi) => (
        <div
          key={kpi.label}
          className="bg-gray-900 border border-gray-800 rounded-xl p-5"
        >
          <p className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-2">
            {kpi.label}
          </p>
          <p className="text-white text-3xl font-bold mb-1">{kpi.value}</p>
          <p className={cn('text-xs', kpi.subColor)}>{kpi.sub}</p>
        </div>
      ))}
    </div>
  );
}
