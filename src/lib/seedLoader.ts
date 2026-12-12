import seedData from '../../data/seed.json';
import {
  Application,
  AppNotification,
  Brand,
  Conversation,
  Creator,
  Deal,
  DeliverableType,
  Job,
  Message,
  PlatformType,
  PortfolioItem,
  Review,
  TierType,
} from '@/types/models';
import { parseDeliverableSummary } from './pricing';

const NICHE_IMAGES: Record<string, string[]> = {
  'Food & Dining': [
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
    'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&q=80',
  ],
  Fashion: [
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&q=80',
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80',
    'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80',
  ],
  Beauty: [
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80',
    'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&q=80',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80',
    'https://images.unsplash.com/photo-1526045478516-99145907023c?w=600&q=80',
  ],
  'Fitness & Wellness': [
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80',
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80',
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&q=80',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
    'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=600&q=80',
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600&q=80',
  ],
  'Travel & Hospitality': [
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80',
    'https://images.unsplash.com/photo-1451337516015-6b6e9a44a8a3?w=600&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80',
    'https://images.unsplash.com/photo-1546412414-e1885259563a?w=600&q=80',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
  ],
  'Tech & Gaming': [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80',
    'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80',
    'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80',
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80',
  ],
  'Real Estate': [
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80',
    'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=600&q=80',
  ],
  Automotive: [
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&q=80',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&q=80',
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&q=80',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&q=80',
    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&q=80',
    'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=600&q=80',
  ],
  'Lifestyle & Family': [
    'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&q=80',
    'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=600&q=80',
    'https://images.unsplash.com/photo-1501183638710-841dd1904471?w=600&q=80',
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80',
  ],
  Luxury: [
    'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80',
    'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80',
  ],
};

const REVIEW_COMMENTS = [
  'Delivered ahead of schedule with crisp lighting and strong hooks. Our Dubai launch saw immediate foot traffic.',
  'Super easy to brief, nailed the bilingual Arabic/English tone on the first cut. Would book again.',
  'Great communication in chat and clean edits. Engagement outperformed our paid ads by 2.4×.',
  'Very professional on set and followed the brand guidelines closely without feeling scripted.',
];

export interface InitialSeedState {
  creators: Creator[];
  brands: Brand[];
  jobs: Job[];
  applications: Application[];
  conversations: Conversation[];
  messages: Message[];
  offers: any[];
  deals: Deal[];
  reviews: Review[];
  notifications: AppNotification[];
}

