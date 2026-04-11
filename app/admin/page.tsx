import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
const PLAN_LABELS: Record<string, string> = { base: 'Base', pro: 'Pro', enterprise: 'Enterprise' };
const STATUS_LABELS: Record<string, string> = { active: 'Activo', paused: 'Pausado', churned: 'Cancelado' };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', user.id)
    .single();

  if (!agency) redirect('/dashboard');

  const { data: clients } = await supabase
    .from('clients')
    .select('id, business_name, business_type, plan, status, contact_email, created_at')
    .eq('agency_id', agency.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Clientes</h2>
          <p className="text-stone-400 text-sm mt-0.5">{clients?.length || 0} clientes en total</p>
        </div>
        <Link
          href="/admin/new-client"
          className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo cliente
        </Link>
      </div>

      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl overflow-hidden">
        {!clients || clients.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-stone-500 text-sm mb-4">No hay clientes aún</p>
            <Link
              href="/admin/new-client"
              className="text-brand hover:text-brand-hover text-sm transition-colors"
            >
              Agregar primer cliente →
            </Link>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800">
                <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">Negocio</th>
                <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">Plan</th>
                <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">Estado</th>
                <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-stone-900 dark:text-white text-sm font-medium">{client.business_name}</p>
                    <p className="text-stone-400 dark:text-stone-500 text-xs">{client.contact_email || '—'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-stone-700 dark:text-stone-300 text-sm">{PLAN_LABELS[client.plan]}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      client.status === 'active' ? 'bg-green-500/10 text-green-400' :
                      client.status === 'paused' ? 'bg-yellow-500/10 text-yellow-400' :
                      'bg-stone-700 text-stone-400'
                    }`}>
                      {STATUS_LABELS[client.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/${client.id}`}
                      className="text-brand hover:text-brand-hover text-sm transition-colors"
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
