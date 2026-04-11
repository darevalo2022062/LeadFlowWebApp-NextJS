import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

interface CampaignRow {
  campaign_id: string;
  campaign_name: string;
  status: string;
  start_date: string | null;
  total_impressions: number;
  total_reach: number;
  total_conversations: number;
  total_link_clicks: number;
  last_updated: string | null;
}

function fmt(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
        isActive
          ? 'bg-green-500/10 text-green-600 dark:text-green-400'
          : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-stone-400'}`} />
      {isActive ? 'Activa' : status === 'paused' ? 'Pausada' : 'Inactiva'}
    </span>
  );
}

export default async function CampanasPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id, meta_ad_account')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  const { data: campaigns } = await supabase
    .rpc('get_campaign_summary', { p_client_id: client.id });

  const rows = (campaigns as CampaignRow[] | null) ?? [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Campañas</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          Últimos 30 días · datos sincronizados diariamente desde Meta
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-16 text-center">
          <div className="w-12 h-12 bg-stone-100 dark:bg-stone-800 rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </div>
          <p className="text-stone-900 dark:text-white font-medium text-sm mb-1">Sin campañas aún</p>
          <p className="text-stone-400 dark:text-stone-500 text-xs max-w-xs mx-auto">
            Los datos se sincronizan automáticamente desde tu cuenta de Meta Ads cada día a las 3am.
            {!client.meta_ad_account && (
              <span className="block mt-2 text-amber-500 dark:text-amber-400">
                Configura tu cuenta de Meta Ads en el panel de administración.
              </span>
            )}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl overflow-hidden">
          {/* KPI summary bar */}
          <div className="grid grid-cols-3 divide-x divide-stone-200 dark:divide-stone-800 border-b border-stone-200 dark:border-stone-800">
            {[
              { label: 'Impresiones totales', value: fmt(rows.reduce((s, r) => s + r.total_impressions, 0)) },
              { label: 'Alcance total', value: fmt(rows.reduce((s, r) => s + r.total_reach, 0)) },
              { label: 'Conversaciones WA', value: fmt(rows.reduce((s, r) => s + r.total_conversations, 0)) },
            ].map((kpi) => (
              <div key={kpi.label} className="px-5 py-4">
                <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">{kpi.label}</p>
                <p className="text-xl font-semibold text-stone-900 dark:text-white">{kpi.value}</p>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 dark:border-stone-800">
                  {['Campaña', 'Estado', 'Impresiones', 'Alcance', 'Conversaciones WA', 'Clics', 'Últ. dato'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-stone-400 dark:text-stone-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50 dark:divide-stone-800/60">
                {rows.map((row) => (
                  <tr key={row.campaign_id} className="hover:bg-stone-50 dark:hover:bg-stone-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-stone-900 dark:text-white font-medium truncate max-w-[200px]">
                        {row.campaign_name}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300 tabular-nums">
                      {fmt(row.total_impressions)}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300 tabular-nums">
                      {fmt(row.total_reach)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-brand font-semibold tabular-nums">
                        {fmt(row.total_conversations)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300 tabular-nums">
                      {fmt(row.total_link_clicks)}
                    </td>
                    <td className="px-4 py-3 text-stone-400 dark:text-stone-500 text-xs whitespace-nowrap">
                      {row.last_updated
                        ? new Date(row.last_updated + 'T12:00:00').toLocaleDateString('es-GT', {
                            day: 'numeric', month: 'short',
                          })
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="px-4 py-3 text-xs text-stone-400 dark:text-stone-600 border-t border-stone-100 dark:border-stone-800">
            {rows.length} campaña{rows.length !== 1 ? 's' : ''} · Frecuencia y costos excluidos intencionalmente
          </p>
        </div>
      )}
    </div>
  );
}
