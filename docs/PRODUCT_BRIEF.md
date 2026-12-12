# Kre8 — Product Brief

**One-liner:** The UAE/GCC marketplace where influencers (and brands) find verified production creators—videographers, photographers, editors, UGC creators, designers, and writers—agree a deal, and pay safely through escrow.

---

## 1. The Problem
Influencers and creators across Dubai and the GCC run a multi-billion-dirham content economy entirely inside WhatsApp and Instagram DMs:
- **For Influencers & Brands (Hirers):** Finding a reliable videographer or editor for a shoot this week means cold-DMing accounts with unverified portfolios, guessing fair AED rates, and risking no-shows or missed deadlines.
- **For Production Creators (Talent):** Freelance videographers, photographers, and editors chase unpaid invoices, face last-minute cancellations without deposits, and have no verified way to prove who they shot for.
- **UAE Regulatory Gap:** Since **1 February 2026**, publishing promotional content in the UAE requires an **Advertiser Permit**—which applies to the publishing influencer, not the hired production crew—yet informal DM deals never capture permit compliance or usage rights.

---

## 2. The Solution: Kre8
Kre8 replaces DM chaos with a single phone-first workflow:

**Post brief → AI-ranked creator matches → Negotiate (offer / counter) → Accept → Fund Kre8 Escrow → Deliver files → Approve & release payout → Verified work credit & mutual review.**

### Two-Sided Product Model
| Side | Who | What Kre8 Gives Them |
|---|---|---|
| **Hirers (Primary: Influencers, Secondary: Brands)** | Creators with audiences (e.g., `@layla.eats.dxb`) and local businesses (e.g., Qahwa & Co.) | Verified production talent, natural-language search, indicative AED pricing, structured contracts, and protected escrow payments. |
| **Creators (Supply)** | Videographers, Photographers, Video Editors, UGC Creators, Designers & Scriptwriters (e.g., `@yara.films`) | Guaranteed escrow before pressing record, clear service packages, verified work credits (*"Shot for @layla.eats.dxb"*), earnings analytics, and instant payout tracking. |

---

## 3. Core Features
- **Editorial Dual Home Dashboards:**
  - *Influencer Home:* Shoot & escrow summary, quick search, circular *"Creators near you"* with live availability dots, trending hero carousel, quick-action bento grid, active shoots tracker, and tailored creator carousels.
  - *Creator Home:* Monthly earnings hero with interactive 6-month bar chart & payout strip, actionable To-dos, upcoming shoot schedule with calendar/directions, 3-metric Creator Health, Profile Strength ring, matched briefs carousel, and weekly analytics.
- **Smart Discovery & 3 Layout Modes:** Natural-language search (*"Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED"*) parsed into removable filter chips, with instant switching between **Cards**, **2-column Grid**, and **Compact List** views.
- **Indicative Service Pricing Engine:** Transparent AED ranges calculated from service type, creator tier (`new` / `rising` / `pro`), quantity, rush turnaround (`<72h`), and usage rights (`organic` vs `paid ads`).
- **In-Chat Negotiation & Auto-Contract:** Structured offer/counter-offer cards inside chat that generate a plain-language deal summary covering deliverables, deadline, usage rights, revision policy, and the influencer's UAE Advertiser Permit number.
- **Kre8 Escrow & Verified Credits:** Funds are held in escrow before production starts and released upon hirer approval (with auto-release protection). Completing a paid deal unlocks a verified work credit on the creator's profile and mutual verified reviews.
- **UAE / GCC Native:** AED default currency, Dubai/Abu Dhabi/Sharjah/Remote coverage, English + Arabic/RTL typography ready, and built-in UAE Advertiser Permit reminders for influencers.

---

## 4. 2-Minute Live Demo Flow
1. **Welcome:** Choose **"I'm an influencer"** (`@layla.eats.dxb`) or **"I'm a creator"** (`@yara.films`).
2. **Post a Brief:** Layla posts *"Videographer to shoot + edit 3 reels at a new café in Dubai"* (AED 2,500–3,500).
3. **AI Matches & Discovery:** `@yara.films` ranks #1 (`99% match`, indicative `AED 2,500–3,800`). Switch between **Cards / Grid / List** layouts or test natural-language search on Discover.
4. **Negotiate:** Layla sends an `AED 2,800` offer → tap the floating **Influencer ⇄ Creator** pill → Yara counters `AED 3,200` → switch back and accept.
5. **Escrow → Delivery → Payout:** Fund Kre8 Escrow (`AED 3,200`) → Creator uploads edited reels → Layla approves & releases → Paid celebration + verified mutual reviews.

---

## 5. Tech Stack
- **Mobile & Web:** Expo SDK 58 · React Native · TypeScript · Expo Router · Reanimated · Expo Image
- **Typography & Design System:** White (`#FFFFFF`), Ink (`#222222`), Kre8 Coral (`#FF5B3A`) · `Bricolage Grotesque` display + `Plus Jakarta Sans` UI + `IBM Plex Sans Arabic`
- **State & Backend Ready:** Zustand + AsyncStorage (zero-key offline demo mode) with Supabase PostgreSQL schema + RLS and Stripe Escrow / AI Edge Function adapters ready for production keys.
