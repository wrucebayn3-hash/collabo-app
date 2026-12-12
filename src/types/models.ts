export type Role = 'creator' | 'brand';

export type PlatformType = 'instagram' | 'tiktok' | 'youtube';
export type TierType = 'nano' | 'micro' | 'mid';

export type DeliverableType =
  | 'story'
  | 'post'
  | 'reel'
  | 'tiktok'
  | 'short'
  | 'video'
  | 'ugc_video'
  | 'photo_set';

export type UsageRights =
  | 'organic_only'
  | 'paid_ads_30d'
  | 'paid_ads_90d'
  | 'perpetual';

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

export interface PlatformStat {
  platform: PlatformType;
  handle: string;
  followers: number;
  engagement_rate: number;
}

export interface PortfolioItem {
  id: string;
  creator_id: string;
  media_url: string;
  type: 'photo' | 'video';
  title: string;
  tags: string[];
  sort_order: number;
}

export interface CreatorPackage {
  id: string;
  creator_id: string;
  title: string;
  deliverables: string;
  price_aed: number;
  turnaround_days: number;
}

export interface TopPost {
  title: string;
  type: DeliverableType;
  engagement_rate: number;
}

export interface Creator {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  platform: PlatformType;
  platforms: PlatformStat[];
  niches: string[];
  tier: TierType;
  followers: number;
  engagement_rate: number;
  benchmark_band: [number, number];
  verified_stats: boolean;
  location: { city: string; country: string };
  languages: string[];
  audience_locations: Record<string, number>;
  permit_number: string | null;
  permit_verified: boolean;
  starting_price_aed: number;
  suggested_range_aed: [number, number];
  top_posts: TopPost[];
  packages: CreatorPackage[];
  portfolio: PortfolioItem[];
  rating: number;
  review_count: number;
}

export interface Brand {
  id: string;
  company_name: string;
  industry: string;
  city: string;
  website: string;
  logo_url: string;
}

export interface Job {
  id: string;
  brand_id: string;
  title: string;
  description: string;
  niche: string;
  deliverables: string;
  deliverable_type: DeliverableType;
  deliverable_qty: number;
  budget_min: number;
  budget_max: number;
  deadline_days: number;
  location: string;
  language: string;
  status: 'open' | 'in_progress' | 'closed';
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  creator_id: string;
  pitch: string;
  proposed_price: number;
  status: 'pending' | 'shortlisted' | 'accepted' | 'declined';
  created_at: string;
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
  created_at: string;
}

export interface Conversation {
  id: string;
  brand_id: string;
  creator_id: string;
  job_id: string | null;
  updated_at: string;
}

export interface DeliverableUpload {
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
  offer_id: string | null;
  job_id: string | null;
  brand_id: string;
  creator_id: string;
  amount_aed: number;
  deliverables: string;
  deadline: string;
  usage_rights: UsageRights;
  status: DealStatus;
  escrow_state: EscrowState;
  stripe_payment_intent_id: string | null;
  funded_at: string | null;
  delivered_at: string | null;
  auto_release_at: string | null;
  revision_note: string | null;
  deliverable_uploads: DeliverableUpload[];
  created_at: string;
}

export interface Review {
  id: string;
  deal_id: string | null;
  from_user: string;
  from_name: string;
  to_user: string;
  rating: number;
  comment: string;
  verified_deal: boolean;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: 'offer' | 'counter_offer' | 'funded' | 'delivered' | 'revision' | 'paid' | 'application' | 'review';
  title: string;
  body: string;
  deal_id: string | null;
  conversation_id: string | null;
  read: boolean;
  created_at: string;
}

export interface SearchFilters {
  niche?: string;
  city?: string;
  language?: string;
  maxFollowers?: number;
  minFollowers?: number;
  minEr?: number;
  maxPrice?: number;
  verifiedOnly?: boolean;
  permitOnly?: boolean;
  platform?: PlatformType;
}
