'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { updateClientAction, resetPasswordAction } from '../actions';
import type { Client } from '@/lib/supabase/types';

const BUSINESS_TYPES = [
  { value: 'dental', label: 'Clínica Dental' },
  { value: 'estetica', label: 'Clínica Estética' },
  { value: 'veterinaria', label: 'Veterinaria' },
  { value: 'hotel', label: 'Hotel / Hospedaje' },
  { value: 'moda', label: 'Tienda de Moda' },
  { value: 'ecommerce', label: 'eCommerce' },
  { value: 'otro', label: 'Otro' },
];

const PLANS = [
  { value: 'base', label: 'Base — $297/mes' },
  { value: 'pro', label: 'Pro — $597/mes' },
  { value: 'enterprise', label: 'Enterprise — $997/mes' },
];

const STATUSES = [
  { value: 'active', label: 'Activo' },
  { value: 'paused', label: 'Pausado' },
  { value: 'churned', label: 'Cancelado' },
];

const INPUT = 'w-full bg-stone-50 border border-stone-300 text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-white rounded-lg px-3 py-2.5 text-sm placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-brand';

export default function EditClientForm({ client }: { client: Client }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    business_name: client.business_name,
    business_type: client.business_type || 'otro',
    plan: client.plan,
    status: client.status,
    whatsapp_notify: client.whatsapp_notify || '',
    wa_phone_number: client.wa_phone_number || '',
    wa_phone_number_id: client.wa_phone_number_id || '',
    meta_ad_account: client.meta_ad_account || '',
  });

  const [newPassword, setNewPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState(false);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const result = await updateClientAction({ clientId: client.id, ...form });

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess('Cambios guardados correctamente.');
      router.refresh();
    }
    setLoading(false);
  }

  async function handleResetPassword() {
    setPwLoading(true);
    setPwError(null);
    setPwSuccess(false);

    const result = await resetPasswordAction(client.id, newPassword);

    if (result.error) {
      setPwError(result.error);
    } else {
      setPwSuccess(true);
      setNewPassword('');
    }
    setPwLoading(false);
  }

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Negocio */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Información del negocio
          </h3>

          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Nombre del negocio</label>
            <input
              type="text"
              value={form.business_name}
              onChange={(e) => update('business_name', e.target.value)}
              required
              className={INPUT}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Tipo de negocio</label>
              <select
                value={form.business_type}
                onChange={(e) => update('business_type', e.target.value)}
                className={INPUT}
              >
                {BUSINESS_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Estado</label>
              <select
                value={form.status}
                onChange={(e) => update('status', e.target.value)}
                className={INPUT}
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Plan */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-3">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Plan
          </h3>
          <div className="flex gap-2">
            {PLANS.map((plan) => (
              <label
                key={plan.value}
                className={`flex-1 flex items-center gap-2 p-3 rounded-lg cursor-pointer border transition-colors text-sm ${
                  form.plan === plan.value
                    ? 'border-brand bg-brand/10 text-stone-900 dark:text-white'
                    : 'border-stone-300 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-600 text-stone-600 dark:text-stone-400'
                }`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={plan.value}
                  checked={form.plan === plan.value}
                  onChange={(e) => update('plan', e.target.value)}
                  className="hidden"
                />
                <span className={`w-3 h-3 rounded-full border-2 flex-shrink-0 ${
                  form.plan === plan.value ? 'border-brand bg-brand' : 'border-stone-400 dark:border-stone-600'
                }`} />
                {plan.label}
              </label>
            ))}
          </div>
        </div>

        {/* Meta / WhatsApp */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Configuración Meta / WhatsApp
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">WhatsApp para notificaciones</label>
              <input
                type="text"
                value={form.whatsapp_notify}
                onChange={(e) => update('whatsapp_notify', e.target.value)}
                placeholder="502XXXXXXXX"
                className={INPUT}
              />
            </div>

            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Número WA Business</label>
              <input
                type="text"
                value={form.wa_phone_number}
                onChange={(e) => update('wa_phone_number', e.target.value)}
                placeholder="+502XXXXXXXX"
                className={INPUT}
              />
            </div>

            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Phone Number ID (Meta)</label>
              <input
                type="text"
                value={form.wa_phone_number_id}
                onChange={(e) => update('wa_phone_number_id', e.target.value)}
                placeholder="123456789012345"
                className={INPUT}
              />
            </div>

            <div>
              <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Cuenta publicitaria Meta</label>
              <input
                type="text"
                value={form.meta_ad_account}
                onChange={(e) => update('meta_ad_account', e.target.value)}
                placeholder="act_XXXXXXXXXXXXXXXXX"
                className={INPUT}
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">{error}</p>
        )}
        {success && (
          <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3">{success}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
        >
          {loading ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>

      {/* Reset Password */}
      <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
        <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
          Cambiar contraseña del cliente
        </h3>
        <div className="flex gap-3">
          <input
            type="text"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nueva contraseña (mín. 8 caracteres)"
            className={INPUT}
          />
          <button
            type="button"
            onClick={handleResetPassword}
            disabled={pwLoading || newPassword.length < 8}
            className="px-4 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white text-sm transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {pwLoading ? 'Cambiando...' : 'Cambiar'}
          </button>
        </div>
        {pwError && <p className="text-red-400 text-xs">{pwError}</p>}
        {pwSuccess && <p className="text-green-400 text-xs">Contraseña actualizada correctamente.</p>}
      </div>
    </div>
  );
}
