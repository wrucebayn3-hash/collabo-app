import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  ChevronRight,
  LogOut,
  MapPin,
  Plus,
  Repeat,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react-native';
import {
  COLORS,
  ELEVATION,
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
  SkeletonCard,
  SpringPressable,
} from '@/components/ui';
import { BriefCard, CreatorCard } from '@/components/MarketplaceCards';
import { Kre8Logo } from '@/components/Kre8Logo';
import { computeMatchScore, suggestServicePrice } from '@/lib/pricing_helpers';
import { CREATOR_TYPE_SINGULAR } from '@/lib/pricing';
import { hapticLight, hapticSelection } from '@/lib/haptics';

const HERO_SLIDES = [
  {
    id: 'slide1',
    tag: 'TRENDING IN DUBAI',
    title: 'Café reels are trending in Dubai',
    subtitle: '12 videographers available Thursday',
    cta: 'Browse videographers',
    image:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1080&q=85',
    route: '/(tabs)/discover' as const,
  },
  {
    id: 'slide2',
    tag: 'FAST TURNAROUND',
    title: 'Need 4K reel edits in 24 hours?',
    subtitle: 'Verified editors with AR/EN captions from AED 250',
    cta: 'Find an editor',
    image:
      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1080&q=85',
    route: '/(tabs)/discover' as const,
  },
  {
    id: 'slide3',
    tag: 'KRE8 ESCROW',
    title: 'Every shoot is protected end-to-end',
    subtitle: 'Funds release only when you approve delivery',
    cta: 'Post a brief',
    image:
      'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1080&q=85',
    route: '/post-job' as const,
  },
];

const BENTO_CAMERA_PHOTO =
  'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=560&q=80';

const MONTHLY_EARNINGS = [
  { month: 'Jul', amount: 3100 },
  { month: 'Aug', amount: 4400 },
  { month: 'Sep', amount: 3800 },
  { month: 'Oct', amount: 5200 },
  { month: 'Nov', amount: 4900 },
  { month: 'Dec', amount: 6400 },
];

function useCountUp(target: number, durationMs = 520): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return val;
}

function AnimatedBar({
  heightPct,
  active,
  delayMs,
}: {
  heightPct: number;
  active: boolean;
  delayMs: number;
}) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(delayMs, withTiming(heightPct, { duration: 480 }));
  }, [heightPct, delayMs, progress]);

  const barStyle = useAnimatedStyle(() => ({
    height: `${Math.max(8, progress.value * 100)}%`,
  }));

  return (
    <View style={styles.chartBarTrack}>
      <Animated.View
        style={[
          styles.chartBarFill,
          { backgroundColor: active ? COLORS.ink : '#D6D6D6' },
          barStyle,
        ]}
      />
    </View>
  );
}

