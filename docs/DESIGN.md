# Collabo Design System

A polished, photography-led consumer marketplace for verified creators and brands. Pure white canvas, dark ink typography, hairline dividers, and Collabo coral used scarcely for high-signal moments.

## 1. Colors
- **Canvas:** `#FFFFFF` (every screen background; no off-white)
- **Ink:** `#222222` (headlines + primary body; never pure black)
- **Body:** `#3F3F3F` (long-form copy)
- **Muted:** `#6A6A6A` (metadata, inactive tabs)
- **Muted soft:** `#929292` (disabled text/icons)
- **Surface soft:** `#F7F7F7` (disabled fields, filter band, incoming chat bubble)
- **Surface strong:** `#F2F2F2` (circular icon buttons)
- **Hairline:** `#DDDDDD` (1px borders/dividers)
- **Hairline soft:** `#EBEBEB` (subtle dividers)
- **Border strong:** `#C1C1C1`
- **Primary (Collabo coral):** `#FF5B3A`
- **Primary active:** `#E8452A` (pressed)
- **Primary disabled:** `#FFD3C8`
- **On-primary:** `#FFFFFF`
- **Error:** `#C13515`
- **Scrim:** `rgba(0, 0, 0, 0.50)`
- **Product semantics (small icon+text badges only, never big fills):**
  - Trust: `#0E9F6E` (Verified / Paid / Released)
  - Escrow: `#B7791F` text on `#FFF6E5` (Held / Pending)
- Coral is used scarcely: one or two moments per screen (primary CTA, search orb, saved heart, active tab icon). Stars and ratings render in ink (`#222222`), never yellow.

## 2. Typography
- English: **Inter** (`@expo-google-fonts/inter`)
- Arabic: **IBM Plex Sans Arabic** (`@expo-google-fonts/ibm-plex-sans-arabic`)
- Scale:
  - `stat-display`: 64 / 700, line-height 1.1, letter-spacing -1 (ONE hero number per profile)
  - `display-xl`: 28 / 700
  - `display-lg`: 22 / 500, letter-spacing -0.44
  - `display-md`: 21 / 700
  - `display-sm`: 20 / 600
  - `title-md`: 16 / 600
  - `body-md`: 16 / 400, line-height 1.5
  - `body-sm`: 14 / 400
  - `caption`: 14 / 500
  - `caption-sm`: 13 / 400
  - `badge`: 11 / 600
  - `micro-label`: 12 / 700
  - `uppercase-tag`: 8 / 700, letter-spacing +0.32
  - `button-md`: 16 / 500
  - `button-sm`: 14 / 500

## 3. Shape
- Buttons & inputs: `8px`
- Cards & photo frames: `14px`
- Search bar, chips, badges, icon buttons: fully round (`999px`)
- Category strip: `32px`
- Bottom sheets: `24px` top corners
- No hard corners on anything interactive.

## 4. Elevation
- ONE shadow tier only, for floating surfaces (search pill, floating badges, sheets, sticky footer bar):
  - `shadowColor: '#000000'`, `shadowOffset: { width: 0, height: 4 }`, `shadowOpacity: 0.10`, `shadowRadius: 8`, `elevation: 4`, plus `borderWidth: 1`, `borderColor: 'rgba(0,0,0,0.04)'`.
- Everything else is flat, separated by whitespace and 1px hairlines.

## 5. Spacing
- 4px base scale: `2, 4, 8, 12, 16, 24, 32, 48, 64`
- Screen side padding: `24px`
- Card gap: `16px`
- Card meta padding: `12–16px`
- Section gaps: `32–48px`
- Minimum touch target: `48px`

## 6. Motion & Haptics
- Every `Pressable`: spring scale `0.97` on press-in, opacity `0.9`
- Heart save: spring pop `1 → 1.25 → 1` with fill change + light haptic
- Light haptic on primary actions; selection haptic on chips/tabs; success haptic + confetti on Paid
- Images: `expo-image` with blurhash placeholder and smooth fade-in, clipped to `14px`
