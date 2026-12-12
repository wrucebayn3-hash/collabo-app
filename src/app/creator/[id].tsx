import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  Sparkles,
  Video,
} from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { UsageRights } from '@/types/models';
import {
  CREATOR_TYPE_SINGULAR,
  UNIT_LABELS,
  suggestServicePrice,
} from '@/lib/pricing';
import {
  AppTextInput,
  Avatar,
  Badge,
  Button,
  DisclaimerFooter,
  FilterChip,
  Hairline,
  IconButtonCircle,
  StickyFooterBar,
  VerifiedBadge,
} from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';
import { BottomSheet } from '@/components/BottomSheet';
import { hapticLight } from '@/lib/haptics';

const { width: SCREEN_W } = Dimensions.get('window');

export default function CreatorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const creators = useAppStore((s) => s.creators);
  const briefs = useAppStore((s) => s.briefs);
  const reviews = useAppStore((s) => s.reviews);
  const savedCreatorIds = useAppStore((s) => s.savedCreatorIds);
  const toggleSaveCreator = useAppStore((s) => s.toggleSaveCreator);
  const getActiveHirerId = useAppStore((s) => s.getActiveHirerId);
  const getActiveHirerRole = useAppStore((s) => s.getActiveHirerRole);
  const getOrCreateConversation = useAppStore((s) => s.getOrCreateConversation);
  const sendOffer = useAppStore((s) => s.sendOffer);
  const showToast = useAppStore((s) => s.showToast);

  const creator = creators.find((c) => c.id === id) || creators[0];
  const creatorReviews = useMemo(
    () => reviews.filter((r) => r.to_user === creator.id),
    [reviews, creator.id]
  );

  const primaryBrief = briefs[0];
  const [lo, hi] = useMemo(
    () =>
      suggestServicePrice({
        services: primaryBrief?.service_keys || ['reel_shoot', 'reel_edit'],
        tier: creator.tier,
        qty: primaryBrief?.qty || 3,
        rush: primaryBrief?.rush || false,
        usage: primaryBrief?.usage || 'organic',
      }),
    [creator.tier, primaryBrief]
  );

  const [photoIdx, setPhotoIdx] = useState(0);
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState('2800');
  const [offerDeliv, setOfferDeliv] = useState(
    primaryBrief?.deliverables || 'Shoot + edit 3 café reels'
  );
  const [offerDeadline, setOfferDeadline] = useState(
    primaryBrief?.shoot_date || 'This Thursday'
  );
  const [usage, setUsage] = useState<UsageRights>('organic');

  const saved = savedCreatorIds.includes(creator.id);
  const bannerW = Math.min(SCREEN_W, 410);

  const handleMessage = () => {
    const conv = getOrCreateConversation(
      getActiveHirerId(),
      getActiveHirerRole(),
      creator.id,
      primaryBrief?.id || null
    );
    router.push(`/chat/${conv.id}`);
  };

  const handleSendOffer = () => {
    const numeric = parseInt(offerPrice.replace(/[^\d]/g, ''), 10) || lo;
    const conv = getOrCreateConversation(
      getActiveHirerId(),
      getActiveHirerRole(),
      creator.id,
      primaryBrief?.id || null
    );
    sendOffer({
      conversationId: conv.id,
      price: numeric,
      deliverables: offerDeliv || 'Shoot + edit 3 reels',
      deadline: offerDeadline || 'This Thursday',
      usage_rights: usage,
    });
    setOfferOpen(false);
    router.push(`/chat/${conv.id}`);
  };

  const ServiceIcon =
    creator.creator_type === 'photographer'
      ? Camera
      : creator.creator_type === 'editor'
      ? Film
      : creator.creator_type === 'videographer'
      ? Video
      : Sparkles;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* Full-bleed photo banner carousel */}
        <View style={styles.bannerWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, bannerW));
              setPhotoIdx(idx);
            }}
          >
            {creator.portfolio.map((item) => (
              <Image
                key={item.id}
                source={{ uri: item.media_url }}
                placeholder={{ blurhash: IMAGE_BLURHASH }}
                transition={250}
                contentFit="cover"
                style={{ width: bannerW, height: 340 }}
              />
            ))}
          </ScrollView>

          <View style={[styles.floatingHeader, { top: Math.max(14, insets.top + 8) }]}>
            <IconButtonCircle
              overPhoto
              onPress={() => router.back()}
              accessibilityLabel="Back"
              icon={<ArrowLeft size={20} color={COLORS.ink} />}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButtonCircle
                overPhoto
                onPress={() => showToast('Link copied', `collabo.app/${creator.handle}`, 'info')}
                accessibilityLabel="Share"
                icon={<Share2 size={18} color={COLORS.ink} />}
              />
              <IconButtonCircle
                overPhoto
                onPress={() => {
                  hapticLight();
                  toggleSaveCreator(creator.id);
                }}
                accessibilityLabel="Save"
                icon={
                  <Heart
                    size={18}
                    color={saved ? COLORS.primary : COLORS.ink}
                    fill={saved ? COLORS.primary : 'none'}
                  />
                }
              />
            </View>
          </View>

          <View style={styles.photoCounter}>
            <Text style={styles.photoCounterText}>
              {photoIdx + 1} / {creator.portfolio.length}
            </Text>
          </View>
        </View>

        {/* Identity + Hero Stat Display */}
        <View style={styles.section}>
          <Text style={TYPE.displayLg}>{creator.name}</Text>
          <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 4 }]}>
            {creator.handle} · {CREATOR_TYPE_SINGULAR[creator.creator_type]} · {creator.city}
          </Text>

          {/* Centered hero stat block */}
          <View style={styles.heroStatBlock}>
            <View style={styles.heroBadges}>
              {creator.id_verified ? <VerifiedBadge label="ID verified" /> : null}
              {creator.portfolio_verified ? <VerifiedBadge label="Portfolio verified" /> : null}
              {!creator.id_verified ? <Badge tone="escrow" label="ID unverified" /> : null}
            </View>
            <Text style={TYPE.statDisplay}>
              {creator.rating > 0 ? creator.rating.toFixed(1) : 'New'}
            </Text>
            <Text style={[TYPE.caption, { color: COLORS.muted, marginTop: 4 }]}>
              {creator.rating > 0
                ? `★ rating · ${creator.reviews_count} verified reviews`
                : 'Brand-new creator on Collabo'}
            </Text>
          </View>

          {/* 3 ink stat columns */}
          <View style={styles.statRow}>
            <View style={styles.statCol}>
              <Text style={TYPE.displayMd}>{creator.deals_done}</Text>
              <Text style={TYPE.captionSm}>Deals done</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={TYPE.displayMd}>{creator.response_time}</Text>
              <Text style={TYPE.captionSm}>Response</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={TYPE.displayMd}>{formatAED(creator.day_rate_aed)}</Text>
              <Text style={TYPE.captionSm}>Day rate</Text>
            </View>
          </View>
        </View>

        <Hairline style={{ marginVertical: 28 }} />

        {/* Verified Work Credits */}
        {creator.credits.length > 0 ? (
          <>
            <View style={styles.section}>
              <Text style={TYPE.displaySm}>Verified credits</Text>
              <View style={styles.creditsWrap}>
                {creator.credits.map((cr, idx) => (
                  <View key={idx} style={styles.creditPill}>
                    <Check size={13} color={COLORS.trust} strokeWidth={2.6} />
                    <Text style={TYPE.caption}>{cr.label}</Text>
                  </View>
                ))}
              </View>
            </View>
            <Hairline style={{ marginVertical: 28 }} />
          </>
        ) : null}

        {/* What you get (Services as amenity-style rows) */}
        <View style={styles.section}>
          <Text style={TYPE.displaySm}>What you get</Text>
          <View style={{ marginTop: 16, gap: 18 }}>
            {creator.services.map((svc) => (
              <View key={svc.id} style={styles.serviceRow}>
                <View style={styles.serviceIconBox}>
                  <ServiceIcon size={20} color={COLORS.ink} strokeWidth={1.8} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text style={[TYPE.titleMd, { flex: 1 }]}>{svc.title}</Text>
                    <Text style={styles.priceBold}>
                      {formatAED(svc.price_aed)} {UNIT_LABELS[svc.unit] || ''}
                    </Text>
                  </View>
                  <Text style={[TYPE.captionSm, { marginTop: 3 }]}>
                    {svc.turnaround_days}d delivery · {svc.includes.join(' · ')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <Hairline style={{ marginVertical: 28 }} />

        {/* Gear & Coverage */}
        <View style={styles.section}>
          <Text style={TYPE.displaySm}>Kit & availability</Text>
          <View style={styles.factRow}>
            <Camera size={18} color={COLORS.ink} strokeWidth={1.8} />
            <Text style={[TYPE.bodySm, { flex: 1 }]}>{creator.gear}</Text>
          </View>
          <View style={styles.factRow}>
            <MapPin size={18} color={COLORS.ink} strokeWidth={1.8} />
            <Text style={[TYPE.bodySm, { flex: 1 }]}>
              Based in {creator.city} · Travels to {creator.travels_to.join(', ')}
            </Text>
          </View>
          <View style={styles.factRow}>
            <Clock size={18} color={COLORS.ink} strokeWidth={1.8} />
            <Text style={[TYPE.bodySm, { flex: 1 }]}>
              Languages: {creator.languages.map((l) => l.toUpperCase()).join(' · ')}
            </Text>
          </View>
        </View>

        <Hairline style={{ marginVertical: 28 }} />

        {/* Reviews */}
        <View style={styles.section}>
          <Text style={TYPE.displaySm}>
            {creatorReviews.length > 0
              ? `★ ${creator.rating.toFixed(1)} · ${creatorReviews.length} reviews`
              : 'No reviews yet'}
          </Text>
          {creatorReviews.length > 0 ? (
            <View style={{ marginTop: 16, gap: 16 }}>
              {creatorReviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <Avatar uri={rev.from_avatar} size={38} />
                    <View style={{ flex: 1 }}>
                      <Text style={TYPE.caption}>{rev.from_name}</Text>
                      <Text style={TYPE.captionSm}>
                        {rev.from_handle || 'Verified hirer'} · ★ {rev.rating.toFixed(1)}
                      </Text>
                    </View>
                    {rev.verified_deal ? <VerifiedBadge label="Verified deal" /> : null}
                  </View>
                  <Text style={[TYPE.bodySm, { marginTop: 10 }]} numberOfLines={3}>
                    {rev.comment}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 8 }]}>
              Be the first to book {creator.name} — every deal is protected by Collabo Escrow.
            </Text>
          )}
        </View>

        <Hairline style={{ marginVertical: 28 }} />

        {/* Meet your creator card */}
        <View style={styles.section}>
          <View style={styles.creatorBioCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar uri={creator.avatar} size={52} />
              <View style={{ flex: 1 }}>
                <Text style={TYPE.titleMd}>About {creator.name.split(' ')[0]}</Text>
                <Text style={TYPE.captionSm}>Typically replies in {creator.response_time}</Text>
              </View>
            </View>
            <Text style={[TYPE.bodySm, { marginTop: 12 }]}>{creator.bio}</Text>
            <Button
              label="Message creator"
              variant="secondary"
              onPress={handleMessage}
              icon={<MessageCircle size={16} color={COLORS.ink} />}
              style={{ marginTop: 16 }}
            />
          </View>
        </View>

        <DisclaimerFooter />
      </ScrollView>

      {/* Sticky Footer Bar */}
      <StickyFooterBar
        testID="creator-send-offer-cta"
        priceText={`From ${formatAED(creator.starting_price_aed)} ${creator.starting_unit}`}
        subtitleText={`Suggested: ${lo.toLocaleString('en-US')}–${hi.toLocaleString('en-US')} AED`}
        ctaLabel="Send offer"
        onPress={() => setOfferOpen(true)}
      />

      {/* Offer Composer Bottom Sheet */}
      <BottomSheet
        visible={offerOpen}
        onClose={() => setOfferOpen(false)}
        title={`Send offer to ${creator.name.split(' ')[0]}`}
        subtitle="Funds stay in escrow until you approve delivery"
      >
        <PriceHistogram
          lo={lo}
          hi={hi}
          currentPrice={parseInt(offerPrice.replace(/[^\d]/g, ''), 10) || undefined}
        />

        <AppTextInput
          testID="offer-price-input"
          label="Offer price (AED)"
          value={offerPrice}
          onChangeText={setOfferPrice}
          keyboardType="numeric"
          containerStyle={{ marginTop: 18 }}
        />

        <AppTextInput
          label="Deliverables"
          value={offerDeliv}
          onChangeText={setOfferDeliv}
          containerStyle={{ marginTop: 14 }}
        />

        <AppTextInput
          label="Shoot date / deadline"
          value={offerDeadline}
          onChangeText={setOfferDeadline}
          containerStyle={{ marginTop: 14 }}
        />

        <Text style={[TYPE.caption, { marginTop: 18, marginBottom: 10 }]}>Usage rights</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <FilterChip
            label="Organic"
            active={usage === 'organic'}
            onPress={() => setUsage('organic')}
          />
          <FilterChip
            label="Paid ads (1.5×)"
            active={usage === 'paid_ads'}
            onPress={() => setUsage('paid_ads')}
          />
        </View>

        <Button
          testID="offer-submit-cta"
          label={`Send offer · AED ${(parseInt(offerPrice, 10) || lo).toLocaleString('en-US')}`}
          variant="primary"
          onPress={handleSendOffer}
          style={{ marginTop: 24 }}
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
  bannerWrap: {
    width: '100%',
    height: 340,
    backgroundColor: COLORS.surfaceSoft,
    position: 'relative',
  },
  floatingHeader: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  photoCounter: {
    position: 'absolute',
    bottom: 14,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  photoCounterText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.canvas,
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 22,
  },
  heroStatBlock: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.hairlineSoft,
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.hairlineSoft,
  },
  creditsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  creditPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  serviceIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceBold: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  factRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 14,
  },
  reviewCard: {
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  creatorBioCard: {
    padding: 18,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
});
