import seedData from '../../data/seed.json';
import { DeliverableType, PlatformType, TierType, UsageRights } from '@/types/models';

export const BENCHMARKS = seedData.benchmarks as Record<
  PlatformType,
  Record<TierType, { followers: [number, number]; typical: [number, number]; median: number; verify: [number, number] }>
>;

export const PRICING = seedData.pricing as unknown as {
  base_aed: Record<PlatformType, Record<TierType, number>>;
  deliverable_mult: Record<DeliverableType, number>;
  niche_mult: Record<string, number>;
  usage_mult: Record<UsageRights, number>;
  engagement_mult_clamp: [number, number];
  range_spread: number;
};

export function getTier(followers: number): TierType {
  if (followers < 10000) return 'nano';
  if (followers < 50000) return 'micro';
  return 'mid';
}

export function suggestPrice(
  platform: PlatformType,
  followers: number,
  er: number,
  niche: string,
  deliverable: DeliverableType = 'post',
  qty = 1,
  usage: UsageRights = 'organic_only'
): [number, number] {
  const t = getTier(followers);
  const b = BENCHMARKS[platform][t];
  const [minClamp, maxClamp] = PRICING.engagement_mult_clamp;
  const engMult = Math.max(minClamp, Math.min(maxClamp, er / b.median));
  const delivMult = PRICING.deliverable_mult[deliverable] ?? 1.0;
  const nicheMult = PRICING.niche_mult[niche] ?? 1.0;
  const usageMult = PRICING.usage_mult[usage] ?? 1.0;
  const mid = PRICING.base_aed[platform][t] * delivMult * nicheMult * engMult * usageMult * qty;
  const lo = mid * (1 - PRICING.range_spread);
  const hi = mid * (1 + PRICING.range_spread);
  const round50 = (x: number) => Math.round(x / 50) * 50;
  return [round50(lo), round50(hi)];
}

export function isVerifiedStats(
  platform: PlatformType,
  followers: number,
  er: number,
  hasStats = true
): boolean {
  if (!hasStats) return false;
  const v = BENCHMARKS[platform][getTier(followers)].verify;
  return er >= v[0] && er <= v[1];
}

export function getBenchmarkNarrative(platform: PlatformType, followers: number, er: number): {
  status: 'within' | 'above' | 'below' | 'anomaly';
  text: string;
} {
  const t = getTier(followers);
  const b = BENCHMARKS[platform][t];
  const platName = platform === 'instagram' ? 'Instagram' : platform === 'tiktok' ? 'TikTok' : 'YouTube';
  const verified = isVerifiedStats(platform, followers, er);
  if (!verified) {
    if (er < b.verify[0]) {
      return {
        status: 'anomaly',
        text: `${er}%: below the expected ${b.verify[0]}–${b.verify[1]}% range for ${t} ${platName} creators`,
      };
    }
    return {
      status: 'anomaly',
      text: `${er}%: unusually high (outside ${b.verify[0]}–${b.verify[1]}% band for ${t} ${platName} creators)`,
    };
  }
  if (er > b.typical[1]) {
    return {
      status: 'above',
      text: `${er}%: above the typical ${b.typical[0]}–${b.typical[1]}% range for ${t} ${platName} creators`,
    };
  }
  if (er < b.typical[0]) {
    return {
      status: 'below',
      text: `${er}%: slightly below typical ${b.typical[0]}–${b.typical[1]}% for ${t} ${platName} creators`,
    };
  }
  return {
    status: 'within',
    text: `${er}%: within the normal range for ${t} ${platName} creators`,
  };
}

export function buildPriceHistogram(lo: number, hi: number): { value: number; height: number; inBand: boolean }[] {
  const minVal = Math.max(200, Math.round((lo * 0.45) / 50) * 50);
  const maxVal = Math.round((hi * 1.55) / 50) * 50;
  const buckets = 12;
  const step = (maxVal - minVal) / buckets;
  const mid = (lo + hi) / 2;
  const spread = Math.max((hi - lo) / 1.8, 300);

  return Array.from({ length: buckets }, (_, idx) => {
    const val = minVal + step * (idx + 0.5);
    const z = (val - mid) / spread;
    const gaussian = Math.exp(-0.5 * z * z);
    const height = Math.max(0.14, Math.min(1, gaussian * 0.95 + 0.08));
    return {
      value: Math.round(val),
      height,
      inBand: val >= lo && val <= hi,
    };
  });
}

export function parseDeliverableSummary(text: string): { type: DeliverableType; qty: number } {
  const lower = text.toLowerCase();
  const qtyMatch = lower.match(/(\d+)\s*[×x]?\s*(tiktok|reel|ugc|story|stories|youtube|video|photo|post|short)/);
  const qty = qtyMatch ? Math.max(1, Math.min(20, parseInt(qtyMatch[1], 10))) : 1;
  if (lower.includes('tiktok')) return { type: 'tiktok', qty };
  if (lower.includes('ugc')) return { type: 'ugc_video', qty };
  if (lower.includes('reel')) return { type: 'reel', qty };
  if (lower.includes('youtube') || lower.includes('video')) return { type: 'video', qty };
  if (lower.includes('photo')) return { type: 'photo_set', qty: 1 };
  if (lower.includes('story') || lower.includes('stories')) return { type: 'story', qty };
  return { type: 'post', qty };
}
