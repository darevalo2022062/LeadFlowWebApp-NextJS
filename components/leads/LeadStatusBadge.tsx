import { cn } from '@/lib/utils';
import type { LeadStatus } from '@/lib/supabase/types';

const STATUS_CONFIG: Record<LeadStatus, { label: string; className: string }> = {
  new:       { label: 'Nuevo',      className: 'bg-red-500/10 text-red-400' },
  qualified: { label: 'Calificado', className: 'bg-yellow-500/10 text-yellow-400' },
  sold:      { label: 'Vendido',    className: 'bg-green-500/10 text-green-400' },
  cancelled: { label: 'Cancelado',  className: 'bg-stone-700 text-stone-400' },
  returned:  { label: 'Devuelto',   className: 'bg-orange-500/10 text-orange-400' },
};

export default function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', config.className)}>
      {config.label}
    </span>
  );
}
