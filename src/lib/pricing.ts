import seedData from '../../data/seed.json';
import {
  BenchmarkEntry,
  CreatorServicesPricing,
  CreatorTier,
  CreatorType,
  InfluencerTier,
  PlatformType,
  ServiceKey,
  UsageRights,
} from '@/types/models';

export const BENCHMARKS = seedData.benchmarks as unknown as Record<
  PlatformType,
  Record<InfluencerTier, BenchmarkEntry>
>;

export const CREATOR_PRICING: CreatorServicesPricing = {
  base_aed: {
    photo_session_hour: 500,
    reel_shoot: 800,
    reel_edit: 250,
    long_edit_minute: 120,
    ugc_video: 600,
    product_photo_set: 900,
    thumbnail_design: 150,
    script: 200,
    half_day_shoot: 1800,
    day_shoot: 3200,
  },
  tier_mult: {
    new: 0.8,
    rising: 1.0,
    pro: 1.4,
  },
  rush_mult: 1.3,
  usage_mult: {
    organic: 1.0,
    paid_ads: 1.5,
  },
  range_spread: 0.2,
};

export function getInfluencerTier(followers: number): InfluencerTier {
  if (followers < 10000) return 'nano';
  if (followers < 50000) return 'micro';
  return 'mid';
}

export function isVerifiedInfluencerStats(
  platform: PlatformType,
  followers: number,
  er: number,
  hasStats = true
): boolean {
  if (!hasStats) return false;
  const v = BENCHMARKS[platform][getInfluencerTier(followers)].verify;
  return er >= v[0] && er <= v[1];
}

export function getBenchmarkNarrative(
  platform: PlatformType,
  followers: number,
  er: number
): string {
  const t = getInfluencerTier(followers);
  const b = BENCHMARKS[platform][t];
  const platName = platform.charAt(0).toUpperCase() + platform.slice(1);
  if (er >= b.typical[0] && er <= b.typical[1]) {
    return `${er}%: within the normal range for ${t} ${platName} influencers`;
  }
  if (er > b.typical[1] && er <= b.verify[1]) {
    return `${er}%: above typical (${b.typical[0]}–${b.typical[1]}%) for ${t} ${platName}`;
  }
  if (er < b.typical[0] && er >= b.verify[0]) {
    return `${er}%: below typical (${b.typical[0]}–${b.typical[1]}%) for ${t} ${platName}`;
  }
  return `${er}%: outside benchmark verification band (${b.verify[0]}–${b.verify[1]}%)`;
}

function round50(x: number): number {
  return Math.round(x / 50) * 50;
}

/**
 * Service-based creator pricing suggestion (indicative):
 * mid = sum(base[service]) × tier_mult × qty × rush_mult × usage_mult
 * range = mid × (0.8, 1.2), rounded to 50 AED.
 *
 * Demo check: rising videographer, ['reel_shoot', 'reel_edit'], qty 3, organic:
 * (800 + 250) * 1.0 * 3 * 1.0 * 1.0 = 3,150 -> [2500, 3800]
 */
export function suggestServicePrice(params: {
  services: ServiceKey[];
  tier?: CreatorTier;
  qty?: number;
  rush?: boolean;
  usage?: UsageRights;
}): [number, number] {
  const {
    services,
    tier = 'rising',
    qty = 1,
    rush = false,
    usage = 'organic',
  } = params;
  const list: ServiceKey[] = services.length > 0 ? services : ['reel_shoot'];
  const baseSum = list.reduce(
    (acc, key) => acc + (CREATOR_PRICING.base_aed[key] ?? 600),
    0
  );
  const tierMult = CREATOR_PRICING.tier_mult[tier] ?? 1.0;
  const rushMult = rush ? CREATOR_PRICING.rush_mult : 1.0;
  const usageMult = CREATOR_PRICING.usage_mult[usage] ?? 1.0;
  const mid = baseSum * tierMult * Math.max(1, qty) * rushMult * usageMult;
  const lo = mid * (1 - CREATOR_PRICING.range_spread);
  const hi = mid * (1 + CREATOR_PRICING.range_spread);
  return [round50(lo), round50(hi)];
}

