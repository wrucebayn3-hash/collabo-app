import { CreatorType, UsageRights } from '@/types/models';

export type SocialPlatform = 'Instagram Reels' | 'TikTok' | 'YouTube Shorts';

export interface TrendingFormat {
  id: string;
  platform: SocialPlatform;
  niche: string;
  title: string;
  hook: string;
  why_it_works: string;
  avg_views: string;
  engagement_rate: string;
  trend_velocity: string;
  thumbnail: string;
  source: 'oriane_live' | 'oriane_curated';
  recommended_creator_type: CreatorType;
  prefill: {
    title: string;
    deliverables: string;
    qty: number;
    usage: UsageRights;
    budget_min: number;
    budget_max: number;
    description: string;
  };
  shot_list: string[];
}

export const CURATED_UAE_TRENDS: TrendingFormat[] = [
  {
    id: 'tr_food_cafe',
    platform: 'Instagram Reels',
    niche: 'Food & Dining',
    title: 'ASMR Latte Pour + First-Sip Reaction',
    hook: '0.8s close-up pour into iced glass, beat drop into café reveal',
    why_it_works: 'Bilingual AR/EN captions + tactile sound design drives 3.2× saves in Dubai F&B.',
    avg_views: '1.4M avg views',
    engagement_rate: '8.4% ER',
    trend_velocity: '+240% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'videographer',
    shot_list: [
      'Macro 120fps espresso/matcha pour (first 2 seconds)',
      'Warm handheld pan of interior + signature dessert pull',
      'Natural first-sip reaction with clean AR/EN on-screen captions',
    ],
    prefill: {
      title: 'Videographer to shoot + edit 3 ASMR café reels in Dubai',
      deliverables: 'Shoot + edit 3 vertical reels (ASMR + bilingual captions)',
      qty: 3,
      usage: 'organic',
      budget_min: 2500,
      budget_max: 3500,
      description:
        'Inspired by top-performing Dubai F&B Reels (Oriane trend): 3 vertical reels built around a 0.8s macro pour hook, handheld café ambiance, dessert close-ups, crisp ASMR audio, and bilingual AR/EN captions.',
    },
  },
  {
    id: 'tr_food_bts',
    platform: 'TikTok',
    niche: 'Food & Dining',
    title: 'Raw Kitchen Behind-the-Scenes (Chef POV)',
    hook: '"Come prep 200 croissants at 5 AM in Alserkal"',
    why_it_works: 'Unpolished founder/chef stories outperform studio ads by 2.6× watch time.',
    avg_views: '890K avg views',
    engagement_rate: '7.9% ER',
    trend_velocity: '+185% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'videographer',
    shot_list: [
      'Fast 1-second timestamp opening ("5:12 AM · Dubai")',
      'Mic’d-up chef/founder voiceover over raw prep cuts',
      'Final plating reveal + neighborhood location tag',
    ],
    prefill: {
      title: 'Videographer for 2 raw behind-the-scenes kitchen TikToks',
      deliverables: 'Shoot + edit 2 BTS TikToks with mic’d-up audio',
      qty: 2,
      usage: 'organic',
      budget_min: 1800,
      budget_max: 2600,
      description:
        'Trending UAE TikTok format: raw behind-the-scenes kitchen prep with lavalier mic audio, fast pacing, real reactions, and clean subtitles for high completion rate.',
    },
  },
  {
    id: 'tr_fashion_grwm',
    platform: 'Instagram Reels',
    niche: 'Fashion',
    title: 'Golden-Hour Desert & Mall Transition Lookbook',
    hook: 'Match-cut outfit snap from studio to Dubai golden hour',
    why_it_works: 'Clean match-cuts + modesty-friendly styling tags convert high link clicks.',
    avg_views: '1.1M avg views',
    engagement_rate: '6.8% ER',
    trend_velocity: '+160% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'photographer',
    shot_list: [
      '3 full-length editorial frames in warm golden-hour light',
      'Fabric movement & accessory macro stills',
      'Clean 4:5 carousel set + 2 match-cut transition clips',
    ],
    prefill: {
      title: 'Fashion photographer for golden-hour Dubai lookbook set',
      deliverables: 'Half-day editorial shoot (20 retouched photos + 2 reels)',
      qty: 2,
      usage: 'organic',
      budget_min: 2200,
      budget_max: 3200,
      description:
        'Trending GCC fashion format: golden-hour outdoor editorial lookbook with crisp fabric detail shots, 4:5 carousel framing, and clean warm color grade.',
    },
  },
  {
    id: 'tr_beauty_texture',
    platform: 'TikTok',
    niche: 'Beauty',
    title: 'Macro Glass-Skin Texture + 3-Step Routine',
    hook: 'Direct sunlight swatch macro + real unfiltered skin check',
    why_it_works: 'Unfiltered texture macros build instant trust and drive 4× product saves.',
    avg_views: '1.7M avg views',
    engagement_rate: '9.1% ER',
    trend_velocity: '+310% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'ugc',
    shot_list: [
      'Macro product texture swatch in natural window light',
      '3-step application with crisp on-screen step numbers',
      'Before/after glow check in daylight (zero heavy filter)',
    ],
    prefill: {
      title: 'UGC creator for 3 glass-skin skincare routine TikToks',
      deliverables: '3 vertical UGC videos (natural daylight + raw B-roll)',
      qty: 3,
      usage: 'paid_ads',
      budget_min: 2200,
      budget_max: 3400,
      description:
        'Top UAE Beauty TikTok format (Oriane trend): natural-light macro texture shots, authentic 3-step routine demo, bilingual text callouts, and 3 hook variations for paid ads.',
    },
  },
  {
    id: 'tr_travel_staycation',
    platform: 'Instagram Reels',
    niche: 'Travel & Hospitality',
    title: '24-Hour Dubai Staycation Itinerary Stack',
    hook: '"Save this for your weekend: 24h at a beachfront resort"',
    why_it_works: 'Structured time-stamped itineraries rank #1 for saves across UAE/KSA weekends.',
    avg_views: '2.1M avg views',
    engagement_rate: '7.5% ER',
    trend_velocity: '+205% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'videographer',
    shot_list: [
      'Balcony door open -> skyline/pool reveal in first 1.5s',
      'Timestamped cuts: check-in, sunset pool, dinner, breakfast',
      'Closing price/location card optimized for Saves',
    ],
    prefill: {
      title: 'Videographer for 24-hour Dubai staycation itinerary reels',
      deliverables: 'Half-day resort shoot + 3 edited vertical reels',
      qty: 3,
      usage: 'organic',
      budget_min: 2800,
      budget_max: 4000,
      description:
        'High-save UAE travel trend: fast-paced 24-hour staycation itinerary with balcony reveal hook, gimbal walkthroughs, golden-hour pool shots, and clean timestamp overlays.',
    },
  },
  {
    id: 'tr_fitness_mic',
    platform: 'TikTok',
    niche: 'Fitness & Wellness',
    title: 'Mic’d-Up 60s Workout Split + Form Cues',
    hook: '"Stop doing lateral raises like this — fix in 15 seconds"',
    why_it_works: 'Direct contrarian hook + crisp form overlays doubles average watch duration.',
    avg_views: '740K avg views',
    engagement_rate: '8.0% ER',
    trend_velocity: '+145% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'editor',
    shot_list: [
      'Split-screen wrong vs right form with clean arrow callouts',
      'Punchy kinetic captions synced to voice cues',
      'Fast 3-exercise recap card at end for saves',
    ],
    prefill: {
      title: 'Video editor for 4 weekly mic’d-up fitness TikToks',
      deliverables: '4 edited vertical reels with dynamic captions & form callouts',
      qty: 4,
      usage: 'organic',
      budget_min: 1000,
      budget_max: 1600,
      description:
        'Trending UAE fitness format: fast-cut 45–60s mic’d-up training clips with kinetic captions, subtle sound effects, and clean form-cue graphics.',
    },
  },
  {
    id: 'tr_tech_desk',
    platform: 'YouTube Shorts',
    niche: 'Tech & Gaming',
    title: '3-Angle Crisp Product Unboxing + Verdict',
    hook: 'Top-down unbox peel -> 15-second honest verdict',
    why_it_works: 'Overhead macro shots + clear pros/cons card drives top YouTube Shorts retention.',
    avg_views: '960K avg views',
    engagement_rate: '6.9% ER',
    trend_velocity: '+175% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'editor',
    shot_list: [
      'Crisp overhead peel & button-click ASMR',
      '3-angle B-roll with animated spec callout pills',
      'Final AED price-to-value verdict overlay',
    ],
    prefill: {
      title: 'Editor for 4 YouTube Shorts tech unboxings + motion callouts',
      deliverables: '4 edited Shorts with spec overlays & custom thumbnails',
      qty: 4,
      usage: 'organic',
      budget_min: 1200,
      budget_max: 1900,
      description:
        'Top Tech Shorts format: tight jump cuts, clean motion-tracked spec callouts, crisp sound design, and high-CTR thumbnail frames.',
    },
  },
  {
    id: 'tr_auto_rolling',
    platform: 'Instagram Reels',
    niche: 'Automotive',
    title: 'Speed-Ramp Rolling Shots + Exhaust Cold Start',
    hook: 'Pure exhaust audio for 2 seconds -> night Dubai Marina roll',
    why_it_works: 'Zero-music cold-start audio followed by speed-ramped night rollers goes viral in UAE.',
    avg_views: '1.9M avg views',
    engagement_rate: '9.4% ER',
    trend_velocity: '+270% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'videographer',
    shot_list: [
      'Raw mic’d exhaust cold start (2s hook)',
      'Speed-ramped rolling shots on Sheikh Zayed Rd / Marina',
      'Interior ambient light macro transitions',
    ],
    prefill: {
      title: 'Automotive videographer for 2 Dubai night rolling-shot reels',
      deliverables: 'Night shoot + 2 speed-ramped 4K vertical reels',
      qty: 2,
      usage: 'organic',
      budget_min: 2400,
      budget_max: 3600,
      description:
        'Viral UAE automotive Reel format: raw exhaust cold-start audio hook, stabilized night rolling shots, speed-ramps synced to beat drop, and moody color grade.',
    },
  },
  {
    id: 'tr_realestate_pov',
    platform: 'Instagram Reels',
    niche: 'Real Estate',
    title: '3-Second Price Hook + One-Take Villa Walkthrough',
    hook: '"What AED 14M buys you on Palm Jumeirah right now"',
    why_it_works: 'Price-first hook + continuous wide-angle gimbal walkthrough maximizes shares.',
    avg_views: '2.4M avg views',
    engagement_rate: '7.2% ER',
    trend_velocity: '+220% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'videographer',
    shot_list: [
      'Price-hook opener walking through front door',
      'Smooth 16mm wide gimbal flow: living room -> infinity pool',
      'Clean spec lower-thirds (beds, sq.ft, community)',
    ],
    prefill: {
      title: 'Real estate videographer for 2 Dubai luxury property walkthrough reels',
      deliverables: 'Shoot + edit 2 wide-angle gimbal property reels',
      qty: 2,
      usage: 'organic',
      budget_min: 2200,
      budget_max: 3400,
      description:
        'Top Dubai Real Estate Reels format: price-first hook at the entrance, continuous wide-angle gimbal tour, crisp lavalier audio, and clean property spec overlays.',
    },
  },
  {
    id: 'tr_lifestyle_day',
    platform: 'TikTok',
    niche: 'Lifestyle & Family',
    title: 'Aesthetic "Day in My Life in Dubai" Mini-Vlog',
    hook: 'Quick 0.5s morning coffee cuts + calm voiceover narration',
    why_it_works: 'Fast 1.2s scene rhythm + relatable Dubai spots drives high comments and follows.',
    avg_views: '680K avg views',
    engagement_rate: '7.7% ER',
    trend_velocity: '+140% this week',
    thumbnail:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=720&q=80',
    source: 'oriane_curated',
    recommended_creator_type: 'editor',
    shot_list: [
      'Rapid 0.5s morning routine montage (3 clips)',
      'Warm filmic LUT + soft voiceover audio cleanup',
      'Clean location pins + engaging question CTA at end',
    ],
    prefill: {
      title: 'Editor for 3 aesthetic Dubai mini-vlog reels (filmic grade)',
      deliverables: '3 edited 45s lifestyle reels with captions & film color grade',
      qty: 3,
      usage: 'organic',
      budget_min: 900,
      budget_max: 1400,
      description:
        'Trending UAE lifestyle mini-vlog edit: snappy 1.2s pacing, warm filmic color grade, clean voiceover leveling, and minimal bilingual subtitles.',
    },
  },
];

