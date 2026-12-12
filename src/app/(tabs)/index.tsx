import React, { useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, ChevronRight, Plus, Settings } from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { Deal, isHirerRole } from '@/types/models';
import {
  Avatar,
  Button,
  DisclaimerFooter,
  EscrowChip,
  Hairline,
  IconButtonCircle,
  PermitBadge,
  SpringPressable,
  VerifiedBadge,
} from '@/components/ui';
import { BriefCard, CreatorCard } from '@/components/MarketplaceCards';
import { computeMatchScore, suggestServicePrice } from '@/lib/pricing_helpers';

function dealProgress(deal: Deal): number {
  switch (deal.status) {
    case 'agreed':
      return 0.18;
    case 'funded':
    case 'in_progress':
      return 0.48;
    case 'delivered':
    case 'revision_requested':
      return 0.76;
    case 'approved':
    case 'paid':
      return 1;
    default:
      return 0.1;
  }
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const role = useAppStore((s) => s.role);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const briefs = useAppStore((s) => s.briefs);
  const deals = useAppStore((s) => s.deals);
  const applications = useAppStore((s) => s.applications);
  const notifications = useAppStore((s) => s.notifications);
  const savedCreatorIds = useAppStore((s) => s.savedCreatorIds);
  const toggleSaveCreator = useAppStore((s) => s.toggleSaveCreator);
  const switchDemoRole = useAppStore((s) => s.switchDemoRole);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const activeInfluencerId = useAppStore((s) => s.activeInfluencerId);
  const activeBrandId = useAppStore((s) => s.activeBrandId);

  const isHirer = isHirerRole(role);
  const creator = creators.find((c) => c.id === activeCreatorId) || creators[0];
  const influencer = influencers.find((i) => i.id === activeInfluencerId) || influencers[0];
  const brand = brands.find((b) => b.id === activeBrandId) || brands[0];
  const activeUserId = isHirer
    ? role === 'brand'
      ? activeBrandId
      : activeInfluencerId
    : activeCreatorId;

  const unread = notifications.filter((n) => !n.read && n.user_id === activeUserId).length;

  const myDeals = useMemo(() => {
    const filtered = deals.filter((d) =>
      isHirer ? d.hirer_id === activeUserId : d.creator_id === activeCreatorId
    );
    return filtered.length > 0 ? filtered : deals.slice(0, 2);
  }, [deals, isHirer, activeUserId, activeCreatorId]);

  const inEscrow = myDeals
    .filter((d) => d.escrow_state === 'held')
    .reduce((sum, d) => sum + d.amount_aed, 0);
  const released = myDeals
    .filter((d) => d.escrow_state === 'released')
    .reduce((sum, d) => sum + d.amount_aed, 0);
  const available = isHirer ? briefs.filter((b) => b.hirer_id === activeUserId).length : released;

  const myBriefs = useMemo(
    () => briefs.filter((b) => b.hirer_id === activeUserId),
    [briefs, activeUserId]
  );

  const activeBrief = myBriefs[0] || briefs[0];

  const matchedCreators = useMemo(() => {
    return creators
      .map((c) => ({
        creator: c,
        score: computeMatchScore(c, activeBrief),
        range: suggestServicePrice({
          services: activeBrief.service_keys,
          tier: c.tier,
          qty: activeBrief.qty,
          rush: activeBrief.rush,
          usage: activeBrief.usage,
        }),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [creators, activeBrief]);

  const matchedBriefs = useMemo(() => {
    return briefs
      .map((b) => ({ brief: b, score: computeMatchScore(creator, b) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [briefs, creator]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 380);
  };

  const firstName = isHirer
    ? role === 'brand'
      ? brand.company_name
      : influencer.name.split(' ')[0]
    : creator.name.split(' ')[0];

  const avatarUri = isHirer
    ? role === 'brand'
      ? brand.logo_url
      : influencer.avatar
    : creator.avatar;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: Math.max(20, insets.top + 12),
        paddingBottom: 112,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={TYPE.captionSm}>
            {isHirer
              ? role === 'brand'
                ? 'Brand account'
                : influencer.handle
              : creator.handle}
          </Text>
          <Text style={[TYPE.displayXl, { marginTop: 2 }]}>Hi, {firstName}</Text>
          {isHirer && role === 'influencer' ? (
            <View style={styles.badgeRow}>
              {influencer.verified_stats ? <VerifiedBadge label="Verified stats" /> : null}
              <PermitBadge influencer={influencer} />
            </View>
          ) : !isHirer ? (
            <View style={styles.badgeRow}>
              {creator.id_verified ? <VerifiedBadge label="ID verified" /> : null}
              {creator.portfolio_verified ? <VerifiedBadge label="Portfolio verified" /> : null}
            </View>
          ) : null}
        </View>

        <View style={styles.headerActions}>
          <IconButtonCircle
            onPress={() => router.push('/notifications')}
            accessibilityLabel="Notifications"
            icon={
              <View>
                <Bell size={19} color={COLORS.ink} />
                {unread > 0 ? <View style={styles.bellDot} /> : null}
              </View>
            }
          />
          <IconButtonCircle
            onPress={() => router.push('/admin')}
            accessibilityLabel="Admin"
            icon={<Settings size={18} color={COLORS.ink} />}
          />
          <Avatar uri={avatarUri} size={40} onLongPress={switchDemoRole} />
        </View>
      </View>

      {/* Earnings / Escrow 3-column ink stat card (no colored blocks) */}
      <View style={styles.section}>
        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Text style={TYPE.captionSm}>{isHirer ? 'In escrow' : 'Available'}</Text>
            <Text style={[TYPE.displayMd, { marginTop: 4 }]}>
              {isHirer ? formatAED(inEscrow) : formatAED(available)}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={TYPE.captionSm}>{isHirer ? 'Paid out' : 'In escrow'}</Text>
            <Text style={[TYPE.displayMd, { marginTop: 4 }]}>
              {isHirer ? formatAED(released) : formatAED(inEscrow)}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={TYPE.captionSm}>{isHirer ? 'Open briefs' : 'Released'}</Text>
            <Text style={[TYPE.displayMd, { marginTop: 4 }]}>
              {isHirer ? String(myBriefs.length) : formatAED(released)}
            </Text>
          </View>
        </View>

        {isHirer ? (
          <Button
            testID="home-post-brief-cta"
            label="Post a brief"
            variant="primary"
            onPress={() => router.push('/post-job')}
            icon={<Plus size={18} color={COLORS.onPrimary} />}
            style={{ marginTop: 16 }}
          />
        ) : null}
      </View>

      {/* Hirer: Active Briefs with applicant counts */}
      {isHirer && myBriefs.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={TYPE.displaySm}>Your briefs</Text>
            <Text style={TYPE.captionSm}>{myBriefs.length} open</Text>
          </View>
          <View style={styles.listBox}>
            {myBriefs.slice(0, 3).map((b, idx) => {
              const appCount = applications.filter((a) => a.brief_id === b.id).length;
              return (
                <View key={b.id}>
                  <SpringPressable
                    onPress={() => router.push(`/applicants/${b.id}`)}
                    style={styles.dealRow}
                  >
                    <Image
                      source={{ uri: b.cover_image }}
                      placeholder={{ blurhash: IMAGE_BLURHASH }}
                      contentFit="cover"
                      style={styles.dealThumb}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={TYPE.titleMd} numberOfLines={1}>
                        {b.title}
                      </Text>
                      <Text style={[TYPE.captionSm, { marginTop: 2 }]}>
                        {formatAED(b.budget_min)}–{b.budget_max.toLocaleString('en-US')} ·{' '}
                        {appCount} applicants
                      </Text>
                    </View>
                    <ChevronRight size={18} color={COLORS.muted} />
                  </SpringPressable>
                  {idx < Math.min(3, myBriefs.length) - 1 ? <Hairline /> : null}
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Active Deals */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={TYPE.displaySm}>Active deals</Text>
          <SpringPressable onPress={() => router.push('/(tabs)/deals')}>
            <Text style={[TYPE.caption, { textDecorationLine: 'underline' }]}>See all</Text>
          </SpringPressable>
        </View>

        <View style={styles.listBox}>
          {myDeals.slice(0, 3).map((deal, idx) => {
            const c = creators.find((cr) => cr.id === deal.creator_id);
            const thumb = c?.portfolio[0]?.media_url || briefs[0].cover_image;
            const prog = dealProgress(deal);
            return (
              <View key={deal.id}>
                <SpringPressable
                  onPress={() => router.push(`/deal/${deal.id}`)}
                  style={styles.dealRow}
                >
                  <Image
                    source={{ uri: thumb }}
                    placeholder={{ blurhash: IMAGE_BLURHASH }}
                    contentFit="cover"
                    style={styles.dealThumb}
                  />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                      <Text style={[TYPE.titleMd, { flex: 1 }]} numberOfLines={1}>
                        {deal.title}
                      </Text>
                      <Text style={styles.amountInline}>{formatAED(deal.amount_aed)}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <EscrowChip state={deal.escrow_state} />
                      <Text style={TYPE.captionSm}>{deal.status.replace('_', ' ')}</Text>
                    </View>
                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${Math.round(prog * 100)}%` }]} />
                    </View>
                  </View>
                </SpringPressable>
                {idx < Math.min(3, myDeals.length) - 1 ? <Hairline /> : null}
              </View>
            );
          })}
        </View>
      </View>

      {/* New Matches Carousel */}
      <View style={{ marginTop: 32 }}>
        <View style={[styles.sectionHeader, { paddingHorizontal: 24 }]}>
          <Text style={TYPE.displaySm}>
            {isHirer ? 'New creator matches' : 'New brief matches'}
          </Text>
          <SpringPressable
            onPress={() => router.push(isHirer ? '/(tabs)/discover' : '/(tabs)/jobs')}
          >
            <Text style={[TYPE.caption, { textDecorationLine: 'underline' }]}>Explore</Text>
          </SpringPressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
        >
          {isHirer
            ? matchedCreators.map(({ creator: c, score, range }) => (
                <CreatorCard
                  key={c.id}
                  creator={c}
                  saved={savedCreatorIds.includes(c.id)}
                  onToggleSave={() => toggleSaveCreator(c.id)}
                  onPress={() => router.push(`/creator/${c.id}`)}
                  matchScore={score}
                  suggestedRange={range}
                  cardWidth={248}
                />
              ))
            : matchedBriefs.map(({ brief, score }) => {
                const hirer =
                  brief.hirer_role === 'brand'
                    ? brands.find((b) => b.id === brief.hirer_id)
                    : influencers.find((i) => i.id === brief.hirer_id);
                return (
                  <BriefCard
                    key={brief.id}
                    brief={brief}
                    hirer={hirer}
                    matchScore={score}
                    onPress={() => router.push(`/job/${brief.id}`)}
                    cardWidth={276}
                  />
                );
              })}
        </ScrollView>
      </View>

      <DisclaimerFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bellDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.card,
    paddingVertical: 18,
    paddingHorizontal: 10,
    backgroundColor: COLORS.canvas,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.hairlineSoft,
  },
  listBox: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.canvas,
    overflow: 'hidden',
  },
  dealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  dealThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
  },
  amountInline: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 3,
    backgroundColor: COLORS.hairlineSoft,
    borderRadius: 2,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.ink,
    borderRadius: 2,
  },
});
