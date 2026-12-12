// Supabase Edge Function: oriane-trends
// Proxies Oriane Social Video Search API (`POST https://connect.oriane.xyz/rest/contents/search`)
// so ORIANE_API_KEY stays server-side in production.
//
// Deploy: supabase functions deploy oriane-trends
// Secret: supabase secrets set ORIANE_API_KEY=your_key_here

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { query, platforms = ['instagram', 'tiktok', 'youtube'], limit = 6 } = await req.json();
    const apiKey = Deno.env.get('ORIANE_API_KEY');

    if (!apiKey) {
      return new Response(
        JSON.stringify({ mode: 'demo', data: [], message: 'ORIANE_API_KEY not configured' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const orianeRes = await fetch('https://connect.oriane.xyz/rest/contents/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        query: query || 'Dubai trending reel',
        platforms,
        projection: 'default',
        limit,
        sort_by: 'views',
      }),
    });

    const payload = await orianeRes.json();
    return new Response(JSON.stringify({ mode: 'live', ...payload }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: orianeRes.status,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