function ProfileStrengthRing({ percent }: { percent: number }) {
  const size = 66;
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.hairlineSoft}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
          fill="none"
        />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={styles.ringPercent}>{percent}%</Text>
        </View>
      </View>
    </View>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function dealStatusLabel(status: Deal['status']): string {
  switch (status) {
    case 'agreed':
      return 'Agreed';
    case 'funded':
      return 'Funded';
    case 'in_progress':
      return 'In progress';
    case 'delivered':
      return 'Delivered';
    case 'revision_requested':
      return 'Revision';
    case 'approved':
      return 'Approved';
    case 'paid':
      return 'Paid';
    default:
      return status;
  }
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heroSlide, setHeroSlide] = useState(0);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(MONTHLY_EARNINGS.length - 1);

  const role = useAppStore((s) => s.role);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const briefs = useAppStore((s) => s.briefs);
  const deals = useAppStore((s) => s.deals);
  const conversations = useAppStore((s) => s.conversations);
  const notifications = useAppStore((s) => s.notifications);
  const savedCreatorIds = useAppStore((s) => s.savedCreatorIds);
  const toggleSaveCreator = useAppStore((s) => s.toggleSaveCreator);
  const switchDemoRole = useAppStore((s) => s.switchDemoRole);
  const signOut = useAppStore((s) => s.signOut);
  const showToast = useAppStore((s) => s.showToast);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const activeInfluencerId = useAppStore((s) => s.activeInfluencerId);
  const activeBrandId = useAppStore((s) => s.activeBrandId);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(t);
  }, []);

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

  const inEscrow = Math.max(
    3200,
    myDeals.filter((d) => d.escrow_state === 'held').reduce((sum, d) => sum + d.amount_aed, 0)
  );
  const releasedTotal = Math.max(
    4300,
    myDeals.filter((d) => d.escrow_state === 'released').reduce((sum, d) => sum + d.amount_aed, 0)
  );
  const availablePayout = 2100;
  const activeMonthEarning = MONTHLY_EARNINGS[selectedMonthIdx]?.amount ?? 6400;

  const animatedEscrow = useCountUp(inEscrow);
  const animatedMonthly = useCountUp(activeMonthEarning);

  const myBriefs = useMemo(
    () => briefs.filter((b) => b.hirer_id === activeUserId),
    [briefs, activeUserId]
  );
  const activeBrief = myBriefs[0] || briefs[0];

  // Top food videographers (unique subset)
  const topVideographers = useMemo(() => {
    return creators
      .filter((c) => c.creator_type === 'videographer')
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
      .slice(0, 5);
  }, [creators, activeBrief]);

  // "Because you hired Yara" — editors & photographers (zero overlap with videographers)
  const editorsAndPhotographers = useMemo(() => {
    return creators
      .filter((c) => c.creator_type === 'editor' || c.creator_type === 'photographer')
      .map((c) => ({
        creator: c,
        score: computeMatchScore(c, activeBrief),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [creators, activeBrief]);

  // Creators near you (Dubai / UAE)
  const nearYouCreators = useMemo(() => {
    return creators.filter((c) => c.city === 'Dubai' || c.city === 'Abu Dhabi').slice(0, 6);
  }, [creators]);

  const savedCreatorsList = useMemo(() => {
    const matched = creators.filter((c) => savedCreatorIds.includes(c.id));
    return matched.length > 0 ? matched : creators.slice(0, 3);
  }, [creators, savedCreatorIds]);

  // Creator Home: matched briefs
  const matchedBriefs = useMemo(() => {
    return briefs
      .map((b) => ({ brief: b, score: computeMatchScore(creator, b) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [briefs, creator]);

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

  const heroCardW = Math.min(width - 48, 362);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 360);
  };

  const firstConvoId = conversations[0]?.id || 'conv_01';
  const primaryDeal = myDeals[0];

  // ==================== SHARED TOP BAR ====================
  const renderTopBar = () => (
    <View style={styles.topBar}>
      <Kre8Logo size="sm" />
      <View style={styles.headerActions}>
        <IconButtonCircle
          onPress={() => router.push('/notifications')}
          accessibilityLabel="Notifications"
          icon={
            <View>
              <Bell size={18} color={COLORS.ink} />
              {unread > 0 ? <View style={styles.bellDot} /> : null}
            </View>
          }
        />
        <IconButtonCircle
          onPress={() => router.push('/admin')}
          accessibilityLabel="Settings"
          icon={<Settings size={17} color={COLORS.ink} />}
        />
        <IconButtonCircle
          testID="home-logout-btn"
          onPress={() => {
            hapticLight();
            signOut();
            showToast('Logged out', 'Pick a role or sign in again', 'info');
            router.replace('/welcome');
          }}
          accessibilityLabel="Log out"
          icon={<LogOut size={17} color={COLORS.ink} />}
        />
        <Avatar uri={avatarUri} size={38} onLongPress={switchDemoRole} />
      </View>
    </View>
  );

  if (loading) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingTop: Math.max(20, insets.top + 12), paddingHorizontal: 24, gap: 20 }}
      >
        {renderTopBar()}
        <SkeletonCard />
        <SkeletonCard />
      </ScrollView>
    );
  }

  // ==================== INFLUENCER / BRAND HOME ====================
  if (isHirer) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingTop: Math.max(16, insets.top + 10),
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {renderTopBar()}

        {/* 1. Editorial Greeting + Airbnb-style Headline */}
        <Animated.View entering={FadeInDown.duration(360)} style={styles.heroHeader}>
          <Text style={styles.greetingCaption}>
            {getGreeting()}, {firstName} ·{' '}
            {role === 'brand' ? 'Brand account' : influencer.handle}
          </Text>
          <Text style={TYPE.editorialHero}>
            {myDeals.length} shoots this week{'\n'}
            <Text style={styles.mutedHeroNumber}>{formatAED(animatedEscrow)}</Text> in escrow
          </Text>
        </Animated.View>

        {/* 2. Full-width Search Pill */}
        <Animated.View entering={FadeInDown.delay(40).duration(360)} style={styles.sectionPad}>
          <SpringPressable
            testID="home-search-pill"
            onPress={() => {
              hapticLight();
              router.push('/(tabs)/discover');
            }}
            style={styles.searchPill}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.searchPillTitle}>Find a videographer, editor…</Text>
              <Text style={styles.searchPillSub}>Dubai · Arabic & English · Any budget</Text>
            </View>
            <View style={styles.searchOrb}>
              <Search size={18} color={COLORS.onPrimary} strokeWidth={2.4} />
            </View>
          </SpringPressable>
        </Animated.View>

        {/* 3. Uber-Eats-style Circular "Creators near you" */}
        <Animated.View entering={FadeInDown.delay(80).duration(360)} style={{ marginTop: 28 }}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 24 }]}>
            <Text style={TYPE.displaySm}>Creators near you</Text>
            <SpringPressable onPress={() => router.push('/(tabs)/discover')}>
              <Text style={styles.linkUnderline}>See all</Text>
            </SpringPressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
          >
            {nearYouCreators.map((c) => (
              <SpringPressable
                key={c.id}
                onPress={() => router.push(`/creator/${c.id}`)}
                style={styles.nearItem}
              >
                <View style={styles.nearAvatarRing}>
                  <Image
                    source={{ uri: c.avatar }}
                    placeholder={{ blurhash: IMAGE_BLURHASH }}
                    contentFit="cover"
                    style={styles.nearAvatar}
                  />
                  <View style={styles.availDot} />
                </View>
                <Text style={styles.nearName} numberOfLines={1}>
                  {c.name.split(' ')[0]}
                </Text>
                <Text style={styles.nearRole} numberOfLines={1}>
                  {CREATOR_TYPE_SINGULAR[c.creator_type]}
                </Text>
              </SpringPressable>
            ))}

            <SpringPressable
              onPress={() => router.push('/(tabs)/discover')}
              style={styles.nearItem}
            >
              <View style={styles.seeAllCircle}>
                <ArrowRight size={20} color={COLORS.ink} />
              </View>
              <Text style={styles.nearName}>See all</Text>
              <Text style={styles.nearRole}>{creators.length} total</Text>
            </SpringPressable>
          </ScrollView>
        </Animated.View>

        {/* 4. Etsy / Qantas Editorial Hero Carousel */}
        <Animated.View entering={FadeInDown.delay(120).duration(360)} style={{ marginTop: 28 }}>
          <ScrollView
            horizontal
            pagingEnabled={false}
            snapToInterval={heroCardW + 14}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 14 }}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / (heroCardW + 14));
              setHeroSlide(Math.max(0, Math.min(HERO_SLIDES.length - 1, idx)));
            }}
          >
            {HERO_SLIDES.map((slide) => (
              <SpringPressable
                key={slide.id}
                onPress={() => router.push(slide.route)}
                style={[styles.heroBannerCard, { width: heroCardW }]}
              >
                <Image
                  source={{ uri: slide.image }}
                  placeholder={{ blurhash: IMAGE_BLURHASH }}
                  transition={280}
                  contentFit="cover"
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.heroBannerScrim} />
                <View style={styles.heroBannerContent}>
                  <View style={styles.heroBannerTag}>
                    <Text style={styles.heroBannerTagText}>{slide.tag}</Text>
                  </View>
                  <View>
                    <Text style={styles.heroBannerTitle}>{slide.title}</Text>
                    <Text style={styles.heroBannerSub}>{slide.subtitle}</Text>
                    <View style={styles.heroBannerCta}>
                      <Text style={styles.heroBannerCtaText}>{slide.cta}</Text>
                      <ArrowRight size={13} color={COLORS.ink} />
                    </View>
                  </View>
                </View>
              </SpringPressable>
            ))}
          </ScrollView>

          <View style={styles.dotsRow}>
            {HERO_SLIDES.map((s, i) => (
              <View
                key={s.id}
                style={[styles.dot, i === heroSlide && styles.dotActive]}
              />
            ))}
          </View>
        </Animated.View>

        {/* 5. TikTok-Shop-style Bento Grid */}
        <Animated.View entering={FadeInDown.delay(160).duration(360)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={TYPE.displaySm}>Quick actions</Text>
          </View>

          <View style={styles.bentoRow}>
            {/* Tall left tile — Post a brief */}
            <SpringPressable
              testID="home-post-brief-cta"
              onPress={() => {
                hapticLight();
                router.push('/post-job');
              }}
              style={[styles.bentoTall, { backgroundColor: COLORS.bentoSand }]}
            >
              <View style={styles.bentoTopRow}>
                <View style={styles.bentoPlusOrb}>
                  <Plus size={18} color={COLORS.onPrimary} strokeWidth={2.5} />
                </View>
                <Text style={styles.bentoTag}>2 MIN</Text>
              </View>
              <View style={{ marginTop: 12 }}>
                <Text style={styles.bentoTitle}>Post a brief</Text>
                <Text style={styles.bentoSub}>AI-matched creators in Dubai</Text>
              </View>
              <View style={styles.bentoPhotoWrap}>
                <Image
                  source={{ uri: BENTO_CAMERA_PHOTO }}
                  placeholder={{ blurhash: IMAGE_BLURHASH }}
                  contentFit="cover"
                  style={styles.bentoPhoto}
                />
              </View>
            </SpringPressable>

            {/* Right stacked column */}
            <View style={styles.bentoRightCol}>
              {/* Saved creators */}
              <SpringPressable
                onPress={() => router.push('/(tabs)/discover')}
                style={[styles.bentoSmall, { backgroundColor: COLORS.bentoBlush }]}
              >
                <View style={styles.bentoTopRow}>
                  <Bookmark size={16} color={COLORS.primary} />
                  <Text style={styles.bentoCount}>{savedCreatorsList.length} saved</Text>
                </View>
                <Text style={styles.bentoSmallTitle}>Saved creators</Text>
                <View style={styles.avatarStack}>
                  {savedCreatorsList.slice(0, 3).map((c, idx) => (
                    <Image
                      key={c.id}
                      source={{ uri: c.avatar }}
                      contentFit="cover"
                      style={[styles.stackAvatar, idx > 0 && { marginLeft: -8 }]}
                    />
                  ))}
                </View>
              </SpringPressable>

              {/* Escrow held */}
              <SpringPressable
                onPress={() => router.push('/(tabs)/deals')}
                style={[styles.bentoSmall, { backgroundColor: COLORS.bentoMist }]}
              >
                <View style={styles.bentoTopRow}>
                  <ShieldCheck size={16} color={COLORS.trust} />
                  <Text style={[styles.bentoCount, { color: COLORS.trust }]}>Protected</Text>
                </View>
                <Text style={styles.bentoSmallTitle}>Escrow held</Text>
                <Text style={styles.bentoMetric}>{formatAED(inEscrow)}</Text>
              </SpringPressable>
            </View>
          </View>

          {/* Recurring strip */}
          <SpringPressable
            onPress={() => router.push('/post-job')}
            style={styles.recurringTile}
          >
            <View style={styles.recurringIconBox}>
              <Repeat size={16} color={COLORS.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recurringLabel}>Recurring</Text>
              <Text style={TYPE.titleMd}>Editor · 4 TikToks/week</Text>
            </View>
            <ChevronRight size={18} color={COLORS.muted} />
          </SpringPressable>
        </Animated.View>

        {/* 6. Whatnot-style "Your active shoots" */}
        <Animated.View entering={FadeInDown.delay(200).duration(360)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={TYPE.displaySm}>Your active shoots</Text>
            <SpringPressable onPress={() => router.push('/(tabs)/deals')}>
              <Text style={styles.linkUnderline}>See all</Text>
            </SpringPressable>
          </View>

          <View style={styles.listBox}>
            {myDeals.slice(0, 3).map((deal, idx) => {
              const c = creators.find((cr) => cr.id === deal.creator_id);
              const thumb = c?.portfolio[0]?.media_url || briefs[0].cover_image;
              const isDelivered = deal.status === 'delivered';
              return (
                <View key={deal.id}>
                  <SpringPressable
                    onPress={() => router.push(`/deal/${deal.id}`)}
                    style={styles.shootRow}
                  >
                    <Image
                      source={{ uri: thumb }}
                      placeholder={{ blurhash: IMAGE_BLURHASH }}
                      contentFit="cover"
                      style={styles.shootThumb}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={TYPE.titleMd} numberOfLines={1}>
                        {deal.title}
                      </Text>
                      <Text style={[TYPE.captionSm, { marginTop: 2 }]} numberOfLines={1}>
                        {c?.name || 'Creator'} · {formatAED(deal.amount_aed)}
                      </Text>
                      <View style={styles.shootMetaRow}>
                        <View style={styles.dateChip}>
                          <Text style={styles.dateChipText}>Thu</Text>
                        </View>
                        <EscrowChip state={deal.escrow_state} />
                        <Text style={styles.statusText}>{dealStatusLabel(deal.status)}</Text>
                      </View>
                      {isDelivered ? (
                        <View style={styles.reviewInlineBtn}>
                          <Text style={styles.reviewInlineText}>Review delivery</Text>
                        </View>
                      ) : null}
                    </View>
                    <ChevronRight size={18} color={COLORS.muted} />
                  </SpringPressable>
                  {idx < Math.min(3, myDeals.length) - 1 ? <Hairline /> : null}
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* 7. "Top videographers for food" */}
        <Animated.View entering={FadeInDown.delay(240).duration(360)} style={{ marginTop: 32 }}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 24 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color={COLORS.ink} />
              <Text style={TYPE.displaySm}>Top videographers for food</Text>
            </View>
            <SpringPressable onPress={() => router.push('/(tabs)/discover')}>
              <Text style={styles.linkUnderline}>Explore</Text>
            </SpringPressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
          >
            {topVideographers.map(({ creator: c, score, range }) => (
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
            ))}
          </ScrollView>
        </Animated.View>

        {/* 8. "Because you hired Yara" (Editors & Photographers) */}
        <Animated.View entering={FadeInDown.delay(280).duration(360)} style={{ marginTop: 32 }}>
          <View style={[styles.sectionHeader, { paddingHorizontal: 24 }]}>
            <Text style={TYPE.displaySm}>Because you hired Yara</Text>
            <Text style={TYPE.captionSm}>Editors & photographers</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
          >
            {editorsAndPhotographers.map(({ creator: c, score }) => (
              <CreatorCard
                key={`rec_${c.id}`}
                creator={c}
                saved={savedCreatorIds.includes(c.id)}
                onToggleSave={() => toggleSaveCreator(c.id)}
                onPress={() => router.push(`/creator/${c.id}`)}
                matchScore={score}
                cardWidth={236}
              />
            ))}
          </ScrollView>
        </Animated.View>

        <DisclaimerFooter />
      </ScrollView>
    );
  }

  // ==================== CREATOR HOME ("My business at a glance") ====================
  const maxEarning = Math.max(...MONTHLY_EARNINGS.map((m) => m.amount));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingTop: Math.max(16, insets.top + 10),
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {renderTopBar()}

      {/* 1. Airbnb-style Editorial Earnings Hero + 6-Month Bar Chart */}
      <Animated.View entering={FadeInDown.duration(360)} style={styles.heroHeader}>
        <Text style={styles.greetingCaption}>
          {creator.handle} · {CREATOR_TYPE_SINGULAR[creator.creator_type]} · {creator.city}
        </Text>
        <Text style={TYPE.editorialHero}>
          You&apos;ve made{'\n'}
          <Text style={styles.mutedHeroNumber}>{formatAED(animatedMonthly)}</Text>
          {'\n'}this month
        </Text>
      </Animated.View>

      {/* Minimal 6-month bar chart */}
      <Animated.View entering={FadeInDown.delay(40).duration(360)} style={styles.sectionPad}>
        <View style={styles.chartCard}>
          <View style={styles.chartGridLines} pointerEvents="none">
            <View style={styles.chartGridRow}>
              <Text style={styles.chartAxisText}>AED 7k</Text>
              <View style={styles.chartRule} />
            </View>
            <View style={styles.chartGridRow}>
              <Text style={styles.chartAxisText}>AED 3.5k</Text>
              <View style={styles.chartRule} />
            </View>
            <View style={styles.chartGridRow}>
              <Text style={styles.chartAxisText}>0</Text>
              <View style={styles.chartRule} />
            </View>
          </View>

          <View style={styles.chartBarsRow}>
            {MONTHLY_EARNINGS.map((m, idx) => {
              const active = idx === selectedMonthIdx;
              return (
                <SpringPressable
                  key={m.month}
                  onPress={() => {
                    hapticSelection();
                    setSelectedMonthIdx(idx);
                  }}
                  style={styles.chartCol}
                >
                  <AnimatedBar
                    heightPct={m.amount / maxEarning}
                    active={active}
                    delayMs={idx * 45}
                  />
                  <View style={[styles.monthPill, active && styles.monthPillActive]}>
                    <Text style={[styles.monthText, active && styles.monthTextActive]}>
                      {m.month}
                    </Text>
                  </View>
                </SpringPressable>
              );
            })}
          </View>
        </View>

        {/* Breakdown row + Withdraw secondary button */}
        <View style={styles.payoutStrip}>
          <View style={{ flex: 1 }}>
            <Text style={styles.payoutLine}>
              Available <Text style={styles.payoutStrong}>{formatAED(availablePayout)}</Text> · In
              escrow <Text style={styles.payoutStrong}>{formatAED(inEscrow)}</Text> · Released{' '}
              <Text style={styles.payoutStrong}>{formatAED(releasedTotal)}</Text>
            </Text>
          </View>
          <Button
            label="Withdraw"
            variant="secondary"
            style={{ paddingHorizontal: 14, minHeight: 38 }}
            onPress={() =>
              showToast('Payout initiated', `${formatAED(availablePayout)} sent to your UAE bank`, 'success')
            }
          />
        </View>
      </Animated.View>

      {/* 2. Fiverr-style To-dos Card */}
      <Animated.View entering={FadeInDown.delay(80).duration(360)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={TYPE.displaySm}>To-dos</Text>
          <Text style={TYPE.captionSm}>2 pending</Text>
        </View>

        <View style={styles.listBox}>
          <SpringPressable
            onPress={() => router.push(`/chat/${firstConvoId}`)}
            style={styles.todoRow}
          >
            <View style={styles.todoDot} />
            <View style={{ flex: 1 }}>
              <Text style={TYPE.titleMd}>1 counter-offer awaiting reply</Text>
              <Text style={[TYPE.captionSm, { marginTop: 2 }]}>
                @layla.eats.dxb · Café launch reels
              </Text>
            </View>
            <View style={styles.actionPill}>
              <Text style={styles.actionPillText}>Reply</Text>
            </View>
          </SpringPressable>

          <Hairline />

          <SpringPressable
            onPress={() =>
              router.push(primaryDeal ? `/deal/${primaryDeal.id}` : '/(tabs)/deals')
            }
            style={styles.todoRow}
          >
            <View style={[styles.todoDot, { backgroundColor: COLORS.escrowText }]} />
            <View style={{ flex: 1 }}>
              <Text style={TYPE.titleMd}>Deliver reels to @layla.eats.dxb by Thu</Text>
              <Text style={[TYPE.captionSm, { marginTop: 2 }]}>
                Escrow funded · {formatAED(inEscrow)} held
              </Text>
            </View>
            <View style={styles.actionPill}>
              <Text style={styles.actionPillText}>Upload</Text>
            </View>
          </SpringPressable>
        </View>
      </Animated.View>

      {/* 3. Whatnot-style "Upcoming shoots" */}
      <Animated.View entering={FadeInDown.delay(120).duration(360)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={TYPE.displaySm}>Upcoming shoots</Text>
          <SpringPressable onPress={() => router.push('/(tabs)/deals')}>
            <Text style={styles.linkUnderline}>Calendar</Text>
          </SpringPressable>
        </View>

        <View style={styles.listBox}>
          <SpringPressable
            onPress={() =>
              router.push(primaryDeal ? `/deal/${primaryDeal.id}` : '/(tabs)/deals')
            }
            style={styles.upcomingRow}
          >
            <View style={styles.dateBlock}>
              <Text style={styles.dateDay}>18</Text>
              <Text style={styles.dateWeekday}>THU</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={TYPE.titleMd} numberOfLines={1}>
                {primaryDeal?.title || '3 café launch reels · Al Quoz'}
              </Text>
              <View style={styles.hirerMiniRow}>
                <Image
                  source={{ uri: influencer.avatar }}
                  contentFit="cover"
                  style={styles.hirerMiniAvatar}
                />
                <Text style={TYPE.captionSm} numberOfLines={1}>
                  {influencer.handle} · Al Quoz, Dubai
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <IconButtonCircle
                style={{ width: 36, height: 36 }}
                onPress={() => showToast('Added to calendar', 'Thu 18 Dec · 10:00 AM', 'success')}
                accessibilityLabel="Add to calendar"
                icon={<Calendar size={15} color={COLORS.ink} />}
              />
              <IconButtonCircle
                style={{ width: 36, height: 36 }}
                onPress={() => showToast('Directions copied', 'Alserkal Ave, Al Quoz, Dubai', 'info')}
                accessibilityLabel="Directions"
                icon={<MapPin size={15} color={COLORS.ink} />}
              />
            </View>
          </SpringPressable>
        </View>
      </Animated.View>

      {/* 4. Whatnot / TikTok Studio Health Trio */}
      <Animated.View entering={FadeInDown.delay(160).duration(360)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={TYPE.displaySm}>Creator health</Text>
          <Text style={TYPE.captionSm}>Last 7 days</Text>
        </View>

        <View style={styles.trioRow}>
          <View style={styles.trioTile}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={styles.trioValue}>{creator.rating.toFixed(1)}</Text>
              <Star size={14} color={COLORS.ink} fill={COLORS.ink} />
            </View>
            <Text style={styles.trioLabel}>Rating</Text>
            <Text style={styles.trioDelta}>+0.1 · 7d</Text>
          </View>

          <View style={styles.trioTile}>
            <Text style={styles.trioValue}>100%</Text>
            <Text style={styles.trioLabel}>On-time</Text>
            <Text style={styles.trioDelta}>{creator.deals_done} deals</Text>
          </View>

          <View style={styles.trioTile}>
            <Text style={styles.trioValue}>{creator.response_time}</Text>
            <Text style={styles.trioLabel}>Response</Text>
            <Text style={styles.trioDelta}>Top 5%</Text>
          </View>
        </View>
      </Animated.View>

      {/* 5. Upwork-style Profile Strength Ring */}
      <Animated.View entering={FadeInDown.delay(200).duration(360)} style={styles.section}>
        <SpringPressable
          onPress={() => router.push('/(tabs)/profile')}
          style={styles.strengthCard}
        >
          <ProfileStrengthRing percent={80} />
          <View style={{ flex: 1 }}>
            <Text style={TYPE.titleMd}>Profile strength</Text>
            <Text style={[TYPE.captionSm, { marginTop: 3 }]}>
              Add 3 more reels to reach 100% and rank higher in Dubai search.
            </Text>
            <Text style={styles.finishLink}>Finish profile →</Text>
          </View>
        </SpringPressable>
      </Animated.View>

      {/* 6. "Briefs for you" Horizontal Carousel */}
      <Animated.View entering={FadeInDown.delay(240).duration(360)} style={{ marginTop: 32 }}>
        <View style={[styles.sectionHeader, { paddingHorizontal: 24 }]}>
          <Text style={TYPE.displaySm}>Briefs for you</Text>
          <SpringPressable onPress={() => router.push('/(tabs)/jobs')}>
            <Text style={styles.linkUnderline}>Explore</Text>
          </SpringPressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
        >
          {matchedBriefs.map(({ brief, score }) => {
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
      </Animated.View>

      {/* 7. TikTok Studio "Your stats this week" Trio */}
      <Animated.View entering={FadeInDown.delay(280).duration(360)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TrendingUp size={16} color={COLORS.ink} />
            <Text style={TYPE.displaySm}>Your stats this week</Text>
          </View>
        </View>

        <View style={styles.trioRow}>
          <View style={styles.trioTile}>
            <Text style={styles.trioValue}>184</Text>
            <Text style={styles.trioLabel}>Profile views</Text>
            <Text style={[styles.trioDelta, { color: COLORS.trust }]}>+24% 7d</Text>
          </View>
          <View style={styles.trioTile}>
            <Text style={styles.trioValue}>6</Text>
            <Text style={styles.trioLabel}>Brief invites</Text>
            <Text style={[styles.trioDelta, { color: COLORS.trust }]}>+2 7d</Text>
          </View>
          <View style={styles.trioTile}>
            <Text style={styles.trioValue}>31</Text>
            <Text style={styles.trioLabel}>Saves</Text>
            <Text style={[styles.trioDelta, { color: COLORS.trust }]}>+18% 7d</Text>
          </View>
        </View>
      </Animated.View>

      <DisclaimerFooter />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  topBar: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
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
  heroHeader: {
    paddingHorizontal: 24,
  },
  greetingCaption: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.muted,
    marginBottom: 6,
  },
  mutedHeroNumber: {
    color: COLORS.muted,
  },
  sectionPad: {
    paddingHorizontal: 24,
    marginTop: 20,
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
  linkUnderline: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.ink,
    textDecorationLine: 'underline',
  },
  // Search Pill
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.pill,
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 8,
    minHeight: 58,
    ...ELEVATION,
  },
  searchPillTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.ink,
  },
  searchPillSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  searchOrb: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Creators near you
  nearItem: {
    width: 72,
    alignItems: 'center',
  },
  nearAvatarRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    padding: 2,
    borderWidth: 1.5,
    borderColor: COLORS.hairline,
    position: 'relative',
  },
  nearAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: COLORS.surfaceSoft,
  },
  availDot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.trust,
    borderWidth: 2.5,
    borderColor: COLORS.canvas,
  },
  nearName: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.ink,
    marginTop: 7,
  },
  nearRole: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  seeAllCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Hero Carousel
  heroBannerCard: {
    aspectRatio: 16 / 9.5,
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    backgroundColor: COLORS.ink,
  },
  heroBannerScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(18, 18, 18, 0.44)',
  },
  heroBannerContent: {
    flex: 1,
    padding: 18,
    justifyContent: 'space-between',
  },
  heroBannerTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.20)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  heroBannerTagText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: COLORS.canvas,
  },
  heroBannerTitle: {
    fontFamily: FONTS.displayBold,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: COLORS.canvas,
  },
  heroBannerSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 4,
  },
  heroBannerCta: {
    alignSelf: 'flex-start',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  heroBannerCtaText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.ink,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.hairline,
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.ink,
  },
  // Bento Grid
  bentoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  bentoTall: {
    flex: 1.05,
    borderRadius: RADIUS.card,
    padding: 14,
    justifyContent: 'space-between',
    minHeight: 228,
  },
  bentoRightCol: {
    flex: 0.95,
    gap: 12,
  },
  bentoSmall: {
    flex: 1,
    borderRadius: RADIUS.card,
    padding: 14,
    justifyContent: 'space-between',
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoPlusOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoTag: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: COLORS.muted,
  },
  bentoTitle: {
    fontFamily: FONTS.displayBold,
    fontSize: 19,
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  bentoSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  bentoPhotoWrap: {
    marginTop: 12,
    height: 76,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bentoPhoto: {
    width: '100%',
    height: '100%',
  },
  bentoCount: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.muted,
  },
  bentoSmallTitle: {
    fontFamily: FONTS.displaySemibold,
    fontSize: 15,
    color: COLORS.ink,
    marginTop: 6,
  },
  bentoMetric: {
    fontFamily: FONTS.displayBold,
    fontSize: 18,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  stackAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.bentoBlush,
  },
  recurringTile: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
  },
  recurringIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recurringLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // Active shoots / list box
  listBox: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.canvas,
    overflow: 'hidden',
  },
  shootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  shootThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSoft,
  },
  shootMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  dateChip: {
    backgroundColor: COLORS.surfaceSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  dateChipText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.ink,
  },
  statusText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.muted,
  },
  reviewInlineBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  reviewInlineText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.onPrimary,
  },
  // Creator Home Chart
  chartCard: {
    height: 176,
    justifyContent: 'flex-end',
    position: 'relative',
    paddingTop: 12,
  },
  chartGridLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingBottom: 34,
    paddingTop: 12,
  },
  chartGridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartAxisText: {
    width: 52,
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.mutedSoft,
    fontVariant: ['tabular-nums'],
  },
  chartRule: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.hairlineSoft,
  },
  chartBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingLeft: 56,
    gap: 8,
    height: 158,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 8,
  },
  chartBarTrack: {
    width: 18,
    height: 112,
    justifyContent: 'flex-end',
  },
  chartBarFill: {
    width: '100%',
    borderRadius: 6,
  },
  monthPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  monthPillActive: {
    backgroundColor: COLORS.ink,
  },
  monthText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.muted,
  },
  monthTextActive: {
    color: COLORS.canvas,
    fontFamily: FONTS.semibold,
  },
  payoutStrip: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
  },
  payoutLine: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.muted,
  },
  payoutStrong: {
    fontFamily: FONTS.semibold,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  // To-dos
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  todoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  actionPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  actionPillText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.ink,
  },
  // Upcoming shoots (Creator)
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  dateBlock: {
    width: 48,
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceSoft,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    fontFamily: FONTS.displayBold,
    fontSize: 20,
    lineHeight: 22,
    color: COLORS.ink,
  },
  dateWeekday: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: COLORS.muted,
  },
  hirerMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  hirerMiniAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  // Health & Stats Trios
  trioRow: {
    flexDirection: 'row',
    gap: 10,
  },
  trioTile: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: RADIUS.card,
    padding: 14,
    backgroundColor: COLORS.canvas,
  },
  trioValue: {
    fontFamily: FONTS.displayBold,
    fontSize: 21,
    lineHeight: 25,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  trioLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  trioDelta: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.mutedSoft,
    marginTop: 8,
  },
  // Profile strength ring card
  strengthCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  ringPercent: {
    fontFamily: FONTS.displayBold,
    fontSize: 16,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  finishLink: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
    marginTop: 6,
  },
});
