import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, Sparkles, X } from 'lucide-react-native';
import { COLORS, RADIUS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { CreatorType, SearchFilters } from '@/types/models';
import {
  computeFilterMatchScore,
  computeMatchScore,
  filterCreators,
  parseNaturalLanguageSearch,
} from '@/lib/matching';
import { CREATOR_TYPE_LABELS, suggestServicePrice } from '@/lib/pricing';
import {
  AppTextInput,
  Button,
  DisclaimerFooter,
  EmptyState,
  FilterChip,
  Hairline,
  SkeletonCard,
  SpringPressable,
} from '@/components/ui';
import {
  CategoryStrip,
  CreatorCard,
  CreatorGridCard,
  CreatorLayoutMode,
  CreatorLayoutSwitcher,
  CreatorListRow,
  SearchPill,
} from '@/components/MarketplaceCards';
import { BottomSheet } from '@/components/BottomSheet';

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
const CITIES = ['All', 'Dubai', 'Abu Dhabi', 'Sharjah', 'Remote'];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const creators = useAppStore((s) => s.creators);
  const briefs = useAppStore((s) => s.briefs);
  const savedCreatorIds = useAppStore((s) => s.savedCreatorIds);
  const toggleSaveCreator = useAppStore((s) => s.toggleSaveCreator);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [nlDraft, setNlDraft] = useState('');
  const [layoutMode, setLayoutMode] = useState<CreatorLayoutMode>('cards');
  const [filters, setFilters] = useState<SearchFilters>({ query: '' });

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 320);
    return () => clearTimeout(t);
  }, []);

  const primaryBrief = briefs[0];

  const results = useMemo(() => {
    const list = filterCreators(creators, filters);
    return list
      .map((c) => {
        const hasFilters = Boolean(
          filters.creator_type ||
            filters.style ||
            filters.city ||
            filters.language ||
            filters.maxPrice ||
            filters.query
        );
        const score = hasFilters
          ? computeFilterMatchScore(c, filters)
          : computeMatchScore(c, primaryBrief);
        const range = suggestServicePrice({
          services: primaryBrief.service_keys,
          tier: c.tier,
          qty: primaryBrief.qty,
          rush: primaryBrief.rush,
          usage: primaryBrief.usage,
        });
        return { creator: c, score, range };
      })
      .sort((a, b) => b.score - a.score);
  }, [creators, filters, primaryBrief]);

  const activeChips = useMemo(() => {
    const chips: { key: keyof SearchFilters; label: string }[] = [];
    if (filters.creator_type) {
      chips.push({ key: 'creator_type', label: CREATOR_TYPE_LABELS[filters.creator_type] });
    }
    if (filters.style) chips.push({ key: 'style', label: filters.style });
    if (filters.city && filters.city !== 'All') chips.push({ key: 'city', label: filters.city });
    if (filters.language) {
      chips.push({ key: 'language', label: filters.language === 'ar' ? 'Arabic' : filters.language.toUpperCase() });
    }
    if (filters.maxPrice) chips.push({ key: 'maxPrice', label: `Under AED ${filters.maxPrice.toLocaleString('en-US')}` });
    if (filters.thisWeek) chips.push({ key: 'thisWeek', label: 'Available this week' });
    if (filters.idVerifiedOnly) chips.push({ key: 'idVerifiedOnly', label: 'ID verified' });
    return chips;
  }, [filters]);

  const applyNlQuery = (text: string) => {
    const parsed = parseNaturalLanguageSearch(text);
    setFilters(parsed);
    setNlDraft(text);
    setSearchOpen(false);
  };

  const clearFilterKey = (key: keyof SearchFilters) => {
    setFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const resetAll = () => {
    setNlDraft('');
    setFilters({ query: '' });
  };

  const isTwoCol = width >= 680;
  const gridCardW = isTwoCol ? (Math.min(width, 920) - 64) / 2 : Math.min(width - 48, 362);

  return (
    <View style={styles.container}>
      {/* Top Search Pill + Category Strip */}
      <View style={[styles.topBand, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <View style={{ paddingHorizontal: 24 }}>
          <SearchPill
            testID="discover-search-pill"
            whoValue={filters.creator_type ? CREATOR_TYPE_LABELS[filters.creator_type] : undefined}
            whereValue={filters.city && filters.city !== 'All' ? filters.city : undefined}
            budgetValue={filters.maxPrice ? `≤ ${filters.maxPrice}` : undefined}
            onPress={() => setSearchOpen(true)}
            onFilterPress={() => setFilterOpen(true)}
          />
        </View>

        {activeChips.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeChipsRow}
          >
            {activeChips.map((chip) => (
              <SpringPressable
                key={chip.key}
                onPress={() => clearFilterKey(chip.key)}
                style={styles.removableChip}
              >
                <Text style={[TYPE.captionSm, { color: COLORS.canvas }]}>{chip.label}</Text>
                <X size={13} color={COLORS.canvas} />
              </SpringPressable>
            ))}
            <SpringPressable onPress={resetAll} style={styles.clearAllBtn}>
              <Text style={[TYPE.captionSm, { color: COLORS.ink, textDecorationLine: 'underline' }]}>
                Clear all
              </Text>
            </SpringPressable>
          </ScrollView>
        ) : null}

        <CategoryStrip
          selected={filters.creator_type || 'all'}
          onSelect={(val) =>
            setFilters((prev) => ({
              ...prev,
              creator_type: val === 'all' ? undefined : val,
            }))
          }
        />
        <Hairline />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 112 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setTimeout(() => setRefreshing(false), 360);
            }}
          />
        }
      >
        {loading ? (
          <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
            <SkeletonCard />
            <SkeletonCard />
          </View>
        ) : results.length === 0 ? (
          <EmptyState
            icon={<Compass size={26} color={COLORS.ink} />}
            title="No creators match these filters"
            subtitle="Try broadening the city, style, or budget range."
            actionLabel="Reset filters"
            onAction={resetAll}
          />
        ) : (
          <>
            {/* Best matches horizontal carousel */}
            {activeChips.length === 0 ? (
              <View style={{ marginTop: 24 }}>
                <View style={styles.sectionHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={16} color={COLORS.ink} />
                    <Text style={TYPE.displaySm}>Best matches</Text>
                  </View>
                  <Text style={TYPE.captionSm}>For your café brief</Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
                >
                  {results.slice(0, 5).map(({ creator, score, range }) => (
                    <CreatorCard
                      key={`best_${creator.id}`}
                      creator={creator}
                      saved={savedCreatorIds.includes(creator.id)}
                      onToggleSave={() => toggleSaveCreator(creator.id)}
                      onPress={() => router.push(`/creator/${creator.id}`)}
                      matchScore={score}
                      suggestedRange={range}
                      cardWidth={256}
                    />
                  ))}
                </ScrollView>
                <Hairline style={{ marginTop: 28 }} />
              </View>
            ) : null}

            {/* Main photo-first vertical feed with 3 layout options */}
            <View style={styles.feedSection}>
              <View style={styles.feedHeaderRow}>
                <Text style={[TYPE.caption, { color: COLORS.muted }]}>
                  {results.length} {results.length === 1 ? 'creator' : 'creators'} available
                </Text>
                <CreatorLayoutSwitcher mode={layoutMode} onChange={setLayoutMode} />
              </View>

              {layoutMode === 'cards' ? (
                <View style={[styles.grid, isTwoCol && styles.gridTwoCol]}>
                  {results.map(({ creator, score }) => (
                    <CreatorCard
                      key={creator.id}
                      testID={`creator-card-${creator.id}`}
                      creator={creator}
                      saved={savedCreatorIds.includes(creator.id)}
                      onToggleSave={() => toggleSaveCreator(creator.id)}
                      onPress={() => router.push(`/creator/${creator.id}`)}
                      matchScore={score}
                      cardWidth={gridCardW}
                    />
                  ))}
                </View>
              ) : null}

              {layoutMode === 'grid' ? (
                <View style={styles.twoColGrid}>
                  {Array.from({ length: Math.ceil(results.length / 2) }).map((_, rowIdx) => {
                    const pair = results.slice(rowIdx * 2, rowIdx * 2 + 2);
                    return (
                      <View key={`row_${rowIdx}`} style={styles.twoColRow}>
                        {pair.map(({ creator, score }) => (
                          <CreatorGridCard
                            key={creator.id}
                            testID={`creator-grid-${creator.id}`}
                            creator={creator}
                            saved={savedCreatorIds.includes(creator.id)}
                            onToggleSave={() => toggleSaveCreator(creator.id)}
                            onPress={() => router.push(`/creator/${creator.id}`)}
                            matchScore={score}
                          />
                        ))}
                        {pair.length === 1 ? <View style={{ flex: 1 }} /> : null}
                      </View>
                    );
                  })}
                </View>
              ) : null}

              {layoutMode === 'list' ? (
                <View>
                  {results.map(({ creator, score }) => (
                    <CreatorListRow
                      key={creator.id}
                      testID={`creator-list-${creator.id}`}
                      creator={creator}
                      saved={savedCreatorIds.includes(creator.id)}
                      onToggleSave={() => toggleSaveCreator(creator.id)}
                      onPress={() => router.push(`/creator/${creator.id}`)}
                      matchScore={score}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          </>
        )}

        <DisclaimerFooter />
      </ScrollView>

      {/* Full-screen Search Sheet with NL input + quick segments */}
      <BottomSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search creators"
        subtitle="Describe what you need in plain English or pick filters"
        fullScreen
      >
        <AppTextInput
          testID="discover-nl-search"
          label="Natural-language search"
          value={nlDraft}
          onChangeText={setNlDraft}
          placeholder="Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED"
          returnKeyType="search"
          onSubmitEditing={() => applyNlQuery(nlDraft)}
        />

        <SpringPressable
          onPress={() =>
            applyNlQuery(
              'Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED'
            )
          }
          style={styles.examplePrompt}
        >
          <Sparkles size={14} color={COLORS.primary} />
          <Text style={[TYPE.captionSm, { color: COLORS.ink, flex: 1 }]}>
            Try: "Arabic-speaking videographer in Dubai who can shoot café reels this week under 3,000 AED"
          </Text>
        </SpringPressable>

        <Text style={[TYPE.caption, { marginTop: 24, marginBottom: 10 }]}>Creator type</Text>
        <View style={styles.chipWrap}>
          {(Object.keys(CREATOR_TYPE_LABELS) as CreatorType[]).map((t) => (
            <FilterChip
              key={t}
              label={CREATOR_TYPE_LABELS[t]}
              active={filters.creator_type === t}
              onPress={() =>
                setFilters((p) => ({
                  ...p,
                  creator_type: p.creator_type === t ? undefined : t,
                }))
              }
            />
          ))}
        </View>

        <Text style={[TYPE.caption, { marginTop: 22, marginBottom: 10 }]}>Where</Text>
        <View style={styles.chipWrap}>
          {CITIES.map((city) => (
            <FilterChip
              key={city}
              label={city}
              active={(filters.city || 'All') === city}
              onPress={() =>
                setFilters((p) => ({ ...p, city: city === 'All' ? undefined : city }))
              }
            />
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
          <Button label="Clear" variant="secondary" onPress={resetAll} style={{ flex: 1 }} />
          <Button
            testID="discover-search-submit"
            label="Search"
            variant="primary"
            onPress={() => (nlDraft.trim() ? applyNlQuery(nlDraft) : setSearchOpen(false))}
            style={{ flex: 1.5 }}
          />
        </View>
      </BottomSheet>

      {/* Filter Bottom Sheet (Styles, Language, Verification) */}
      <BottomSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filters"
        subtitle="Narrow by content style, language & verification"
      >
        <Text style={[TYPE.caption, { marginBottom: 10 }]}>Content style</Text>
        <View style={styles.chipWrap}>
          {STYLES.map((st) => (
            <FilterChip
              key={st}
              label={st}
              active={filters.style === st}
              onPress={() =>
                setFilters((p) => ({ ...p, style: p.style === st ? undefined : st }))
              }
            />
          ))}
        </View>

        <Text style={[TYPE.caption, { marginTop: 20, marginBottom: 10 }]}>Language</Text>
        <View style={styles.chipWrap}>
          <FilterChip
            label="Arabic"
            active={filters.language === 'ar'}
            onPress={() =>
              setFilters((p) => ({ ...p, language: p.language === 'ar' ? undefined : 'ar' }))
            }
          />
          <FilterChip
            label="English"
            active={filters.language === 'en'}
            onPress={() =>
              setFilters((p) => ({ ...p, language: p.language === 'en' ? undefined : 'en' }))
            }
          />
        </View>

        <Text style={[TYPE.caption, { marginTop: 20, marginBottom: 10 }]}>Trust</Text>
        <View style={styles.chipWrap}>
          <FilterChip
            label="ID verified only"
            active={Boolean(filters.idVerifiedOnly)}
            onPress={() =>
              setFilters((p) => ({ ...p, idVerifiedOnly: !p.idVerifiedOnly }))
            }
          />
          <FilterChip
            label="Portfolio verified"
            active={Boolean(filters.portfolioVerifiedOnly)}
            onPress={() =>
              setFilters((p) => ({ ...p, portfolioVerifiedOnly: !p.portfolioVerifiedOnly }))
            }
          />
        </View>

        <Button
          label={`Show ${results.length} creators`}
          variant="primary"
          onPress={() => setFilterOpen(false)}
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
  topBand: {
    backgroundColor: COLORS.canvas,
  },
  activeChipsRow: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 8,
    alignItems: 'center',
  },
  removableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  clearAllBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  feedSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  feedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  twoColGrid: {
    gap: 20,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 14,
  },
  grid: {
    gap: 28,
  },
  gridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  examplePrompt: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 12,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surfaceSoft,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
