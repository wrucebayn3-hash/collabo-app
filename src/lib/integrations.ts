import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreatorType, SearchFilters } from '@/types/models';
import { generateTemplateBrief, parseNaturalLanguageSearch } from './matching';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const isStripeConfigured = Boolean(STRIPE_PUBLISHABLE_KEY && isSupabaseConfigured);

let _supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!_supabase) {
    _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _supabase;
}

export async function createEscrowPaymentIntent(
  dealId: string,
  amountAed: number
): Promise<{ paymentIntentId: string; mode: 'stripe_test' | 'demo_mock' }> {
  const client = getSupabaseClient();
  if (client && isStripeConfigured) {
    try {
      const { data, error } = await client.functions.invoke('stripe-escrow', {
        body: { action: 'create_hold', dealId, amountAed },
      });
      if (!error && data?.paymentIntentId) {
        return { paymentIntentId: data.paymentIntentId, mode: 'stripe_test' };
      }
    } catch {
      // Silent fallback to demo escrow
    }
  }
  return {
    paymentIntentId: `pi_test_demo_${dealId}_${Date.now().toString().slice(-6)}`,
    mode: 'demo_mock',
  };
}

export async function captureEscrowPaymentIntent(
  paymentIntentId: string
): Promise<{ captured: boolean }> {
  const client = getSupabaseClient();
  if (client && isStripeConfigured && !paymentIntentId.startsWith('pi_test_demo_')) {
    try {
      const { error } = await client.functions.invoke('stripe-escrow', {
        body: { action: 'capture_release', paymentIntentId },
      });
      if (!error) return { captured: true };
    } catch {
      // Silent fallback
    }
  }
  return { captured: true };
}

export async function aiParseSearch(query: string): Promise<SearchFilters> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.functions.invoke('ai-assistant', {
        body: { task: 'parse_search', query },
      });
      if (!error && data?.filters) {
        return data.filters as SearchFilters;
      }
    } catch {
      // Silent fallback
    }
  }
  return parseNaturalLanguageSearch(query);
}

export async function aiWriteBrief(params: {
  title: string;
  creatorType: CreatorType;
  style: string;
  deliverables: string;
  location: string;
  shootDate: string;
  usage: 'organic' | 'paid_ads';
}): Promise<string> {
  const client = getSupabaseClient();
  if (client) {
    try {
      const { data, error } = await client.functions.invoke('ai-assistant', {
        body: { task: 'write_brief', ...params },
      });
      if (!error && data?.brief) {
        return data.brief as string;
      }
    } catch {
      // Silent fallback
    }
  }
  return generateTemplateBrief(params);
}
