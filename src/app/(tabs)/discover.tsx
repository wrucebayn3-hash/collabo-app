import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react-native';
import { COLORS, FONTS, formatNumber, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  Card,
  DisclaimerFooter,
  FilterChip,
  MatchBadge,
  PermitBadge,
  PermitWarningBanner,
  RatingPill,
  VerifiedBadge,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { useAppStore } from '@/store/useAppStore';
import {
  computeFilterMatchScore,
  filterCreators,
  parseNaturalLanguageSearch,
} from '@/lib/matching';
import { aiParseSearch } from '@/lib/integrations';
import { SearchFilters } from '@/types/models';

const NICHES = [
  'Food & Dining',
  'Fashion',
  'Beauty',
  'Fitness & Wellness',
  'Travel & Hospitality',
  'Tech & Gaming',
  'Real Estate',
  'Automotive',
  'Lifestyle & Family',
  'Luxury',
];
const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Riyadh'];

export default function DiscoverScreen() {
  const creators = useAppStore((s) => s.creators);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const handleSearchSubmit = async (text?: string) => {
    const q = text !== undefined ? text : query;
    const parsed = await aiParseSearch(q);
    setFilters(parsed);
  };

  const handleQueryChange = (text: string) => {
    setQuery(text);
    setFilters(parseNaturalLanguageSearch(text));
  };

  const removeFilter = (key: keyof SearchFilters) => {
    setFilters((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const results = useMemo(() => {
    const list = filterCreators(creators, filters);
    return list
      .map((c) => ({ creator: c, score: computeFilterMatchScore(c, filters) }))
      .sort((a, b) => b.score - a.score);
  }, [creators, filters]);

  const activeChips: { key: keyof SearchFilters; label: string }[] = [];
  if (filters.niche) activeChips.push({ key: 'niche', label: filters.niche });
  if (filters.city) activeChips.push({ key: 'city', label: filters.city });
  if (filters.language) activeChips.push({ key: 'language', label: `Lang: ${filters.language.toUpperCase()}` });
  if (filters.platform) activeChips.push({ key: 'platform', label: filters.platform });
  if (filters.maxFollowers) activeChips.push({ key: 'maxFollowers', label: `≤ ${formatNumber(filters.maxFollowers)}` });
  if (filters.minFollowers) activeChips.push({ key: 'minFollowers', label: `≥ ${formatNumber(filters.minFollowers)}` });
  if (filters.minEr) activeChips.push({ key: 'minEr', label: `ER ≥ ${filters.minEr}%` });
  if (filters.maxPrice) activeChips.push({ key: 'maxPrice', label: `≤ AED ${filters.maxPrice}` });
  if (filters.verifiedOnly) activeChips.push({ key: 'verifiedOnly', label: 'Verified only' });
  if (filters.permitOnly) activeChips.push({ key: 'permitOnly', label: 'Permit verified' });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Discover creators</Text>
        <Text style={styles.subtitle}>Search in plain English or filter by verified UAE metrics.</Text>

        {/* Natural-language search bar */}
        <View style={styles.searchBox}>
          <Search size={18} color={COLORS.muted} />
          <TextInput
            testID="discover-nl-search"
            value={query}
            onChangeText={handleQueryChange}
            onSubmitEditing={() => handleSearchSubmit()}
            placeholder="Arabic-speaking food creator in Dubai under 50k followers"
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {query ? (
            <Pressable
              onPress={() => {
                setQuery('');
                setFilters({});
              }}
            >
              <X size={16} color={COLORS.muted} />
            </Pressable>
          ) : null}
          <Pressable onPress={() => setFilterSheetOpen(true)} style={styles.filterBtn}>
            <SlidersHorizontal size={16} color={COLORS.ink} />
          </Pressable>
        </View>

        {/* Quick example query */}
        {activeChips.length === 0 ? (
          <Pressable
            onPress={() => {
              const sample = 'Arabic-speaking food creator in Dubai under 50k followers';
              setQuery(sample);
              setFilters(parseNaturalLanguageSearch(sample));
            }}
            style={styles.examplePill}
          >
            <Sparkles size={13} color={COLORS.coral} />
            <Text style={styles.exampleText} numberOfLines={1}>
              Try: "Arabic-speaking food creator in Dubai under 50k followers"
            </Text>
          </Pressable>
        ) : null}

        {/* Parsed removable filter chips */}
        {activeChips.length > 0 ? (
          <View style={styles.activeChipsWrap}>
            {activeChips.map((chip) => (
              <Pressable
                key={chip.key}
                onPress={() => removeFilter(chip.key)}
                style={styles.removableChip}
              >
                <Text style={styles.removableChipText}>{chip.label}</Text>
                <X size={12} color={COLORS.white} />
              </Pressable>
            ))}
            <Pressable
              onPress={() => {
                setQuery('');
                setFilters({});
              }}
              style={styles.clearBtn}
            >
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.countText}>
          {results.length} creator{results.length === 1 ? '' : 's'} found
        </Text>

        {/* Creator cards */}
        {results.map(({ creator, score }) => (
          <Card
            key={creator.id}
            onPress={() => router.push(`/creator/${creator.id}`)}
            style={{ gap: 10 }}
          >
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <Avatar uri={creator.avatar} size={48} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{creator.name}</Text>
                  <Text style={styles.cardSub}>
                    {creator.handle} · {creator.platform} · {creator.location.city}
                  </Text>
                </View>
              </View>
              <MatchBadge score={score} />
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {creator.verified_stats ? (
                <VerifiedBadge />
              ) : (
                <BadgePill tone="neutral" label="Stats unverified" />
              )}
              <PermitBadge creator={creator} />
              <RatingPill rating={creator.rating} count={creator.review_count} />
            </View>

            <PermitWarningBanner creator={creator} />

            <View style={styles.statsStrip}>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{formatNumber(creator.followers)}</Text>
                <Text style={styles.statKey}>Followers</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{creator.engagement_rate}%</Text>
                <Text style={styles.statKey}>Eng. rate</Text>
              </View>
              <View style={[styles.statCell, { flex: 1.5 }]}>
                <Text style={styles.statVal}>
                  {creator.suggested_range_aed[0].toLocaleString('en-US')}–
                  {creator.suggested_range_aed[1].toLocaleString('en-US')} AED
                </Text>
                <Text style={styles.statKey}>Suggested / deliverable</Text>
              </View>
            </View>
          </Card>
        ))}

        <DisclaimerFooter />
      </ScrollView>

      {/* Filter Bottom Sheet (Neo Financial style) */}
      <BottomSheet
        visible={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter creators"
        subtitle="Combine niche, city, followers, engagement & verification"
      >
        <View style={{ gap: 16 }}>
          <View style={{ gap: 8 }}>
            <Text style={styles.sheetLabel}>Niche</Text>
            <View style={styles.chipsWrap}>
              {NICHES.map((n) => (
                <FilterChip
                  key={n}
                  label={n}
                  active={filters.niche === n}
                  onPress={() =>
                    setFilters((f) => ({ ...f, niche: f.niche === n ? undefined : n }))
                  }
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sheetLabel}>Location</Text>
            <View style={styles.chipsWrap}>
              {CITIES.map((c) => (
                <FilterChip
                  key={c}
                  label={c}
                  active={filters.city === c}
                  onPress={() =>
                    setFilters((f) => ({ ...f, city: f.city === c ? undefined : c }))
                  }
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sheetLabel}>Followers</Text>
            <View style={styles.chipsWrap}>
              <FilterChip
                label="Nano (<10k)"
                active={filters.maxFollowers === 10000}
                onPress={() =>
                  setFilters((f) => ({
                    ...f,
                    minFollowers: undefined,
                    maxFollowers: f.maxFollowers === 10000 ? undefined : 10000,
                  }))
                }
              />
              <FilterChip
                label="Under 50k"
                active={filters.maxFollowers === 50000}
                onPress={() =>
                  setFilters((f) => ({
                    ...f,
                    minFollowers: undefined,
                    maxFollowers: f.maxFollowers === 50000 ? undefined : 50000,
                  }))
                }
              />
              <FilterChip
                label="Mid (50k+)"
                active={filters.minFollowers === 50000}
                onPress={() =>
                  setFilters((f) => ({
                    ...f,
                    minFollowers: f.minFollowers === 50000 ? undefined : 50000,
                    maxFollowers: undefined,
                  }))
                }
              />
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.sheetLabel}>Language & trust</Text>
            <View style={styles.chipsWrap}>
              <FilterChip
                label="Arabic (AR)"
                active={filters.language === 'ar'}
                onPress={() =>
                  setFilters((f) => ({ ...f, language: f.language === 'ar' ? undefined : 'ar' }))
                }
              />
              <FilterChip
                label="English (EN)"
                active={filters.language === 'en'}
                onPress={() =>
                  setFilters((f) => ({ ...f, language: f.language === 'en' ? undefined : 'en' }))
                }
              />
              <FilterChip
                label="Verified stats only"
                active={Boolean(filters.verifiedOnly)}
                onPress={() => setFilters((f) => ({ ...f, verifiedOnly: !f.verifiedOnly }))}
              />
              <FilterChip
                label="Permit verified"
                active={Boolean(filters.permitOnly)}
                onPress={() => setFilters((f) => ({ ...f, permitOnly: !f.permitOnly }))}
              />
            </View>
          </View>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  scroll: { padding: 18, paddingBottom: 110, gap: 12 },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.muted },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.ink,
  },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  examplePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.coralSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  exampleText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.coral,
  },
  activeChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  removableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  removableChipText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.white },
  clearBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  clearText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.coral },
  countText: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.muted },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  cardSub: { fontFamily: FONTS.regular, fontSize: 12.5, color: COLORS.muted },
  statsStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  statCell: { flex: 1 },
  statVal: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  statKey: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.muted, marginTop: 1 },
  sheetLabel: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.ink },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
