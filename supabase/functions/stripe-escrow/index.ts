// Supabase Edge Function: stripe-escrow
// Holds funds with capture_method: 'manual' on funding, captures on brand approval.
// Deploy: supabase functions deploy stripe-escrow
// Secret: supabase secrets set STRIPE_SECRET_KEY=sk_test_...

import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    const body = await req.json();

    if (!stripeKey) {
      // Safe demo fallback if secret isn't configured
      return new Response(
        JSON.stringify({
          mode: 'demo_mock',
          paymentIntentId: body.paymentIntentId || `pi_mock_${Date.now()}`,
          captured: body.action === 'capture_release',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' });

    if (body.action === 'create_hold') {
      const intent = await stripe.paymentIntents.create({
        amount: Math.round(Number(body.amountAed) * 100), // AED fils
        currency: 'aed',
        capture_method: 'manual',
        metadata: {
          deal_id: body.dealId,
          brand_id: body.brandId,
          creator_id: body.creatorId,
        },
      });
      return new Response(
        JSON.stringify({
          mode: 'stripe_test',
          paymentIntentId: intent.id,
          clientSecret: intent.client_secret,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (body.action === 'capture_release' && body.paymentIntentId) {
      const captured = await stripe.paymentIntents.capture(body.paymentIntentId);
      return new Response(
        JSON.stringify({ mode: 'stripe_test', captured: true, status: captured.status }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
