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
