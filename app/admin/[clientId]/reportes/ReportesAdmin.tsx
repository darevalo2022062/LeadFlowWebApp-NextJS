'use client';

import { useState } from 'react';
import type { MonthlyReport } from '@/lib/supabase/types';
import {
  createReportAction,
  updateReportAction,
  publishReportAction,
} from '../../actions';

interface Props {
  clientId: string;
  initialReports: MonthlyReport[];
  // KPIs precalculados del mes actual para autocompletar
  autoKpis: { leads: number; sold: number; rate: number } | null;
}

function monthLabel(m: string) {
  return new Date(m + 'T12:00:00').toLocaleDateString('es-GT', {
    month: 'long',
    year: 'numeric',
  });
}

function formatMonth(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
}

export default function ReportesAdmin({ clientId, initialReports, autoKpis }: Props) {
  const [reports, setReports] = useState<MonthlyReport[]>(initialReports);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<MonthlyReport | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  // Form state
  const now = new Date();
  const [month, setMonth] = useState(formatMonth(now));
  const [summary, setSummary] = useState('');
  const [next, setNext] = useState('');
  const [notes, setNotes] = useState('');
  const [kpiLeads, setKpiLeads] = useState<string>(String(autoKpis?.leads ?? ''));
  const [kpiSold, setKpiSold] = useState<string>(String(autoKpis?.sold ?? ''));
  const [kpiRate, setKpiRate] = useState<string>(autoKpis ? autoKpis.rate.toFixed(1) : '');

  function openNew() {
    setEditing(null);
    setMonth(formatMonth(now));
    setSummary('');
    setNext('');
    setNotes('');
    setKpiLeads(String(autoKpis?.leads ?? ''));
    setKpiSold(String(autoKpis?.sold ?? ''));
    setKpiRate(autoKpis ? autoKpis.rate.toFixed(1) : '');
    setErr('');
    setShowForm(true);
  }

  function openEdit(report: MonthlyReport) {
    setEditing(report);
    setMonth(report.month);
    setSummary(report.executive_summary ?? '');
    setNext((report.whats_next ?? []).join('\n'));
    setNotes(report.david_notes ?? '');
    setKpiLeads(report.kpi_leads_total != null ? String(report.kpi_leads_total) : '');
    setKpiSold(report.kpi_leads_sold != null ? String(report.kpi_leads_sold) : '');
    setKpiRate(report.kpi_conversion_rate != null ? String(report.kpi_conversion_rate) : '');
    setErr('');
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    setErr('');

    const input = {
      clientId,
      month,
      executive_summary: summary,
      whats_next: next,
      david_notes: notes,
      kpi_leads_total: kpiLeads ? Number(kpiLeads) : null,
      kpi_leads_sold: kpiSold ? Number(kpiSold) : null,
      kpi_conversion_rate: kpiRate ? Number(kpiRate) : null,
    };

    let result: { error?: string; id?: string };
    if (editing) {
      result = await updateReportAction(editing.id, input);
    } else {
      result = await createReportAction(input);
    }

    setSaving(false);

    if (result.error) {
      setErr(result.error);
      return;
    }

    // Reload page data — simplest approach
    window.location.reload();
  }

  async function handlePublish(reportId: string, current: boolean) {
    const { error } = await publishReportAction(reportId, !current);
    if (error) { alert(error); return; }
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, published: !current, published_at: !current ? new Date().toISOString() : null }
          : r,
      ),
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-stone-900 dark:text-white font-semibold">Reportes mensuales</h3>
        <button
          onClick={openNew}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-brand hover:bg-brand-hover text-white text-xs font-medium rounded-lg transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo reporte
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-stone-900 dark:text-white font-medium text-sm">
              {editing ? `Editar — ${monthLabel(editing.month)}` : 'Nuevo reporte'}
            </p>
            <button
              onClick={() => setShowForm(false)}
              className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Mes */}
          {!editing && (
            <div>
              <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Mes del reporte</label>
              <input
                type="month"
                value={month.slice(0, 7)}
                onChange={(e) => setMonth(e.target.value ? e.target.value + '-01' : month)}
                className="bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </div>
          )}

          {/* KPIs — autocompletados */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Total leads</label>
              <input
                type="number"
                value={kpiLeads}
                onChange={(e) => setKpiLeads(e.target.value)}
                placeholder="0"
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Vendidos</label>
              <input
                type="number"
                value={kpiSold}
                onChange={(e) => setKpiSold(e.target.value)}
                placeholder="0"
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Tasa conv. (%)</label>
              <input
                type="number"
                step="0.1"
                value={kpiRate}
                onChange={(e) => setKpiRate(e.target.value)}
                placeholder="0.0"
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          {/* Resumen */}
          <div>
            <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Resumen ejecutivo</label>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Este mes logramos..."
              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand resize-none placeholder-stone-400 dark:placeholder-stone-500"
            />
          </div>

          {/* Próximos pasos */}
          <div>
            <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">
              Próximos pasos <span className="text-stone-400">(uno por línea)</span>
            </label>
            <textarea
              rows={3}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              placeholder={"Optimizar los anuncios de video\nAumentar presupuesto en campaña A\nProbar nuevo ángulo de copy"}
              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand resize-none placeholder-stone-400 dark:placeholder-stone-500"
            />
          </div>

          {/* Nota personal */}
          <div>
            <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Nota de tu media buyer</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observación personal o contexto adicional..."
              className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand resize-none placeholder-stone-400 dark:placeholder-stone-500"
            />
          </div>

          {err && <p className="text-red-500 text-xs">{err}</p>}

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 rounded-lg text-sm transition-colors hover:text-stone-900 dark:hover:text-white"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-brand hover:bg-brand-hover text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
            >
              {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear reporte'}
            </button>
          </div>
        </div>
      )}

      {/* Lista de reportes */}
      {reports.length === 0 && !showForm ? (
        <div className="border border-dashed border-stone-200 dark:border-stone-700 rounded-xl p-8 text-center">
          <p className="text-stone-400 dark:text-stone-500 text-sm">
            Sin reportes creados. Crea el primero al cierre del mes.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-stone-900 dark:text-white font-medium text-sm capitalize">
                  {monthLabel(report.month)}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  {report.kpi_leads_total != null && (
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                      {report.kpi_leads_total} leads
                    </span>
                  )}
                  {report.kpi_leads_sold != null && (
                    <span className="text-xs text-stone-500 dark:text-stone-400">
                      {report.kpi_leads_sold} vendidos
                    </span>
                  )}
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      report.published
                        ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                        : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                    }`}
                  >
                    {report.published ? 'Publicado' : 'Borrador'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(report)}
                  className="text-xs px-3 py-1.5 border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 rounded-lg hover:text-stone-900 dark:hover:text-white transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => handlePublish(report.id, report.published)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    report.published
                      ? 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                      : 'bg-brand hover:bg-brand-hover text-white'
                  }`}
                >
                  {report.published ? 'Despublicar' : 'Publicar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
