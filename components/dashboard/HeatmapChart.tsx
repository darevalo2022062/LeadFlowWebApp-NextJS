'use client';

// Día de semana: 0 = Domingo (PostgreSQL DOW), remapeamos a lunes primero
const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
// Mostrar lunes primero (1,2,3,4,5,6,0)
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

const HOUR_LABELS = Array.from({ length: 24 }, (_, i) =>
  i === 0 ? '12am' : i < 12 ? `${i}am` : i === 12 ? '12pm' : `${i - 12}pm`,
);

interface HeatCell {
  day_of_week: number;
  hour_of_day: number;
  lead_count: number;
}

interface Props {
  data: HeatCell[];
  days: number; // cuántos días atrás se calculó (90 por default)
}

function getColor(count: number, max: number): string {
  if (count === 0 || max === 0) return '';
  const ratio = count / max;
  if (ratio < 0.2) return 'rgba(232,64,28,0.15)';
  if (ratio < 0.4) return 'rgba(232,64,28,0.32)';
  if (ratio < 0.6) return 'rgba(232,64,28,0.52)';
  if (ratio < 0.8) return 'rgba(232,64,28,0.72)';
  return 'rgba(232,64,28,0.90)';
}

export default function HeatmapChart({ data, days }: Props) {
  // Construir lookup: day → hour → count
  const lookup = new Map<string, number>();
  let max = 0;

  for (const cell of data) {
    const key = `${cell.day_of_week}-${cell.hour_of_day}`;
    lookup.set(key, cell.lead_count);
    if (cell.lead_count > max) max = cell.lead_count;
  }

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <p className="text-stone-400 dark:text-stone-500 text-sm">
          Sin datos suficientes aún. Activa tu campaña para ver el heatmap.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <p className="text-xs text-stone-400 dark:text-stone-500 mb-4">
        Últimos {days} días · hora local Guatemala
      </p>
      <div className="min-w-[700px]">
        {/* Etiquetas de horas (columnas) */}
        <div className="flex mb-1 ml-10">
          {Array.from({ length: 24 }, (_, h) => (
            <div key={h} className="flex-1 text-center">
              {h % 3 === 0 ? (
                <span className="text-[10px] text-stone-400 dark:text-stone-600">
                  {HOUR_LABELS[h]}
                </span>
              ) : null}
            </div>
          ))}
        </div>

        {/* Filas por día */}
        {DAY_ORDER.map((dow) => {
          const dayLabel = DAY_LABELS[dow];
          return (
            <div key={dow} className="flex items-center mb-1">
              {/* Etiqueta día */}
              <div className="w-10 flex-shrink-0 text-[11px] text-stone-500 dark:text-stone-400 pr-2 text-right">
                {dayLabel}
              </div>

              {/* Celdas por hora */}
              {Array.from({ length: 24 }, (_, hour) => {
                const count = lookup.get(`${dow}-${hour}`) ?? 0;
                const bgColor = getColor(count, max);
                return (
                  <div
                    key={hour}
                    title={count > 0 ? `${dayLabel} ${HOUR_LABELS[hour]}: ${count} leads` : ''}
                    className={`flex-1 aspect-square rounded-sm mx-px transition-colors ${
                      count === 0
                        ? 'bg-stone-100 dark:bg-stone-800'
                        : ''
                    }`}
                    style={bgColor ? { backgroundColor: bgColor } : undefined}
                  />
                );
              })}
            </div>
          );
        })}

        {/* Leyenda */}
        <div className="flex items-center gap-2 mt-4 justify-end">
          <span className="text-[11px] text-stone-400 dark:text-stone-500">Menos</span>
          {[0, 0.2, 0.4, 0.6, 0.8, 1].map((ratio, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-sm ${ratio === 0 ? 'bg-stone-100 dark:bg-stone-800' : ''}`}
              style={ratio > 0 ? { backgroundColor: `rgba(232,64,28,${0.15 + ratio * 0.75})` } : undefined}
            />
          ))}
          <span className="text-[11px] text-stone-400 dark:text-stone-500">Más</span>
        </div>
      </div>
    </div>
  );
}
