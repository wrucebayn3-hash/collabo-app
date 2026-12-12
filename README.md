# Collabo — UAE/GCC Creator–Brand Marketplace (Mobile App)

> *"The marketplace where brands find verified creators, agree a deal, and pay safely, all in one place."*

Launch market: **UAE / GCC** (AED default, English + Arabic/RTL ready), built to work globally with **Expo SDK 58 + React Native + TypeScript + Expo Router**.

---

## Key Features

- **Full Demo Mode (Zero Keys Required):** Runs offline-first on bundled seed data (`data/seed.json`) with Zustand + AsyncStorage persistence. Instant role switching via the floating **"Viewing as Brand/Creator ⇄"** pill (or long-pressing your avatar) between **Qahwa & Co. (`b1`)** and **@fatima.cafes (`c18`)**.
- **End-to-End Escrow Deal Flow:** Post job → Apply / AI Match → Negotiate (Offer / Counter-Offer in chat) → Accept → Auto-generated Contract → Fund Escrow (Stripe test manual-capture or mock) → Upload Delivery → Approve & Release (or 3-day auto-release with `⏩ Simulate 3 days`) → Paid (Confetti + Haptics) → Verified Deal Reviews.
- **Verified Stats & Benchmarks:** Green **✓ Verified** badge shown only when engagement rate is inside the platform + tier benchmark `verify` band. Unverified edge cases (`@yousef.fit`, `@jamal.motors`) are flagged transparently.
- **AI Price Suggestion & Histogram:** Exact AED pricing formula (`base_aed × deliverable_mult × niche_mult × clamp(ER/median, 0.7, 1.4) × usage_mult × qty`, ±20% rounded to AED 50) shown with an Upwork-style price band histogram.
- **Smart Matching (0–100) & Natural-Language Search:** Deterministic rule-based NL parser (with optional LLM Edge Function proxy) converts queries like *"Arabic-speaking food creator in Dubai under 50k followers"* into removable filter chips.
- **UAE Advertiser Permit Compliance:** Creators enter their permit number; `/admin` toggles verification (`🛡 Permit Verified` / `⏳ Permit pending`). UAE creators without a permit (`@mariam.mama`, `@chris.games`) trigger a gentle amber brand warning on profiles, offers, and deals, plus a contract clause.
- **Bilingual EN / العربية (RTL):** Core navigation, onboarding, and deal-flow strings translated with `i18next` + RTL support.

---

## Quick Start (Local)

```bash
npm install
npx expo start
```

### Run on a Physical Phone (Expo Go)
```bash
npx expo start --tunnel
```
Scan the QR code in the terminal using **Expo Go** (iOS/Android).

If you have an Expo account & token, publish an EAS Update preview QR:
```bash
npx eas-cli@latest update --branch preview
```

### Web Export (Phone-Framed on Wide Screens)
```bash
npx expo export --platform web
```
Outputs a static SPA bundle to `dist/`.

---

## Environment Variables (`.env.example`)

All external integrations are **optional** — if a key is missing, the app falls back silently to Demo Mode.

| Variable | Where | Purpose |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `.env` | Supabase anon key |
| `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `.env` | Stripe test publishable key (`pk_test_...`) |
| `STRIPE_SECRET_KEY` | Supabase Edge Function secret | Stripe test secret (`sk_test_...`) for `capture_method: 'manual'` holds |
| `OPENAI_API_KEY` | Supabase Edge Function secret | Server-side LLM proxy for NL search & brief writing |

---

## Supabase Migration, RLS & Seed

```bash
# 1. Regenerate seed JSON & SQL if needed
python3 scripts/gen_seed.py
python3 scripts/gen_supabase_seed.py

# 2. Apply schema + Row-Level Security policies
supabase db push   # applies supabase/migrations/001_initial_schema.sql

# 3. Load seed data
psql "$DATABASE_URL" -f supabase/seed.sql

# 4. Deploy Edge Functions (Stripe escrow + AI proxy)
supabase functions deploy stripe-escrow
supabase functions deploy ai-assistant
supabase secrets set STRIPE_SECRET_KEY=sk_test_... OPENAI_API_KEY=sk-...
```

---

## Stripe Test Mode Setup

1. Create a free Stripe account and switch to **Test Mode**.
2. Set `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...` in `.env` and `STRIPE_SECRET_KEY=sk_test_...` in Supabase secrets.
3. On native builds, `stripe-escrow` creates a `PaymentIntent` with `capture_method: 'manual'` (holding AED in escrow) and captures it when the brand taps **Approve & release**. On web or without keys, the app uses a mocked Stripe test card (`4242 •••• 4242`) with the identical state machine.

---

## Deploy Web to Vercel

```bash
npx vercel --prod
```
`vercel.json` is pre-configured with `npx expo export --platform web`, output `dist`, and SPA rewrites.

---

## 3-Minute Hackathon Demo Script

1. **Post a campaign (Brand — Qahwa & Co.):** Tap **I'm a brand** → **Post a new campaign** → step through *"3 TikToks for our café launch in Dubai"* (Food & Dining, Dubai, AED 3,000–6,000) → **Post campaign & view ✨ matches**.
2. **AI Matches:** Verified food creators appear ranked by match % with suggested AED bands; **@fatima.cafes** sits near the top (**5,100–7,600 AED** for 3 TikToks).
3. **Creator Profile:** Tap **Fatima Zahra** to inspect her portfolio, **✓ Verified** stats card (`5.6%: within the normal range for micro TikTok creators`), audience breakdown, and **🛡 Permit Verified** badge.
4. **Negotiate in Chat:** Tap **Send offer** at **AED 4,800** → tap the floating pill to switch to **Creator** → tap **Counter** at **AED 5,400** → switch back to **Brand** → tap **Accept**.
5. **Escrow → Delivery → Paid → Reviews:** Tap **Fund escrow AED 5,400** (Stripe test card `4242…`) → switch to **Creator** → **Upload delivery** → switch to **Brand** → **Approve & release** (confetti!) → leave a **Verified deal** review from both sides.

---

*Disclaimers: All creators and brands are fictional. Stats are indicative. Payments are in Stripe test mode for this demo.*
