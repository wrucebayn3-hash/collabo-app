import seedData from '../../data/seed.json';
import {
  Application,
  AppNotification,
  Brand,
  Brief,
  Conversation,
  Creator,
  CreatorService,
  CreatorTier,
  CreatorType,
  Deal,
  Influencer,
  Message,
  Offer,
  PlatformType,
  PortfolioItem,
  Review,
  ServiceKey,
  ServiceUnit,
} from '@/types/models';
import { CREATOR_PRICING, UNIT_LABELS } from '@/lib/pricing';

/** High-resolution editorial stock photography by style/niche (Unsplash) */
export const STYLE_PHOTOS: Record<string, string[]> = {
  'Food & Dining': [
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80',
  ],
  Fashion: [
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
  ],
  Beauty: [
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80',
  ],
  'Fitness & Wellness': [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=900&q=80',
  ],
  'Travel & Hospitality': [
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  ],
  'Tech & Gaming': [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80',
  ],
  'Real Estate': [
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80',
  ],
  Automotive: [
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?auto=format&fit=crop&w=900&q=80',
  ],
  'Lifestyle & Family': [
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524253482453-3fed8d2fe12b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1502767089025-6572583495f9?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=900&q=80',
  ],
};

export const WELCOME_HERO_PHOTO =
  'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1080&q=85';

export const ROLE_PHOTOS = {
  influencer:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&crop=faces&w=600&q=80',
  creator:
    'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
};

/** Unique editorial cover photo for each of the 20 production creators */
export const CREATOR_LEAD_PHOTOS: Record<string, string> = {
  p01: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=960&q=85', // Yara Haddad — warm café cinematography
  p02: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=960&q=85', // Rohan Nair — Dubai golden skyline film
  p03: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=960&q=85', // Tariq Mansour — automotive rolling cinema
  p04: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=960&q=85', // Maya El-Khoury — kinetic gym & wellness reels
  p05: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=960&q=85', // Khalid Al-Nuaimi — luxury architectural villa
  p06: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=960&q=85', // Elena Petrova — high-fashion editorial lookbook
  p07: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=960&q=85', // Hamza Al-Badr — fine dining editorial plating
  p08: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=960&q=85', // Sofia Rossi — beauty & skincare studio still life
  p09: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=960&q=85', // Daniel Okafor — resort & hospitality photography
  p10: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=960&q=85', // Zayd Al-Harbi — color-grading & video edit suite
  p11: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=960&q=85', // Chloe Park — cinema timeline & motion graphics
  p12: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=960&q=85', // Bilal Qureshi — tech & fast-cut YouTube editing
  p13: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=960&q=85', // Amira Al Suwaidi — daylight skincare UGC studio
  p14: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=960&q=85', // Lukas Weber — minimal desk tech UGC setup
  p15: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=960&q=85', // Farah Qassem — luxury beauty & hotel UGC
  p16: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=960&q=85', // Nikhil Verma — creator studio & product demos
  p17: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=960&q=85', // Nadia Darwish — YouTube thumbnails & visual design
  p18: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=960&q=85', // Samer Haddad — brand systems & channel art
  p19: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?auto=format&fit=crop&w=960&q=85', // Omar Fayed — short-form reels editing
  p20: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=960&q=85', // Reem Al-Saleh — scriptwriting & storyboarding
};

/** Unique real editorial portraits for the 20 production creators */
export const CREATOR_PORTRAITS: Record<string, string> = {
  p01: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p02: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p03: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p04: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p05: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p06: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p07: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p08: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p09: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p10: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p11: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p12: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p13: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p14: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p15: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p16: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p17: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p18: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p19: 'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  p20: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
};

const INFLUENCER_PORTRAIT_POOL = [
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  'https://images.unsplash.com/photo-1521119989659-a83eee488004?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
  'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?auto=format&fit=crop&crop=faces&w=320&h=320&q=80',
];

function round50(n: number): number {
  return Math.round(n / 50) * 50;
}

