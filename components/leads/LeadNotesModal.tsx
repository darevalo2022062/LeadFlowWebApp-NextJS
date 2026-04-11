'use client';

import { useState } from 'react';
import type { Lead } from '@/lib/supabase/types';

interface Props {
  lead: Lead;
  onClose: () => void;
  onSave: (notes: string) => Promise<void>;
}

export default function LeadNotesModal({ lead, onClose, onSave }: Props) {
  const [notes, setNotes] = useState(lead.notes || '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave(notes);
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h3 className="text-stone-900 dark:text-white font-semibold">
              {lead.name || lead.phone}
            </h3>
            <p className="text-stone-500 dark:text-stone-400 text-sm">{lead.first_message}</p>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-900 dark:text-stone-500 dark:hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5">
          <label className="block text-sm text-stone-600 dark:text-stone-400 mb-2">Notas</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Agrega notas sobre este lead..."
            rows={4}
            className="w-full bg-stone-50 border border-stone-300 text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-white rounded-lg px-3 py-2 text-sm placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-brand resize-none"
          />
        </div>

        <div className="flex gap-3 p-5 pt-0">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg border border-stone-300 text-stone-600 hover:text-stone-900 dark:border-stone-700 dark:text-stone-300 dark:hover:text-white text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
