import { Creator, Job, SearchFilters } from '@/types/models';
import { BENCHMARKS, getTier, suggestPrice } from './pricing';

const NICHE_KEYWORDS: Record<string, string[]> = {
  'Food & Dining': ['food', 'cafe', 'café', 'coffee', 'restaurant', 'dining', 'eat', 'chef', 'dessert', 'ramadan', 'iftar', 'brunch'],
  Fashion: ['fashion', 'style', 'abaya', 'modest', 'clothing', 'apparel', 'outfit'],
  Beauty: ['beauty', 'makeup', 'skincare', 'spf', 'serum', 'cosmetic', 'glow', 'bridal'],
  'Fitness & Wellness': ['fitness', 'gym', 'workout', 'wellness', 'health', 'sport', 'protein'],
  'Travel & Hospitality': ['travel', 'hotel', 'staycation', 'glamping', 'tourism', 'hospitality', 'desert'],
  'Tech & Gaming': ['tech', 'gaming', 'gadget', 'phone', 'laptop', 'esports', 'app'],
  'Real Estate': ['real estate', 'property', 'villa', 'apartment', 'home', 'off-plan'],
  Automotive: ['auto', 'car', 'automotive', 'ev', 'supercar', 'drive', 'motors'],
  'Lifestyle & Family': ['lifestyle', 'family', 'mama', 'mom', 'kids', 'toddler', 'parenting'],
  Luxury: ['luxury', 'luxe', 'watch', 'designer', 'vip'],
};

const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Riyadh'];

export function parseNaturalLanguageSearch(query: string): SearchFilters {
  const q = query.trim().toLowerCase();
  if (!q) return {};

  const filters: SearchFilters = {};

  // Niche
  for (const [niche, keywords] of Object.entries(NICHE_KEYWORDS)) {
    if (keywords.some((kw) => q.includes(kw))) {
      filters.niche = niche;
      break;
    }
  }

  // City
  for (const city of CITIES) {
    if (q.includes(city.toLowerCase())) {
      filters.city = city;
      break;
    }
  }

  // Language
  if (q.includes('arabic') || q.includes('عربي') || q.includes('ar-speaking')) {
    filters.language = 'ar';
  } else if (q.includes('english')) {
    filters.language = 'en';
  } else if (q.includes('french')) {
    filters.language = 'fr';
  } else if (q.includes('hindi')) {
    filters.language = 'hi';
  }

  // Platform
  if (q.includes('tiktok')) filters.platform = 'tiktok';
  else if (q.includes('instagram') || q.includes('insta') || q.includes('reel')) filters.platform = 'instagram';
  else if (q.includes('youtube')) filters.platform = 'youtube';

  // Follower caps: "under 50k", "below 20k", "over 10k", "nano", "micro", "mid"
  const underMatch = q.match(/(?:under|below|less than|<)\s*(\d+(?:\.\d+)?)\s*(k|m)?\s*(?:followers)?/);
  if (underMatch) {
    const num = parseFloat(underMatch[1]);
    const mult = underMatch[2] === 'm' ? 1000000 : underMatch[2] === 'k' ? 1000 : 1;
    const val = Math.round(num * mult);
    if (q.includes('aed') && !q.includes('follower') && !underMatch[2]) {
      filters.maxPrice = val;
    } else if (val >= 1000 || underMatch[2]) {
      filters.maxFollowers = val;
    }
  }

  const overMatch = q.match(/(?:over|above|more than|>)\s*(\d+(?:\.\d+)?)\s*(k|m)?/);
  if (overMatch) {
    const num = parseFloat(overMatch[1]);
    const mult = overMatch[2] === 'm' ? 1000000 : overMatch[2] === 'k' ? 1000 : 1;
    filters.minFollowers = Math.round(num * mult);
  }

  if (q.includes('nano')) filters.maxFollowers = 10000;
  if (q.includes('micro')) {
    filters.minFollowers = 10000;
    filters.maxFollowers = 50000;
  }

  // Price cap: "under 5000 aed" / "budget 4000"
  const priceMatch = q.match(/(?:aed|budget|under)\s*(\d{3,6})\s*(?:aed)?/);
  if (priceMatch && (q.includes('aed') || q.includes('budget'))) {
    filters.maxPrice = parseInt(priceMatch[1], 10);
  }

  if (q.includes('verified')) filters.verifiedOnly = true;
  if (q.includes('permit')) filters.permitOnly = true;

  return filters;
}