function buildServicesForCreator(
  creatorId: string,
  creatorType: CreatorType,
  tier: CreatorTier
): CreatorService[] {
  const m = CREATOR_PRICING.tier_mult[tier];
  const mk = (
    idx: number,
    title: string,
    type: ServiceKey,
    unit: ServiceUnit,
    turnaround: number,
    includes: string[]
  ): CreatorService => ({
    id: `${creatorId}_svc_${idx}`,
    creator_id: creatorId,
    title,
    type,
    unit,
    price_aed: round50(CREATOR_PRICING.base_aed[type] * m),
    turnaround_days: turnaround,
    includes,
  });

  switch (creatorType) {
    case 'videographer':
      return [
        mk(1, 'Reel shoot (on location)', 'reel_shoot', 'per_reel', 3, [
          '4K vertical capture',
          'Gimbal & natural lighting',
          'Raw clips backup',
        ]),
        mk(2, 'Reel edit + color grade', 'reel_edit', 'per_edit', 2, [
          'Beat-synced pacing',
          'Subtitles (AR/EN)',
          '1 revision round',
        ]),
        mk(3, 'Half-day shoot (4 hrs)', 'half_day_shoot', 'half_day', 4, [
          'Up to 3 short-form reels',
          'Full audio + lighting kit',
          'Location scouting tips',
        ]),
        mk(4, 'Full-day production (8 hrs)', 'day_shoot', 'day', 5, [
          'Up to 6 deliverables',
          'Multi-location in UAE',
          'Color-graded masters',
        ]),
      ];
    case 'photographer':
      return [
        mk(1, 'Product photo set (15 edits)', 'product_photo_set', 'per_video', 4, [
          'Styled tabletop & lifestyle',
          'Retouched high-res JPEGs',
          'Web + print crops',
        ]),
        mk(2, 'Hourly lifestyle shoot', 'photo_session_hour', 'per_hour', 2, [
          '12 edited frames / hr',
          'Natural light direction',
          'Online gallery delivery',
        ]),
        mk(3, 'Half-day editorial shoot', 'half_day_shoot', 'half_day', 4, [
          '40+ edited frames',
          'Studio or on-location',
          'Color-matched set',
        ]),
      ];
    case 'editor':
      return [
        mk(1, 'Short-form reel / TikTok edit', 'reel_edit', 'per_edit', 2, [
          'Hook-first pacing',
          'Clean captions & SFX',
          '1 revision round',
        ]),
        mk(2, 'Long-form YouTube edit (per min)', 'long_edit_minute', 'per_video', 3, [
          'B-roll & motion graphics',
          'Audio mastering',
          'Chapter markers',
        ]),
        mk(3, 'Weekly 4-reel retainer pack', 'reel_edit', 'per_reel', 4, [
          'Priority 48h turnaround',
          'Consistent channel style',
          'Project files archived',
        ]),
      ];
    case 'ugc':
      return [
        mk(1, 'UGC vertical video (30–45s)', 'ugc_video', 'per_video', 3, [
          'Script + hook variations',
          'Shot in natural lighting',
          'Ready-to-post 9:16',
        ]),
        mk(2, 'Product photo + unboxing set', 'product_photo_set', 'per_video', 3, [
          '10 authentic lifestyle stills',
          'Hands-on product demos',
          'No posting required',
        ]),
        mk(3, 'Hook + script bundle', 'script', 'per_script', 2, [
          '3 scroll-stopping hooks',
          'Shot list included',
          'Bilingual EN/AR option',
        ]),
      ];
    case 'designer':
      return [
        mk(1, 'YouTube thumbnail design', 'thumbnail_design', 'per_design', 2, [
          '2 CTR concepts',
          'Source PSD/Figma file',
          'Mobile-legible typography',
        ]),
        mk(2, 'Reel cover & carousel kit', 'thumbnail_design', 'per_design', 2, [
          '5 cohesive templates',
          'Brand-matched palette',
          'Arabic + English safe',
        ]),
        mk(3, 'Channel visual refresh', 'product_photo_set', 'per_design', 5, [
          'Banner + avatar + lower thirds',
          'Typography guide',
          '2 revision rounds',
        ]),
      ];
    case 'writer':
      return [
        mk(1, 'Short-form reel script', 'script', 'per_script', 2, [
          '3 hook options',
          'Visual beat sheet',
          'Natural spoken cadence',
        ]),
        mk(2, 'YouTube episode script', 'ugc_video', 'per_script', 4, [
          'Retention-structured outline',
          'B-roll cues & CTA',
          '1 revision round',
        ]),
        mk(3, 'Monthly hook bank (10 scripts)', 'product_photo_set', 'per_script', 5, [
          'Niche trend research',
          'EN/AR adaptation',
          'Filming notes included',
        ]),
      ];
  }
}

interface RawCreatorSpec {
  id: string;
  name: string;
  handle: string;
  creator_type: CreatorType;
  tier: CreatorTier;
  city: string;
  country: 'AE' | 'SA' | 'Remote';
  travels_to: string[];
  languages: string[];
  styles: string[];
  gear: string;
  rating: number;
  reviews_count: number;
  deals_done: number;
  response_time: string;
  id_verified: boolean;
  portfolio_verified: boolean;
  bio: string;
  credits: { handle: string; label: string; verified: boolean }[];
}

