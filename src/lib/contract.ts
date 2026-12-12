import { Brand, Creator, Deal, UsageRights } from '@/types/models';
import { formatAED } from '@/theme/tokens';

export const AUTO_RELEASE_DAYS = 3;

export const USAGE_RIGHTS_LABELS: Record<UsageRights, string> = {
  organic_only: 'Organic posting only (creator channel)',
  paid_ads_30d: 'Organic + 30-day paid whitelisting rights',
  paid_ads_90d: 'Organic + 90-day paid ad usage rights',
  perpetual: 'Perpetual commercial & paid media rights',
};

export interface ContractSummary {
  parties: string;
  deliverables: string;
  price: string;
  deadline: string;
  usageRights: string;
  revisionPolicy: string;
  permitClause: string;
  escrowTerms: string;
}

export function generateContractSummary(deal: Deal, brand?: Brand, creator?: Creator): ContractSummary {
  const brandName = brand?.company_name ?? 'Brand';
  const creatorName = creator ? `${creator.name} (${creator.handle})` : 'Creator';
  const isUAE = creator?.location.country === 'AE';

  let permitClause: string;
  if (creator?.permit_number) {
    permitClause = `UAE Advertiser Permit #${creator.permit_number} (${
      creator.permit_verified ? 'Verified on Collabo' : 'Pending verification'
    }) recorded for promotional compliance.`;
  } else if (isUAE) {
    permitClause =
      'No UAE Advertiser Permit on file. Creator acknowledges responsibility for holding a valid UAE Advertiser Permit for promotional posts made from the UAE (required since 1 Feb 2026).';
  } else {
    permitClause = `Creator operates outside the UAE (${creator?.location.city ?? 'GCC'}); local advertising disclosure rules apply.`;
  }

  return {
    parties: `${brandName} (Brand) & ${creatorName} (Creator)`,
    deliverables: deal.deliverables,
    price: `${formatAED(deal.amount_aed)} (0% hidden creator fee in demo)`,
    deadline: deal.deadline,
    usageRights: USAGE_RIGHTS_LABELS[deal.usage_rights],
    revisionPolicy: '1 round of reasonable creative revisions included before final approval.',
    permitClause,
    escrowTerms: `Full amount (${formatAED(deal.amount_aed)}) is held in Collabo Escrow before work begins and released to Creator upon Brand approval, or automatically ${AUTO_RELEASE_DAYS} days after delivery if no revision is requested.`,
  };
}
