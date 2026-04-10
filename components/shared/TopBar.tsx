'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function TopBar({ businessName }: { businessName: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
      <h1 className="text-white font-medium text-sm">{businessName}</h1>
      <button
        onClick={signOut}
        className="text-gray-400 hover:text-white text-sm transition-colors"
      >
        Cerrar sesión
      </button>
    </header>
  );
}