export function buildInitialState(): InitialSeedState {
  const brands: Brand[] = seedData.brands.map((b) => ({
    ...b,
    logo_url: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(b.company_name)}&backgroundColor=15132b&textColor=ffffff`,
  }));

  const reviews: Review[] = [];
  const creators: Creator[] = seedData.creators.map((c, idx) => {
    const primaryNiche = c.niches[0];
    const imgs = NICHE_IMAGES[primaryNiche] || NICHE_IMAGES['Food & Dining'];
    const portfolio: PortfolioItem[] = imgs.map((url, pIdx) => ({
      id: `${c.id}_p${pIdx + 1}`,
      creator_id: c.id,
      media_url: url,
      type: pIdx % 2 === 0 ? 'video' : 'photo',
      title: c.top_posts[pIdx]?.title || `${primaryNiche} Showcase #${pIdx + 1}`,
      tags: [primaryNiche, c.location.city, c.platform],
      sort_order: pIdx,
    }));

    const reviewCount = (idx % 3) + 1;
    let ratingSum = 0;
    for (let r = 0; r < reviewCount; r++) {
      const brand = brands[(idx + r) % brands.length];
      const rating = r === 0 ? 5 : idx % 4 === 0 ? 4.8 : 4.9;
      ratingSum += rating;
      reviews.push({
        id: `rev_${c.id}_${r + 1}`,
        deal_id: null,
        from_user: brand.id,
        from_name: brand.company_name,
        to_user: c.id,
        rating: Math.round(rating),
        comment: REVIEW_COMMENTS[(idx + r) % REVIEW_COMMENTS.length],
        verified_deal: true,
        created_at: new Date(Date.now() - (idx + r + 5) * 86400000).toISOString(),
      });
    }

    return {
      id: c.id,
      name: c.name,
      handle: c.handle,
      avatar: c.avatar,
      bio: `${primaryNiche} creator based in ${c.location.city}. Crafting authentic ${c.languages
        .map((l) => l.toUpperCase())
        .join('/')} short-form stories for GCC brands.`,
      platform: c.platform as PlatformType,
      platforms: [
        {
          platform: c.platform as PlatformType,
          handle: c.handle,
          followers: c.followers,
          engagement_rate: c.engagement_rate,
        },
      ],
      niches: c.niches,
      tier: c.tier as TierType,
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
      starting_price_aed: c.starting_price_aed,
      suggested_range_aed: c.suggested_range_aed as [number, number],
      top_posts: c.top_posts.map((tp) => ({
        title: tp.title,
        type: tp.type as DeliverableType,
        engagement_rate: tp.engagement_rate,
      })),
      packages: c.packages.map((pkg, pIdx) => ({
        id: `${c.id}_pkg${pIdx + 1}`,
        creator_id: c.id,
        title: pkg.title,
        deliverables: pkg.title,
        price_aed: pkg.price_aed,
        turnaround_days: pkg.turnaround_days,
      })),
      portfolio,
      rating: Number((ratingSum / reviewCount).toFixed(1)),
      review_count: reviewCount,
    };
  });

  const jobs: Job[] = seedData.jobs.map((j, idx) => {
    const parsed = parseDeliverableSummary(j.deliverables);
    const brand = brands.find((b) => b.id === j.brand_id);
    return {
      id: j.id,
      brand_id: j.brand_id,
      title: j.title,
      description: `${brand?.company_name ?? 'Our team'} is launching a ${j.niche.toLowerCase()} campaign in ${j.location}. Looking for engaging, native content (${j.deliverables}) with fast turnaround and clear storytelling.`,
      niche: j.niche,
      deliverables: j.deliverables,
      deliverable_type: parsed.type,
      deliverable_qty: parsed.qty,
      budget_min: j.budget_min,
      budget_max: j.budget_max,
      deadline_days: j.deadline_days,
      location: j.location,
      language: j.language,
      status: 'open',
      created_at: new Date(Date.now() - (idx + 1) * 3600000 * 6).toISOString(),
    };
  });

  // Pre-seed applications on j1 so Brand Applicants & side-by-side compare work right away
  // Note: c18 (@fatima.cafes) has NO seeded deals as required.
  const applications: Application[] = [
    {
      id: 'app_1',
      job_id: 'j1',
      creator_id: 'c01',
      pitch: 'Love specialty coffee launches! I can shoot 3 storytelling Reels/TikToks featuring your signature drinks and Al Quoz vibe.',
      proposed_price: 4900,
      status: 'shortlisted',
      created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: 'app_2',
      job_id: 'j1',
      creator_id: 'c02',
      pitch: 'My 60-second food TikToks average 7.8% ER in UAE. Happy to film a tasting + behind-the-bar series for launch week.',
      proposed_price: 2100,
      status: 'pending',
      created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
    {
      id: 'app_3',
      job_id: 'j6',
      creator_id: 'c01',
      pitch: 'I shoot natural-light food photography across Dubai and can deliver 15 color-graded menu photos in 5 days.',
      proposed_price: 2800,
      status: 'pending',
      created_at: new Date(Date.now() - 8 * 3600000).toISOString(),
    },
  ];

  // Seeded deals d1 & d2
  const deals: Deal[] = seedData.deals.map((d) => {
    const job = jobs.find((j) => j.id === d.job_id);
    const now = Date.now();
    return {
      id: d.id,
      offer_id: `off_seed_${d.id}`,
      job_id: d.job_id,
      brand_id: d.brand_id,
      creator_id: d.creator_id,
      amount_aed: d.amount_aed,
      deliverables: job?.deliverables || 'Campaign deliverables',
      deadline: new Date(now + 10 * 86400000).toISOString().slice(0, 10),
      usage_rights: 'organic_only',
      status: d.status as Deal['status'],
      escrow_state: d.escrow as Deal['escrow_state'],
      stripe_payment_intent_id: `pi_test_seed_${d.id}`,
      funded_at: new Date(now - 3 * 86400000).toISOString(),
      delivered_at: d.status === 'delivered' ? new Date(now - 12 * 3600000).toISOString() : null,
      auto_release_at:
        d.status === 'delivered' ? new Date(now + 60 * 3600000).toISOString() : null,
      revision_note: null,
      deliverable_uploads:
        d.status === 'delivered'
          ? [
              {
                id: 'deliv_seed_1',
                deal_id: d.id,
                file_url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80',
                file_name: 'sahara_skin_tutorial_v1.mp4',
                note: 'Final cut with Arabic voiceover and English captions attached.',
                version: 1,
                created_at: new Date(now - 12 * 3600000).toISOString(),
              },
            ]
          : [],
      created_at: new Date(now - 4 * 86400000).toISOString(),
    };
  });

  const conversations: Conversation[] = [
    {
      id: 'conv_seed_1',
      brand_id: 'b1',
      creator_id: 'c01',
      job_id: 'j1',
      updated_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
  ];

  const messages: Message[] = [
    {
      id: 'msg_seed_1',
      conversation_id: 'conv_seed_1',
      sender_id: 'c01',
      type: 'text',
      body: 'Hi Qahwa & Co.! Excited about your Dubai café launch — happy to share my availability for next week.',
      offer_id: null,
      created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif_seed_1',
      user_id: 'b1',
      type: 'application',
      title: 'New applicant for Dubai café launch',
      body: 'Layla Haddad applied with a proposal of AED 4,900.',
      deal_id: null,
      conversation_id: 'conv_seed_1',
      read: false,
      created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: 'notif_seed_2',
      user_id: 'c18',
      type: 'application',
      title: '✨ 96% match in Dubai',
      body: 'Qahwa & Co. posted "3 TikToks for our café launch in Dubai" (AED 3,000–6,000).',
      deal_id: null,
      conversation_id: null,
      read: false,
      created_at: new Date(Date.now() - 3 * 3600000).toISOString(),
    },
  ];

  return {
    creators,
    brands,
    jobs,
    applications,
    conversations,
    messages,
    offers: [],
    deals,
    reviews,
    notifications,
  };
}
