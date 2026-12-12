import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Bookmark, MessageSquare, Sparkles } from 'lucide-react-native';
import { COLORS, FONTS, formatAED, formatNumber, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  MatchBadge,
  PermitBadge,
  PermitWarningBanner,
  PrimaryButton,
  VerifiedBadge,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { useAppStore } from '@/store/useAppStore';
import { computeMatchScore } from '@/lib/matching';
import { suggestPrice } from '@/lib/pricing';

export default function ApplicantsAndMatchesScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const jobs = useAppStore((s) => s.jobs);
  const creators = useAppStore((s) => s.creators);
  const applications = useAppStore((s) => s.applications);
  const shortlistApplication = useAppStore((s) => s.shortlistApplication);
  const getOrCreateConversation = useAppStore((s) => s.getOrCreateConversation);
  const activeBrandId = useAppStore((s) => s.activeBrandId);

  const job = jobs.find((j) => j.id === jobId) || jobs[0];
  const [tab, setTab] = useState<'matches' | 'applicants'>('matches');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const jobApps = useMemo(
    () => applications.filter((a) => a.job_id === job.id),
    [applications, job.id]
  );

  const matchedCreators = useMemo(() => {
    return creators
      .map((creator) => {
        const score = computeMatchScore(creator, job);
        const [lo, hi] = suggestPrice(
          creator.platform,
          creator.followers,
          creator.engagement_rate,
          job.niche,
          job.deliverable_type,
          job.deliverable_qty
        );
        return { creator, score, lo, hi };
      })
      .sort((a, b) => {
        const aBoost =
          a.score +
          (a.creator.verified_stats ? 6 : -12) +
          (a.creator.permit_verified ? 3 : 0) +
          (a.creator.platform === 'tiktok' && job.deliverable_type === 'tiktok' ? 4 : 0);
        const bBoost =
          b.score +
          (b.creator.verified_stats ? 6 : -12) +
          (b.creator.permit_verified ? 3 : 0) +
          (b.creator.platform === 'tiktok' && job.deliverable_type === 'tiktok' ? 4 : 0);
        return bBoost - aBoost;
      });
  }, [creators, job]);

  const toggleCompare = (creatorId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(creatorId)) return prev.filter((x) => x !== creatorId);
      if (prev.length >= 2) return [prev[1], creatorId];
      return [...prev, creatorId];
    });
  };

  const compared = compareIds
    .map((cid) => matchedCreators.find((m) => m.creator.id === cid))
    .filter(Boolean) as typeof matchedCreators;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {job.title}
          </Text>
          <Text style={styles.topSub}>
            {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')} · {job.location}
          </Text>
        </View>
      </View>

      {/* Segmented control */}
      <View style={styles.tabs}>
        <Pressable
          onPress={() => setTab('matches')}
          style={[styles.tabBtn, tab === 'matches' && styles.tabBtnActive]}
        >
          <Sparkles size={14} color={tab === 'matches' ? COLORS.white : COLORS.muted} />
          <Text style={[styles.tabText, tab === 'matches' && styles.tabTextActive]}>
            AI Matches ({matchedCreators.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('applicants')}
          style={[styles.tabBtn, tab === 'applicants' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, tab === 'applicants' && styles.tabTextActive]}>
            Applicants ({jobApps.length})
          </Text>
        </Pressable>
      </View>

      {compareIds.length === 2 ? (
        <View style={{ paddingHorizontal: 18, marginBottom: 8 }}>
          <PrimaryButton
            label="Compare 2 selected side by side"
            variant="coral"
            onPress={() => setCompareOpen(true)}
          />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'matches'
          ? matchedCreators.slice(0, 10).map(({ creator, score, lo, hi }) => {
              const isCompared = compareIds.includes(creator.id);
              return (
                <Card
                  key={creator.id}
                  onPress={() => router.push(`/creator/${creator.id}?jobId=${job.id}`)}
                  style={{ gap: 10 }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 }}>
                      <Avatar uri={creator.avatar} size={46} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{creator.name}</Text>
                        <Text style={styles.handle}>
                          {creator.handle} · {formatNumber(creator.followers)} · {creator.engagement_rate}% ER
                        </Text>
                      </View>
                    </View>
                    <MatchBadge score={score} />
                  </View>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {creator.verified_stats ? <VerifiedBadge /> : null}
                    <PermitBadge creator={creator} />
                    <BadgePill tone="neutral" label={creator.platform} />
                  </View>

                  <PermitWarningBanner creator={creator} />

                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={styles.metaLabel}>Suggested for {job.deliverables}</Text>
                      <Text style={styles.money}>
                        {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => toggleCompare(creator.id)}
                      style={[styles.miniOutline, isCompared && { borderColor: COLORS.coral, backgroundColor: COLORS.coralSoft }]}
                    >
                      <Text style={[styles.miniOutlineText, isCompared && { color: COLORS.coral }]}>
                        {isCompared ? 'Selected ✓' : 'Compare'}
                      </Text>
                    </Pressable>
                  </View>
                </Card>
              );
            })
          : jobApps.length === 0
          ? (
              <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
                <Text style={styles.name}>No applicants yet</Text>
                <Text style={[styles.handle, { textAlign: 'center' }]}>
                  Invite top verified creators from the ✨ AI Matches tab to send offers directly.
                </Text>
              </Card>
            )
          : jobApps.map((app) => {
              const creator = creators.find((c) => c.id === app.creator_id);
              if (!creator) return null;
              const score = computeMatchScore(creator, job);
              const [lo, hi] = suggestPrice(
                creator.platform,
                creator.followers,
                creator.engagement_rate,
                job.niche,
                job.deliverable_type,
                job.deliverable_qty
              );
              const isCompared = compareIds.includes(creator.id);

              return (
                <Card key={app.id} style={{ gap: 10 }}>
                  <Pressable
                    onPress={() => router.push(`/creator/${creator.id}?jobId=${job.id}`)}
                    style={styles.rowBetween}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1 }}>
                      <Avatar uri={creator.avatar} size={46} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{creator.name}</Text>
                        <Text style={styles.handle}>{creator.handle}</Text>
                      </View>
                    </View>
                    <MatchBadge score={score} />
                  </Pressable>

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {creator.verified_stats ? <VerifiedBadge /> : null}
                    <PermitBadge creator={creator} />
                    {app.status === 'shortlisted' ? <BadgePill tone="amber" label="Shortlisted" /> : null}
                  </View>

                  <Text style={styles.pitch}>"{app.pitch}"</Text>

                  <View style={styles.priceRow}>
                    <View>
                      <Text style={styles.metaLabel}>Proposed</Text>
                      <Text style={styles.money}>{formatAED(app.proposed_price)}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.metaLabel}>AI Suggested</Text>
                      <Text style={styles.handle}>
                        {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pressable
                      onPress={() => shortlistApplication(app.id)}
                      style={styles.miniOutline}
                    >
                      <Bookmark size={14} color={COLORS.ink} />
                      <Text style={styles.miniOutlineText}>
                        {app.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => toggleCompare(creator.id)}
                      style={[styles.miniOutline, isCompared && { borderColor: COLORS.coral }]}
                    >
                      <Text style={styles.miniOutlineText}>{isCompared ? 'Compare ✓' : 'Compare'}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        const conv = getOrCreateConversation(activeBrandId, creator.id, job.id);
                        router.push(`/chat/${conv.id}`);
                      }}
                      style={styles.miniSolid}
                    >
                      <MessageSquare size={14} color={COLORS.white} />
                      <Text style={styles.miniSolidText}>Message / Offer</Text>
                    </Pressable>
                  </View>
                </Card>
              );
            })}
      </ScrollView>

      {/* Side-by-side Compare Bottom Sheet */}
      <BottomSheet
        visible={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare creators"
        subtitle={job.title}
      >
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {compared.map(({ creator, score, lo, hi }) => (
            <Card key={creator.id} style={{ flex: 1, gap: 8, padding: 12 }}>
              <Avatar uri={creator.avatar} size={46} />
              <Text style={styles.name}>{creator.name}</Text>
              <Text style={styles.handle}>{creator.handle}</Text>
              <MatchBadge score={score} />
              <Text style={styles.metaLabel}>Followers: {formatNumber(creator.followers)}</Text>
              <Text style={styles.metaLabel}>ER: {creator.engagement_rate}%</Text>
              <Text style={styles.metaLabel}>
                Verified: {creator.verified_stats ? 'Yes ✓' : 'No'}
              </Text>
              <Text style={styles.metaLabel}>
                Permit: {creator.permit_verified ? 'Verified 🛡' : creator.permit_number ? 'Pending' : 'None'}
              </Text>
              <Text style={styles.money}>
                {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED
              </Text>
              <PrimaryButton
                label="Open"
                variant="coral"
                onPress={() => {
                  setCompareOpen(false);
                  router.push(`/creator/${creator.id}?jobId=${job.id}`);
                }}
              />
            </Card>
          ))}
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
    gap: 12,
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
  topSub: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 18,
    marginBottom: 12,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9,
  },
  tabBtnActive: { backgroundColor: COLORS.ink },
  tabText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.muted },
  tabTextActive: { color: COLORS.white },
  scroll: { padding: 18, paddingTop: 4, paddingBottom: 100, gap: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  handle: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted },
  metaLabel: { fontFamily: FONTS.medium, fontSize: 11.5, color: COLORS.muted },
  money: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  pitch: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.ink, lineHeight: 20 },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
  },
  miniOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  miniOutlineText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.ink },
  miniSolid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.coral,
  },
  miniSolidText: { fontFamily: FONTS.bold, fontSize: 12, color: COLORS.white },
});
