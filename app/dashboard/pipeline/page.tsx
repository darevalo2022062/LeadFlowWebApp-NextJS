import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import KanbanBoard from '@/components/leads/KanbanBoard';

export default async function PipelinePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  // Carga inicial — los cambios llegan por Realtime en el cliente
  const { data: initialLeads } = await supabase
    .from('leads')
    .select('*')
    .eq('client_id', client.id)
    .order('received_at', { ascending: false })
    .limit(300);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Pipeline</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          Arrastra las tarjetas para cambiar el estado de cada lead
        </p>
      </div>
      <KanbanBoard
        clientId={client.id}
        initialLeads={initialLeads || []}
      />
    </div>
  );
}
