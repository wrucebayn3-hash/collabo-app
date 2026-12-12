import { Brief, Creator, CreatorType, SearchFilters } from '@/types/models';
import { suggestServicePrice } from '@/lib/pricing';

export const STYLE_KEYWORDS: Record<string, string[]> = {
  'Food & Dining': ['food', 'café', 'cafe', 'coffee', 'restaurant', 'dining', 'dessert', 'ramadan', 'brunch', 'culinary', 'qahwa'],
  Fashion: ['fashion', 'style', 'abaya', 'eid', 'clothing', 'lookbook', 'outfit', 'apparel'],
  Beauty: ['beauty', 'makeup', 'skincare', 'spf', 'serum', 'glow', 'cosmetic', 'bridal', 'unboxing'],
  'Fitness & Wellness': ['fitness', 'gym', 'workout', 'wellness', 'health', 'pilates', 'training'],
  'Travel & Hospitality': ['travel', 'hotel', 'staycation', 'resort', 'glamping', 'desert', 'hospitality', 'villa'],
  'Tech & Gaming': ['tech', 'gaming', 'iphone', 'laptop', 'gadget', 'youtube', 'setup'],
  'Real Estate': ['real estate', 'property', 'villa', 'apartment', 'home', 'interior', 'architecture'],
  Automotive: ['car', 'auto', 'automotive', 'ev', 'supercar', 'drive', 'motor'],
  'Lifestyle & Family': ['lifestyle', 'family', 'minimal', 'vlog', 'day in the life', 'portrait'],
};

const TYPE_KEYWORDS: Record<CreatorType, string[]> = {
  videographer: ['videographer', 'video shoot', 'shoot reels', 'shoot café reels', 'filmmaker', 'cameraman', 'shoot + edit', 'reel shoot'],
  photographer: ['photographer', 'photo', 'photography', 'product photo', 'portrait', 'stills'],
  editor: ['editor', 'video editor', 'editing', 'cut', 'montage', 'premiere', 'capcut', 'davinci'],
  ugc: ['ugc', 'user generated', 'unboxing', 'product demo', 'talking head'],
  designer: ['designer', 'thumbnail', 'graphic', 'cover art', 'branding'],
  writer: ['writer', 'scriptwriter', 'script', 'copywriter', 'hooks'],
};

const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Riyadh', 'Remote'];

/**
 * Deterministic NL parser for production talent search.
 * Example: "Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED"
 */
export function parseNaturalLanguageSearch(query: string): SearchFilters {
  const q = query.trim();
  const lower = q.toLowerCase();
  const filters: SearchFilters = { query: q };
  if (!q) return filters;

  for (const [ctype, kws] of Object.entries(TYPE_KEYWORDS) as [CreatorType, string[]][]) {
    if (kws.some((kw) => lower.includes(kw))) {
      filters.creator_type = ctype;
      break;
    }
  }

  for (const [style, kws] of Object.entries(STYLE_KEYWORDS)) {
    if (kws.some((kw) => lower.includes(kw))) {
      filters.style = style;
      break;
    }
  }

  for (const city of CITIES) {
    if (lower.includes(city.toLowerCase())) {
      filters.city = city;
      break;
    }
  }

  if (lower.includes('arabic') || lower.includes('عربي')) {
    filters.language = 'ar';
  } else if (lower.includes('english')) {
    filters.language = 'en';
  } else if (lower.includes('french')) {
    filters.language = 'fr';
  }

  const priceMatch = lower.match(/(?:under|below|max|<=?)\s*(?:aed\s*)?(\d[\d,]*)\s*(?:aed|dhs)?/);
  if (priceMatch) {
    const val = parseInt(priceMatch[1].replace(/,/g, ''), 10);
    if (!Number.isNaN(val) && val >= 100) {
      filters.maxPrice = val;
    }
  }

  if (lower.includes('this week') || lower.includes('urgent') || lower.includes('rush') || lower.includes('thursday')) {
    filters.thisWeek = true;
  }

  if (lower.includes('pro')) filters.tier = 'pro';
  else if (lower.includes('rising')) filters.tier = 'rising';

  if (lower.includes('verified')) {
    filters.idVerifiedOnly = true;
  }

  return filters;
}

