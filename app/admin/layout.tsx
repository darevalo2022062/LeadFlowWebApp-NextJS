import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import ThemeToggle from '@/components/shared/ThemeToggle';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Verificar que es el agency owner
  const { data: agency } = await supabase
    .from('agencies')
    .select('id, name')
    .eq('owner_id', user.id)
    .single();

  if (!agency) redirect('/dashboard');

  return (
    <div className="flex h-full">
      {/* Admin sidebar */}
      <aside className="w-56 bg-white border-r border-stone-200 dark:bg-stone-900 dark:border-stone-800 flex flex-col">
        <div className="h-14 flex items-center px-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-stone-900 dark:text-white font-semibold text-sm">LeadFlow</span>
            <span className="bg-amber-500/20 text-amber-400 text-xs px-1.5 py-0.5 rounded ml-1">Admin</span>
          </div>
        </div>
        <nav className="flex-1 px-2 py-3 space-y-0.5">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-stone-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Clientes
          </Link>
          <Link
            href="/admin/new-client"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-white dark:hover:bg-stone-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Nuevo cliente
          </Link>
        </nav>
        <div className="p-3 border-t border-stone-200 dark:border-stone-800">
          <p className="px-3 text-xs text-stone-500 dark:text-stone-600">{agency.name}</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-stone-200 dark:bg-stone-900 dark:border-stone-800 flex items-center justify-between px-6">
          <p className="text-stone-600 dark:text-stone-400 text-sm">Panel de administración</p>
          <ThemeToggle />
        </header>
        <main className="flex-1 overflow-auto bg-stone-50 dark:bg-stone-950 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
