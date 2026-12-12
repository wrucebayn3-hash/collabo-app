import React, { useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Briefcase, Sparkles } from 'lucide-react-native';
import { COLORS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { CreatorType } from '@/types/models';
import { computeMatchScore } from '@/lib/matching';
import { CREATOR_TYPE_LABELS } from '@/lib/pricing';
import {
  AppTextInput,
  Button,
  DisclaimerFooter,
  EmptyState,
  FilterChip,
  Hairline,
  SkeletonCard,
} from '@/components/ui';
import { BriefCard, CategoryStrip, SearchPill } from '@/components/MarketplaceCards';
import { BottomSheet } from '@/components/BottomSheet';

export default function BriefsScreen() {
  const insets = useSafeAreaInsets();
  const briefs = useAppStore((s) => s.briefs);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);

  const creator = creators.find((c) => c.id === activeCreatorId) || creators[0];

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedType, setSelectedType] = useState<CreatorType | 'all'>('all');
  const [cityFilter, setCityFilter] = useState<string>('All');
  const [searchText, setSearchText] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);

  const ranked = useMemo(() => {
    return briefs
      .filter((b) => {
        if (selectedType !== 'all' && b.creator_type !== selectedType) return false;
        if (cityFilter !== 'All' && !b.location.toLowerCase().includes(cityFilter.toLowerCase())) {
          return false;
        }
        if (searchText.trim()) {
          const q = searchText.toLowerCase();
          const hay = `${b.title} ${b.style} ${b.location} ${b.deliverables}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((b) => ({
        brief: b,
        score: computeMatchScore(creator, b),
        hirer:
          b.hirer_role === 'brand'
            ? brands.find((br) => br.id === b.hirer_id)
            : influencers.find((inf) => inf.id === b.hirer_id),
      }))
      .sort((a, b) => b.score - a.score);
  }, [briefs, selectedType, cityFilter, searchText, creator, influencers, brands]);

  return (
    <View style={styles.container}>
      <View style={[styles.topBand, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <View style={{ paddingHorizontal: 24 }}>
          <SearchPill
            whoValue={selectedType === 'all' ? 'All briefs' : CREATOR_TYPE_LABELS[selectedType]}
            whereValue={cityFilter === 'All' ? undefined : cityFilter}
            budgetValue="AED"
            onPress={() => setSearchOpen(true)}
          />
        </View>
        <CategoryStrip selected={selectedType} onSelect={setSelectedType} />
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
              setTimeout(() => setRefreshing(false), 350);
            }}
          />
        }
      >
        {loading ? (
          <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
            <SkeletonCard />
          </View>
        ) : ranked.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={26} color={COLORS.ink} />}
            title="No briefs match your filter"
            subtitle="Clear filters to see all open influencer & brand briefs."
            actionLabel="Show all briefs"
            onAction={() => {
              setSelectedType('all');
              setCityFilter('All');
              setSearchText('');
            }}
          />
        ) : (
          <>
            <View style={{ marginTop: 24 }}>
              <View style={styles.sectionHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={16} color={COLORS.ink} />
                  <Text style={TYPE.displaySm}>Best matches for you</Text>
                </View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
              >
                {ranked.slice(0, 4).map(({ brief, score, hirer }) => (
                  <BriefCard
                    key={`top_${brief.id}`}
                    brief={brief}
                    hirer={hirer}
                    matchScore={score}
                    onPress={() => router.push(`/job/${brief.id}`)}
                    cardWidth={286}
                  />
                ))}
              </ScrollView>
              <Hairline style={{ marginTop: 28 }} />
            </View>

            <View style={styles.feedSection}>
              <Text style={[TYPE.caption, { color: COLORS.muted, marginBottom: 16 }]}>
                {ranked.length} open {ranked.length === 1 ? 'brief' : 'briefs'}
              </Text>
              <View style={{ gap: 18 }}>
                {ranked.map(({ brief, score, hirer }) => (
                  <BriefCard
                    key={brief.id}
                    testID={`brief-card-${brief.id}`}
                    brief={brief}
                    hirer={hirer}
                    matchScore={score}
                    onPress={() => router.push(`/job/${brief.id}`)}
                  />
                ))}
              </View>
            </View>
          </>
        )}

        <DisclaimerFooter />
      </ScrollView>

      <BottomSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search briefs"
        subtitle="Filter by keyword or shoot location"
      >
        <AppTextInput
          label="Keyword"
          value={searchText}
          onChangeText={setSearchText}
          placeholder="e.g. café reels, skincare, YouTube"
        />
        <Text style={[TYPE.caption, { marginTop: 20, marginBottom: 10 }]}>Location</Text>
        <View style={styles.chipWrap}>
          {['All', 'Dubai', 'Abu Dhabi', 'Remote'].map((c) => (
            <FilterChip
              key={c}
              label={c}
              active={cityFilter === c}
              onPress={() => setCityFilter(c)}
            />
          ))}
        </View>
        <Button
          label={`Show ${ranked.length} briefs`}
          variant="primary"
          onPress={() => setSearchOpen(false)}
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
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  feedSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
