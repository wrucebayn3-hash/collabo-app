export type Role = 'influencer' | 'brand' | 'creator';
export type HirerRole = 'influencer' | 'brand';

export function isHirerRole(role: Role): role is HirerRole {
  return role === 'influencer' || role === 'brand';
}

export type PlatformType = 'instagram' | 'tiktok' | 'youtube';
export type InfluencerTier = 'nano' | 'micro' | 'mid';

export type CreatorType =
  | 'videographer'
  | 'photographer'
  | 'editor'
  | 'ugc'
  | 'designer'
  | 'writer';

export type CreatorTier = 'new' | 'rising' | 'pro';

export type ServiceKey =
  | 'photo_session_hour'
  | 'reel_shoot'
  | 'reel_edit'
  | 'long_edit_minute'
  | 'ugc_video'
  | 'product_photo_set'
  | 'thumbnail_design'
  | 'script'
  | 'half_day_shoot'
  | 'day_shoot';

export type ServiceUnit =
  | 'per_hour'
  | 'per_reel'
  | 'per_edit'
  | 'per_video'
  | 'per_design'
  | 'per_script'
  | 'half_day'
  | 'day';

export type UsageRights = 'organic' | 'paid_ads';

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'countered';

export type DealStatus =
  | 'agreed'
  | 'funded'
  | 'in_progress'
  | 'delivered'
  | 'revision_requested'
  | 'approved'
  | 'paid'
  | 'cancelled';

export type EscrowState = 'none' | 'held' | 'released' | 'refunded';

export interface BenchmarkEntry {
  followers: [number, number];
  typical: [number, number];
  median: number;
  verify: [number, number];
}

export interface CreatorServicesPricing {
  base_aed: Record<ServiceKey, number>;
  tier_mult: Record<CreatorTier, number>;
  rush_mult: number;
  usage_mult: Record<UsageRights, number>;
  range_spread: number;
}

export interface CreatorService {
  id: string;
  creator_id: string;
  title: string;
  type: ServiceKey;
  unit: ServiceUnit;
  price_aed: number;
  turnaround_days: number;
  includes: string[];
}

export interface PortfolioItem {
  id: string;
  creator_id: string;
  media_url: string;
  type: 'photo' | 'video';
  title: string;
  tags: string[];
  credit?: string;
  credit_verified?: boolean;
  sort_order: number;
}

export interface WorkCredit {
  handle: string;
  label: string;
  verified: boolean;
}

/** Production talent (supply side) */
export interface Creator {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  creator_type: CreatorType;
  services: CreatorService[];
  styles: string[];
  city: string;
  country: 'AE' | 'SA' | 'Remote';
  travels_to: string[];
  languages: string[];
  gear: string;
  tier: CreatorTier;
  rating: number;
  reviews_count: number;
  deals_done: number;
  response_time: string;
  id_verified: boolean;
  portfolio_verified: boolean;
  starting_price_aed: number;
  starting_unit: string;
  day_rate_aed: number;
  bio: string;
  portfolio: PortfolioItem[];
  credits: WorkCredit[];
}

/** Primary hirer: influencers with verified audiences */
export interface Influencer {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  cover_image: string;
  platform: PlatformType;
  niches: string[];
  tier: InfluencerTier;
  followers: number;
  engagement_rate: number;
  benchmark_band: [number, number];
  verified_stats: boolean;
  location: { city: string; country: string };
  languages: string[];
  audience_locations: Record<string, number>;
  permit_number: string | null;
  permit_verified: boolean;
  bio: string;
}

/** Secondary hirer: brands & businesses */
export interface Brand {
  id: string;
  company_name: string;
  industry: string;
  city: string;
  website: string;
  logo_url: string;
  cover_image: string;
}

/** Brief posted by an influencer or brand */
export interface Brief {
  id: string;
  hirer_id: string;
  hirer_role: HirerRole;
  title: string;
  description: string;
  creator_type: CreatorType;
  style: string;
  deliverables: string;
  service_keys: ServiceKey[];
  qty: number;
  shoot_date: string;
  location: string;
  remote: boolean;
  budget_min: number;
  budget_max: number;
  deadline_days: number;
  rush: boolean;
  usage: UsageRights;
  language: string;
  style_references: string[];
  cover_image: string;
  status: 'open' | 'in_progress' | 'completed';
  created_at: string;
}

export interface Application {
  id: string;
  brief_id: string;
  creator_id: string;
  pitch: string;
  proposed_price: number;
  status: 'pending' | 'shortlisted' | 'accepted' | 'declined';
  created_at: string;
}

export interface Conversation {
  id: string;
  hirer_id: string;
  hirer_role: HirerRole;
  creator_id: string;
  brief_id: string | null;
  updated_at: string;
}

export interface Offer {
  id: string;
  conversation_id: string;
  from_user: string;
  price: number;
  deliverables: string;
  deadline: string;
  usage_rights: UsageRights;
  status: OfferStatus;
  parent_offer_id: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  type: 'text' | 'offer' | 'counter_offer' | 'system';
  body: string;
  offer_id: string | null;
  sending?: boolean;
  created_at: string;
}

export interface Deliverable {
  id: string;
  deal_id: string;
  file_url: string;
  file_name: string;
  note: string;
  version: number;
  created_at: string;
}

export interface Deal {
  id: string;
  offer_id: string;
  brief_id: string | null;
  hirer_id: string;
  hirer_role: HirerRole;
  creator_id: string;
  title: string;
  deliverables: string;
  deadline: string;
  usage_rights: UsageRights;
  amount_aed: number;
  status: DealStatus;
  escrow_state: EscrowState;
  stripe_payment_intent_id: string | null;
  funded_at: string | null;
  delivered_at: string | null;
  auto_release_at: string | null;
  deliverables_uploaded: Deliverable[];
  revision_notes: string[];
  credit_approved?: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  deal_id: string | null;
  from_user: string;
  from_name: string;
  from_handle?: string;
  from_avatar: string;
  to_user: string;
  rating: number;
  comment: string;
  verified_deal: boolean;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: 'offer' | 'counter' | 'funded' | 'delivered' | 'revision' | 'paid' | 'application' | 'review';
  title: string;
  body: string;
  deal_id?: string;
  conversation_id?: string;
  read: boolean;
  created_at: string;
}

export interface SearchFilters {
  query: string;
  creator_type?: CreatorType;
  style?: string;
  city?: string;
  language?: string;
  tier?: CreatorTier;
  maxPrice?: number;
  minRating?: number;
  idVerifiedOnly?: boolean;
  portfolioVerifiedOnly?: boolean;
  thisWeek?: boolean;
}
