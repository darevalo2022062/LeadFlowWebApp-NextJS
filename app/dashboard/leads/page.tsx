import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import LeadsTable from '@/components/leads/LeadsTable';

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  // Carga inicial — los nuevos llegan por Realtime en el cliente
  const { data: initialLeads } = await supabase
    .from('leads')
    .select('*')
    .eq('client_id', client.id)
    .order('received_at', { ascending: false })
    .limit(200);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Leads en tiempo real</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          Actualizados automáticamente al llegar
        </p>
      </div>
      <LeadsTable
        clientId={client.id}
        initialLeads={initialLeads || []}
      />
    </div>
  );
}
