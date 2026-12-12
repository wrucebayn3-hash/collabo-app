import { Brand, Creator, Deal, Influencer, UsageRights } from '@/types/models';
import { formatAED } from '@/theme/tokens';

export const AUTO_RELEASE_DAYS = 3;

export function usageRightsLabel(rights: UsageRights): string {
  switch (rights) {
    case 'organic':
      return 'Organic posting only';
    case 'paid_ads':
      return 'Paid ads usage rights';
  }
}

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

export function buildContractSummary(
  deal: Deal,
  hirer: Influencer | Brand | undefined,
  creator: Creator | undefined
): ContractSummary {
  const isInfluencer = hirer && 'handle' in hirer;
  const hirerName = isInfluencer
    ? `${hirer.name} (${hirer.handle})`
    : hirer
    ? (hirer as Brand).company_name
    : 'Hirer';
  const creatorName = creator ? `${creator.name} (${creator.handle})` : 'Creator';

  let permitClause = 'N/A — production service by creator; publisher holds any required broadcast permits.';
  if (isInfluencer && hirer.location.country === 'AE') {
    permitClause = hirer.permit_number
      ? `UAE Advertiser Permit (Publisher / Influencer): ${hirer.permit_number} (${
          hirer.permit_verified ? 'Verified on Collabo' : 'Pending verification'
        }). Creators do not require a permit.`
      : 'No UAE Advertiser Permit recorded for the influencer. Posting promotional content from the UAE requires an Advertiser Permit (since 1 Feb 2026).';
  }

  return {
    parties: `${hirerName} (Hirer) & ${creatorName} (Creator)`,
    deliverables: deal.deliverables,
    price: formatAED(deal.amount_aed),
    deadline: deal.deadline,
    usageRights: usageRightsLabel(deal.usage_rights),
    revisionPolicy: '1 round of revisions included within 48 hours of delivery.',
    permitClause,
    escrowTerms: `Funds (${formatAED(
      deal.amount_aed
    )}) are held in Collabo Escrow before shoot/production begins and released upon approval, or automatically ${AUTO_RELEASE_DAYS} days after delivery if no revision is requested. Verified work credit ("Shot for ${
      isInfluencer ? hirer.handle : hirerName
    }") is unlocked on payout.`,
  };
}
