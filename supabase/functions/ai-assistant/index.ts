// Supabase Edge Function: ai-assistant
// Proxies LLM calls server-side so no API key ever ships in the mobile app.
// Secret: supabase secrets set OPENAI_API_KEY=sk-...

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    const body = await req.json();

    if (!apiKey) {
      return new Response(JSON.stringify({ fallback: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const prompt =
      body.task === 'parse_search'
        ? `Extract creator search filters as JSON with optional keys: niche, city, language (en/ar), maxFollowers (number), minFollowers (number), maxPrice (number), platform (instagram/tiktok/youtube), verifiedOnly (boolean). Query: "${body.query}"`
        : `Write a concise, friendly 3-sentence UAE creator campaign brief for ${body.brandName}. Title: ${body.title}. Niche: ${body.niche}. Deliverables: ${body.deliverables}. Location: ${body.location}. Language: ${body.language}.`;

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: body.task === 'parse_search' ? { type: 'json_object' } : undefined,
      }),
    });

    const json = await res.json();
    const content = json.choices?.[0]?.message?.content || '';

    if (body.task === 'parse_search') {
      return new Response(JSON.stringify({ filters: JSON.parse(content) }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ brief: content }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ fallback: true, error: String(err) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
