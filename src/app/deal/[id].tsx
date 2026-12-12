import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FastForward,
  FileText,
  Star,
  Upload,
} from 'lucide-react-native';
import {
  COLORS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { DealStatus, isHirerRole } from '@/types/models';
import { buildContractSummary } from '@/lib/contract';
import { STYLE_PHOTOS } from '@/lib/seedLoader';
import {
  AppTextInput,
  Button,
  DisclaimerFooter,
  EscrowChip,
  Hairline,
  IconButtonCircle,
  InfluencerPermitReminder,
  StickyFooterBar,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfettiBurst } from '@/components/DemoOverlays';
import { hapticLight, hapticSuccess } from '@/lib/haptics';

const TIMELINE: { key: DealStatus; label: string; caption: string }[] = [
  { key: 'agreed', label: 'Agreed', caption: 'Offer accepted & contract generated' },
  { key: 'funded', label: 'Funded', caption: 'Payment held safely in Collabo Escrow' },
  { key: 'in_progress', label: 'In progress', caption: 'Creator shooting & editing deliverables' },
  { key: 'delivered', label: 'Delivered', caption: 'Files uploaded for hirer review' },
  { key: 'approved', label: 'Approved', caption: 'Delivery approved & work credit verified' },
  { key: 'paid', label: 'Paid', caption: 'Funds released to creator' },
];

function stepIndexForStatus(status: DealStatus): number {
  switch (status) {
    case 'agreed':
      return 0;
    case 'funded':
      return 1;
    case 'in_progress':
    case 'revision_requested':
      return 2;
    case 'delivered':
      return 3;
    case 'approved':
      return 4;
    case 'paid':
      return 5;
    default:
      return 0;
  }
}

export default function DealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const role = useAppStore((s) => s.role);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const reviews = useAppStore((s) => s.reviews);
  const activeUserId = useAppStore((s) => s.getActiveUserId());
  const fundEscrow = useAppStore((s) => s.fundEscrow);
  const uploadDeliverable = useAppStore((s) => s.uploadDeliverable);
  const requestRevision = useAppStore((s) => s.requestRevision);
  const approveAndRelease = useAppStore((s) => s.approveAndRelease);
  const simulateAutoRelease = useAppStore((s) => s.simulateAutoRelease);
  const submitReview = useAppStore((s) => s.submitReview);

  const isHirer = isHirerRole(role);
  const deal = deals.find((d) => d.id === id) || deals[0];
  const creator = creators.find((c) => c.id === deal?.creator_id);
  const inf =
    deal?.hirer_role === 'influencer'
      ? influencers.find((i) => i.id === deal.hirer_id)
      : undefined;
  const brand =
    deal?.hirer_role === 'brand'
      ? brands.find((b) => b.id === deal.hirer_id)
      : undefined;

  const [contractOpen, setContractOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [revNote, setRevNote] = useState('');
  const [showRevInput, setShowRevInput] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);

  const [fileName, setFileName] = useState('alquoz_cafe_3_reels_final.mp4');
  const [deliveryNote, setDeliveryNote] = useState(
    'All 3 vertical 4K reels color-graded with AR/EN captions. Ready for your review!'
  );
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState(
    'Smooth shoot on location, crisp lighting, and fast turnaround.'
  );

  if (!deal) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={TYPE.titleMd}>Deal not found</Text>
      </View>
    );
  }

  const activeIdx = stepIndexForStatus(deal.status);
  const contract = buildContractSummary(deal, inf || brand, creator);
  const latestDelivery = deal.deliverables_uploaded[deal.deliverables_uploaded.length - 1];
  const myReviewExists = reviews.some(
    (r) => r.deal_id === deal.id && r.from_user === activeUserId
  );

  const counterpartName = isHirer
    ? `${creator?.name || 'Creator'} (${creator?.handle || ''})`
    : inf
    ? `${inf.name} (${inf.handle})`
    : brand?.company_name || 'Brand';

  const handleConfirmFund = async () => {
    hapticSuccess();
    await fundEscrow(deal.id);
    setPayOpen(false);
  };

  const handlePickFile = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos', 'images'],
      });
      if (!res.canceled && res.assets[0]) {
        setFileName(res.assets[0].fileName || 'final_reels_v1.mp4');
      }
    } catch {
      // Web fallback keeps default filename
    }
  };

  const handleUpload = () => {
    hapticSuccess();
    const previewUrl =
      creator?.portfolio[0]?.media_url || STYLE_PHOTOS['Food & Dining'][0];
    uploadDeliverable(deal.id, previewUrl, fileName, deliveryNote);
    setUploadOpen(false);
  };

  const handleApprove = async () => {
    hapticSuccess();
    await approveAndRelease(deal.id, true);
    setApproveOpen(false);
    setConfetti(true);
    setTimeout(() => setConfetti(false), 2600);
  };

  const handleRevision = () => {
    if (!revNote.trim()) return;
    requestRevision(deal.id, revNote.trim());
    setRevNote('');
    setShowRevInput(false);
    setApproveOpen(false);
  };

  const handleSubmitReview = () => {
    hapticSuccess();
    submitReview({
      dealId: deal.id,
      toUser: isHirer ? deal.creator_id : deal.hirer_id,
      rating,
      comment: reviewComment.trim() || 'Great collaboration!',
    });
    setReviewOpen(false);
  };

  // Context-aware StickyFooterBar CTA
  let ctaLabel = 'View status';
  let ctaTestId: string | undefined;
  let ctaAction = () => {};
  let ctaDisabled = false;

  if (isHirer && deal.status === 'agreed') {
    ctaLabel = `Fund escrow ${formatAED(deal.amount_aed)}`;
    ctaTestId = 'deal-fund-escrow-btn';
    ctaAction = () => setPayOpen(true);
  } else if (!isHirer && (deal.status === 'in_progress' || deal.status === 'revision_requested' || deal.status === 'funded')) {
    ctaLabel = 'Upload delivery';
    ctaTestId = 'deal-upload-delivery-btn';
    ctaAction = () => setUploadOpen(true);
  } else if (isHirer && deal.status === 'delivered') {
    ctaLabel = 'Approve & release';
    ctaTestId = 'deal-approve-release-btn';
    ctaAction = () => setApproveOpen(true);
  } else if (deal.status === 'paid' && !myReviewExists) {
    ctaLabel = 'Leave a review';
    ctaTestId = 'deal-leave-review-btn';
    ctaAction = () => setReviewOpen(true);
  } else if (deal.status === 'paid' && myReviewExists) {
    ctaLabel = 'Review published';
    ctaDisabled = true;
  } else {
    ctaLabel = isHirer ? 'Waiting on creator' : 'Waiting on hirer';
    ctaDisabled = true;
  }

  return (
    <View style={styles.container}>
      <ConfettiBurst visible={confetti} />

      <View style={[styles.header, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />
        <Text style={[TYPE.titleMd, { flex: 1 }]}>Deal & Escrow</Text>
        <EscrowChip state={deal.escrow_state} />
      </View>
      <Hairline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 150 }}
      >
        {/* Top Summary Card */}
        <View style={styles.summaryCard}>
          <Image
            source={{ uri: creator?.portfolio[0]?.media_url }}
            placeholder={{ blurhash: IMAGE_BLURHASH }}
            contentFit="cover"
            style={styles.summaryThumb}
          />
          <View style={{ flex: 1 }}>
            <Text style={TYPE.titleMd} numberOfLines={2}>
              {deal.title}
            </Text>
            <Text style={[TYPE.captionSm, { marginTop: 3 }]}>{counterpartName}</Text>
            <Text style={[TYPE.displayMd, { marginTop: 8 }]}>
              {formatAED(deal.amount_aed)}
            </Text>
          </View>
        </View>

        {isHirer && inf ? (
          <View style={{ marginTop: 14 }}>
            <InfluencerPermitReminder influencer={inf} />
          </View>
        ) : null}

        {/* Vertical Timeline */}
        <View style={styles.timelineSection}>
          <Text style={[TYPE.displaySm, { marginBottom: 18 }]}>Progress</Text>
          {TIMELINE.map((step, idx) => {
            const done = idx < activeIdx || deal.status === 'paid';
            const active = idx === activeIdx && deal.status !== 'paid';
            const isLast = idx === TIMELINE.length - 1;

            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepRail}>
                  <View
                    style={[
                      styles.stepDot,
                      done && styles.stepDotDone,
                      active && styles.stepDotActive,
                    ]}
                  >
                    {done ? <Check size={11} color={COLORS.canvas} strokeWidth={3} /> : null}
                  </View>
                  {!isLast ? (
                    <View
                      style={[
                        styles.stepLine,
                        done && { backgroundColor: COLORS.ink },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={styles.stepContent}>
                  <Text
                    style={[
                      TYPE.titleMd,
                      {
                        color: active
                          ? COLORS.primary
                          : done
                          ? COLORS.ink
                          : COLORS.muted,
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                  <Text style={[TYPE.captionSm, { marginTop: 2 }]}>{step.caption}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Latest Delivery Preview */}
        {latestDelivery ? (
          <View style={styles.deliveryCard}>
            <Text style={TYPE.titleMd}>Delivery v{latestDelivery.version}</Text>
            <Image
              source={{ uri: latestDelivery.file_url }}
              placeholder={{ blurhash: IMAGE_BLURHASH }}
              contentFit="cover"
              style={styles.deliveryPreview}
            />
            <Text style={[TYPE.caption, { marginTop: 10 }]}>{latestDelivery.file_name}</Text>
            <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 4 }]}>
              {latestDelivery.note}
            </Text>

            {deal.status === 'delivered' ? (
              <Button
                label="Simulate 3 days (auto-release)"
                variant="tertiary"
                onPress={() => simulateAutoRelease(deal.id)}
                icon={<FastForward size={14} color={COLORS.ink} />}
                style={{ alignSelf: 'flex-start', marginTop: 8 }}
              />
            ) : null}
          </View>
        ) : null}

        {/* Collapsible Contract Summary */}
        <Pressable
          onPress={() => {
            hapticLight();
            setContractOpen((o) => !o);
          }}
          style={styles.contractBox}
        >
          <View style={styles.contractHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <FileText size={18} color={COLORS.ink} />
              <Text style={TYPE.titleMd}>Contract summary</Text>
            </View>
            {contractOpen ? (
              <ChevronUp size={18} color={COLORS.ink} />
            ) : (
              <ChevronDown size={18} color={COLORS.ink} />
            )}
          </View>
          {contractOpen ? (
            <View style={styles.contractBody}>
              <Text style={TYPE.captionSm}>Parties: {contract.parties}</Text>
              <Text style={TYPE.captionSm}>Deliverables: {contract.deliverables}</Text>
              <Text style={TYPE.captionSm}>Price: {contract.price}</Text>
              <Text style={TYPE.captionSm}>Deadline: {contract.deadline}</Text>
              <Text style={TYPE.captionSm}>Usage: {contract.usageRights}</Text>
              <Text style={TYPE.captionSm}>Revisions: {contract.revisionPolicy}</Text>
              <Text style={TYPE.captionSm}>Permit: {contract.permitClause}</Text>
              <Text style={TYPE.captionSm}>Escrow: {contract.escrowTerms}</Text>
            </View>
          ) : null}
        </Pressable>

        <DisclaimerFooter />
      </ScrollView>

      <StickyFooterBar
        testID={ctaTestId}
        priceText={formatAED(deal.amount_aed)}
        subtitleText={
          deal.escrow_state === 'held'
            ? 'Held in escrow'
            : deal.escrow_state === 'released'
            ? 'Released & paid'
            : 'Escrow protected'
        }
        ctaLabel={ctaLabel}
        onPress={ctaAction}
        disabled={ctaDisabled}
      />

      {/* Fund Escrow (Stripe test mode) Sheet */}
      <BottomSheet
        visible={payOpen}
        onClose={() => setPayOpen(false)}
        title="Fund Collabo Escrow"
        subtitle="Funds are held safely until you approve the final delivery"
      >
        <View style={styles.stripeCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CreditCard size={18} color={COLORS.ink} />
            <Text style={TYPE.titleMd}>Visa •••• 4242</Text>
          </View>
          <Text style={[TYPE.captionSm, { marginTop: 6 }]}>
            Stripe test mode · Manual capture hold ({formatAED(deal.amount_aed)})
          </Text>
        </View>
        <Button
          testID="stripe-confirm-fund-btn"
          label={`Hold ${formatAED(deal.amount_aed)} in escrow`}
          variant="primary"
          onPress={handleConfirmFund}
          style={{ marginTop: 20 }}
        />
      </BottomSheet>

      {/* Upload Delivery Sheet */}
      <BottomSheet
        visible={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload delivery"
        subtitle="Your hirer will review and release escrow"
      >
        <Button
          label="Choose file from device"
          variant="secondary"
          onPress={handlePickFile}
          icon={<Upload size={16} color={COLORS.ink} />}
        />
        <AppTextInput
          label="File name"
          value={fileName}
          onChangeText={setFileName}
          containerStyle={{ marginTop: 16 }}
        />
        <AppTextInput
          label="Delivery note"
          value={deliveryNote}
          onChangeText={setDeliveryNote}
          multiline
          containerStyle={{ marginTop: 14 }}
        />
        <Button
          testID="confirm-upload-delivery-btn"
          label="Submit delivery"
          variant="primary"
          onPress={handleUpload}
          style={{ marginTop: 22 }}
        />
      </BottomSheet>

      {/* Approve & Release / Request Revision Sheet */}
      <BottomSheet
        visible={approveOpen}
        onClose={() => setApproveOpen(false)}
        title="Review delivery"
        subtitle="Approving releases escrow and verifies the creator's work credit"
      >
        {latestDelivery ? (
          <Image
            source={{ uri: latestDelivery.file_url }}
            placeholder={{ blurhash: IMAGE_BLURHASH }}
            contentFit="cover"
            style={styles.deliveryPreview}
          />
        ) : null}
        <Text style={[TYPE.caption, { marginTop: 12 }]}>
          {latestDelivery?.file_name || 'Final deliverables'}
        </Text>
        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 4 }]}>
          {latestDelivery?.note || 'Ready for approval.'}
        </Text>

        <Button
          testID="confirm-approve-release-btn"
          label={`Approve & release ${formatAED(deal.amount_aed)}`}
          variant="primary"
          onPress={handleApprove}
          style={{ marginTop: 20 }}
        />

        {!showRevInput ? (
          <Button
            label="Request revision"
            variant="secondary"
            onPress={() => setShowRevInput(true)}
            style={{ marginTop: 10 }}
          />
        ) : (
          <View style={{ marginTop: 14 }}>
            <AppTextInput
              label="Revision notes"
              value={revNote}
              onChangeText={setRevNote}
              placeholder="e.g. Trim intro by 2 seconds"
              multiline
            />
            <Button
              label="Send revision request"
              variant="secondary"
              onPress={handleRevision}
              style={{ marginTop: 10 }}
            />
          </View>
        )}
      </BottomSheet>

      {/* Review Sheet (ink stars, never yellow) */}
      <BottomSheet
        visible={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Leave a verified review"
        subtitle={`Rate your collaboration with ${counterpartName}`}
      >
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setRating(n)} hitSlop={8}>
              <Star
                size={30}
                color={COLORS.ink}
                fill={n <= rating ? COLORS.ink : 'none'}
                strokeWidth={1.8}
              />
            </Pressable>
          ))}
        </View>
        <AppTextInput
          label="Comment"
          value={reviewComment}
          onChangeText={setReviewComment}
          multiline
          containerStyle={{ marginTop: 18 }}
        />
        <Button
          testID="submit-review-btn"
          label="Publish review"
          variant="primary"
          onPress={handleSubmitReview}
          style={{ marginTop: 22 }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  summaryThumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
  },
  timelineSection: {
    marginTop: 28,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 14,
  },
  stepRail: {
    alignItems: 'center',
    width: 22,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  stepLine: {
    width: 1.5,
    flex: 1,
    minHeight: 28,
    backgroundColor: COLORS.hairline,
    marginVertical: 3,
  },
  stepContent: {
    flex: 1,
    paddingBottom: 20,
  },
  deliveryCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  deliveryPreview: {
    width: '100%',
    height: 170,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
    marginTop: 12,
  },
  contractBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  contractHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contractBody: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
    gap: 8,
  },
  stripeCard: {
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surfaceSoft,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 10,
  },
});