export function filterCreators(creators: Creator[], filters: SearchFilters): Creator[] {
  return creators.filter((c) => {
    if (filters.creator_type && c.creator_type !== filters.creator_type) return false;
    if (filters.style && !c.styles.includes(filters.style)) return false;
    if (filters.city && filters.city !== 'All') {
      const target = filters.city.toLowerCase();
      const canServe =
        c.city.toLowerCase() === target ||
        c.city.toLowerCase() === 'remote' ||
        c.travels_to.some((t) => t.toLowerCase() === target || t.toLowerCase() === 'remote');
      if (!canServe) return false;
    }
    if (filters.language && !c.languages.includes(filters.language)) return false;
    if (filters.tier && c.tier !== filters.tier) return false;
    if (filters.maxPrice !== undefined) {
      // Compare against starting price or typical 3-reel / package affordability
      if (c.starting_price_aed > filters.maxPrice) return false;
    }
    if (filters.minRating !== undefined && c.rating < filters.minRating) return false;
    if (filters.idVerifiedOnly && !c.id_verified) return false;
    if (filters.portfolioVerifiedOnly && !c.portfolio_verified) return false;

    const hasStructured = Boolean(
      filters.creator_type ||
        filters.style ||
        filters.city ||
        filters.language ||
        filters.tier ||
        filters.maxPrice ||
        filters.idVerifiedOnly ||
        filters.portfolioVerifiedOnly
    );
    if (filters.query && !hasStructured) {
      const q = filters.query.toLowerCase();
      const hay = `${c.name} ${c.handle} ${c.creator_type} ${c.city} ${c.styles.join(' ')} ${c.gear} ${c.bio}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Smart matching score (0–100):
 * - creator_type match: 30
 * - style/niche match: 20
 * - location / can travel to shoot city: 15
 * - budget fit: 15
 * - rating & tier: 10
 * - language: 10
 */
export function computeMatchScore(creator: Creator, brief: Brief): number {
  // 1. Creator type (30)
  const typeScore = creator.creator_type === brief.creator_type ? 30 : 8;

  // 2. Style/niche match (20)
  const styleScore = creator.styles.includes(brief.style) ? 20 : 6;

  // 3. Location / travels_to (15)
  let locScore = 5;
  if (brief.remote || brief.location.toLowerCase().includes('remote')) {
    locScore = 15;
  } else if (creator.city.toLowerCase() === brief.location.toLowerCase()) {
    locScore = 15;
  } else if (creator.travels_to.some((t) => t.toLowerCase() === brief.location.toLowerCase())) {
    locScore = 12;
  } else if (creator.country === 'AE') {
    locScore = 9;
  }

  // 4. Budget fit (15)
  const [lo, hi] = suggestServicePrice({
    services: brief.service_keys,
    tier: creator.tier,
    qty: brief.qty,
    rush: brief.rush,
    usage: brief.usage,
  });
  const overlap = Math.min(hi, brief.budget_max) - Math.max(lo, brief.budget_min);
  let budgetScore = 6;
  if (overlap >= 0) {
    budgetScore = 15;
  } else {
    const gap = Math.abs(overlap);
    const ratio = gap / Math.max(500, brief.budget_max);
    budgetScore = Math.max(4, Math.round(15 * (1 - Math.min(1, ratio))));
  }

  // 5. Rating & tier (10)
  let ratingScore = 4;
  if (creator.rating >= 4.8 && creator.id_verified) ratingScore = 10;
  else if (creator.rating >= 4.5) ratingScore = 8;
  else if (creator.rating > 0) ratingScore = 6;
  if (creator.portfolio_verified) ratingScore = Math.min(10, ratingScore + 1);

  // 6. Language (10)
  let langScore = 6;
  if (brief.language === 'any') {
    langScore = 10;
  } else {
    const reqLangs = brief.language.split('/').map((l) => l.trim().toLowerCase());
    const matches = reqLangs.filter((l) => creator.languages.includes(l)).length;
    if (matches === reqLangs.length) langScore = 10;
    else if (matches > 0) langScore = 8;
    else langScore = 4;
  }

  return Math.min(99, Math.max(35, Math.round(typeScore + styleScore + locScore + budgetScore + ratingScore + langScore)));
}

export function computeFilterMatchScore(creator: Creator, filters: SearchFilters): number {
  let score = 74;
  if (filters.creator_type && creator.creator_type === filters.creator_type) score += 10;
  if (filters.style && creator.styles.includes(filters.style)) score += 6;
  if (filters.city && creator.city.toLowerCase() === filters.city.toLowerCase()) score += 4;
  if (filters.language && creator.languages.includes(filters.language)) score += 3;
  if (creator.id_verified && creator.portfolio_verified) score += 2;
  if (creator.rating >= 4.9) score += 1;
  return Math.min(99, score);
}

export function generateTemplateBrief(params: {
  title: string;
  creatorType: CreatorType;
  style: string;
  deliverables: string;
  location: string;
  shootDate: string;
  usage: 'organic' | 'paid_ads';
}): string {
  const { title, creatorType, style, deliverables, location, shootDate, usage } = params;
  const usageText =
    usage === 'paid_ads'
      ? 'Paid ads usage rights included for social amplification.'
      : 'Organic social posting only.';
  return `Looking for a reliable ${creatorType} for "${title || 'upcoming content shoot'}".\n\n• Style: ${style} — clean natural lighting, crisp pacing, vertical-first framing.\n• Deliverables: ${deliverables || '3 edited reels'}.\n• Shoot: ${location || 'Dubai'} · ${shootDate || 'Flexible this week'}.\n• Usage: ${usageText}\n• Escrow protected: funds held before shoot day and released on final approval (1 revision included).`;
}
