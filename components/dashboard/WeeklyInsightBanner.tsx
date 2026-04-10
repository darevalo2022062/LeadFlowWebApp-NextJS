export default function WeeklyInsightBanner({
  text,
  weekStart,
}: {
  text: string;
  weekStart: string;
}) {
  const date = new Date(weekStart);
  const label = date.toLocaleDateString('es-GT', { day: 'numeric', month: 'long' });

  return (
    <div className="bg-indigo-600/10 border border-indigo-600/30 rounded-xl p-4 flex gap-3">
      <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      </div>
      <div>
        <p className="text-indigo-300 text-xs font-medium mb-1">
          Insight de tu media buyer — semana del {label}
        </p>
        <p className="text-white text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  );
}
