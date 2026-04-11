'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

interface CreateClientInput {
  business_name: string;
  business_type: string;
  plan: string;
  contact_email: string;
  password: string;
  whatsapp_notify: string;
  wa_phone_number: string;
  wa_phone_number_id: string;
  meta_ad_account: string;
}

export async function createClientAction(input: CreateClientInput): Promise<{ error?: string }> {
  // Verificar que el solicitante es agency owner
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', user.id)
    .single();

  if (!agency) return { error: 'No se encontró la agencia' };

  const admin = createAdminClient();

  // Crear usuario en Supabase Auth (sin email de confirmación)
  const { data: created, error: userError } = await admin.auth.admin.createUser({
    email: input.contact_email,
    password: input.password,
    email_confirm: true,
  });

  if (userError || !created.user) {
    return { error: userError?.message || 'Error al crear el usuario' };
  }

  // Crear registro en la tabla clients
  const { error: clientError } = await admin
    .from('clients')
    .insert({
      agency_id: agency.id,
      user_id: created.user.id,
      business_name: input.business_name,
      business_type: input.business_type,
      plan: input.plan,
      contact_email: input.contact_email || null,
      whatsapp_notify: input.whatsapp_notify || null,
      wa_phone_number: input.wa_phone_number || null,
      wa_phone_number_id: input.wa_phone_number_id || null,
      meta_ad_account: input.meta_ad_account || null,
      status: 'active',
    });

  if (clientError) {
    // Rollback: borrar el auth user si falló el insert
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: clientError.message };
  }

  return {};
}

interface UpdateClientInput {
  clientId: string;
  business_name: string;
  business_type: string;
  plan: string;
  status: string;
  whatsapp_notify: string;
  wa_phone_number: string;
  wa_phone_number_id: string;
  meta_ad_account: string;
}

export async function updateClientAction(input: UpdateClientInput): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', user.id)
    .single();

  if (!agency) return { error: 'No autorizado' };

  const { error } = await supabase
    .from('clients')
    .update({
      business_name: input.business_name,
      business_type: input.business_type,
      plan: input.plan,
      status: input.status,
      whatsapp_notify: input.whatsapp_notify || null,
      wa_phone_number: input.wa_phone_number || null,
      wa_phone_number_id: input.wa_phone_number_id || null,
      meta_ad_account: input.meta_ad_account || null,
    })
    .eq('id', input.clientId)
    .eq('agency_id', agency.id); // RLS extra: solo clientes de esta agencia

  if (error) return { error: error.message };
  return {};
}

// ─── Reportes mensuales ───────────────────────────────────────────────────────

interface ReportInput {
  clientId: string;
  month: string; // YYYY-MM-01
  executive_summary: string;
  whats_next: string; // texto con saltos de línea → array
  david_notes: string;
  kpi_leads_total: number | null;
  kpi_leads_sold: number | null;
  kpi_conversion_rate: number | null;
}

async function getAgencyId(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<string | null> {
  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', userId)
    .single();
  return agency?.id ?? null;
}

export async function createReportAction(input: ReportInput): Promise<{ error?: string; id?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const agencyId = await getAgencyId(supabase, user.id);
  if (!agencyId) return { error: 'No autorizado' };

  // Verificar que el cliente pertenece a esta agencia
  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('id', input.clientId)
    .eq('agency_id', agencyId)
    .single();

  if (!client) return { error: 'Cliente no encontrado' };

  const whatsNextArray = input.whats_next
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const { data: report, error } = await supabase
    .from('monthly_reports')
    .insert({
      client_id: input.clientId,
      month: input.month,
      executive_summary: input.executive_summary || null,
      whats_next: whatsNextArray.length ? whatsNextArray : null,
      david_notes: input.david_notes || null,
      kpi_leads_total: input.kpi_leads_total,
      kpi_leads_sold: input.kpi_leads_sold,
      kpi_conversion_rate: input.kpi_conversion_rate,
      published: false,
    })
    .select('id')
    .single();

  if (error) return { error: error.message };
  return { id: report?.id };
}

export async function updateReportAction(
  reportId: string,
  input: Omit<ReportInput, 'clientId'> & { clientId: string },
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const agencyId = await getAgencyId(supabase, user.id);
  if (!agencyId) return { error: 'No autorizado' };

  const whatsNextArray = input.whats_next
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  // Verificar ownership via client
  const { data: report } = await supabase
    .from('monthly_reports')
    .select('id, client_id')
    .eq('id', reportId)
    .single();

  if (!report) return { error: 'Reporte no encontrado' };

  const { data: clientCheck } = await supabase
    .from('clients')
    .select('id')
    .eq('id', report.client_id)
    .eq('agency_id', agencyId)
    .single();

  if (!clientCheck) return { error: 'No autorizado' };

  const { error } = await supabase
    .from('monthly_reports')
    .update({
      executive_summary: input.executive_summary || null,
      whats_next: whatsNextArray.length ? whatsNextArray : null,
      david_notes: input.david_notes || null,
      kpi_leads_total: input.kpi_leads_total,
      kpi_leads_sold: input.kpi_leads_sold,
      kpi_conversion_rate: input.kpi_conversion_rate,
    })
    .eq('id', reportId);

  if (error) return { error: error.message };
  return {};
}

export async function publishReportAction(reportId: string, publish: boolean): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const agencyId = await getAgencyId(supabase, user.id);
  if (!agencyId) return { error: 'No autorizado' };

  const { data: report } = await supabase
    .from('monthly_reports')
    .select('client_id')
    .eq('id', reportId)
    .single();

  if (!report) return { error: 'Reporte no encontrado' };

  const { data: clientCheck } = await supabase
    .from('clients')
    .select('id')
    .eq('id', report.client_id)
    .eq('agency_id', agencyId)
    .single();

  if (!clientCheck) return { error: 'No autorizado' };

  const { error } = await supabase
    .from('monthly_reports')
    .update({
      published: publish,
      published_at: publish ? new Date().toISOString() : null,
    })
    .eq('id', reportId);

  if (error) return { error: error.message };
  return {};
}

export async function resetPasswordAction(clientId: string, newPassword: string): Promise<{ error?: string }> {
  if (newPassword.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres' };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'No autenticado' };

  const { data: agency } = await supabase
    .from('agencies')
    .select('id')
    .eq('owner_id', user.id)
    .single();

  if (!agency) return { error: 'No autorizado' };

  // Obtener el user_id del cliente (verificando que pertenece a esta agencia)
  const { data: client } = await supabase
    .from('clients')
    .select('user_id')
    .eq('id', clientId)
    .eq('agency_id', agency.id)
    .single();

  if (!client?.user_id) return { error: 'Cliente no encontrado' };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(client.user_id, {
    password: newPassword,
  });

  if (error) return { error: error.message };
  return {};
}
