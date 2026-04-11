import { redirect } from 'next/navigation';

// Creativos descartados — los anuncios ya están visibles en Meta directamente
export default function CreativosPage() {
  redirect('/dashboard');
}
