'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClientAction } from '../actions';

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
  { value: 'base', label: 'Base — $297/mes', description: 'Leads, pipeline, dashboard básico' },
  { value: 'pro', label: 'Pro — $597/mes', description: 'Todo Base + creativos 3 meses + reportes 6 meses' },
  { value: 'enterprise', label: 'Enterprise — $997/mes', description: 'Todo Pro + insight semanal + archivo completo' },
];

const INPUT = 'w-full bg-stone-50 border border-stone-300 text-stone-900 dark:bg-stone-800 dark:border-stone-700 dark:text-white rounded-lg px-3 py-2.5 text-sm placeholder-stone-400 dark:placeholder-stone-500 focus:outline-none focus:border-brand';

export default function NewClientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    business_name: '',
    business_type: 'dental',
    plan: 'base',
    contact_email: '',
    password: '',
    whatsapp_notify: '',
    wa_phone_number: '',
    wa_phone_number_id: '',
    meta_ad_account: '',
  });

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setLoading(true);
    setError(null);

    const result = await createClientAction(form);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push('/admin');
    }
  }

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h2 className="text-stone-900 dark:text-white text-xl font-semibold">Nuevo cliente</h2>
        <p className="text-stone-400 text-sm mt-0.5">
          Crea el portal y asigna las credenciales de acceso.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Negocio */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Información del negocio
          </h3>

          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Nombre del negocio *</label>
            <input
              type="text"
              value={form.business_name}
              onChange={(e) => update('business_name', e.target.value)}
              placeholder="Clínica Dental Santa Cruz"
              required
              className={INPUT}
            />
          </div>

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
        </div>

        {/* Acceso */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Acceso al portal
          </h3>

          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Email *</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => update('contact_email', e.target.value)}
              placeholder="contacto@clinicadental.com"
              required
              className={INPUT}
            />
          </div>

          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">Contraseña inicial *</label>
            <input
              type="text"
              value={form.password}
              onChange={(e) => update('password', e.target.value)}
              placeholder="Mínimo 8 caracteres"
              required
              className={INPUT}
            />
            <p className="text-stone-400 dark:text-stone-600 text-xs mt-1">
              Compártela con el cliente de forma segura (ej. WhatsApp). Pueden cambiarla después.
            </p>
          </div>
        </div>

        {/* Plan */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Plan
          </h3>
          <div className="space-y-2">
            {PLANS.map((plan) => (
              <label
                key={plan.value}
                className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer border transition-colors ${
                  form.plan === plan.value
                    ? 'border-brand bg-brand/10'
                    : 'border-stone-300 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-600'
                }`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={plan.value}
                  checked={form.plan === plan.value}
                  onChange={(e) => update('plan', e.target.value)}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-stone-900 dark:text-white text-sm font-medium">{plan.label}</p>
                  <p className="text-stone-500 dark:text-stone-400 text-xs">{plan.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Meta / WhatsApp */}
        <div className="bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-xl p-5 space-y-4">
          <h3 className="text-stone-900 dark:text-white text-sm font-medium border-b border-stone-200 dark:border-stone-800 pb-3 -mx-5 px-5">
            Configuración Meta / WhatsApp
          </h3>

          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1.5">WhatsApp para notificaciones</label>
            <input
              type="text"
              value={form.whatsapp_notify}
              onChange={(e) => update('whatsapp_notify', e.target.value)}
              placeholder="502XXXXXXXX"
              className={INPUT}
            />
            <p className="text-stone-400 dark:text-stone-600 text-xs mt-1">Donde el cliente recibe los resúmenes diarios</p>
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
            <p className="text-stone-400 dark:text-stone-600 text-xs mt-1">Identifica qué webhook pertenece a este cliente</p>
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

        {error && (
          <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 py-2.5 rounded-lg border border-stone-300 text-stone-600 hover:text-stone-900 dark:border-stone-700 dark:text-stone-300 dark:hover:text-white text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {loading ? 'Creando...' : 'Crear cliente'}
          </button>
        </div>
      </form>
    </div>
  );
}