export function defaultServicesForCreatorType(type: CreatorType): ServiceKey[] {
  switch (type) {
    case 'videographer':
      return ['reel_shoot', 'reel_edit'];
    case 'photographer':
      return ['product_photo_set'];
    case 'editor':
      return ['reel_edit'];
    case 'ugc':
      return ['ugc_video'];
    case 'designer':
      return ['thumbnail_design'];
    case 'writer':
      return ['script'];
  }
}

export function parseBriefDeliverables(text: string, creatorType: CreatorType): {
  services: ServiceKey[];
  qty: number;
} {
  const lower = text.toLowerCase();
  const numMatch = lower.match(/\b(\d+)\b/);
  const qty = numMatch ? Math.min(12, Math.max(1, parseInt(numMatch[1], 10))) : 1;

  if ((lower.includes('shoot') && lower.includes('edit')) || lower.includes('shoot + edit')) {
    return { services: ['reel_shoot', 'reel_edit'], qty };
  }
  if (lower.includes('full day') || lower.includes('day shoot')) {
    return { services: ['day_shoot'], qty: 1 };
  }
  if (lower.includes('half day')) {
    return { services: ['half_day_shoot'], qty: 1 };
  }
  if (lower.includes('ugc')) {
    return { services: ['ugc_video'], qty };
  }
  if (lower.includes('thumbnail') || lower.includes('graphic')) {
    return { services: ['thumbnail_design'], qty };
  }
  if (lower.includes('script')) {
    return { services: ['script'], qty };
  }
  if (lower.includes('product photo') || lower.includes('photo set') || lower.includes('photos')) {
    return { services: ['product_photo_set'], qty: Math.min(qty, 3) };
  }
  if (lower.includes('hour')) {
    return { services: ['photo_session_hour'], qty };
  }
  if (lower.includes('edit') || lower.includes('tiktok')) {
    return { services: ['reel_edit'], qty };
  }
  if (lower.includes('reel') || lower.includes('video')) {
    return { services: defaultServicesForCreatorType(creatorType), qty };
  }
  return { services: defaultServicesForCreatorType(creatorType), qty };
}

export function buildPriceHistogram(lo: number, hi: number): { value: number; height: number; inBand: boolean }[] {
  const minVal = Math.max(150, round50(lo * 0.55));
  const maxVal = round50(hi * 1.45);
  const buckets = 10;
  const step = Math.max(50, (maxVal - minVal) / buckets);
  const mid = (lo + hi) / 2;
  const sigma = Math.max(200, (hi - lo) * 0.75);

  return Array.from({ length: buckets }, (_, i) => {
    const val = round50(minVal + step * (i + 0.5));
    const dist = (val - mid) / sigma;
    const gaussian = Math.exp(-0.5 * dist * dist);
    const height = Math.max(0.18, Math.min(1, gaussian));
    return { value: val, height, inBand: val >= lo && val <= hi };
  });
}

export const CREATOR_TYPE_LABELS: Record<CreatorType, string> = {
  videographer: 'Videographers',
  photographer: 'Photographers',
  editor: 'Editors',
  ugc: 'UGC',
  designer: 'Designers',
  writer: 'Writers',
};

export const CREATOR_TYPE_SINGULAR: Record<CreatorType, string> = {
  videographer: 'Videographer',
  photographer: 'Photographer',
  editor: 'Video Editor',
  ugc: 'UGC Creator',
  designer: 'Designer',
  writer: 'Scriptwriter',
};

export const UNIT_LABELS: Record<string, string> = {
  per_hour: '/ hr',
  per_reel: '/ reel',
  per_edit: '/ edit',
  per_video: '/ video',
  per_design: '/ design',
  per_script: '/ script',
  half_day: '/ half-day',
  day: '/ day',
};
