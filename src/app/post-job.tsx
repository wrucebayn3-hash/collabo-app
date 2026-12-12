import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Check,
  Flame,
  Search,
  Sparkles,
  TrendingUp,
  X,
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
import { CreatorType, ServiceKey, UsageRights } from '@/types/models';
import {
  CREATOR_TYPE_LABELS,
  defaultServicesForCreatorType,
  suggestServicePrice,
} from '@/lib/pricing';
import { aiWriteBrief } from '@/lib/integrations';
import {
  CURATED_UAE_TRENDS,
  TrendingFormat,
  searchOrianeTrends,
} from '@/lib/orianeTrends';
import {
  AppTextInput,
  Button,
  FilterChip,
  Hairline,
  IconButtonCircle,
  InfluencerPermitReminder,
  SpringPressable,
  StickyFooterBar,
} from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';
import { hapticLight, hapticSelection } from '@/lib/haptics';

const TYPES: CreatorType[] = ['videographer', 'photographer', 'editor', 'ugc', 'designer', 'writer'];
const STYLES = [
  'Food & Dining',
  'Fashion',
  'Beauty',
  'Travel & Hospitality',
  'Fitness & Wellness',
  'Lifestyle & Family',
  'Tech & Gaming',
  'Automotive',
  'Real Estate',
];