const RAW_CREATORS: RawCreatorSpec[] = [
  // 5 Videographers
  {
    id: 'p01',
    name: 'Yara Haddad',
    handle: '@yara.films',
    creator_type: 'videographer',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi', 'Sharjah'],
    languages: ['ar', 'en'],
    styles: ['Food & Dining', 'Lifestyle & Family', 'Travel & Hospitality'],
    gear: 'Sony FX3 · 35mm f/1.4 GM · RS4 Pro · Aputure Amaran',
    rating: 4.9,
    reviews_count: 11,
    deals_done: 14,
    response_time: '~45 min',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Dubai-based reel videographer specializing in specialty cafés, hospitality launches, and warm editorial storytelling. Fast 48h edits with Arabic & English captions.',
    credits: [
      { handle: '@layla.eats.dxb', label: 'Shot for @layla.eats.dxb', verified: true },
      { handle: '@fatima.cafes', label: 'Shot for @fatima.cafes', verified: true },
      { handle: '@sara.wanders.uae', label: 'Shot for @sara.wanders.uae', verified: true },
    ],
  },
  {
    id: 'p02',
    name: 'Zaid Al Nuaimi',
    handle: '@zaid.motion',
    creator_type: 'videographer',
    tier: 'pro',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi', 'Ras Al Khaimah'],
    languages: ['ar', 'en'],
    styles: ['Automotive', 'Real Estate', 'Tech & Gaming'],
    gear: 'RED Komodo 6K · FPV Cinewhoop · DJI Ronin 4D',
    rating: 4.9,
    reviews_count: 19,
    deals_done: 26,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Commercial DP shooting luxury cars, architectural tours, and launch films across the UAE.',
    credits: [
      { handle: '@fq.drives', label: 'Shot for @fq.drives', verified: true },
      { handle: '@hessa.homes', label: 'Shot for @hessa.homes', verified: true },
    ],
  },
  {
    id: 'p03',
    name: 'Nadia Mansour',
    handle: '@nadia.reels',
    creator_type: 'videographer',
    tier: 'rising',
    city: 'Abu Dhabi',
    country: 'AE',
    travels_to: ['Abu Dhabi', 'Dubai'],
    languages: ['ar', 'en', 'fr'],
    styles: ['Fashion', 'Beauty', 'Travel & Hospitality'],
    gear: 'Sony A7S III · 24-70mm GM II · Wireless Lavs',
    rating: 4.8,
    reviews_count: 8,
    deals_done: 11,
    response_time: '~2 hrs',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Editorial lookbooks and sunlit resort reels for Gulf fashion and beauty creators.',
    credits: [
      { handle: '@noor.style', label: 'Shot for @noor.style', verified: true },
      { handle: '@tariq.trips', label: 'Shot for @tariq.trips', verified: true },
    ],
  },
  {
    id: 'p04',
    name: 'Rohan Nair',
    handle: '@rohan.frames',
    creator_type: 'videographer',
    tier: 'pro',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah'],
    languages: ['en', 'hi'],
    styles: ['Travel & Hospitality', 'Fitness & Wellness', 'Food & Dining'],
    gear: 'Sony FX30 · DJI Mavic 3 Pro · Godox LED Kit',
    rating: 5.0,
    reviews_count: 15,
    deals_done: 22,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'High-energy fitness, hotel staycation, and culinary videographer. Drone-licensed in UAE.',
    credits: [
      { handle: '@karimlifts', label: 'Shot for @karimlifts', verified: true },
      { handle: '@sara.wanders.uae', label: 'Shot for @sara.wanders.uae', verified: true },
    ],
  },
  {
    id: 'p05',
    name: 'Tarek Khoury',
    handle: '@tarek.shoot',
    creator_type: 'videographer',
    tier: 'new',
    city: 'Sharjah',
    country: 'AE',
    travels_to: ['Sharjah', 'Dubai', 'Ajman'],
    languages: ['ar', 'en'],
    styles: ['Food & Dining', 'Lifestyle & Family'],
    gear: 'Sony A7 IV · 50mm f/1.8 · DJI RS3 Mini',
    rating: 4.7,
    reviews_count: 4,
    deals_done: 5,
    response_time: '~30 min',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Fast, budget-friendly café and street-food reel shoots across Sharjah and Dubai.',
    credits: [{ handle: '@omarcooks', label: 'Shot for @omarcooks', verified: true }],
  },

  // 4 Photographers
  {
    id: 'p06',
    name: 'Salma Al Falasi',
    handle: '@salma.stills',
    creator_type: 'photographer',
    tier: 'pro',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi'],
    languages: ['ar', 'en'],
    styles: ['Beauty', 'Fashion', 'Food & Dining'],
    gear: 'Canon R5 · RF 50mm f/1.2L · Profoto B10X Plus',
    rating: 5.0,
    reviews_count: 16,
    deals_done: 24,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Studio and natural-light photographer for skincare unboxings, fashion editorials, and café menus.',
    credits: [
      { handle: '@priyaglows', label: 'Shot for @priyaglows', verified: true },
      { handle: '@noor.style', label: 'Shot for @noor.style', verified: true },
    ],
  },
  {
    id: 'p07',
    name: 'Kenji Sato',
    handle: '@kenji.studio',
    creator_type: 'photographer',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Sharjah'],
    languages: ['en', 'ja'],
    styles: ['Food & Dining', 'Real Estate', 'Lifestyle & Family'],
    gear: 'Fujifilm GFX 100S · 80mm f/1.7 · Tethered Studio',
    rating: 4.9,
    reviews_count: 9,
    deals_done: 13,
    response_time: '~2 hrs',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Medium-format food, coffee, and interior photographer with calm minimalist styling.',
    credits: [
      { handle: '@hana.snaps.dxb', label: 'Shot for @hana.snaps.dxb', verified: true },
      { handle: '@fatima.cafes', label: 'Shot for @fatima.cafes', verified: true },
    ],
  },
  {
    id: 'p08',
    name: 'Dina Karimi',
    handle: '@dina.product',
    creator_type: 'photographer',
    tier: 'rising',
    city: 'Abu Dhabi',
    country: 'AE',
    travels_to: ['Abu Dhabi', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Beauty', 'Fashion', 'Lifestyle & Family'],
    gear: 'Sony A7R V · 90mm Macro · Softbox Tabletop Rig',
    rating: 4.8,
    reviews_count: 7,
    deals_done: 9,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Crisp macro skincare, fragrance, and tabletop product photography delivered in 72h.',
    credits: [{ handle: '@lina.makeup.ae', label: 'Shot for @lina.makeup.ae', verified: true }],
  },
  {
    id: 'p09',
    name: 'Mateo Silva',
    handle: '@mateo.lens',
    creator_type: 'photographer',
    tier: 'pro',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi', 'Ras Al Khaimah'],
    languages: ['en', 'pt'],
    styles: ['Automotive', 'Travel & Hospitality', 'Real Estate'],
    gear: 'Nikon Z8 · 24-70mm f/2.8S · CPL Rig',
    rating: 4.9,
    reviews_count: 12,
    deals_done: 18,
    response_time: '~2 hrs',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Golden-hour automotive and luxury hospitality stills across Dubai and Abu Dhabi.',
    credits: [{ handle: '@fq.drives', label: 'Shot for @fq.drives', verified: true }],
  },

  // 4 Editors (including p19 edge case: id_verified = false)
  {
    id: 'p10',
    name: 'Bilal Farooq',
    handle: '@bilal.edits',
    creator_type: 'editor',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Remote', 'Dubai'],
    languages: ['ar', 'en', 'ur'],
    styles: ['Fitness & Wellness', 'Food & Dining', 'Tech & Gaming'],
    gear: 'Premiere Pro · After Effects · DaVinci Resolve Studio',
    rating: 4.9,
    reviews_count: 14,
    deals_done: 21,
    response_time: '~30 min',
    id_verified: true,
    portfolio_verified: true,
    bio: 'High-retention TikTok and Reels editor. Clean bilingual captions, crisp sound design, 24–48h delivery.',
    credits: [
      { handle: '@karimlifts', label: 'Edited for @karimlifts', verified: true },
      { handle: '@omarcooks', label: 'Edited for @omarcooks', verified: true },
    ],
  },
  {
    id: 'p11',
    name: 'Chloe Beaumont',
    handle: '@chloe.cuts',
    creator_type: 'editor',
    tier: 'pro',
    city: 'Remote',
    country: 'Remote',
    travels_to: ['Remote'],
    languages: ['en', 'fr'],
    styles: ['Fashion', 'Beauty', 'Travel & Hospitality'],
    gear: 'DaVinci Resolve Studio · Frame.io · Artlist Pro',
    rating: 5.0,
    reviews_count: 17,
    deals_done: 29,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Editorial rhythm, filmic color grading, and seamless transitions for travel and fashion creators.',
    credits: [{ handle: '@sara.wanders.uae', label: 'Edited for @sara.wanders.uae', verified: true }],
  },
  {
    id: 'p12',
    name: 'Hassan Jaber',
    handle: '@hassan.timeline',
    creator_type: 'editor',
    tier: 'rising',
    city: 'Sharjah',
    country: 'AE',
    travels_to: ['Remote', 'Sharjah', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Tech & Gaming', 'Automotive', 'Fitness & Wellness'],
    gear: 'Final Cut Pro · Motion · DaVinci Resolve',
    rating: 4.8,
    reviews_count: 10,
    deals_done: 15,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'YouTube tech reviews and punchy short-form cutdowns with motion callouts.',
    credits: [{ handle: '@techwithahmed', label: 'Edited for @techwithahmed', verified: true }],
  },
  {
    id: 'p19',
    name: 'Samer Koury',
    handle: '@samer.cuts',
    creator_type: 'editor',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Remote', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Food & Dining', 'Lifestyle & Family'],
    gear: 'CapCut Pro · Premiere Pro',
    rating: 4.6,
    reviews_count: 3,
    deals_done: 4,
    response_time: '~3 hrs',
    id_verified: false, // Edge case: not ID-verified
    portfolio_verified: false,
    bio: 'Quick-turnaround café vlog and lifestyle reel edits.',
    credits: [],
  },

  // 4 UGC Creators
  {
    id: 'p13',
    name: 'Amira Al Suwaidi',
    handle: '@amira.ugc',
    creator_type: 'ugc',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Abu Dhabi', 'Remote'],
    languages: ['ar', 'en'],
    styles: ['Beauty', 'Food & Dining', 'Lifestyle & Family'],
    gear: 'iPhone 16 Pro · Rode Wireless Pro · Daylight Studio',
    rating: 4.9,
    reviews_count: 13,
    deals_done: 19,
    response_time: '~45 min',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Warm bilingual UGC creator producing natural skincare, coffee, and lifestyle videos with 3 hook options.',
    credits: [
      { handle: '@priyaglows', label: 'Produced for @priyaglows', verified: true },
      { handle: '@layla.eats.dxb', label: 'Produced for @layla.eats.dxb', verified: true },
    ],
  },
  {
    id: 'p14',
    name: 'Lukas Weber',
    handle: '@lukas.ugc',
    creator_type: 'ugc',
    tier: 'rising',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Dubai', 'Remote'],
    languages: ['en'],
    styles: ['Tech & Gaming', 'Fitness & Wellness'],
    gear: 'Sony ZV-E1 · Shure MV7 · Minimal Desk Set',
    rating: 4.8,
    reviews_count: 8,
    deals_done: 12,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Direct-response tech & fitness UGC demos that feel like real friend recommendations.',
    credits: [{ handle: '@karimlifts', label: 'Produced for @karimlifts', verified: true }],
  },
  {
    id: 'p15',
    name: 'Farah Qassem',
    handle: '@farah.creates',
    creator_type: 'ugc',
    tier: 'pro',
    city: 'Abu Dhabi',
    country: 'AE',
    travels_to: ['Abu Dhabi', 'Dubai', 'Remote'],
    languages: ['ar', 'en'],
    styles: ['Beauty', 'Fashion', 'Travel & Hospitality'],
    gear: 'Sony FX30 · Natural Light Villa Studio',
    rating: 5.0,
    reviews_count: 14,
    deals_done: 20,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Luxury skincare and boutique hotel UGC creator with high-converting Arabic & English voiceovers.',
    credits: [{ handle: '@noor.style', label: 'Produced for @noor.style', verified: true }],
  },
  {
    id: 'p16',
    name: 'Nikhil Verma',
    handle: '@nikhil.demos',
    creator_type: 'ugc',
    tier: 'new',
    city: 'Remote',
    country: 'Remote',
    travels_to: ['Remote'],
    languages: ['en', 'hi'],
    styles: ['Tech & Gaming', 'Lifestyle & Family'],
    gear: 'iPhone 16 Pro · Elgato Key Light',
    rating: 4.7,
    reviews_count: 3,
    deals_done: 4,
    response_time: '~2 hrs',
    id_verified: true,
    portfolio_verified: true,
    bio: 'App walkthroughs, gadget unboxings, and screen-recorded UGC demos.',
    credits: [{ handle: '@chris.games', label: 'Produced for @chris.games', verified: true }],
  },

  // 2 Designers
  {
    id: 'p17',
    name: 'Rami Haddad',
    handle: '@rami.thumbs',
    creator_type: 'designer',
    tier: 'pro',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Remote', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Tech & Gaming', 'Automotive', 'Lifestyle & Family'],
    gear: 'Figma · Photoshop · Blender 3D',
    rating: 4.9,
    reviews_count: 18,
    deals_done: 31,
    response_time: '~40 min',
    id_verified: true,
    portfolio_verified: true,
    bio: 'High-CTR YouTube thumbnail designer for Arab & English tech and car channels.',
    credits: [
      { handle: '@techwithahmed', label: 'Designed for @techwithahmed', verified: true },
      { handle: '@fq.drives', label: 'Designed for @fq.drives', verified: true },
    ],
  },
  {
    id: 'p18',
    name: 'Leila Nassar',
    handle: '@leila.visuals',
    creator_type: 'designer',
    tier: 'rising',
    city: 'Sharjah',
    country: 'AE',
    travels_to: ['Remote', 'Sharjah', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Beauty', 'Fashion', 'Food & Dining'],
    gear: 'Figma · Illustrator · After Effects',
    rating: 4.8,
    reviews_count: 7,
    deals_done: 10,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: true,
    bio: 'Editorial Instagram carousel kits, bilingual Arabic typography, and reel cover systems.',
    credits: [{ handle: '@aisha.luxe', label: 'Designed for @aisha.luxe', verified: true }],
  },

  // 1 Scriptwriter (edge case: brand new, 0 reviews, 0 deals)
  {
    id: 'p20',
    name: 'Maya Darwish',
    handle: '@maya.scripts',
    creator_type: 'writer',
    tier: 'new',
    city: 'Dubai',
    country: 'AE',
    travels_to: ['Remote', 'Dubai'],
    languages: ['ar', 'en'],
    styles: ['Food & Dining', 'Travel & Hospitality', 'Beauty'],
    gear: 'Notion · Bilingual Script Lab',
    rating: 0,
    reviews_count: 0,
    deals_done: 0,
    response_time: '~1 hr',
    id_verified: true,
    portfolio_verified: false,
    bio: 'Short-form scriptwriter crafting scroll-stopping 3-second hooks and natural Gulf Arabic / English voiceovers.',
    credits: [],
  },
];

export function buildInitialState(): {
  creators: Creator[];
  influencers: Influencer[];
  brands: Brand[];
  briefs: Brief[];
  applications: Application[];
  conversations: Conversation[];
  messages: Message[];
  offers: Offer[];
  deals: Deal[];
  reviews: Review[];
  notifications: AppNotification[];
} {
  // 1. Reuse the 20 existing seeded fictional profiles as Influencers (primary hirers)
  const influencers: Influencer[] = seedData.creators.map((c, idx) => {
    const primaryNiche = c.niches[0] || 'Lifestyle & Family';
    const photos = STYLE_PHOTOS[primaryNiche] || STYLE_PHOTOS['Lifestyle & Family'];
    return {
      id: c.id,
      name: c.name,
      handle: c.handle,
      avatar: INFLUENCER_PORTRAIT_POOL[idx % INFLUENCER_PORTRAIT_POOL.length],
      cover_image: photos[idx % photos.length],
      platform: c.platform as PlatformType,
      niches: c.niches,
      tier: c.tier as 'nano' | 'micro' | 'mid',
      followers: c.followers,
      engagement_rate: c.engagement_rate,
      benchmark_band: c.benchmark_band as [number, number],
      verified_stats: c.verified_stats,
      location: c.location,
      languages: c.languages,
      audience_locations: Object.fromEntries(
        Object.entries(c.audience_locations).filter(([, v]) => typeof v === 'number')
      ) as Record<string, number>,
      permit_number: c.permit_number,
      permit_verified: c.permit_verified,
      bio: `${c.location.city}-based ${primaryNiche.toLowerCase()} creator (${c.platform}) looking for reliable production talent.`,
    };
  });

  // 2. Keep the 5 existing brands as secondary hirers
  const brands: Brand[] = seedData.brands.map((b) => {
    const photos = STYLE_PHOTOS[b.industry] || STYLE_PHOTOS['Food & Dining'];
    return {
      ...b,
      logo_url: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(b.company_name)}&backgroundColor=222222&textColor=ffffff`,
      cover_image: photos[2] || photos[0],
    };
  });

  // 3. Build 20 production talent Creators
  const creators: Creator[] = RAW_CREATORS.map((raw, idx) => {
    const services = buildServicesForCreator(raw.id, raw.creator_type, raw.tier);
    const firstSvc = services[0];
    const primaryStyle = raw.styles[0] || 'Lifestyle & Family';
    const secondaryStyle = raw.styles[1] || primaryStyle;
    const primaryPool = STYLE_PHOTOS[primaryStyle] || STYLE_PHOTOS['Lifestyle & Family'];
    const secondaryPool = STYLE_PHOTOS[secondaryStyle] || primaryPool;
    const leadPhoto = CREATOR_LEAD_PHOTOS[raw.id] || primaryPool[0];
    const extraPhotos = [...primaryPool, ...secondaryPool].filter((u) => u !== leadPhoto);
    const rotated = [
      ...extraPhotos.slice(idx % Math.max(1, extraPhotos.length)),
      ...extraPhotos.slice(0, idx % Math.max(1, extraPhotos.length)),
    ];
    const allPhotos = [leadPhoto, ...Array.from(new Set(rotated))].slice(0, 6);

    const portfolio: PortfolioItem[] = allPhotos.map((url, pIdx) => {
      const creditObj = raw.credits[pIdx % Math.max(1, raw.credits.length)];
      return {
        id: `${raw.id}_pf_${pIdx + 1}`,
        creator_id: raw.id,
        media_url: url,
        type: raw.creator_type === 'videographer' || raw.creator_type === 'editor' || raw.creator_type === 'ugc' ? 'video' : 'photo',
        title: `${primaryStyle} · Reel ${pIdx + 1}`,
        tags: [raw.creator_type, primaryStyle, raw.city],
        credit: creditObj?.label,
        credit_verified: creditObj?.verified,
        sort_order: pIdx,
      };
    });

    const dayRate = round50(CREATOR_PRICING.base_aed.day_shoot * CREATOR_PRICING.tier_mult[raw.tier]);

    return {
      id: raw.id,
      name: raw.name,
      handle: raw.handle,
      avatar: CREATOR_PORTRAITS[raw.id] || CREATOR_PORTRAITS.p01,
      creator_type: raw.creator_type,
      services,
      styles: raw.styles,
      city: raw.city,
      country: raw.country,
      travels_to: raw.travels_to,
      languages: raw.languages,
      gear: raw.gear,
      tier: raw.tier,
      rating: raw.rating,
      reviews_count: raw.reviews_count,
      deals_done: raw.deals_done,
      response_time: raw.response_time,
      id_verified: raw.id_verified,
      portfolio_verified: raw.portfolio_verified,
      starting_price_aed: firstSvc.price_aed,
      starting_unit: UNIT_LABELS[firstSvc.unit] || '/ project',
      day_rate_aed: dayRate,
      bio: raw.bio,
      portfolio,
      credits: raw.credits,
    };
  });

  // 4. 8 Briefs (6 from influencers, 2 from brands)
  const briefs: Brief[] = [
    {
      id: 'br1',
      hirer_id: 'c01', // @layla.eats.dxb (Demo influencer)
      hirer_role: 'influencer',
      title: 'Videographer to shoot + edit 3 reels at a new café in Dubai',
      description:
        'Shooting 3 vertical reels at a specialty café opening in Al Quoz this Thursday. Looking for warm natural lighting, latte pours, dessert close-ups, and crisp bilingual captions.',
      creator_type: 'videographer',
      style: 'Food & Dining',
      deliverables: 'Shoot + edit 3 reels',
      service_keys: ['reel_shoot', 'reel_edit'],
      qty: 3,
      shoot_date: 'This Thursday',
      location: 'Dubai',
      remote: false,
      budget_min: 2500,
      budget_max: 3500,
      deadline_days: 5,
      rush: false,
      usage: 'organic',
      language: 'ar/en',
      style_references: ['Warm café lighting', 'ASMR pour shots', 'Fast 3s hook'],
      cover_image: STYLE_PHOTOS['Food & Dining'][0],
      status: 'open',
      created_at: '2026-12-10T09:00:00Z',
    },
    {
      id: 'br2',
      hirer_id: 'c05', // @karimlifts
      hirer_role: 'influencer',
      title: 'Editor for 4 TikToks/week, ongoing',
      description:
        'Need a fast short-form editor for weekly gym & meal-prep TikToks. Raw footage uploaded every Sunday via Drive; looking for punchy pacing and Arabic/English captions.',
      creator_type: 'editor',
      style: 'Fitness & Wellness',
      deliverables: '4 × TikTok edits / week',
      service_keys: ['reel_edit'],
      qty: 4,
      shoot_date: 'Ongoing weekly',
      location: 'Remote',
      remote: true,
      budget_min: 1000,
      budget_max: 1600,
      deadline_days: 7,
      rush: false,
      usage: 'organic',
      language: 'ar/en',
      style_references: ['Kinetic captions', 'Beat-synced cuts'],
      cover_image: STYLE_PHOTOS['Fitness & Wellness'][0],
      status: 'open',
      created_at: '2026-12-09T11:30:00Z',
    },
    {
      id: 'br3',
      hirer_id: 'c04', // @priyaglows
      hirer_role: 'influencer',
      title: 'Product photographer for a skincare unboxing',
      description:
        'Clean tabletop and texture stills for a new summer skincare lineup. Need 15 retouched photos in soft sunlit tones.',
      creator_type: 'photographer',
      style: 'Beauty',
      deliverables: '1 × product photo set (15 edits)',
      service_keys: ['product_photo_set'],
      qty: 1,
      shoot_date: 'Next Tuesday',
      location: 'Dubai',
      remote: false,
      budget_min: 900,
      budget_max: 1600,
      deadline_days: 6,
      rush: false,
      usage: 'organic',
      language: 'en',
      style_references: ['Hard sunlight shadows', 'Clean white stone'],
      cover_image: STYLE_PHOTOS['Beauty'][0],
      status: 'open',
      created_at: '2026-12-08T14:00:00Z',
    },
    {
      id: 'br4',
      hirer_id: 'c07', // @techwithahmed
      hirer_role: 'influencer',
      title: 'Thumbnail designer for YouTube series',
      description:
        '5 high-CTR thumbnails for our upcoming UAE smartphone & laptop comparison episodes. Clean Arabic/English typography.',
      creator_type: 'designer',
      style: 'Tech & Gaming',
      deliverables: '5 × YouTube thumbnails',
      service_keys: ['thumbnail_design'],
      qty: 5,
      shoot_date: 'This week',
      location: 'Remote',
      remote: true,
      budget_min: 700,
      budget_max: 1200,
      deadline_days: 5,
      rush: false,
      usage: 'organic',
      language: 'ar/en',
      style_references: ['High contrast', 'Minimal 3-word text'],
      cover_image: STYLE_PHOTOS['Tech & Gaming'][0],
      status: 'open',
      created_at: '2026-12-08T10:15:00Z',
    },
    {
      id: 'br5',
      hirer_id: 'c03', // @noor.style
      hirer_role: 'influencer',
      title: 'Fashion videographer for Eid lookbook shoot',
      description:
        'Full-day outdoor shoot in Abu Dhabi for a modestwear lookbook. Need smooth gimbal movement and filmic color grading.',
      creator_type: 'videographer',
      style: 'Fashion',
      deliverables: 'Full-day shoot + 3 edited reels',
      service_keys: ['day_shoot'],
      qty: 1,
      shoot_date: 'Next Saturday',
      location: 'Abu Dhabi',
      remote: false,
      budget_min: 2800,
      budget_max: 4500,
      deadline_days: 10,
      rush: false,
      usage: 'organic',
      language: 'ar/en',
      style_references: ['Golden hour', 'Editorial slow motion'],
      cover_image: STYLE_PHOTOS['Fashion'][0],
      status: 'open',
      created_at: '2026-12-07T16:00:00Z',
    },
    {
      id: 'br6',
      hirer_id: 'c06', // @sara.wanders.uae
      hirer_role: 'influencer',
      title: 'Scriptwriter for 5 UAE staycation reels',
      description:
        'Looking for crisp 45-second storytelling scripts with strong 3-second hooks for Hatta & Ras Al Khaimah hotel reels.',
      creator_type: 'writer',
      style: 'Travel & Hospitality',
      deliverables: '5 × short-form reel scripts',
      service_keys: ['script'],
      qty: 5,
      shoot_date: 'Flexible',
      location: 'Remote',
      remote: true,
      budget_min: 800,
      budget_max: 1400,
      deadline_days: 7,
      rush: false,
      usage: 'organic',
      language: 'en',
      style_references: ['Story-first hooks', 'Warm travelogue tone'],
      cover_image: STYLE_PHOTOS['Travel & Hospitality'][0],
      status: 'open',
      created_at: '2026-12-06T09:30:00Z',
    },
    // 2 Brand briefs (secondary hirer)
    {
      id: 'br7',
      hirer_id: 'b1', // Qahwa & Co.
      hirer_role: 'brand',
      title: 'UGC creator for cold brew launch videos',
      description:
        '3 vertical UGC videos featuring our canned cardamom cold brew for paid social ads. No posting required.',
      creator_type: 'ugc',
      style: 'Food & Dining',
      deliverables: '3 × UGC videos (paid ads)',
      service_keys: ['ugc_video'],
      qty: 3,
      shoot_date: 'Next week',
      location: 'Dubai',
      remote: false,
      budget_min: 2200,
      budget_max: 3400,
      deadline_days: 10,
      rush: false,
      usage: 'paid_ads',
      language: 'ar/en',
      style_references: ['Pour over ice', 'Authentic morning routine'],
      cover_image: STYLE_PHOTOS['Food & Dining'][2],
      status: 'open',
      created_at: '2026-12-05T12:00:00Z',
    },
    {
      id: 'br8',
      hirer_id: 'b2', // Sahara Skin
      hirer_role: 'brand',
      title: 'Half-day studio shoot for summer SPF line',
      description:
        'Clean sunlit editorial stills for our new SPF 50 serum. Paid ads usage included.',
      creator_type: 'photographer',
      style: 'Beauty',
      deliverables: 'Half-day studio shoot (30+ stills)',
      service_keys: ['half_day_shoot'],
      qty: 1,
      shoot_date: 'Next Wednesday',
      location: 'Dubai',
      remote: false,
      budget_min: 2200,
      budget_max: 3600,
      deadline_days: 9,
      rush: false,
      usage: 'paid_ads',
      language: 'en',
      style_references: ['Warm sand backdrop', 'Dewy texture macro'],
      cover_image: STYLE_PHOTOS['Beauty'][2],
      status: 'open',
      created_at: '2026-12-04T15:00:00Z',
    },
  ];

  // 5. Reviews from influencers for creators (except p20 Maya who is brand new with 0 reviews)
  const reviewSnippets = [
    'Showed up early with a full lighting kit and delivered the edited reels 24 hours ahead of schedule. Zero back-and-forth.',
    'Super easy to work with on location. Understood our pacing and color tone immediately.',
    'Cleanest footage I have posted all year — engagement jumped on the first reel.',
  ];
  const reviews: Review[] = [];
  creators.forEach((creator, idx) => {
    if (creator.id === 'p20') return; // Brand new creator edge case: 0 reviews
    const count = Math.min(3, Math.max(1, (idx % 3) + 1));
    for (let r = 0; r < count; r++) {
      const inf = influencers[(idx + r * 3) % influencers.length];
      reviews.push({
        id: `rev_${creator.id}_${r + 1}`,
        deal_id: null,
        from_user: inf.id,
        from_name: inf.name,
        from_handle: inf.handle,
        from_avatar: inf.avatar,
        to_user: creator.id,
        rating: r === 0 ? 5 : 4.9,
        comment: reviewSnippets[(idx + r) % reviewSnippets.length],
        verified_deal: true,
        created_at: `2026-11-${String(24 - r * 5).padStart(2, '0')}T10:00:00Z`,
      });
    }
  });

  // 6. Seeded applications for br1 so @layla.eats.dxb sees applicants right away
  const applications: Application[] = [
    {
      id: 'app_1',
      brief_id: 'br1',
      creator_id: 'p01',
      pitch:
        'Hi Layla! I shoot café launches in Al Quoz every week on my Sony FX3. I can film Thursday morning and deliver all 3 graded reels with AR/EN captions by Saturday.',
      proposed_price: 3150,
      status: 'shortlisted',
      created_at: '2026-12-10T11:20:00Z',
    },
    {
      id: 'app_2',
      brief_id: 'br1',
      creator_id: 'p04',
      pitch:
        'Available Thursday in Dubai — full lighting + audio kit included for 3 vertical reels.',
      proposed_price: 3500,
      status: 'pending',
      created_at: '2026-12-10T12:05:00Z',
    },
    {
      id: 'app_3',
      brief_id: 'br1',
      creator_id: 'p05',
      pitch: 'Love café shoots! Can cover Thursday and deliver quick edits within 48h.',
      proposed_price: 2500,
      status: 'pending',
      created_at: '2026-12-10T13:00:00Z',
    },
  ];

  // 7. 2 Seeded Deals in progress (neither uses @yara.films p01)
  const deals: Deal[] = [
    {
      id: 'd1',
      offer_id: 'off_seed_1',
      brief_id: 'br2',
      hirer_id: 'c05',
      hirer_role: 'influencer',
      creator_id: 'p10',
      title: 'Editor for 4 TikToks/week, ongoing',
      deliverables: '4 × TikTok edits with AR/EN captions',
      deadline: 'In 4 days',
      usage_rights: 'organic',
      amount_aed: 1200,
      status: 'in_progress',
      escrow_state: 'held',
      stripe_payment_intent_id: 'pi_demo_seed_d1',
      funded_at: '2026-12-09T10:00:00Z',
      delivered_at: null,
      auto_release_at: null,
      deliverables_uploaded: [],
      revision_notes: [],
      created_at: '2026-12-09T09:00:00Z',
    },
    {
      id: 'd2',
      offer_id: 'off_seed_2',
      brief_id: 'br3',
      hirer_id: 'c04',
      hirer_role: 'influencer',
      creator_id: 'p06',
      title: 'Product photographer for a skincare unboxing',
      deliverables: '15 retouched tabletop & lifestyle stills',
      deadline: 'In 2 days',
      usage_rights: 'organic',
      amount_aed: 1350,
      status: 'delivered',
      escrow_state: 'held',
      stripe_payment_intent_id: 'pi_demo_seed_d2',
      funded_at: '2026-12-08T11:00:00Z',
      delivered_at: '2026-12-11T16:30:00Z',
      auto_release_at: '2026-12-14T16:30:00Z',
      deliverables_uploaded: [
        {
          id: 'del_seed_1',
          deal_id: 'd2',
          file_url: STYLE_PHOTOS['Beauty'][1],
          file_name: 'skincare_unboxing_15_stills.zip',
          note: 'All 15 retouched high-res frames in warm natural light, ready for review!',
          version: 1,
          created_at: '2026-12-11T16:30:00Z',
        },
      ],
      revision_notes: [],
      created_at: '2026-12-08T09:00:00Z',
    },
  ];

  // 8. Seeded conversation for @layla.eats.dxb with @rohan.frames (leaving @yara.films clean for demo)
  const conversations: Conversation[] = [
    {
      id: 'conv_seed_1',
      hirer_id: 'c01',
      hirer_role: 'influencer',
      creator_id: 'p04',
      brief_id: 'br1',
      updated_at: '2026-12-11T14:00:00Z',
    },
  ];

  const offers: Offer[] = [
    {
      id: 'off_seed_3',
      conversation_id: 'conv_seed_1',
      from_user: 'c01',
      price: 3400,
      deliverables: 'Shoot + edit 3 café reels',
      deadline: 'This Saturday',
      usage_rights: 'organic',
      status: 'pending',
      parent_offer_id: null,
      created_at: '2026-12-11T13:55:00Z',
    },
  ];

  const messages: Message[] = [
    {
      id: 'msg_seed_1',
      conversation_id: 'conv_seed_1',
      sender_id: 'p04',
      type: 'text',
      body: 'Hey Layla! Saw your Al Quoz café brief — I have Thursday morning open and full lighting ready.',
      offer_id: null,
      created_at: '2026-12-11T13:45:00Z',
    },
    {
      id: 'msg_seed_2',
      conversation_id: 'conv_seed_1',
      sender_id: 'c01',
      type: 'offer',
      body: 'Sent an offer for AED 3,400',
      offer_id: 'off_seed_3',
      created_at: '2026-12-11T13:55:00Z',
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif_1',
      user_id: 'c01',
      type: 'application',
      title: 'New application from @yara.films',
      body: 'Yara Haddad applied to your Dubai café reels brief (AED 3,150).',
      read: false,
      created_at: '2026-12-10T11:20:00Z',
    },
    {
      id: 'notif_2',
      user_id: 'c04',
      type: 'delivered',
      title: 'Delivery ready for review',
      body: 'Salma Al Falasi uploaded 15 retouched stills for your skincare unboxing.',
      deal_id: 'd2',
      read: false,
      created_at: '2026-12-11T16:30:00Z',
    },
  ];

  return {
    creators,
    influencers,
    brands,
    briefs,
    applications,
    conversations,
    messages,
    offers,
    deals,
    reviews,
    notifications,
  };
}
