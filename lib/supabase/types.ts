// Tipos generados manualmente del schema de Supabase
// En producción: npx supabase gen types typescript --linked > lib/supabase/types.ts

export type LeadStatus = 'new' | 'qualified' | 'sold' | 'cancelled' | 'returned';
export type LeadPriority = 'hot' | 'warm' | 'cold';
export type ClientPlan = 'base' | 'pro' | 'enterprise';
export type ClientStatus = 'active' | 'paused' | 'churned';

export interface Agency {
  id: string;
  owner_id: string;
  name: string;
  slug: string | null;
  created_at: string;
}

export interface Client {
  id: string;
  agency_id: string;
  user_id: string | null;
  business_name: string;
  business_type: string | null;
  plan: ClientPlan;
  status: ClientStatus;
  whatsapp_notify: string | null;
  wa_phone_number: string | null;
  wa_phone_number_id: string | null;
  meta_ad_account: string | null;
  contact_email: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  client_id: string;
  name: string | null;
  phone: string;
  first_message: string | null;
  received_at: string;
  ad_headline: string | null;
  ad_source_id: string | null;
  ctwa_clid: string | null;     // interno — no exponer en UI
  status: LeadStatus;
  notes: string | null;
  priority: LeadPriority | null;
  ai_reason: string | null;
  first_reply_at: string | null;
  updated_at: string;
}

export interface Campaign {
  id: string;
  client_id: string;
  platform: string;
  meta_campaign_id: string | null;
  meta_ad_account: string | null;
  name: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

export interface CampaignInsight {
  id: string;
  campaign_id: string;
  client_id: string;
  date: string;
  impressions: number;
  reach: number;
  frequency: number;
  conversations: number;
  link_clicks: number;
  created_at: string;
  // NOTA: No hay columnas de costo — nunca las habrá
}

export interface Creative {
  id: string;
  client_id: string;
  campaign_id: string | null;
  title: string;
  headline: string | null;
  primary_text: string | null;
  cta_text: string | null;
  media_url: string | null;
  media_type: 'image' | 'video' | 'carousel';
  platform: string;
  status: 'active' | 'paused' | 'completed';
  published_at: string | null;
  created_at: string;
}

export interface MonthlyReport {
  id: string;
  client_id: string;
  month: string;
  executive_summary: string | null;
  whats_next: string[] | null;
  david_notes: string | null;
  kpi_leads_total: number | null;
  kpi_leads_sold: number | null;
  kpi_conversion_rate: number | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface WeeklyInsight {
  id: string;
  client_id: string;
  week_start: string;
  insight_text: string;
  active: boolean;
  created_at: string;
}
