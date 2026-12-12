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
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Send,
  Star,
  Video,
} from 'lucide-react-native';
import { COLORS, FONTS, formatAED, formatNumber, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  DisclaimerFooter,
  FilterChip,
  PermitBadge,
  PermitWarningBanner,
  PrimaryButton,
  RatingPill,
  VerifiedBadge,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { PriceHistogram } from '@/components/PriceHistogram';
import { useAppStore } from '@/store/useAppStore';
import { getBenchmarkNarrative, suggestPrice } from '@/lib/pricing';
import { UsageRights } from '@/types/models';
import { USAGE_RIGHTS_LABELS } from '@/lib/contract';
import { hapticSuccess } from '@/lib/haptics';

export default function PublicCreatorProfileScreen() {
  const { id, jobId } = useLocalSearchParams<{ id: string; jobId?: string }>();
  const creators = useAppStore((s) => s.creators);
  const jobs = useAppStore((s) => s.jobs);
  const reviews = useAppStore((s) => s.reviews);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const getOrCreateConversation = useAppStore((s) => s.getOrCreateConversation);
  const sendOffer = useAppStore((s) => s.sendOffer);

  const creator = creators.find((c) => c.id === id) || creators[17];
  const job = jobId ? jobs.find((j) => j.id === jobId) : jobs[0];
  const creatorReviews = reviews.filter((r) => r.to_user === creator.id);

  const narrative = getBenchmarkNarrative(
    creator.platform,
    creator.followers,
    creator.engagement_rate
  );

  const [sugLo, sugHi] = suggestPrice(
    creator.platform,
    creator.followers,
    creator.engagement_rate,
    job?.niche || creator.niches[0],
    job?.deliverable_type || (creator.platform === 'tiktok' ? 'tiktok' : 'reel'),
    job?.deliverable_qty || 3
  );

  const [offerOpen, setOfferOpen] = useState(false);
  const [priceStr, setPriceStr] = useState('4800');
  const [deliverables, setDeliverables] = useState(
    job?.deliverables || `3 × ${creator.platform === 'tiktok' ? 'TikTok' : 'Reel'}, 1 × story set`
  );
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [usage, setUsage] = useState<UsageRights>('organic_only');

  const handleSendOffer = () => {
    const conv = getOrCreateConversation(activeBrandId, creator.id, job?.id || null);
    const price = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 4800;
    sendOffer({
      conversationId: conv.id,
      price,
      deliverables: deliverables.trim() || '3 × TikTok',
      deadline,
      usage_rights: usage,
    });
    hapticSuccess();
    setOfferOpen(false);
    router.push(`/chat/${conv.id}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>{creator.handle}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Avatar uri={creator.avatar} size={68} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{creator.name}</Text>
              <Text style={styles.handle}>
                {creator.handle} · {creator.platform.toUpperCase()}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <MapPin size={13} color={COLORS.muted} />
                <Text style={styles.metaText}>
                  {creator.location.city}, {creator.location.country} ·{' '}
                  {creator.languages.map((l) => l.toUpperCase()).join(' / ')}
                </Text>
              </View>
            </View>
          </View>

          {/* Trust pills */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {creator.verified_stats ? (
              <VerifiedBadge />
            ) : (
              <BadgePill tone="neutral" label="Engagement outside typical band" />
            )}
            <PermitBadge creator={creator} />
            <RatingPill rating={creator.rating} count={creator.review_count} />
          </View>

          <Text style={styles.bio}>{creator.bio}</Text>

          <PermitWarningBanner creator={creator} />
        </Card>

        {/* Verified Stats Card */}
        <Card style={{ gap: 12 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Verified stats</Text>
            <BadgePill
              tone={creator.verified_stats ? 'green' : 'amber'}
              label={`${creator.tier} · ${creator.platform}`}
            />
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statBig}>{formatNumber(creator.followers)}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBig}>{creator.engagement_rate}%</Text>
              <Text style={styles.statLabel}>Engagement rate</Text>
            </View>
          </View>

          <View
            style={[
              styles.benchBox,
              {
                backgroundColor:
                  narrative.status === 'anomaly' ? COLORS.amberSoft : COLORS.greenSoft,
              },
            ]}
          >
            <CheckCircle2
              size={15}
              color={narrative.status === 'anomaly' ? '#B4690E' : COLORS.green}
            />
            <Text
              style={[
                styles.benchText,
                { color: narrative.status === 'anomaly' ? '#8C5208' : COLORS.green },
              ]}
            >
              {narrative.text}
            </Text>
          </View>

          {/* Audience location bars */}
          <View style={{ gap: 6 }}>
            <Text style={styles.subLabel}>Audience locations</Text>
            {Object.entries(creator.audience_locations).map(([country, pct]) => (
              <View key={country} style={styles.barRow}>
                <Text style={styles.barCountry}>{country}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.barPct}>{pct}%</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Top posts */}
        <Card style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Top posts</Text>
          {creator.top_posts.map((tp, idx) => (
            <View key={idx} style={styles.topPostRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.topPostTitle}>{tp.title}</Text>
                <Text style={styles.metaText}>{tp.type}</Text>
              </View>
              <BadgePill tone="green" label={`${tp.engagement_rate}% ER`} />
            </View>
          ))}
        </Card>

        {/* Packages */}
        <View style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Packages</Text>
          {creator.packages.map((pkg) => (
            <Card key={pkg.id} style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={styles.topPostTitle}>{pkg.title}</Text>
                <Text style={styles.metaText}>{pkg.turnaround_days}-day delivery</Text>
              </View>
              <Text style={styles.money}>{formatAED(pkg.price_aed)}</Text>
            </Card>
          ))}
        </View>

        {/* Portfolio Grid */}
        <View style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Portfolio</Text>
          <View style={styles.grid}>
            {creator.portfolio.map((item) => (
              <View key={item.id} style={styles.gridItem}>
                <Image source={{ uri: item.media_url }} style={styles.gridImg} />
                {item.type === 'video' ? (
                  <View style={styles.videoTag}>
                    <Video size={11} color={COLORS.white} />
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        </View>

        {/* Reviews */}
        <View style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Reviews ({creatorReviews.length})</Text>
          {creatorReviews.map((rev) => (
            <Card key={rev.id} style={{ gap: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.topPostTitle}>{rev.from_name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {rev.verified_deal ? <BadgePill tone="green" label="Verified deal" /> : null}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                    <Star size={12} color={COLORS.amber} fill={COLORS.amber} />
                    <Text style={styles.topPostTitle}>{rev.rating}.0</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.bio}>{rev.comment}</Text>
            </Card>
          ))}
        </View>

        <DisclaimerFooter />
      </ScrollView>

      {/* Sticky Send Offer CTA */}
      <View style={styles.stickyBar}>
        <PrimaryButton
          testID="creator-send-offer-cta"
          label="Send offer"
          variant="coral"
          icon={<Send size={16} color={COLORS.white} />}
          onPress={() => setOfferOpen(true)}
        />
      </View>

      {/* Offer Composer Bottom Sheet */}
      <BottomSheet
        visible={offerOpen}
        onClose={() => setOfferOpen(false)}
        title={`Send offer to ${creator.name}`}
        subtitle={`${creator.handle} · Funds stay in escrow until approval`}
      >
        <View style={{ gap: 14 }}>
          <PermitWarningBanner creator={creator} />

          <PriceHistogram
            lo={sugLo}
            hi={sugHi}
            currentPrice={parseInt(priceStr, 10) || undefined}
          />

          <View style={{ gap: 6 }}>
            <Text style={styles.subLabel}>Offer price (AED)</Text>
            <TextInput
              testID="offer-price-input"
              value={priceStr}
              onChangeText={setPriceStr}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.subLabel}>Deliverables</Text>
            <TextInput
              value={deliverables}
              onChangeText={setDeliverables}
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.subLabel}>Deadline (YYYY-MM-DD)</Text>
            <TextInput value={deadline} onChangeText={setDeadline} style={styles.input} />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.subLabel}>Usage rights</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {(Object.keys(USAGE_RIGHTS_LABELS) as UsageRights[]).map((u) => (
                <FilterChip
                  key={u}
                  label={u.replace(/_/g, ' ')}
                  active={usage === u}
                  onPress={() => setUsage(u)}
                />
              ))}
            </View>
          </View>

          <PrimaryButton
            testID="offer-submit-cta"
            label={`Send offer · ${formatAED(parseInt(priceStr, 10) || 0)}`}
            variant="coral"
            onPress={handleSendOffer}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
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
  topTitle: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  scroll: { padding: 18, paddingBottom: 110, gap: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontFamily: FONTS.bold, fontSize: 21, color: COLORS.ink, letterSpacing: -0.3 },
  handle: { fontFamily: FONTS.medium, fontSize: 13, color: COLORS.muted },
  metaText: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted },
  bio: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.ink, lineHeight: 20 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.ink },
  subLabel: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  statsGrid: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  statBig: { fontFamily: FONTS.bold, fontSize: 22, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.muted, marginTop: 2 },
  benchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  benchText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 12.5, lineHeight: 17 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barCountry: { width: 42, fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.ink },
  barTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: COLORS.inkSoft, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: COLORS.ink, borderRadius: 4 },
  barPct: { width: 34, textAlign: 'right', fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.muted },
  topPostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderColor: COLORS.line,
  },
  topPostTitle: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.ink },
  money: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: {
    width: '31.5%',
    aspectRatio: 0.85,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.inkSoft,
  },
  gridImg: { width: '100%', height: '100%' },
  videoTag: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(21,19,43,0.65)',
    borderRadius: 8,
    padding: 4,
  },
  stickyBar: {
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderColor: COLORS.line,
  },
  input: {
    height: 48,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.ink,
  },
});
