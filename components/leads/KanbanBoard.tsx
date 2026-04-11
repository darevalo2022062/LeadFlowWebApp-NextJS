'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useDroppable, useDraggable } from '@dnd-kit/core';
import { createClient } from '@/lib/supabase/client';
import type { Lead, LeadStatus } from '@/lib/supabase/types';
import { cn, timeAgo, formatPhone, whatsappLink } from '@/lib/utils';
import LeadPriorityDot from './LeadPriorityDot';
import KanbanLeadModal from './KanbanLeadModal';

// ─── Columnas del Kanban ──────────────────────────────────────────────────────

const COLUMNS: { id: LeadStatus; label: string; color: string }[] = [
  { id: 'new',       label: 'Nuevos',     color: 'bg-blue-500/10 text-blue-500' },
  { id: 'qualified', label: 'Calificados', color: 'bg-yellow-500/10 text-yellow-500' },
  { id: 'sold',      label: 'Vendidos',    color: 'bg-green-500/10 text-green-500' },
  { id: 'cancelled', label: 'Cancelados',  color: 'bg-stone-200 text-stone-500 dark:bg-stone-700 dark:text-stone-400' },
  { id: 'returned',  label: 'Devueltos',   color: 'bg-red-500/10 text-red-500' },
];

// ─── KanbanCard ──────────────────────────────────────────────────────────────

function KanbanCard({
  lead,
  onClick,
  isDragOverlay = false,
}: {
  lead: Lead;
  onClick: () => void;
  isDragOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: lead.id });

  return (
    <div
      ref={isDragOverlay ? undefined : setNodeRef}
      {...(isDragOverlay ? {} : { ...listeners, ...attributes })}
      onClick={(e) => {
        // Solo abrir modal si no fue un drag (los sensores ya filtran esto con distance:8)
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl p-3 cursor-pointer hover:border-brand/40 transition-all select-none',
        isDragging && 'opacity-30',
        isDragOverlay && 'shadow-2xl rotate-1 scale-105',
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <LeadPriorityDot priority={lead.priority} />
          <p className="text-stone-900 dark:text-white text-sm font-medium truncate max-w-[140px]">
            {lead.name || 'Sin nombre'}
          </p>
        </div>
        <span className="text-stone-400 dark:text-stone-500 text-xs flex-shrink-0">
          {timeAgo(lead.received_at)}
        </span>
      </div>

      <a
        href={whatsappLink(lead.phone)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="text-brand hover:text-brand-hover text-xs transition-colors block mb-1.5"
      >
        {formatPhone(lead.phone)}
      </a>

      {lead.ad_headline && lead.ad_headline !== 'Directo' && (
        <p className="text-stone-500 dark:text-stone-400 text-xs truncate">
          {lead.ad_headline}
        </p>
      )}

      {lead.first_message && (
        <p className="text-stone-400 dark:text-stone-500 text-xs mt-1 line-clamp-2 leading-relaxed">
          &ldquo;{lead.first_message}&rdquo;
        </p>
      )}
    </div>
  );
}

// ─── KanbanColumn ─────────────────────────────────────────────────────────────

function KanbanColumn({
  column,
  leads,
  onCardClick,
}: {
  column: (typeof COLUMNS)[number];
  leads: Lead[];
  onCardClick: (lead: Lead) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex flex-col min-w-[200px] flex-1">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3">
        <span className={cn('text-xs font-semibold px-2 py-1 rounded-md', column.color)}>
          {column.label}
        </span>
        <span className="text-xs text-stone-400 dark:text-stone-500 font-medium tabular-nums">
          {leads.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 min-h-[120px] space-y-2.5 rounded-xl p-2 transition-colors',
          isOver
            ? 'bg-brand/5 ring-1 ring-brand/30'
            : 'bg-stone-50 dark:bg-stone-900/50',
        )}
      >
        {leads.map((lead) => (
          <KanbanCard
            key={lead.id}
            lead={lead}
            onClick={() => onCardClick(lead)}
          />
        ))}

        {leads.length === 0 && (
          <div className="flex items-center justify-center h-16">
            <p className="text-stone-400 dark:text-stone-600 text-xs">Sin leads</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── KanbanBoard ──────────────────────────────────────────────────────────────

interface Props {
  clientId: string;
  initialLeads: Lead[];
}

export default function KanbanBoard({ clientId, initialLeads }: Props) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modalLead, setModalLead] = useState<Lead | null>(null);
  const supabase = createClient();

  // Supabase Realtime — misma lógica que LeadsTable
  useEffect(() => {
    const channel = supabase
      .channel(`kanban:${clientId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'leads',
        filter: `client_id=eq.${clientId}`,
      }, (payload) => {
        setLeads((prev) => [payload.new as Lead, ...prev]);
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'leads',
        filter: `client_id=eq.${clientId}`,
      }, (payload) => {
        setLeads((prev) =>
          prev.map((l) => l.id === payload.new.id ? (payload.new as Lead) : l)
        );
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [clientId, supabase]);

  const updateStatus = useCallback(async (leadId: string, status: LeadStatus) => {
    // Optimistic update
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status } : l));
    await supabase.from('leads').update({ status }).eq('id', leadId);
  }, [supabase]);

  const saveNotes = useCallback(async (leadId: string, notes: string) => {
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, notes } : l));
    await supabase.from('leads').update({ notes }).eq('id', leadId);
  }, [supabase]);

  // dnd-kit: activar solo después de 8px para que los clicks funcionen
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;

    const leadId = active.id as string;
    const newStatus = over.id as LeadStatus;
    const lead = leads.find((l) => l.id === leadId);

    if (!lead || lead.status === newStatus) return;
    updateStatus(leadId, newStatus);
  }

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null;

  // Agrupar leads por columna
  const byStatus = (status: LeadStatus) => leads.filter((l) => l.status === status);

  return (
    <>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 min-h-[500px]">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              leads={byStatus(col.id)}
              onCardClick={(lead) => setModalLead(lead)}
            />
          ))}
        </div>

        {/* Card fantasma durante el drag */}
        <DragOverlay dropAnimation={null}>
          {activeLead ? (
            <KanbanCard
              lead={activeLead}
              onClick={() => {}}
              isDragOverlay
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Modal de detalle */}
      {modalLead && (
        <KanbanLeadModal
          lead={modalLead}
          onClose={() => setModalLead(null)}
          onStatusChange={(id, status) => {
            updateStatus(id, status);
            setModalLead((prev) => prev ? { ...prev, status } : null);
          }}
          onSaveNotes={async (id, notes) => {
            await saveNotes(id, notes);
          }}
        />
      )}
    </>
  );
}
