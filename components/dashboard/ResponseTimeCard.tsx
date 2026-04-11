import { cn } from '@/lib/utils';

function formatMinutes(mins: number): string {
  if (mins < 60) return `${Math.round(mins)} min`;
  const hours = Math.floor(mins / 60);
  const remaining = Math.round(mins % 60);
  return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
}

export default function ResponseTimeCard({
  avgMinutes,
}: {
  avgMinutes: number | null;
}) {
  const isGood = avgMinutes !== null && avgMinutes <= 60;
  const isOk = avgMinutes !== null && avgMinutes > 60 && avgMinutes <= 180;

  return (
    <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-stone-500 dark:text-stone-400 text-xs font-medium uppercase tracking-wide mb-2">
            Tiempo promedio de respuesta
          </p>
          {avgMinutes !== null ? (
            <>
              <p
                className={cn(
                  'text-3xl font-bold mb-1',
                  isGood ? 'text-green-400' : isOk ? 'text-yellow-400' : 'text-red-400',
                )}
              >
                {formatMinutes(avgMinutes)}
              </p>
              <p className="text-stone-500 dark:text-stone-500 text-xs">
                {isGood
                  ? 'Excelente — respondiendo rápido'
                  : isOk
                  ? 'Puede mejorar'
                  : 'Negocios que responden en menos de 60 min cierran 3x más leads'}
              </p>
            </>
          ) : (
            <p className="text-stone-400 dark:text-stone-500 text-sm">Sin datos suficientes aún</p>
          )}
        </div>
        <div
          className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            isGood ? 'bg-green-500/10' : isOk ? 'bg-yellow-500/10' : 'bg-red-500/10',
          )}
        >
          <svg
            className={cn(
              'w-5 h-5',
              isGood ? 'text-green-400' : isOk ? 'text-yellow-400' : 'text-red-400',
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
