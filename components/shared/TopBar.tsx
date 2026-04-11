'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import ThemeToggle from './ThemeToggle';

export default function TopBar({ businessName }: { businessName: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <header className="h-14 bg-white border-b border-stone-200 dark:bg-stone-900 dark:border-stone-800 flex items-center justify-between px-6">
      <h1 className="text-stone-900 dark:text-white font-medium text-sm">{businessName}</h1>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={signOut}
          className="text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white text-sm transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