export default function PostBriefScreen() {
  const insets = useSafeAreaInsets();
  const postBrief = useAppStore((s) => s.postBrief);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const role = useAppStore((s) => s.role);
  const activeInfluencerId = useAppStore((s) => s.activeInfluencerId);
  const showToast = useAppStore((s) => s.showToast);
  const currentInfluencer =
    role === 'influencer'
      ? influencers.find((i) => i.id === activeInfluencerId)
      : undefined;

  const defaultNiche = currentInfluencer?.niches?.[0] || 'Food & Dining';

  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const [creatorType, setCreatorType] = useState<CreatorType>('videographer');
  const [title, setTitle] = useState('Videographer to shoot + edit 3 reels at a new café in Dubai');
  const [deliverables, setDeliverables] = useState('Shoot + edit 3 reels');
  const [qty, setQty] = useState(3);
  const [style, setStyle] = useState(defaultNiche);
  const [location, setLocation] = useState('Dubai');
  const [shootDate, setShootDate] = useState('Thursday');
  const [usage, setUsage] = useState<UsageRights>('organic');
  const [budgetMin, setBudgetMin] = useState('2500');
  const [budgetMax, setBudgetMax] = useState('3500');
  const [description, setDescription] = useState(
    'Shooting 3 vertical reels at a new specialty café in Dubai this Thursday. Warm natural light, latte pours, dessert close-ups, and clean bilingual captions.'
  );
  const [writingBrief, setWritingBrief] = useState(false);

  // Oriane Social Video Trend Discovery state
  const [trendNiche, setTrendNiche] = useState(defaultNiche);
  const [trendQuery, setTrendQuery] = useState('');
  const [trends, setTrends] = useState<TrendingFormat[]>(CURATED_UAE_TRENDS.slice(0, 4));
  const [trendMode, setTrendMode] = useState<'live' | 'curated'>('curated');
  const [loadingTrends, setLoadingTrends] = useState(false);
  const [selectedTrend, setSelectedTrend] = useState<TrendingFormat | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingTrends(true);
      const res = await searchOrianeTrends({
        niche: trendNiche,
        query: trendQuery,
        city: location,
      });
      if (active) {
        setTrends(res.items);
        setTrendMode(res.mode);
        setLoadingTrends(false);
      }
    };
    const t = setTimeout(load, trendQuery ? 260 : 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [trendNiche, trendQuery, location]);

  const applyTrendingFormat = (trend: TrendingFormat) => {
    hapticLight();
    setSelectedTrend(trend);
    setCreatorType(trend.recommended_creator_type);
    setStyle(trend.niche);
    setTitle(trend.prefill.title);
    setDeliverables(trend.prefill.deliverables);
    setQty(trend.prefill.qty);
    setUsage(trend.prefill.usage);
    setBudgetMin(String(trend.prefill.budget_min));
    setBudgetMax(String(trend.prefill.budget_max));
    setDescription(trend.prefill.description);
    showToast('Trend loaded from Oriane', trend.title, 'success');
    setStep(2);
  };

  const serviceKeys: ServiceKey[] = useMemo(
    () => defaultServicesForCreatorType(creatorType),
    [creatorType]
  );

  const [lo, hi] = useMemo(
    () =>
      suggestServicePrice({
        services: serviceKeys,
        tier: 'rising',
        qty,
        rush: false,
        usage,
      }),
    [serviceKeys, qty, usage]
  );

  const matchingCount = useMemo(
    () =>
      creators.filter(
        (c) =>
          c.creator_type === creatorType &&
          (location.toLowerCase() === 'remote' ||
            c.city.toLowerCase() === location.toLowerCase() ||
            c.travels_to.some((t) => t.toLowerCase() === location.toLowerCase()))
      ).length,
    [creators, creatorType, location]
  );

  const handleAiBrief = async () => {
    setWritingBrief(true);
    const text = await aiWriteBrief({
      title,
      creatorType,
      style,
      deliverables,
      location,
      shootDate,
      usage,
    });
    setDescription(text);
    setWritingBrief(false);
  };

  const handlePublish = () => {
    const created = postBrief({
      title: title.trim() || 'Videographer to shoot + edit 3 reels at a new café in Dubai',
      description,
      creator_type: creatorType,
      style,
      deliverables,
      service_keys: serviceKeys,
      qty,
      shoot_date: shootDate,
      location,
      remote: location.toLowerCase() === 'remote',
      budget_min: parseInt(budgetMin, 10) || 2500,
      budget_max: parseInt(budgetMax, 10) || 3500,
      deadline_days: 5,
      rush: false,
      usage,
      language: 'ar/en',
    });
    router.replace(`/applicants/${created.id}`);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top close + thin progress bar */}
      <View style={[styles.topHeader, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <View style={styles.topRow}>
          <Text style={TYPE.captionSm}>
            Step {step} of {totalSteps}
          </Text>
          <IconButtonCircle
            onPress={() => router.back()}
            accessibilityLabel="Close"
            icon={<X size={18} color={COLORS.ink} />}
          />
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round((step / totalSteps) * 100)}%` },
            ]}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step === 1 ? (
          <>
            <Text style={TYPE.displayXl}>Who do you need for this shoot?</Text>
            <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 8 }]}>
              Pick a creator role, or start from a trending social format below.
            </Text>
            <View style={styles.gridCards}>
              {TYPES.map((t) => {
                const active = creatorType === t;
                return (
                  <FilterChip
                    key={t}
                    label={CREATOR_TYPE_LABELS[t]}
                    active={active}
                    onPress={() => {
                      hapticSelection();
                      setCreatorType(t);
                    }}
                  />
                );
              })}
            </View>

            <Hairline style={{ marginVertical: 24 }} />

            {/* Oriane Trending Social Formats */}
            <View style={styles.orianeHeaderRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.orianePill}>
                  <TrendingUp size={13} color={COLORS.primary} />
                  <Text style={styles.orianePillText}>
                    {trendMode === 'live' ? 'ORIANE LIVE TRENDS' : 'POWERED BY ORIANE'}
                  </Text>
                </View>
                <Text style={[TYPE.displaySm, { marginTop: 8 }]}>
                  Not sure what to shoot?
                </Text>
                <Text style={[TYPE.captionSm, { marginTop: 2 }]}>
                  Top-performing Reels & TikToks in UAE — tap one to auto-fill your brief.
                </Text>
              </View>
            </View>

            {/* Search bar for Oriane trends */}
            <View style={styles.trendSearchWrap}>
              <Search size={16} color={COLORS.muted} />
              <TextInput
                testID="oriane-trend-search"
                value={trendQuery}
                onChangeText={setTrendQuery}
                placeholder="Search trending ideas (e.g. café, skincare, staycation…)"
                placeholderTextColor={COLORS.mutedSoft}
                style={styles.trendSearchInput}
                returnKeyType="search"
              />
              {trendQuery.length > 0 ? (
                <Pressable onPress={() => setTrendQuery('')} hitSlop={8}>
                  <X size={15} color={COLORS.muted} />
                </Pressable>
              ) : null}
            </View>

            {/* Niche filter strip */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.nicheStrip}
            >
              {STYLES.map((st) => {
                const active = trendNiche === st && !trendQuery;
                return (
                  <Pressable
                    key={st}
                    onPress={() => {
                      hapticSelection();
                      setTrendQuery('');
                      setTrendNiche(st);
                    }}
                    style={[styles.nichePill, active && styles.nichePillActive]}
                  >
                    <Text style={[styles.nichePillText, active && styles.nichePillTextActive]}>
                      {st}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Horizontal carousel of trending format cards */}
            {loadingTrends ? (
              <View style={styles.trendLoading}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={[TYPE.captionSm, { marginLeft: 10 }]}>
                  Scanning trending Reels & TikToks via Oriane…
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.trendCarousel}
                style={{ marginHorizontal: -24 }}
              >
                {trends.map((item, idx) => {
                  const isPicked = selectedTrend?.id === item.id;
                  return (
                    <View key={item.id} style={[styles.trendCard, isPicked && styles.trendCardActive]}>
                      <View style={styles.trendThumbWrap}>
                        <Image
                          source={{ uri: item.thumbnail }}
                          placeholder={{ blurhash: IMAGE_BLURHASH }}
                          contentFit="cover"
                          style={styles.trendThumb}
                        />
                        <View style={styles.trendPlatformPill}>
                          <Text style={styles.trendPlatformText}>{item.platform}</Text>
                        </View>
                        <View style={styles.trendVelocityPill}>
                          <Flame size={11} color={COLORS.trust} />
                          <Text style={styles.trendVelocityText}>{item.trend_velocity}</Text>
                        </View>
                      </View>

                      <View style={styles.trendBody}>
                        <Text style={styles.trendMetrics}>
                          {item.avg_views} · {item.engagement_rate}
                        </Text>
                        <Text style={styles.trendTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <Text style={styles.trendWhy} numberOfLines={2}>
                          {item.why_it_works}
                        </Text>

                        {/* 3-shot checklist */}
                        <View style={styles.shotListBox}>
                          <Text style={styles.shotListHeader}>SHOT LIST</Text>
                          {item.shot_list.slice(0, 3).map((shot, sIdx) => (
                            <Text key={sIdx} style={styles.shotItem} numberOfLines={1}>
                              • {shot}
                            </Text>
                          ))}
                        </View>

                        <SpringPressable
                          testID={`use-oriane-trend-${idx}`}
                          onPress={() => applyTrendingFormat(item)}
                          style={styles.useTrendBtn}
                        >
                          <Text style={styles.useTrendBtnText}>
                            {isPicked ? 'Using this format' : 'Use this format'}
                          </Text>
                          {isPicked ? (
                            <Check size={15} color={COLORS.onPrimary} />
                          ) : (
                            <ArrowRight size={15} color={COLORS.onPrimary} />
                          )}
                        </SpringPressable>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={TYPE.displayXl}>What are the deliverables?</Text>
            {selectedTrend ? (
              <View style={styles.loadedTrendBanner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <TrendingUp size={14} color={COLORS.primary} />
                  <Text style={styles.loadedTrendLabel}>
                    ORIANE TREND · {selectedTrend.platform.toUpperCase()}
                  </Text>
                </View>
                <Text style={[TYPE.caption, { marginTop: 4 }]}>{selectedTrend.title}</Text>
                <Text style={[TYPE.captionSm, { marginTop: 2 }]}>
                  Hook: {selectedTrend.hook}
                </Text>
              </View>
            ) : null}
            <AppTextInput
              label="Brief title"
              value={title}
              onChangeText={setTitle}
              containerStyle={{ marginTop: 20 }}
            />
            <AppTextInput
              label="Deliverables"
              value={deliverables}
              onChangeText={setDeliverables}
              containerStyle={{ marginTop: 16 }}
            />
            <Text style={[TYPE.caption, { marginTop: 18, marginBottom: 10 }]}>Quantity</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <FilterChip
                  key={n}
                  label={`${n}×`}
                  active={qty === n}
                  onPress={() => setQty(n)}
                />
              ))}
            </View>
            <AppTextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              containerStyle={{ marginTop: 18 }}
            />
            <Button
              label="Help me write this brief"
              variant="secondary"
              loading={writingBrief}
              onPress={handleAiBrief}
              icon={<Sparkles size={16} color={COLORS.ink} />}
              style={{ marginTop: 12 }}
            />
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={TYPE.displayXl}>Style, date & location</Text>
            <Text style={[TYPE.caption, { marginTop: 20, marginBottom: 10 }]}>Content style</Text>
            <View style={styles.chipWrap}>
              {STYLES.map((st) => (
                <FilterChip
                  key={st}
                  label={st}
                  active={style === st}
                  onPress={() => setStyle(st)}
                />
              ))}
            </View>
            <AppTextInput
              label="Shoot city (or Remote)"
              value={location}
              onChangeText={setLocation}
              containerStyle={{ marginTop: 18 }}
            />
            <AppTextInput
              label="Shoot date"
              value={shootDate}
              onChangeText={setShootDate}
              containerStyle={{ marginTop: 14 }}
            />
            <View style={{ marginTop: 16 }}>
              <InfluencerPermitReminder influencer={currentInfluencer} />
            </View>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <Text style={TYPE.displayXl}>Set your budget</Text>
            <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 8 }]}>
              Typical: {lo.toLocaleString('en-US')}–{hi.toLocaleString('en-US')} AED ·{' '}
              {Math.max(1, matchingCount)} matching creators
            </Text>

            <View style={{ marginTop: 20 }}>
              <PriceHistogram
                lo={lo}
                hi={hi}
                currentPrice={parseInt(budgetMax, 10) || undefined}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <AppTextInput
                label="Min (AED)"
                value={budgetMin}
                onChangeText={setBudgetMin}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <AppTextInput
                label="Max (AED)"
                value={budgetMax}
                onChangeText={setBudgetMax}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Text style={[TYPE.caption, { marginTop: 20, marginBottom: 10 }]}>Usage</Text>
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
          </>
        ) : null}

        {step === 5 ? (
          <>
            <Text style={TYPE.displayXl}>Review & publish</Text>
            <View style={styles.reviewBox}>
              {selectedTrend ? (
                <View style={[styles.orianePill, { marginBottom: 10 }]}>
                  <TrendingUp size={12} color={COLORS.primary} />
                  <Text style={styles.orianePillText}>ORIANE TREND FORMAT</Text>
                </View>
              ) : null}
              <Text style={TYPE.titleMd}>{title}</Text>
              <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 6 }]}>
                {CREATOR_TYPE_LABELS[creatorType]} · {style} · {location} ({shootDate})
              </Text>
              <Text style={[TYPE.titleMd, { marginTop: 14 }]}>
                {formatAED(parseInt(budgetMin, 10) || 2500)}–
                {(parseInt(budgetMax, 10) || 3500).toLocaleString('en-US')}
              </Text>
              <Text style={[TYPE.bodySm, { marginTop: 12 }]}>{description}</Text>
            </View>
          </>
        ) : null}
      </ScrollView>

      <StickyFooterBar
        testID={step < totalSteps ? 'post-job-next' : 'post-job-publish'}
        priceText={
          step < totalSteps
            ? `${lo.toLocaleString('en-US')}–${hi.toLocaleString('en-US')} AED`
            : 'Ready to post'
        }
        subtitleText="Indicative range"
        secondaryLabel={step > 1 ? 'Back' : undefined}
        onSecondaryPress={step > 1 ? () => setStep((s) => s - 1) : undefined}
        ctaLabel={step < totalSteps ? 'Next' : 'Publish brief'}
        onPress={() => {
          if (step < totalSteps) setStep((s) => s + 1);
          else handlePublish();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  topHeader: {
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressTrack: {
    height: 3,
    backgroundColor: COLORS.hairlineSoft,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.ink,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 140,
  },
  gridCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  orianeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orianePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bentoBlush,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  orianePillText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.6,
    color: COLORS.primary,
  },
  trendSearchWrap: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceSoft,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.hairlineSoft,
    paddingHorizontal: 14,
    height: 44,
  },
  trendSearchInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  nicheStrip: {
    gap: 8,
    paddingTop: 12,
    paddingBottom: 4,
  },
  nichePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  nichePillActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  nichePillText: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  nichePillTextActive: {
    color: COLORS.canvas,
  },
  trendLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 28,
  },
  trendCarousel: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 6,
    gap: 14,
  },
  trendCard: {
    width: 286,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
    overflow: 'hidden',
  },
  trendCardActive: {
    borderColor: COLORS.ink,
    borderWidth: 1.5,
  },
  trendThumbWrap: {
    height: 146,
    width: '100%',
    position: 'relative',
    backgroundColor: COLORS.surfaceSoft,
  },
  trendThumb: {
    width: '100%',
    height: '100%',
  },
  trendPlatformPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(22,22,26,0.78)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  trendPlatformText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.canvas,
  },
  trendVelocityPill: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  trendVelocityText: {
    fontFamily: FONTS.semibold,
    fontSize: 10.5,
    color: COLORS.trust,
  },
  trendBody: {
    padding: 14,
    gap: 6,
  },
  trendMetrics: {
    fontFamily: FONTS.semibold,
    fontSize: 11.5,
    color: COLORS.muted,
  },
  trendTitle: {
    fontFamily: FONTS.displaySemibold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.ink,
  },
  trendWhy: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORS.body,
  },
  shotListBox: {
    marginTop: 4,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.bentoSand,
    gap: 3,
  },
  shotListHeader: {
    fontFamily: FONTS.bold,
    fontSize: 9.5,
    letterSpacing: 0.7,
    color: COLORS.muted,
    marginBottom: 2,
  },
  shotItem: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.ink,
  },
  useTrendBtn: {
    marginTop: 8,
    height: 40,
    borderRadius: RADIUS.button,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  useTrendBtnText: {
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
    color: COLORS.onPrimary,
  },
  loadedTrendBanner: {
    marginTop: 14,
    padding: 14,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.bentoBlush,
    borderWidth: 1,
    borderColor: '#F6D6CE',
  },
  loadedTrendLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: COLORS.primary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reviewBox: {
    marginTop: 20,
    padding: 18,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
});