export function filterCreators(creators: Creator[], filters: SearchFilters): Creator[] {
  return creators.filter((c) => {
    if (filters.niche && !c.niches.includes(filters.niche)) return false;
    if (filters.city && c.location.city.toLowerCase() !== filters.city.toLowerCase()) return false;
    if (filters.language && !c.languages.includes(filters.language)) return false;
    if (filters.platform && c.platform !== filters.platform) return false;
    if (filters.maxFollowers !== undefined && c.followers > filters.maxFollowers) return false;
    if (filters.minFollowers !== undefined && c.followers < filters.minFollowers) return false;
    if (filters.minEr !== undefined && c.engagement_rate < filters.minEr) return false;
    if (filters.maxPrice !== undefined && c.starting_price_aed > filters.maxPrice) return false;
    if (filters.verifiedOnly && !c.verified_stats) return false;
    if (filters.permitOnly && !c.permit_verified) return false;
    return true;
  });
}

/**
 * Smart matching score (0–100):
 * - niche match: 35
 * - budget fit (creator suggested range vs job budget): 25
 * - location: 15
 * - engagement quality (ER vs median, verified): 15
 * - language: 10
 */
export function computeMatchScore(creator: Creator, job: Job): number {
  let score = 0;

  // 1. Niche match (35)
  if (creator.niches[0] === job.niche) {
    score += 35;
  } else if (creator.niches.includes(job.niche)) {
    score += 26;
  } else {
    score += 6;
  }

  // 2. Budget fit (25)
  const [sugLo, sugHi] = suggestPrice(
    creator.platform,
    creator.followers,
    creator.engagement_rate,
    job.niche,
    job.deliverable_type,
    job.deliverable_qty
  );
  const overlapLo = Math.max(sugLo, job.budget_min);
  const overlapHi = Math.min(sugHi, job.budget_max);
  if (overlapHi >= overlapLo) {
    // Full or partial overlap
    const mid = (sugLo + sugHi) / 2;
    if (mid >= job.budget_min && mid <= job.budget_max) {
      score += 25;
    } else {
      score += 21;
    }
  } else {
    const gap = overlapLo - overlapHi;
    const ratio = gap / Math.max(job.budget_max, 1000);
    score += Math.max(4, Math.round(18 * Math.exp(-ratio * 1.5)));
  }

  // 3. Location (15)
  const jobLoc = job.location.toLowerCase();
  const city = creator.location.city.toLowerCase();
  if (jobLoc.includes(city)) {
    score += 15;
  } else if ((jobLoc.includes('uae') || jobLoc.includes('remote')) && creator.location.country === 'AE') {
    score += 12;
  } else if (creator.location.country === 'AE') {
    score += 8;
  } else {
    score += 4;
  }

  // 4. Engagement quality (15)
  const t = getTier(creator.followers);
  const median = BENCHMARKS[creator.platform][t].median;
  if (creator.verified_stats) {
    const ratio = creator.engagement_rate / median;
    if (ratio >= 1.15) score += 15;
    else if (ratio >= 0.9) score += 13;
    else score += 10;
  } else {
    score += 3;
  }

  // 5. Language (10)
  const reqLangs = job.language.toLowerCase();
  if (reqLangs === 'any') {
    score += 10;
  } else {
    const parts = reqLangs.split('/').map((s) => s.trim());
    const matched = parts.filter((l) => creator.languages.includes(l)).length;
    if (matched === parts.length) score += 10;
    else if (matched > 0) score += 7;
    else score += 2;
  }

  return Math.min(99, Math.max(20, Math.round(score)));
}

export function computeFilterMatchScore(creator: Creator, filters: SearchFilters): number {
  let score = 68;
  if (filters.niche && creator.niches[0] === filters.niche) score += 12;
  if (filters.city && creator.location.city.toLowerCase() === filters.city.toLowerCase()) score += 6;
  if (filters.language && creator.languages.includes(filters.language)) score += 5;
  if (creator.verified_stats) score += 5;
  if (creator.permit_verified) score += 3;
  const median = BENCHMARKS[creator.platform][getTier(creator.followers)].median;
  if (creator.engagement_rate > median) score += 2;
  return Math.min(98, score);
}

export function generateTemplateBrief(params: {
  title: string;
  niche: string;
  deliverables: string;
  location: string;
  language: string;
  brandName: string;
}): string {
  const { title, niche, deliverables, location, language, brandName } = params;
  const langLabel =
    language === 'ar'
      ? 'Arabic'
      : language === 'ar/en' || language === 'en/ar'
      ? 'bilingual Arabic & English'
      : 'English';

  return `${brandName} is looking for a verified ${niche} creator based in ${location} for "${title || 'our upcoming campaign'}".

Deliverables: ${deliverables || 'Short-form video content'}.
Tone & style: Authentic, story-driven ${langLabel} content tailored to UAE/GCC audiences with natural product integration and clear hook in the first 2 seconds.

What we provide: Full creative brief, product/venue access, fast feedback within 24 hours, and guaranteed AED escrow funding before production begins.`;
}