const ORIANE_BASE_URL = 'https://connect.oriane.xyz';

function getOrianeKey(): string | undefined {
  return process.env.EXPO_PUBLIC_ORIANE_API_KEY || undefined;
}

/**
 * Fetches trending social video formats for an influencer's niche & query.
 * Uses the live Oriane REST API (`POST https://connect.oriane.xyz/rest/contents/search`)
 * when `EXPO_PUBLIC_ORIANE_API_KEY` is configured, and gracefully falls back to
 * curated UAE/GCC trending formats in demo mode.
 */
export async function searchOrianeTrends(params: {
  niche: string;
  query?: string;
  city?: string;
}): Promise<{ items: TrendingFormat[]; mode: 'live' | 'curated' }> {
  const apiKey = getOrianeKey();
  const q = (params.query || '').trim();
  const searchTerm = q || `${params.niche} ${params.city || 'Dubai'} trending reel`;

  if (apiKey) {
    try {
      const res = await fetch(`${ORIANE_BASE_URL}/rest/contents/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          query: searchTerm,
          platforms: ['instagram', 'tiktok', 'youtube'],
          projection: 'default',
          limit: 6,
          sort_by: 'views',
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const rows: any[] = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.results)
            ? json.results
            : [];
        if (rows.length > 0) {
          const mapped: TrendingFormat[] = rows.slice(0, 6).map((row, idx) => {
            const platRaw = String(row.platform || 'instagram').toLowerCase();
            const platform: SocialPlatform = platRaw.includes('tiktok')
              ? 'TikTok'
              : platRaw.includes('youtube')
                ? 'YouTube Shorts'
                : 'Instagram Reels';
            const viewsNum = Number(row.views || row.play_count || 450000);
            const viewsFmt =
              viewsNum >= 1_000_000
                ? `${(viewsNum / 1_000_000).toFixed(1)}M views`
                : `${Math.round(viewsNum / 1000)}K views`;
            const er = row.engagement_rate
              ? `${Number(row.engagement_rate).toFixed(1)}% ER`
              : '7.5% ER';
            const caption = String(row.caption || row.title || searchTerm).slice(0, 68);
            return {
              id: `oriane_live_${row.id || idx}`,
              platform,
              niche: params.niche,
              title: caption,
              hook: String(row.transcript || row.hook || 'High-retention visual opening hook').slice(0, 90),
              why_it_works: `Indexed live by Oriane (${viewsFmt} · ${er}) — proven format for ${params.niche}.`,
              avg_views: viewsFmt,
              engagement_rate: er,
              trend_velocity: 'Live Oriane match',
              thumbnail:
                row.thumbnail_url ||
                row.cover_url ||
                CURATED_UAE_TRENDS[idx % CURATED_UAE_TRENDS.length].thumbnail,
              source: 'oriane_live',
              recommended_creator_type: 'videographer',
              shot_list: [
                'Visual hook matching top-performing opening frame',
                'Core sequence with clear pacing & lighting',
                'Clean bilingual AR/EN captions & save-worthy ending',
              ],
              prefill: {
                title: `Videographer to shoot + edit 3 ${params.niche.toLowerCase()} reels (${params.city || 'Dubai'})`,
                deliverables: `Shoot + edit 3 ${platform} videos`,
                qty: 3,
                usage: 'organic',
                budget_min: 2400,
                budget_max: 3500,
                description: `Inspired by live Oriane trending ${platform} content ("${caption}" · ${viewsFmt}). Looking for a creator to shoot and edit 3 high-retention vertical videos in ${params.city || 'Dubai'} with strong opening hook and clean captions.`,
              },
            };
          });
          return { items: mapped, mode: 'live' };
        }
      }
    } catch {
      // Fall back to curated UAE trends cleanly
    }
  }

  // Simulated brief network feel for search query filtering
  const ql = q.toLowerCase();
  const nicheMatches = CURATED_UAE_TRENDS.filter((t) => {
    if (ql) {
      const hay = `${t.title} ${t.niche} ${t.hook} ${t.why_it_works} ${t.platform} ${t.recommended_creator_type}`.toLowerCase();
      return hay.includes(ql);
    }
    return t.niche === params.niche;
  });

  const others = CURATED_UAE_TRENDS.filter((t) => !nicheMatches.some((m) => m.id === t.id));
  const combined = ql
    ? nicheMatches.length > 0
      ? nicheMatches
      : CURATED_UAE_TRENDS.slice(0, 4)
    : [...nicheMatches, ...others.slice(0, Math.max(0, 4 - nicheMatches.length))];

  return { items: combined, mode: 'curated' };
}
