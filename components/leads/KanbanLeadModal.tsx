'use client';

import { useEffect, useRef } from 'react';
import type { Lead, LeadStatus } from '@/lib/supabase/types';
import { formatDate, formatPhone, whatsappLink } from '@/lib/utils';
import LeadPriorityDot from './LeadPriorityDot';

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'Nuevo' },
  { value: 'qualified', label: 'Calificado' },
  { value: 'sold', label: 'Vendido' },
  { value: 'cancelled', label: 'Cancelado' },
  { value: 'returned', label: 'Devuelto' },
];

const PRIORITY_LABELS = { hot: 'Caliente', warm: 'Templado', cold: 'Frío' };

interface Props {
  lead: Lead;
  onClose: () => void;
  onStatusChange: (leadId: string, status: LeadStatus) => void;
  onSaveNotes: (leadId: string, notes: string) => Promise<void>;
}

export default function KanbanLeadModal({ lead, onClose, onStatusChange, onSaveNotes }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose();
  }

  async function handleSaveNotes() {
    const notes = notesRef.current?.value ?? '';
    await onSaveNotes(lead.id, notes);
    onClose();
  }

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5">
              <LeadPriorityDot priority={lead.priority} />
            </div>
            <div>
              <h3 className="text-stone-900 dark:text-white font-semibold text-base">
                {lead.name || 'Sin nombre'}
              </h3>
              {lead.priority && (
                <span className={`text-xs font-medium ${
                  lead.priority === 'hot' ? 'text-red-500' :
                  lead.priority === 'warm' ? 'text-yellow-500' : 'text-blue-400'
                }`}>
                  {PRIORITY_LABELS[lead.priority]}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100 dark:hover:text-white dark:hover:bg-stone-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Contacto */}
          <div className="space-y-2">
            <a
              href={whatsappLink(lead.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-brand hover:text-brand-hover text-sm font-medium transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {formatPhone(lead.phone)} — Abrir WhatsApp
            </a>
          </div>

          {/* Info del anuncio */}
          {lead.ad_headline && (
            <div className="bg-stone-50 dark:bg-stone-800/50 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-0.5">Anuncio</p>
              <p className="text-stone-800 dark:text-stone-200 text-sm">{lead.ad_headline}</p>
            </div>
          )}

          {/* Primer mensaje */}
          {lead.first_message && (
            <div className="bg-stone-50 dark:bg-stone-800/50 rounded-lg px-3.5 py-2.5">
              <p className="text-xs text-stone-500 dark:text-stone-400 mb-0.5">Primer mensaje</p>
              <p className="text-stone-800 dark:text-stone-200 text-sm leading-relaxed">
                &ldquo;{lead.first_message}&rdquo;
              </p>
            </div>
          )}

          {/* AI reason */}
          {lead.ai_reason && (
            <div className="flex items-start gap-2 bg-brand/5 border border-brand/20 rounded-lg px-3.5 py-2.5">
              <svg className="w-3.5 h-3.5 text-brand mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <p className="text-brand text-xs">{lead.ai_reason}</p>
            </div>
          )}

          {/* Estado */}
          <div>
            <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Estado</label>
            <select
              defaultValue={lead.status}
              onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
              className="w-full bg-stone-50 border border-stone-300 text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Notas */}
          <div>
            <label className="block text-xs text-stone-500 dark:text-stone-400 mb-1.5">Notas</label>
            <textarea
              ref={notesRef}
              defaultValue={lead.notes ?? ''}
              rows={3}
              placeholder="Agrega notas sobre este lead..."
              className="w-full bg-stone-50 border border-stone-300 text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-white rounded-lg px-3 py-2 text-sm placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-brand resize-none"
            />
          </div>

          {/* Footer info */}
          <p className="text-xs text-stone-400 dark:text-stone-600">
            Recibido: {formatDate(lead.received_at)}
          </p>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 pt-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSaveNotes}
            className="flex-1 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
          >
            Guardar notas
          </button>
        </div>
      </div>
    </div>
  );
}
