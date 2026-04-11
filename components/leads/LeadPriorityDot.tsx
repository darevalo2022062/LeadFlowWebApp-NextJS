import { cn } from '@/lib/utils';
import type { LeadPriority } from '@/lib/supabase/types';

export default function LeadPriorityDot({
  priority,
}: {
  priority: LeadPriority | null;
}) {
  if (!priority) return <div className="w-2 h-2 rounded-full bg-stone-700 mt-1.5 flex-shrink-0" />;

  return (
    <div
      title={priority === 'hot' ? 'Lead caliente' : priority === 'warm' ? 'Lead tibio' : 'Lead frío'}
      className={cn(
        'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
        priority === 'hot' && 'bg-red-500',
        priority === 'warm' && 'bg-yellow-500',
        priority === 'cold' && 'bg-blue-400',
      )}
    />
  );
}
