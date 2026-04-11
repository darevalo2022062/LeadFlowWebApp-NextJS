import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import KPICards from '@/components/dashboard/KPICards';
import ResponseTimeCard from '@/components/dashboard/ResponseTimeCard';
import WeeklyInsightBanner from '@/components/dashboard/WeeklyInsightBanner';
import DailyLeadsChart from '@/components/dashboard/DailyLeadsChart';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id, plan')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).toISOString();

  // KPIs en paralelo
  const [
    { count: leadsThisMonth },
    { count: leadsLastMonth },
    { count: soldThisMonth },
    responseTimeResult,
    dailyLeadsResult,
    weeklyInsight,
  ] = await Promise.all([
    supabase.from('leads').select('*', { count: 'exact', head: true })
      .eq('client_id', client.id)
      .gte('received_at', startOfMonth),

    supabase.from('leads').select('*', { count: 'exact', head: true })
      .eq('client_id', client.id)
      .gte('received_at', startOfLastMonth)
      .lte('received_at', endOfLastMonth),

    supabase.from('leads').select('*', { count: 'exact', head: true })
      .eq('client_id', client.id)
      .eq('status', 'sold')
      .gte('received_at', startOfMonth),

    // Tiempo promedio de respuesta en minutos (solo leads con first_reply_at)
    supabase.rpc('avg_response_time_minutes', { p_client_id: client.id, p_start: startOfMonth }),

    // Leads diarios para gráfica de barras
    supabase.rpc('get_daily_leads', {
      p_client_id: client.id,
      p_start: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
    }),

    // Insight semanal (solo Enterprise)
    client.plan === 'enterprise'
      ? supabase.from('weekly_insights')
          .select('insight_text, week_start')
          .eq('client_id', client.id)
          .eq('active', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()
      : Promise.resolve({ data: null }),
  ]);

  const thisMonth = leadsThisMonth || 0;
  const lastMonth = leadsLastMonth || 0;
  const sold = soldThisMonth || 0;
  const convRate = thisMonth > 0 ? Math.round((sold / thisMonth) * 100) : 0;
  const vsLastMonth = lastMonth > 0
    ? Math.round(((thisMonth - lastMonth) / lastMonth) * 100)
    : null;

  const avgResponseMinutes: number | null = responseTimeResult.data ?? null;

  // Construir array completo de días del mes (rellenar días sin leads con 0)
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dailyMap = new Map<number, number>(
    (dailyLeadsResult.data as Array<{ lead_date: string; lead_count: number }> | null)?.map(
      (row) => [new Date(row.lead_date + 'T12:00:00').getDate(), Number(row.lead_count)]
    ) ?? []
  );
  const dailyLeads = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    leads: dailyMap.get(i + 1) ?? 0,
  }));

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Resumen del mes</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          {now.toLocaleDateString('es-GT', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Insight semanal (Enterprise) */}
      {weeklyInsight.data && (
        <WeeklyInsightBanner
          text={weeklyInsight.data.insight_text}
          weekStart={weeklyInsight.data.week_start}
        />
      )}

      {/* KPIs */}
      <KPICards
        leadsThisMonth={thisMonth}
        vsLastMonth={vsLastMonth}
        soldThisMonth={sold}
        conversionRate={convRate}
      />

      {/* Tiempo de respuesta */}
      <ResponseTimeCard avgMinutes={avgResponseMinutes} />

      {/* Gráfica de leads diarios */}
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5">
        <p className="text-stone-500 dark:text-stone-400 text-xs font-medium uppercase tracking-wide mb-4">
          Leads por día — {now.toLocaleDateString('es-GT', { month: 'long', year: 'numeric' })}
        </p>
        <DailyLeadsChart data={dailyLeads} />
      </div>
    </div>
  );
}
