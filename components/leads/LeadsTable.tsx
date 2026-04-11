'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Lead, LeadStatus } from '@/lib/supabase/types';
import { cn, formatDate, timeAgo, formatPhone, whatsappLink } from '@/lib/utils';
import LeadStatusBadge from './LeadStatusBadge';
import LeadPriorityDot from './LeadPriorityDot';
import LeadNotesModal from './LeadNotesModal';

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'Nuevo' },
  { value: 'qualified', label: 'Calificado' },
  { value: 'sold', label: 'Vendido' },
  { value: 'cancelled', label: 'Cancelado' },
  { value: 'returned', label: 'Devuelto' },
];

type DateRange = 'all' | 'today' | '7days' | 'month';

const DATE_RANGE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: 'all', label: 'Todo' },
  { value: 'today', label: 'Hoy' },
  { value: '7days', label: '7 días' },
  { value: 'month', label: 'Este mes' },
];

function isInRange(dateString: string, range: DateRange): boolean {
  if (range === 'all') return true;
  const date = new Date(dateString);
  const now = new Date();
  if (range === 'today') {
    return date.toDateString() === now.toDateString();
  }
  if (range === '7days') {
    const cutoff = new Date(now);
    cutoff.setDate(now.getDate() - 7);
    return date >= cutoff;
  }
  if (range === 'month') {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
  return true;
}

interface Props {
  clientId: string;
  initialLeads: Lead[];
}

export default function LeadsTable({ clientId, initialLeads }: Props) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [dateRange, setDateRange] = useState<DateRange>('all');
  const [notesLead, setNotesLead] = useState<Lead | null>(null);
  const supabase = createClient();

  // Supabase Realtime — se actualiza en tiempo real cuando llega un lead nuevo
  useEffect(() => {
    const channel = supabase
      .channel(`leads:${clientId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'leads',
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          setLeads((prev) => [payload.new as Lead, ...prev]);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'leads',
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          setLeads((prev) =>
            prev.map((l) =>
              l.id === payload.new.id ? (payload.new as Lead) : l,
            ),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [clientId, supabase]);

  const updateStatus = useCallback(
    async (leadId: string, status: LeadStatus) => {
      // Optimistic update
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, status } : l)),
      );

      await supabase
        .from('leads')
        .update({ status })
        .eq('id', leadId);
    },
    [supabase],
  );

  const filtered = leads.filter((lead) => {
    const matchesSearch =
      !search ||
      lead.name?.toLowerCase().includes(search.toLowerCase()) ||
      lead.phone.includes(search);
    const matchesStatus =
      statusFilter === 'all' || lead.status === statusFilter;
    const matchesDate = isInRange(lead.received_at, dateRange);
    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <>
      {/* Filtros */}
      <div className="flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Buscar por nombre o teléfono..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-stone-900 border border-stone-700 text-white rounded-lg px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:border-orange-500 w-64"
        />
        <div className="flex gap-1.5">
          <button
            onClick={() => setStatusFilter('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              statusFilter === 'all'
                ? 'bg-stone-200 text-stone-900 dark:bg-stone-700 dark:text-white'
                : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white',
            )}
          >
            Todos ({leads.length})
          </button>
          {STATUS_OPTIONS.map((opt) => {
            const count = leads.filter((l) => l.status === opt.value).length;
            return (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                  statusFilter === opt.value
                    ? 'bg-stone-200 text-stone-900 dark:bg-stone-700 dark:text-white'
                    : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white',
                )}
              >
                {opt.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtro de fecha */}
      <div className="flex gap-1.5 items-center">
        <span className="text-xs text-stone-400 dark:text-stone-500 mr-1">Período:</span>
        {DATE_RANGE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setDateRange(opt.value)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              dateRange === opt.value
                ? 'bg-brand text-white'
                : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-stone-500 text-sm">
              {search || statusFilter !== 'all'
                ? 'Sin resultados para este filtro o período'
                : 'Aún no hay leads. Llegarán automáticamente al activar tu campaña.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800">
                  <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">
                    Lead
                  </th>
                  <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">
                    Anuncio
                  </th>
                  <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">
                    Llegó
                  </th>
                  <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">
                    Estado
                  </th>
                  <th className="text-left px-4 py-3 text-xs text-stone-500 dark:text-stone-500 font-medium uppercase tracking-wide">
                    Notas
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors">
                    {/* Lead info */}
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2">
                        <LeadPriorityDot priority={lead.priority} />
                        <div>
                          <p className="text-stone-900 dark:text-white text-sm font-medium">
                            {lead.name || 'Sin nombre'}
                          </p>
                          <a
                            href={whatsappLink(lead.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand hover:text-brand-hover text-xs transition-colors flex items-center gap-1"
                          >
                            {formatPhone(lead.phone)}
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </a>
                          {lead.first_message && (
                            <p className="text-stone-500 text-xs mt-0.5 max-w-xs truncate">
                              {lead.first_message}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Anuncio */}
                    <td className="px-4 py-3">
                      <span className="text-stone-700 dark:text-stone-300 text-sm">
                        {lead.ad_headline || '—'}
                      </span>
                    </td>

                    {/* Timestamp */}
                    <td className="px-4 py-3">
                      <span className="text-stone-500 dark:text-stone-400 text-sm" title={formatDate(lead.received_at)}>
                        {timeAgo(lead.received_at)}
                      </span>
                    </td>

                    {/* Estado */}
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          updateStatus(lead.id, e.target.value as LeadStatus)
                        }
                        className="bg-transparent border-0 text-stone-900 dark:text-white text-sm cursor-pointer focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-white dark:bg-stone-800 text-stone-900 dark:text-white"
                          >
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="mt-0.5">
                        <LeadStatusBadge status={lead.status} />
                      </div>
                    </td>

                    {/* Notas */}
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setNotesLead(lead)}
                        className="text-stone-400 hover:text-stone-900 dark:text-stone-500 dark:hover:text-white transition-colors text-xs flex items-center gap-1"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        {lead.notes ? 'Ver' : 'Agregar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de notas */}
      {notesLead && (
        <LeadNotesModal
          lead={notesLead}
          onClose={() => setNotesLead(null)}
          onSave={async (notes) => {
            await supabase.from('leads').update({ notes }).eq('id', notesLead.id);
            setLeads((prev) =>
              prev.map((l) =>
                l.id === notesLead.id ? { ...l, notes } : l,
              ),
            );
            setNotesLead(null);
          }}
        />
      )}
    </>
  );
}
