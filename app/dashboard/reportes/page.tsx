import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import type { MonthlyReport } from '@/lib/supabase/types';

function monthLabel(month: string): string {
  // month is YYYY-MM-01
  return new Date(month + 'T12:00:00').toLocaleDateString('es-GT', {
    month: 'long',
    year: 'numeric',
  });
}

function ReportCard({ report }: { report: MonthlyReport }) {
  const convRate = report.kpi_conversion_rate != null
    ? `${report.kpi_conversion_rate.toFixed(1)}%`
    : null;

  return (
    <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wide mb-1">
            Reporte mensual
          </p>
          <h3 className="text-stone-900 dark:text-white font-semibold text-base capitalize">
            {monthLabel(report.month)}
          </h3>
        </div>
        {report.published_at && (
          <span className="text-xs text-stone-400 dark:text-stone-500 mt-1 flex-shrink-0">
            Publicado{' '}
            {new Date(report.published_at).toLocaleDateString('es-GT', {
              day: 'numeric',
              month: 'short',
            })}
          </span>
        )}
      </div>

      {/* KPIs */}
      {(report.kpi_leads_total != null || report.kpi_leads_sold != null || convRate) && (
        <div className="grid grid-cols-3 gap-3">
          {report.kpi_leads_total != null && (
            <div className="bg-stone-50 dark:bg-stone-800/50 rounded-lg px-3 py-2.5 text-center">
              <p className="text-stone-900 dark:text-white font-bold text-xl">{report.kpi_leads_total}</p>
              <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Leads</p>
            </div>
          )}
          {report.kpi_leads_sold != null && (
            <div className="bg-stone-50 dark:bg-stone-800/50 rounded-lg px-3 py-2.5 text-center">
              <p className="text-green-600 dark:text-green-400 font-bold text-xl">{report.kpi_leads_sold}</p>
              <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Vendidos</p>
            </div>
          )}
          {convRate && (
            <div className="bg-brand/5 border border-brand/20 rounded-lg px-3 py-2.5 text-center">
              <p className="text-brand font-bold text-xl">{convRate}</p>
              <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Conversión</p>
            </div>
          )}
        </div>
      )}

      {/* Resumen ejecutivo */}
      {report.executive_summary && (
        <div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mb-1.5">Resumen</p>
          <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed">
            {report.executive_summary}
          </p>
        </div>
      )}

      {/* Próximos pasos */}
      {report.whats_next && report.whats_next.length > 0 && (
        <div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-medium mb-1.5">Próximos pasos</p>
          <ul className="space-y-1">
            {report.whats_next.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-stone-700 dark:text-stone-300">
                <span className="w-1.5 h-1.5 rounded-full bg-brand flex-shrink-0 mt-1.5" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Nota del media buyer */}
      {report.david_notes && (
        <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30 rounded-lg px-3.5 py-3">
          <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-1">Nota de tu media buyer</p>
          <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed">{report.david_notes}</p>
        </div>
      )}
    </div>
  );
}

export default async function ReportesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  const { data: reports } = await supabase
    .from('monthly_reports')
    .select('*')
    .eq('client_id', client.id)
    .eq('published', true)
    .order('month', { ascending: false });

  const publishedReports = (reports as MonthlyReport[] | null) ?? [];

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Reportes mensuales</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          Historial de resultados y análisis de tu media buyer
        </p>
      </div>

      {publishedReports.length === 0 ? (
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-16 text-center">
          <div className="w-12 h-12 bg-stone-100 dark:bg-stone-800 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-stone-900 dark:text-white font-medium text-sm mb-1">Sin reportes aún</p>
          <p className="text-stone-400 dark:text-stone-500 text-xs">
            Tu primer reporte mensual aparecerá aquí al finalizar el mes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {publishedReports.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}
