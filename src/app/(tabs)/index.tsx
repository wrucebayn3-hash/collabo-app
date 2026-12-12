import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Globe,
  Plus,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { COLORS, FONTS, formatAED, formatNumber, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  DisclaimerFooter,
  EscrowChip,
  MatchBadge,
  PermitBadge,
  PrimaryButton,
  VerifiedBadge,
} from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { computeMatchScore } from '@/lib/matching';
import { suggestPrice } from '@/lib/pricing';
import { Deal } from '@/types/models';
import { setAppLanguage } from '@/i18n';

const STEP_ORDER = ['agreed', 'funded', 'in_progress', 'delivered', 'approved', 'paid'];

function dealProgress(status: Deal['status']): number {
  if (status === 'revision_requested') return 0.6;
  const idx = STEP_ORDER.indexOf(status);
  if (idx < 0) return 0.15;
  return (idx + 1) / STEP_ORDER.length;
}

export default function HomeScreen() {
  const role = useAppStore((s) => s.role);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const switchDemoRole = useAppStore((s) => s.switchDemoRole);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const creators = useAppStore((s) => s.creators);
  const brands = useAppStore((s) => s.brands);
  const jobs = useAppStore((s) => s.jobs);
  const applications = useAppStore((s) => s.applications);
  const deals = useAppStore((s) => s.deals);
  const notifications = useAppStore((s) => s.notifications);

  const currentUserId = role === 'brand' ? activeBrandId : activeCreatorId;
  const unreadCount = notifications.filter((n) => n.user_id === currentUserId && !n.read).length;

  const toggleLang = () => {
    const next = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    setAppLanguage(next);
  };

  if (role === 'creator') {
    const me = creators.find((c) => c.id === activeCreatorId) || creators[17];
    const myDeals = deals.filter((d) => d.creator_id === me.id);
    const inEscrow = myDeals
      .filter((d) => d.escrow_state === 'held')
      .reduce((acc, d) => acc + d.amount_aed, 0);
    const released = myDeals
      .filter((d) => d.escrow_state === 'released')
      .reduce((acc, d) => acc + d.amount_aed, 0);
    const available = released;

    const matchedJobs = jobs
      .map((j) => ({ job: j, score: computeMatchScore(me, j) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const completenessParts = [
      Boolean(me.bio),
      me.portfolio.length >= 6,
      me.packages.length >= 2,
      me.verified_stats,
      Boolean(me.permit_number),
    ];
    const completenessPct = Math.round(
      (completenessParts.filter(Boolean).length / completenessParts.length) * 100
    );

    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar uri={me.avatar} size={46} onLongPress={switchDemoRole} />
              <View>
                <Text style={styles.greeting}>Salam, {me.name.split(' ')[0]}</Text>
                <Text style={styles.subGreeting}>{me.handle} · {me.location.city}</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <Pressable onPress={toggleLang} style={styles.iconBtn}>
                <Globe size={17} color={COLORS.ink} />
              </Pressable>
              <Pressable onPress={() => router.push('/notifications')} style={styles.iconBtn}>
                <Bell size={17} color={COLORS.ink} />
                {unreadCount > 0 ? <View style={styles.redDot} /> : null}
              </Pressable>
              <Pressable onPress={() => router.push('/admin')} style={styles.iconBtn}>
                <Settings size={17} color={COLORS.ink} />
              </Pressable>
            </View>
          </View>

          {/* Earnings Card (Rover payment history style) */}
          <Card style={styles.darkCard}>
            <Text style={styles.darkLabel}>CREATOR EARNINGS (AED)</Text>
            <Text style={styles.darkAmount}>{formatAED(released + inEscrow)}</Text>
            <View style={styles.earningsRows}>
              <View style={styles.earningCol}>
                <Text style={styles.earningKey}>Available</Text>
                <Text style={[styles.earningVal, { color: COLORS.green }]}>{formatAED(available)}</Text>
              </View>
              <View style={styles.earningDivider} />
              <View style={styles.earningCol}>
                <Text style={styles.earningKey}>In escrow</Text>
                <Text style={[styles.earningVal, { color: COLORS.amber }]}>{formatAED(inEscrow)}</Text>
              </View>
              <View style={styles.earningDivider} />
              <View style={styles.earningCol}>
                <Text style={styles.earningKey}>Released</Text>
                <Text style={[styles.earningVal, { color: COLORS.white }]}>{formatAED(released)}</Text>
              </View>
            </View>
          </Card>

          {/* Active Deals */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active deals ({myDeals.length})</Text>
            <Pressable onPress={() => router.push('/(tabs)/deals')}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          {myDeals.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No active deals yet</Text>
              <Text style={styles.emptyDesc}>
                Apply to a matched brief or accept an offer in Inbox to start an escrow-protected deal.
              </Text>
            </Card>
          ) : (
            myDeals.map((deal) => {
              const brand = brands.find((b) => b.id === deal.brand_id);
              return (
                <Card
                  key={deal.id}
                  onPress={() => router.push(`/deal/${deal.id}`)}
                  style={{ gap: 10 }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{brand?.company_name || 'Brand'}</Text>
                      <Text style={styles.cardSub}>{deal.deliverables}</Text>
                    </View>
                    <Text style={styles.money}>{formatAED(deal.amount_aed)}</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.round(dealProgress(deal.status) * 100)}%`,
                          backgroundColor: deal.status === 'paid' ? COLORS.green : COLORS.coral,
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.rowBetween}>
                    <EscrowChip state={deal.escrow_state} />
                    <Text style={styles.statusText}>{deal.status.replace('_', ' ')}</Text>
                  </View>
                </Card>
              );
            })
          )}

          {/* New Matches Carousel */}
          <View style={styles.sectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color={COLORS.coral} />
              <Text style={styles.sectionTitle}>New matches</Text>
            </View>
            <Pressable onPress={() => router.push('/(tabs)/jobs')}>
              <Text style={styles.seeAll}>All jobs</Text>
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {matchedJobs.map(({ job, score }) => {
              const brand = brands.find((b) => b.id === job.brand_id);
              return (
                <Card
                  key={job.id}
                  onPress={() => router.push(`/job/${job.id}`)}
                  style={{ width: 256, gap: 8 }}
                >
                  <View style={styles.rowBetween}>
                    <MatchBadge score={score} />
                    <Text style={styles.metaText}>{job.location}</Text>
                  </View>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {job.title}
                  </Text>
                  <Text style={styles.cardSub}>{brand?.company_name} · {job.deliverables}</Text>
                  <Text style={styles.money}>
                    {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')}
                  </Text>
                </Card>
              );
            })}
          </ScrollView>

          {/* Profile Completeness Ring Card */}
          <Card onPress={() => router.push('/(tabs)/profile')} style={styles.ringCard}>
            <View style={styles.ringCircle}>
              <Text style={styles.ringPct}>{completenessPct}%</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Profile strength</Text>
              <Text style={styles.cardSub}>
                Verified stats, {me.portfolio.length} portfolio clips, UAE Permit{' '}
                {me.permit_verified ? 'verified' : 'pending'}.
              </Text>
            </View>
            <ChevronRight size={18} color={COLORS.muted} />
          </Card>

          <DisclaimerFooter />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // BRAND HOME
  const brand = brands.find((b) => b.id === activeBrandId) || brands[0];
  const myJobs = jobs.filter((j) => j.brand_id === brand.id);
  const myDeals = deals.filter((d) => d.brand_id === brand.id);
  const needsActionDeals = myDeals.filter((d) => d.status === 'agreed' || d.status === 'delivered');

  const inEscrow = myDeals
    .filter((d) => d.escrow_state === 'held')
    .reduce((acc, d) => acc + d.amount_aed, 0);
  const released = myDeals
    .filter((d) => d.escrow_state === 'released')
    .reduce((acc, d) => acc + d.amount_aed, 0);

  const featuredJob = myJobs[0] || jobs[0];
  const topMatchedCreators = creators
    .map((c) => {
      const score = computeMatchScore(c, featuredJob);
      const [lo, hi] = suggestPrice(
        c.platform,
        c.followers,
        c.engagement_rate,
        featuredJob.niche,
        featuredJob.deliverable_type,
        featuredJob.deliverable_qty
      );
      return { creator: c, score, lo, hi };
    })
    .sort((a, b) => {
      // Prioritize verified + high match score
      const aBoost = a.score + (a.creator.verified_stats ? 5 : -10) + (a.creator.permit_verified ? 3 : 0);
      const bBoost = b.score + (b.creator.verified_stats ? 5 : -10) + (b.creator.permit_verified ? 3 : 0);
      return bBoost - aBoost;
    })
    .slice(0, 5);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar uri={brand.logo_url} size={46} onLongPress={switchDemoRole} />
            <View>
              <Text style={styles.greeting}>{brand.company_name}</Text>
              <Text style={styles.subGreeting}>{brand.industry} · {brand.city}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={toggleLang} style={styles.iconBtn}>
              <Globe size={17} color={COLORS.ink} />
            </Pressable>
            <Pressable onPress={() => router.push('/notifications')} style={styles.iconBtn}>
              <Bell size={17} color={COLORS.ink} />
              {unreadCount > 0 ? <View style={styles.redDot} /> : null}
            </Pressable>
            <Pressable onPress={() => router.push('/admin')} style={styles.iconBtn}>
              <Settings size={17} color={COLORS.ink} />
            </Pressable>
          </View>
        </View>

        {/* Spend Card */}
        <Card style={styles.darkCard}>
          <Text style={styles.darkLabel}>CAMPAIGN SPEND & ESCROW (AED)</Text>
          <Text style={styles.darkAmount}>{formatAED(inEscrow + released)}</Text>
          <View style={styles.earningsRows}>
            <View style={styles.earningCol}>
              <Text style={styles.earningKey}>In escrow</Text>
              <Text style={[styles.earningVal, { color: COLORS.amber }]}>{formatAED(inEscrow)}</Text>
            </View>
            <View style={styles.earningDivider} />
            <View style={styles.earningCol}>
              <Text style={styles.earningKey}>Released</Text>
              <Text style={[styles.earningVal, { color: COLORS.green }]}>{formatAED(released)}</Text>
            </View>
            <View style={styles.earningDivider} />
            <View style={styles.earningCol}>
              <Text style={styles.earningKey}>Active jobs</Text>
              <Text style={[styles.earningVal, { color: COLORS.white }]}>{myJobs.length}</Text>
            </View>
          </View>
        </Card>

        {/* Quick CTA */}
        <PrimaryButton
          testID="brand-post-job-cta"
          label="Post a new campaign"
          variant="coral"
          icon={<Plus size={18} color={COLORS.white} />}
          onPress={() => router.push('/post-job')}
        />

        {/* Deals Needing Action */}
        {needsActionDeals.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Deals needing action ({needsActionDeals.length})</Text>
            </View>
            {needsActionDeals.map((deal) => {
              const c = creators.find((cr) => cr.id === deal.creator_id);
              return (
                <Card
                  key={deal.id}
                  onPress={() => router.push(`/deal/${deal.id}`)}
                  style={{ gap: 10, borderColor: COLORS.coral }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      {c ? <Avatar uri={c.avatar} size={38} /> : null}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{c?.name || 'Creator'}</Text>
                        <Text style={styles.cardSub}>{deal.deliverables}</Text>
                      </View>
                    </View>
                    <Text style={styles.money}>{formatAED(deal.amount_aed)}</Text>
                  </View>
                  <View style={styles.rowBetween}>
                    <BadgePill
                      tone={deal.status === 'agreed' ? 'amber' : 'coral'}
                      label={deal.status === 'agreed' ? 'Action: Fund escrow' : 'Action: Review delivery'}
                    />
                    <Text style={styles.seeAll}>Open deal →</Text>
                  </View>
                </Card>
              );
            })}
          </>
        ) : null}

        {/* AI Top Matches for Latest Campaign */}
        {featuredJob ? (
          <>
            <View style={styles.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                <Sparkles size={16} color={COLORS.coral} />
                <Text style={styles.sectionTitle} numberOfLines={1}>
                  Top matches · {featuredJob.title}
                </Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/discover')}>
                <Text style={styles.seeAll}>Discover</Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {topMatchedCreators.map(({ creator, score, lo, hi }) => (
                <Card
                  key={creator.id}
                  onPress={() => router.push(`/creator/${creator.id}?jobId=${featuredJob.id}`)}
                  style={{ width: 248, gap: 8 }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <Avatar uri={creator.avatar} size={42} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle} numberOfLines={1}>
                          {creator.name}
                        </Text>
                        <Text style={styles.cardSub} numberOfLines={1}>
                          {creator.handle}
                        </Text>
                      </View>
                    </View>
                    <MatchBadge score={score} />
                  </View>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {creator.verified_stats ? <VerifiedBadge /> : null}
                    <PermitBadge creator={creator} />
                  </View>

                  <Text style={styles.metaText}>
                    {formatNumber(creator.followers)} · {creator.engagement_rate}% ER · {creator.location.city}
                  </Text>
                  <Text style={styles.money}>
                    Suggested: {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
                  </Text>
                </Card>
              ))}
            </ScrollView>
          </>
        ) : null}

        {/* Active Jobs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your active campaigns ({myJobs.length})</Text>
        </View>
        {myJobs.map((job) => {
          const appCount = applications.filter((a) => a.job_id === job.id).length;
          return (
            <Card
              key={job.id}
              onPress={() => router.push(`/applicants/${job.id}`)}
              style={{ gap: 8 }}
            >
              <View style={styles.rowBetween}>
                <BadgePill tone="ink" label={job.niche} />
                <Text style={styles.metaText}>{job.location}</Text>
              </View>
              <Text style={styles.cardTitle}>{job.title}</Text>
              <Text style={styles.cardSub}>{job.deliverables}</Text>
              <View style={styles.rowBetween}>
                <Text style={styles.money}>
                  {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Users size={14} color={COLORS.coral} />
                  <Text style={styles.seeAll}>{appCount} applicants</Text>
                </View>
              </View>
            </Card>
          );
        })}

        <DisclaimerFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  scroll: { padding: 18, paddingBottom: 110, gap: 14 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  greeting: { fontFamily: FONTS.bold, fontSize: 20, color: COLORS.ink, letterSpacing: -0.3 },
  subGreeting: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  redDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.coral,
  },
  darkCard: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
    padding: 20,
  },
  darkLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: '#A9A5C2',
  },
  darkAmount: {
    fontFamily: FONTS.bold,
    fontSize: 30,
    color: COLORS.white,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  earningsRows: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  earningCol: { flex: 1 },
  earningDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.12)', marginHorizontal: 10 },
  earningKey: { fontFamily: FONTS.regular, fontSize: 11.5, color: '#A9A5C2' },
  earningVal: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 8,
  },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.ink },
  seeAll: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.coral },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  cardSub: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  metaText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.muted },
  money: {
    fontFamily: FONTS.bold,
    fontSize: 14.5,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.inkSoft,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.muted,
    textTransform: 'capitalize',
  },
  emptyCard: { alignItems: 'center', paddingVertical: 22, gap: 6 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink },
  emptyDesc: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 19,
  },
  ringCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  ringCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 4,
    borderColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.greenSoft,
  },
  ringPct: { fontFamily: FONTS.bold, fontSize: 13.5, color: COLORS.green },
});
