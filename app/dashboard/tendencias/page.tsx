import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import HeatmapChart from '@/components/dashboard/HeatmapChart';

const HEATMAP_DAYS = 90;

export default async function TendenciasPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (!client) redirect('/login');

  const { data: heatmapData } = await supabase.rpc('get_heatmap_data', {
    p_client_id: client.id,
    p_days: HEATMAP_DAYS,
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Tendencias</h2>
        <p className="text-stone-500 dark:text-stone-400 text-sm mt-0.5">
          Horas pico de tus leads — cuándo te contactan más
        </p>
      </div>

      {/* Heatmap principal */}
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-6">
        <p className="text-stone-500 dark:text-stone-400 text-xs font-medium uppercase tracking-wide mb-5">
          Heatmap de actividad 7 × 24
        </p>
        <HeatmapChart
          data={(heatmapData as Array<{ day_of_week: number; hour_of_day: number; lead_count: number }>) ?? []}
          days={HEATMAP_DAYS}
        />
      </div>

      {/* Insight de texto */}
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5">
        <p className="text-stone-500 dark:text-stone-400 text-xs font-medium uppercase tracking-wide mb-3">
          ¿Para qué sirve esto?
        </p>
        <ul className="space-y-2 text-sm text-stone-600 dark:text-stone-300">
          <li className="flex items-start gap-2">
            <span className="text-brand mt-0.5">→</span>
            Programa tus anuncios en los horarios donde históricamente llegan más leads
          </li>
          <li className="flex items-start gap-2">
            <span className="text-brand mt-0.5">→</span>
            Asegura que el negocio esté disponible para responder en las horas pico
          </li>
          <li className="flex items-start gap-2">
            <span className="text-brand mt-0.5">→</span>
            Identifica si hay leads madrugadores o de fin de semana que no se están atendiendo
          </li>
        </ul>
      </div>
    </div>
  );
}
