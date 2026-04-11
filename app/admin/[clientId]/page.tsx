import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import EditClientForm from './EditClientForm';

const PLAN_LABELS: Record<string, string> = { base: 'Base', pro: 'Pro', enterprise: 'Enterprise' };
const STATUS_LABELS: Record<string, string> = { active: 'Activo', paused: 'Pausado', churned: 'Cancelado' };
const TYPE_LABELS: Record<string, string> = {
  dental: 'Clínica Dental', estetica: 'Clínica Estética', veterinaria: 'Veterinaria',
  hotel: 'Hotel / Hospedaje', moda: 'Tienda de Moda', ecommerce: 'eCommerce', otro: 'Otro',
};

export default async function ClientDetailPage({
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

  if (!agency) redirect('/dashboard');

  // Fetch client — must belong to this agency
  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .eq('agency_id', agency.id)
    .single();

  if (!client) notFound();

  // Stats
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    { count: totalLeads },
    { count: leadsThisMonth },
    { data: lastLead },
  ] = await Promise.all([
    supabase.from('leads').select('*', { count: 'exact', head: true }).eq('client_id', clientId),
    supabase.from('leads').select('*', { count: 'exact', head: true })
      .eq('client_id', clientId).gte('received_at', startOfMonth),
    supabase.from('leads').select('received_at').eq('client_id', clientId)
      .order('received_at', { ascending: false }).limit(1),
  ]);

  const lastLeadDate = lastLead?.[0]?.received_at
    ? new Date(lastLead[0].received_at).toLocaleDateString('es-GT', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : null;

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link
          href="/admin"
          className="mt-1 p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-stone-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="flex-1">
          <h2 className="text-stone-900 dark:text-white text-xl font-semibold">{client.business_name}</h2>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-stone-500 dark:text-stone-400 text-sm">
              {TYPE_LABELS[client.business_type || ''] || client.business_type}
            </span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span className={`text-xs px-2 py-0.5 rounded font-medium ${
              client.status === 'active' ? 'bg-green-500/10 text-green-500' :
              client.status === 'paused' ? 'bg-yellow-500/10 text-yellow-500' :
              'bg-stone-200 text-stone-500 dark:bg-stone-700 dark:text-stone-400'
            }`}>
              {STATUS_LABELS[client.status]}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded font-medium ${
              client.plan === 'enterprise' ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' :
              client.plan === 'pro' ? 'bg-brand/10 text-brand' :
              'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
            }`}>
              {PLAN_LABELS[client.plan]}
            </span>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-4 text-center">
          <p className="text-stone-900 dark:text-white text-2xl font-bold">{totalLeads ?? 0}</p>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Leads totales</p>
        </div>
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-4 text-center">
          <p className="text-stone-900 dark:text-white text-2xl font-bold">{leadsThisMonth ?? 0}</p>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Este mes</p>
        </div>
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-4 text-center">
          <p className="text-stone-900 dark:text-white text-sm font-medium leading-tight">
            {lastLeadDate ?? '—'}
          </p>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Último lead</p>
        </div>
      </div>

      {/* Email info (no editable) */}
      {client.contact_email && (
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-0.5">Email de acceso</p>
            <p className="text-stone-900 dark:text-white text-sm font-medium">{client.contact_email}</p>
          </div>
          <p className="text-xs text-stone-400 dark:text-stone-600">No editable</p>
        </div>
      )}

      {/* Acciones rápidas */}
      <div className="flex gap-3">
        <Link
          href={`/admin/${clientId}/reportes`}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:border-stone-400 dark:hover:border-stone-600 rounded-lg text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Gestionar reportes
        </Link>
      </div>

      {/* Edit form */}
      <EditClientForm client={client} />
    </div>
  );
}
