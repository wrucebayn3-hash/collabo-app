import React, { useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FastForward,
  FileText,
  ShieldCheck,
  Star,
  Upload,
} from 'lucide-react-native';
import { COLORS, FONTS, formatAED, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  DisclaimerFooter,
  EscrowChip,
  PermitWarningBanner,
  PrimaryButton,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { ConfettiBurst } from '@/components/DemoOverlays';
import { useAppStore } from '@/store/useAppStore';
import { generateContractSummary } from '@/lib/contract';
import { hapticMedium, hapticSuccess } from '@/lib/haptics';

const TIMELINE_STEPS = [
  { key: 'agreed', label: 'Agreed', desc: 'Offer accepted & contract generated' },
  { key: 'funded', label: 'Funded', desc: 'AED held safely in Collabo Escrow' },
  { key: 'in_progress', label: 'In progress', desc: 'Creator filming & editing deliverables' },
  { key: 'delivered', label: 'Delivered', desc: 'Drafts uploaded for brand approval' },
  { key: 'approved', label: 'Approved', desc: 'Brand signed off on deliverables' },
  { key: 'paid', label: 'Paid', desc: 'Escrow released to creator' },
];

function getStepIndex(status: string): number {
  if (status === 'agreed') return 0;
  if (status === 'funded') return 1;
  if (status === 'in_progress' || status === 'revision_requested') return 2;
  if (status === 'delivered') return 3;
  if (status === 'approved') return 4;
  if (status === 'paid') return 5;
  return 0;
}

export default function DealDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const role = useAppStore((s) => s.role);
  const deals = useAppStore((s) => s.deals);
  const brands = useAppStore((s) => s.brands);
  const creators = useAppStore((s) => s.creators);
  const reviews = useAppStore((s) => s.reviews);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const fundEscrow = useAppStore((s) => s.fundEscrow);
  const uploadDeliverable = useAppStore((s) => s.uploadDeliverable);
  const requestRevision = useAppStore((s) => s.requestRevision);
  const approveAndRelease = useAppStore((s) => s.approveAndRelease);
  const simulateAutoRelease = useAppStore((s) => s.simulateAutoRelease);
  const submitReview = useAppStore((s) => s.submitReview);

  const deal = deals.find((d) => d.id === id) || deals[0];
  const brand = brands.find((b) => b.id === deal?.brand_id);
  const creator = creators.find((c) => c.id === deal?.creator_id);

  const [contractExpanded, setContractExpanded] = useState(false);
  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [uploadSheetOpen, setUploadSheetOpen] = useState(false);
  const [uploadNote, setUploadNote] = useState(
    'All 3 TikToks + story set edited with Arabic & English captions ready for review!'
  );
  const [uploadFileName, setUploadFileName] = useState('qahwa_launch_3_tiktoks_v1.mp4');
  const [uploadUri, setUploadUri] = useState(
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80'
  );
  const [revisionSheetOpen, setRevisionSheetOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [reviewSheetOpen, setReviewSheetOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState(
    'Smooth deal from start to finish! Great communication and fast escrow payout.'
  );
  const [showConfetti, setShowConfetti] = useState(false);

  if (!deal) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 20 }}>
          <Text>Deal not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const activeIdx = getStepIndex(deal.status);
  const contract = generateContractSummary(deal, brand, creator);
  const currentUserId = role === 'brand' ? activeBrandId : activeCreatorId;
  const hasReviewed = reviews.some((r) => r.deal_id === deal.id && r.from_user === currentUserId);

  const handleConfirmFund = async () => {
    setPaying(true);
    await new Promise((r) => setTimeout(r, 450));
    await fundEscrow(deal.id);
    hapticSuccess();
    setPaying(false);
    setPaySheetOpen(false);
  };

  const handlePickDeliveryFile = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos', 'images'],
        quality: 0.8,
      });
      if (!res.canceled && res.assets[0]) {
        setUploadUri(res.assets[0].uri);
        setUploadFileName(res.assets[0].fileName || 'campaign_delivery.mp4');
      }
    } catch {
      // Keep sample clip
    }
  };

  const handleUploadSubmit = () => {
    uploadDeliverable(deal.id, uploadUri, uploadFileName, uploadNote.trim());
    hapticSuccess();
    setUploadSheetOpen(false);
  };

  const handleApprove = async () => {
    await approveAndRelease(deal.id);
    hapticSuccess();
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3500);
  };

  const handleSimulate3Days = async () => {
    await simulateAutoRelease(deal.id);
    hapticSuccess();
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3500);
  };

  const handleReviewSubmit = () => {
    const toUser = role === 'brand' ? deal.creator_id : deal.brand_id;
    submitReview({
      dealId: deal.id,
      toUser,
      rating,
      comment: reviewComment.trim(),
    });
    hapticSuccess();
    setReviewSheetOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ConfettiBurst visible={showConfetti || deal.status === 'paid'} />

      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Deal & Escrow</Text>
        <EscrowChip state={deal.escrow_state} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Deal Summary Header */}
        <Card style={{ gap: 12 }}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Avatar
                uri={role === 'brand' ? creator?.avatar || '' : brand?.logo_url || ''}
                size={46}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.peerName}>
                  {brand?.company_name} × {creator?.name}
                </Text>
                <Text style={styles.metaText}>{deal.deliverables}</Text>
              </View>
            </View>
            <Text style={styles.amountBig}>{formatAED(deal.amount_aed)}</Text>
          </View>

          {deal.status === 'revision_requested' && deal.revision_note ? (
            <View style={styles.revBanner}>
              <Text style={styles.revTitle}>Revision requested</Text>
              <Text style={styles.revText}>{deal.revision_note}</Text>
            </View>
          ) : null}

          <PermitWarningBanner creator={creator} />
        </Card>

        {/* Vertical Timeline (X card-tracking style) */}
        <Card style={{ gap: 4 }}>
          <Text style={[styles.sectionTitle, { marginBottom: 8 }]}>Deal timeline</Text>
          {TIMELINE_STEPS.map((st, idx) => {
            const done = idx < activeIdx || deal.status === 'paid';
            const current = idx === activeIdx && deal.status !== 'paid';
            const isLast = idx === TIMELINE_STEPS.length - 1;
            return (
              <View key={st.key} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View
                    style={[
                      styles.timelineDot,
                      done && { backgroundColor: COLORS.green, borderColor: COLORS.green },
                      current && { backgroundColor: COLORS.coral, borderColor: COLORS.coral },
                    ]}
                  >
                    {done ? <Check size={11} color={COLORS.white} strokeWidth={3} /> : null}
                  </View>
                  {!isLast ? (
                    <View
                      style={[
                        styles.timelineLine,
                        done && { backgroundColor: COLORS.green },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: isLast ? 2 : 16 }}>
                  <Text
                    style={[
                      styles.timelineLabel,
                      (done || current) && { color: COLORS.ink, fontFamily: FONTS.bold },
                    ]}
                  >
                    {st.label}
                  </Text>
                  <Text style={styles.timelineDesc}>{st.desc}</Text>
                </View>
              </View>
            );
          })}
        </Card>

        {/* Deliverables Uploaded */}
        {deal.deliverable_uploads.length > 0 ? (
          <Card style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>Delivered files</Text>
            {deal.deliverable_uploads.map((up) => (
              <View key={up.id} style={styles.uploadRow}>
                <Image source={{ uri: up.file_url }} style={styles.uploadThumb} />
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <BadgePill tone="ink" label={`v${up.version}`} />
                    <Text style={styles.uploadName} numberOfLines={1}>
                      {up.file_name}
                    </Text>
                  </View>
                  <Text style={styles.metaText}>{up.note}</Text>
                </View>
              </View>
            ))}
          </Card>
        ) : null}

        {/* Collapsible Auto-Generated Contract Summary */}
        <Card style={{ gap: 10 }}>
          <Pressable
            onPress={() => setContractExpanded(!contractExpanded)}
            style={styles.rowBetween}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <FileText size={16} color={COLORS.ink} />
              <Text style={styles.sectionTitle}>Contract summary</Text>
            </View>
            {contractExpanded ? (
              <ChevronUp size={18} color={COLORS.muted} />
            ) : (
              <ChevronDown size={18} color={COLORS.muted} />
            )}
          </Pressable>

          {contractExpanded ? (
            <View style={{ gap: 9, marginTop: 4 }}>
              <ContractRow label="Parties" value={contract.parties} />
              <ContractRow label="Deliverables" value={contract.deliverables} />
              <ContractRow label="Price" value={contract.price} />
              <ContractRow label="Deadline" value={contract.deadline} />
              <ContractRow label="Usage rights" value={contract.usageRights} />
              <ContractRow label="Revisions" value={contract.revisionPolicy} />
              <ContractRow label="UAE Permit" value={contract.permitClause} />
              <ContractRow label="Escrow" value={contract.escrowTerms} />
            </View>
          ) : (
            <Text style={styles.metaText}>
              Tap to view auto-generated agreement, usage rights, UAE permit clause & escrow terms.
            </Text>
          )}
        </Card>

        {/* Demo Dev Button: Simulate 3 days auto-release when delivered */}
        {deal.status === 'delivered' ? (
          <Pressable onPress={handleSimulate3Days} style={styles.devBtn}>
            <FastForward size={14} color={COLORS.muted} />
            <Text style={styles.devBtnText}>⏩ Demo: simulate 3 days (auto-release)</Text>
          </Pressable>
        ) : null}

        <DisclaimerFooter />
      </ScrollView>

      {/* One Context-Aware Primary Button */}
      <View style={styles.stickyBar}>
        {role === 'brand' && deal.status === 'agreed' ? (
          <PrimaryButton
            testID="deal-fund-escrow-btn"
            label={`Fund escrow ${formatAED(deal.amount_aed)}`}
            variant="coral"
            icon={<ShieldCheck size={17} color={COLORS.white} />}
            onPress={() => setPaySheetOpen(true)}
          />
        ) : null}

        {role === 'creator' && (deal.status === 'in_progress' || deal.status === 'funded' || deal.status === 'revision_requested') ? (
          <PrimaryButton
            testID="deal-upload-delivery-btn"
            label="Upload delivery"
            variant="coral"
            icon={<Upload size={17} color={COLORS.white} />}
            onPress={() => setUploadSheetOpen(true)}
          />
        ) : null}

        {role === 'brand' && deal.status === 'delivered' ? (
          <View style={{ gap: 8 }}>
            <PrimaryButton
              testID="deal-approve-release-btn"
              label={`Approve & release ${formatAED(deal.amount_aed)}`}
              variant="green"
              icon={<Check size={17} color={COLORS.white} />}
              onPress={handleApprove}
            />
            <PrimaryButton
              label="Request revision"
              variant="outline"
              onPress={() => {
                hapticMedium();
                setRevisionSheetOpen(true);
              }}
            />
          </View>
        ) : null}

        {deal.status === 'paid' ? (
          <PrimaryButton
            testID="deal-leave-review-btn"
            label={hasReviewed ? 'Review submitted ✓' : 'Leave a review'}
            variant={hasReviewed ? 'outline' : 'ink'}
            disabled={hasReviewed}
            icon={<Star size={16} color={hasReviewed ? COLORS.green : COLORS.amber} />}
            onPress={() => setReviewSheetOpen(true)}
          />
        ) : null}

        {role === 'creator' && deal.status === 'agreed' ? (
          <PrimaryButton
            label="Waiting for brand to fund escrow…"
            variant="outline"
            disabled
            onPress={() => {}}
          />
        ) : null}

        {role === 'brand' && (deal.status === 'in_progress' || deal.status === 'funded' || deal.status === 'revision_requested') ? (
          <PrimaryButton
            label="Waiting for creator delivery…"
            variant="outline"
            disabled
            onPress={() => {}}
          />
        ) : null}

        {role === 'creator' && deal.status === 'delivered' ? (
          <PrimaryButton
            label="Awaiting brand approval (3-day auto-release)…"
            variant="outline"
            disabled
            onPress={() => {}}
          />
        ) : null}
      </View>

      {/* Stripe Test PaymentSheet / Mock Escrow Modal */}
      <BottomSheet
        visible={paySheetOpen}
        onClose={() => setPaySheetOpen(false)}
        title="Fund Collabo Escrow"
        subtitle="Stripe test mode · capture_method: manual (funds held until approval)"
      >
        <View style={{ gap: 14 }}>
          <Card style={{ backgroundColor: COLORS.surface, gap: 6 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.metaText}>Deal amount</Text>
              <Text style={styles.amountBig}>{formatAED(deal.amount_aed)}</Text>
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.metaText}>Escrow protection</Text>
              <BadgePill tone="green" label="Included" />
            </View>
          </Card>

          <View style={styles.stripeCardBox}>
            <CreditCard size={18} color={COLORS.ink} />
            <View style={{ flex: 1 }}>
              <Text style={styles.uploadName}>Visa •••• 4242</Text>
              <Text style={styles.metaText}>Stripe test card · Exp 12/28 · CVC 424</Text>
            </View>
            <BadgePill tone="ink" label="Test" />
          </View>

          <PrimaryButton
            testID="stripe-confirm-fund-btn"
            label={`Authorize & hold ${formatAED(deal.amount_aed)}`}
            variant="coral"
            loading={paying}
            onPress={handleConfirmFund}
          />
        </View>
      </BottomSheet>

      {/* Creator Upload Delivery Sheet */}
      <BottomSheet
        visible={uploadSheetOpen}
        onClose={() => setUploadSheetOpen(false)}
        title="Upload delivery"
        subtitle="Attach video/photo deliverables for brand review"
      >
        <View style={{ gap: 14 }}>
          <Pressable onPress={handlePickDeliveryFile} style={styles.pickerBox}>
            <Image source={{ uri: uploadUri }} style={styles.pickerThumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.uploadName}>{uploadFileName}</Text>
              <Text style={styles.metaText}>Tap to choose another clip from device</Text>
            </View>
          </Pressable>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Delivery note</Text>
            <TextInput
              value={uploadNote}
              onChangeText={setUploadNote}
              multiline
              numberOfLines={3}
              style={[styles.input, { height: 84, paddingTop: 10, textAlignVertical: 'top' }]}
            />
          </View>

          <PrimaryButton
            testID="confirm-upload-delivery-btn"
            label="Submit delivery to brand"
            variant="coral"
            onPress={handleUploadSubmit}
          />
        </View>
      </BottomSheet>

      {/* Request Revision Sheet */}
      <BottomSheet
        visible={revisionSheetOpen}
        onClose={() => setRevisionSheetOpen(false)}
        title="Request revision"
        subtitle="1 round of creative revisions is included in the contract"
      >
        <View style={{ gap: 14 }}>
          <TextInput
            value={revisionNote}
            onChangeText={setRevisionNote}
            placeholder="Describe the adjustment you'd like (e.g. brighter intro caption)..."
            multiline
            numberOfLines={4}
            style={[styles.input, { height: 100, paddingTop: 10, textAlignVertical: 'top' }]}
          />
          <PrimaryButton
            label="Send revision request"
            variant="ink"
            onPress={() => {
              requestRevision(deal.id, revisionNote.trim() || 'Please adjust the opening hook.');
              setRevisionSheetOpen(false);
            }}
          />
        </View>
      </BottomSheet>

      {/* Review Sheet */}
      <BottomSheet
        visible={reviewSheetOpen}
        onClose={() => setReviewSheetOpen(false)}
        title="Leave a verified review"
        subtitle={`Rate your deal with ${role === 'brand' ? creator?.name : brand?.company_name}`}
      >
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} onPress={() => setRating(star)}>
                <Star
                  size={34}
                  color={COLORS.amber}
                  fill={star <= rating ? COLORS.amber : 'transparent'}
                />
              </Pressable>
            ))}
          </View>

          <TextInput
            value={reviewComment}
            onChangeText={setReviewComment}
            multiline
            numberOfLines={4}
            style={[styles.input, { height: 96, paddingTop: 10, textAlignVertical: 'top' }]}
          />

          <PrimaryButton
            testID="submit-review-btn"
            label="Publish Verified deal review"
            variant="coral"
            onPress={handleReviewSubmit}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

function ContractRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={styles.contractKey}>{label}</Text>
      <Text style={styles.contractVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  topTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  scroll: { padding: 18, paddingBottom: 140, gap: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  peerName: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  metaText: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted, lineHeight: 18 },
  amountBig: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineRail: { alignItems: 'center', width: 22 },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D6D1C7',
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E0D7',
    marginVertical: 2,
  },
  timelineLabel: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.muted },
  timelineDesc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.muted, marginTop: 1 },
  uploadRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 10,
    borderRadius: 12,
  },
  uploadThumb: { width: 54, height: 54, borderRadius: 10, backgroundColor: COLORS.inkSoft },
  uploadName: { fontFamily: FONTS.bold, fontSize: 13.5, color: COLORS.ink, flexShrink: 1 },
  contractKey: { fontFamily: FONTS.bold, fontSize: 11.5, color: COLORS.muted, textTransform: 'uppercase' },
  contractVal: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.ink, lineHeight: 19 },
  revBanner: {
    backgroundColor: COLORS.amberSoft,
    padding: 10,
    borderRadius: 10,
    gap: 2,
  },
  revTitle: { fontFamily: FONTS.bold, fontSize: 12.5, color: '#8C5208' },
  revText: { fontFamily: FONTS.regular, fontSize: 12.5, color: '#8C5208' },
  devBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D4CFC5',
  },
  devBtnText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.muted },
  stickyBar: {
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderColor: COLORS.line,
  },
  stripeCardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  pickerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  pickerThumb: { width: 52, height: 52, borderRadius: 10 },
  label: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  input: {
    height: 48,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 14.5,
    color: COLORS.ink,
  },
});
