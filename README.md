# Collabo — UAE/GCC Influencer → Creator Marketplace (Mobile App)

> *"Influencers find trusted creators to make their content: photographers, videographers, editors. Agree a deal, pay safely through escrow."*

Launch market: **UAE / GCC** (AED default, English + Arabic/RTL ready), built with **Expo SDK 58 + React Native + TypeScript + Expo Router**.

---

## Product Model

- **Hirers:**
  - **Influencers (primary):** People with audiences who hire production talent to shoot, edit, and produce their content. Influencer profiles display benchmark-based **✓ Verified stats** and **🛡 UAE Advertiser Permit** badges.
  - **Brands (secondary):** Same flows with lighter emphasis ("Hiring for a business? Join as a brand").
- **Creators (supply):** Production talent — **Videographers, Photographers, Video Editors, UGC Creators, Designers & Scriptwriters**. They sell production services (per reel, per hour, half-day, day rate), not audience reach. Creator profiles show **✓ ID verified**, **✓ Portfolio verified**, verified work credits (e.g., *"Shot for @layla.eats.dxb"*), services, gear, and verified deal reviews. Creators never need an advertiser permit.

---

## Key Features

- **Full Demo Mode (Zero Keys Required):** Runs offline-first on bundled seed data (`data/seed.json` + 20 fictional production creators, 20 fictional influencers, 5 brands, 8 briefs, 2 active deals) with Zustand + AsyncStorage persistence. Instant role switching via the floating **"Influencer ⇄ Creator"** pill between **@layla.eats.dxb** and **@yara.films**.
- **End-to-End Escrow Deal Flow:** Post brief → AI Matches / Apply → Negotiate (Offer / Counter-Offer in chat) → Accept → Auto-generated Contract (recording influencer permit & organic/paid-ads usage) → Fund Escrow (Stripe test manual-capture or mock) → Upload Delivery → Approve & Release (or 3-day auto-release) → Paid (Confetti + Haptics) → Verified Work Credit + Mutual Reviews.
- **Indicative Service Pricing & Histogram:** `mid = base[service] × tier_mult × qty × rush_mult × usage_mult`, ±20% rounded to AED 50, stored in `seed.pricing.creator_services` and labeled **Indicative**.
- **Smart Matching (0–100) & Natural-Language Search:** Weighted matching (`creator_type 30`, `style/niche 20`, `location/travel 15`, `budget fit 15`, `rating & tier 10`, `language 10`). NL parser converts queries like *"Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED"* into removable filter chips.
- **Design System (`docs/DESIGN.md`):** White `#FFFFFF` canvas, `#222222` ink, `#FF5B3A` Collabo coral used sparingly, Inter + IBM Plex Sans Arabic typography, photography-led 4:5 creator cards with swipeable carousels, spring press physics, and haptics.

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
Or publish an EAS Update preview QR:
```bash
npx eas-cli@latest update --branch preview --environment preview
```

### Web Export (Phone-Framed on Wide Screens)
```bash
npx expo export --platform web
```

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

## Supabase Schema & Migrations

```bash
supabase db push   # applies 001_initial_schema.sql + 002_influencer_creator_model.sql
supabase functions deploy stripe-escrow
supabase functions deploy ai-assistant
```

---

## Deploy Web to Vercel

```bash
npx vercel --prod
```
`vercel.json` is pre-configured with `npx expo export --platform web`, output `dist`, and SPA rewrites.

---

## 3-Minute Hackathon Demo Script

1. **Post a brief (Influencer — `@layla.eats.dxb`):** Tap **I'm an influencer** → **＋Brief** → step through *"Videographer to shoot + edit 3 reels at a new café in Dubai"* (Thursday, Dubai, AED 2,500–3,500) → **Publish brief**.
2. **✨ Matches:** Videographers appear ranked by match % with indicative suggested prices; rising videographer **Yara Haddad · `@yara.films`** (Dubai, AR/EN, Food & Café style, ID + Portfolio verified) is near the top at **Suggested: 2,500–3,800 AED**.
3. **Creator Profile:** Open `@yara.films` to inspect her reel portfolio carousel, verified credits (*"Shot for @layla.eats.dxb"*), services, kit, reviews, and StickyFooterBar **"From AED 800 / reel · Send offer"**.
4. **Negotiate in Chat:** Layla sends an offer at **AED 2,800** → tap the floating **Influencer ⇄ Creator** pill to switch to `@yara.films` → **Counter** at **AED 3,200** → switch back to `@layla.eats.dxb` → **Accept**.
5. **Escrow → Delivery → Paid → Reviews:** Tap **Fund escrow AED 3,200** (Stripe test card `4242…`) → switch to `@yara.films` → **Upload delivery** → switch back to `@layla.eats.dxb` → **Approve & release** (confetti!) → leave a **Verified deal** review from both sides.

---

*Disclaimers: All creators, influencers, and brands are fictional. Stats and price estimates are indicative. Payments are in Stripe test mode for this demo.*
