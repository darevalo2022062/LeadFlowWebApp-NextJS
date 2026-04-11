import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/Sidebar';
import TopBar from '@/components/shared/TopBar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  // Obtener datos del cliente actual
  const { data: client } = await supabase
    .from('clients')
    .select('id, business_name, plan, status')
    .eq('user_id', user.id)
    .single();

  // Si no hay cliente asociado, puede ser David (agency owner)
  // En ese caso redirigir al admin
  if (!client) {
    const { data: agency } = await supabase
      .from('agencies')
      .select('id')
      .eq('owner_id', user.id)
      .single();

    if (agency) redirect('/admin');
  }

  return (
    <div className="flex h-full">
      <Sidebar plan={client?.plan || 'base'} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar businessName={client?.business_name || ''} />
        <main className="flex-1 overflow-auto bg-stone-50 dark:bg-stone-950 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
