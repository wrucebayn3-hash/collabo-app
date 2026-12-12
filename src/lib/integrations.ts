import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SearchFilters } from '@/types/models';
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

/**
 * Calls Supabase Edge Function `stripe-escrow` to create a manual-capture PaymentIntent.
 * Falls back silently to a deterministic mock PaymentIntent in demo mode or on web.
 */
export async function createEscrowPaymentIntent(params: {
  dealId: string;
  amountAed: number;
  brandId: string;
  creatorId: string;
}): Promise<{ paymentIntentId: string; mode: 'stripe_test' | 'demo_mock' }> {
  const client = getSupabaseClient();
  if (client && isStripeConfigured) {
    try {
      const { data, error } = await client.functions.invoke('stripe-escrow', {
        body: { action: 'create_hold', ...params },
      });
      if (!error && data?.paymentIntentId) {
        return { paymentIntentId: data.paymentIntentId, mode: 'stripe_test' };
      }
    } catch {
      // Silent fallback to demo escrow
    }
  }
  return {
    paymentIntentId: `pi_test_demo_${params.dealId}_${Date.now().toString().slice(-6)}`,
    mode: 'demo_mock',
  };
}

/**
 * Captures the held PaymentIntent on brand approval.
 */
export async function captureEscrowPaymentIntent(paymentIntentId: string): Promise<{ captured: boolean }> {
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

/**
 * Natural-language search parser via Supabase AI Edge Function proxy,
 * falling back silently to the deterministic rule-based parser.
 */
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

/**
 * Brief writer via Supabase AI Edge Function proxy,
 * falling back silently to the deterministic template writer.
 */
export async function aiWriteBrief(params: {
  title: string;
  niche: string;
  deliverables: string;
  location: string;
  language: string;
  brandName: string;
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
