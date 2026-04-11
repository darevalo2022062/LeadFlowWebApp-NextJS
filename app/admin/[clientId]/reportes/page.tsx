import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { MonthlyReport } from '@/lib/supabase/types';
import ReportesAdmin from './ReportesAdmin';

export default async function AdminReportesPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', user.id)
    .single();

  if (!agency) redirect('/admin');

  const { data: client } = await supabase
    .from('clients')
    .select('id, business_name')
    .eq('id', clientId)
    .eq('agency_id', agency.id)
    .single();

  if (!client) redirect('/admin');

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // Cargar reportes + KPIs del mes actual en paralelo
  const [reportsResult, leadsThisMonth, soldThisMonth] = await Promise.all([
    supabase
      .from('monthly_reports')
      .select('*')
      .eq('client_id', clientId)
      .order('month', { ascending: false }),

    supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('client_id', clientId)
      .gte('received_at', startOfMonth),

    supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('client_id', clientId)
      .eq('status', 'sold')
      .gte('received_at', startOfMonth),
  ]);

  const reports = (reportsResult.data as MonthlyReport[] | null) ?? [];
  const total = leadsThisMonth.count ?? 0;
  const sold = soldThisMonth.count ?? 0;
  const rate = total > 0 ? Math.round((sold / total) * 1000) / 10 : 0;

  const autoKpis = total > 0 ? { leads: total, sold, rate } : null;

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/admin" className="text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors">
          Admin
        </Link>
        <span className="text-stone-300 dark:text-stone-700">/</span>
        <Link
          href={`/admin/${clientId}`}
          className="text-stone-500 hover:text-stone-900 dark:hover:text-white transition-colors"
        >
          {client.business_name}
        </Link>
        <span className="text-stone-300 dark:text-stone-700">/</span>
        <span className="text-stone-900 dark:text-white font-medium">Reportes</span>
      </div>

      <ReportesAdmin
        clientId={clientId}
        initialReports={reports}
        autoKpis={autoKpis}
      />
    </div>
  );
}
