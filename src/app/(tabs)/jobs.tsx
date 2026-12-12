import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Sparkles, MapPin, Clock } from 'lucide-react-native';
import { COLORS, FONTS, formatAED } from '@/theme/tokens';
import { BadgePill, Card, DisclaimerFooter, FilterChip, MatchBadge } from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { useAppStore } from '@/store/useAppStore';
import { computeMatchScore } from '@/lib/matching';

const NICHES = [
  'All',
  'Food & Dining',
  'Beauty',
  'Fitness & Wellness',
  'Travel & Hospitality',
  'Automotive',
];
const LOCATIONS = ['All', 'Dubai', 'Abu Dhabi', 'Remote (UAE)', 'Ras Al Khaimah'];

export default function JobsScreen() {
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const creators = useAppStore((s) => s.creators);
  const jobs = useAppStore((s) => s.jobs);
  const brands = useAppStore((s) => s.brands);
  const applications = useAppStore((s) => s.applications);

  const me = creators.find((c) => c.id === activeCreatorId) || creators[17];

  const [niche, setNiche] = useState('All');
  const [location, setLocation] = useState('All');
  const [minBudget, setMinBudget] = useState<number | null>(null);
  const [maxDeadline, setMaxDeadline] = useState<number | null>(null);
  const [sheet, setSheet] = useState<'niche' | 'location' | 'budget' | 'deadline' | null>(null);

  const scored = useMemo(() => {
    return jobs
      .map((job) => ({ job, score: computeMatchScore(me, job) }))
      .sort((a, b) => b.score - a.score);
  }, [jobs, me]);

  const filtered = useMemo(() => {
    return scored.filter(({ job }) => {
      if (niche !== 'All' && job.niche !== niche) return false;
      if (location !== 'All' && !job.location.toLowerCase().includes(location.toLowerCase())) return false;
      if (minBudget !== null && job.budget_max < minBudget) return false;
      if (maxDeadline !== null && job.deadline_days > maxDeadline) return false;
      return true;
    });
  }, [scored, niche, location, minBudget, maxDeadline]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Jobs for you</Text>
        <Text style={styles.subtitle}>Escrow-backed briefs matched to your stats & niche.</Text>

        {/* Best matches carousel */}
        <View style={styles.sectionHeader}>
          <Sparkles size={16} color={COLORS.coral} />
          <Text style={styles.sectionTitle}>Best matches for you</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {scored.slice(0, 4).map(({ job, score }) => {
            const brand = brands.find((b) => b.id === job.brand_id);
            return (
              <Card
                key={job.id}
                onPress={() => router.push(`/job/${job.id}`)}
                style={{ width: 256, gap: 8 }}
              >
                <View style={styles.rowBetween}>
                  <MatchBadge score={score} />
                  <BadgePill tone="ink" label={job.niche} />
                </View>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {job.title}
                </Text>
                <Text style={styles.cardSub}>{brand?.company_name}</Text>
                <Text style={styles.money}>
                  {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')}
                </Text>
              </Card>
            );
          })}
        </ScrollView>

        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 4 }}>
          <FilterChip label={niche === 'All' ? 'Niche' : niche} active={niche !== 'All'} onPress={() => setSheet('niche')} />
          <FilterChip label={location === 'All' ? 'Location' : location} active={location !== 'All'} onPress={() => setSheet('location')} />
          <FilterChip label={minBudget ? `≥ AED ${minBudget}` : 'Budget'} active={minBudget !== null} onPress={() => setSheet('budget')} />
          <FilterChip label={maxDeadline ? `≤ ${maxDeadline}d` : 'Deadline'} active={maxDeadline !== null} onPress={() => setSheet('deadline')} />
        </ScrollView>

        {/* Feed */}
        {filtered.map(({ job, score }) => {
          const brand = brands.find((b) => b.id === job.brand_id);
          const alreadyApplied = applications.some(
            (a) => a.job_id === job.id && a.creator_id === me.id
          );
          return (
            <Card key={job.id} onPress={() => router.push(`/job/${job.id}`)} style={{ gap: 9 }}>
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <MatchBadge score={score} />
                  {alreadyApplied ? <BadgePill tone="green" label="Applied" /> : null}
                </View>
                <Text style={styles.brandName}>{brand?.company_name}</Text>
              </View>
              <Text style={styles.cardTitle}>{job.title}</Text>
              <Text style={styles.cardSub}>{job.deliverables}</Text>
              <View style={styles.rowBetween}>
                <Text style={styles.money}>
                  {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')}
                </Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={styles.metaRow}>
                    <MapPin size={12} color={COLORS.muted} />
                    <Text style={styles.metaText}>{job.location}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Clock size={12} color={COLORS.muted} />
                    <Text style={styles.metaText}>{job.deadline_days}d</Text>
                  </View>
                </View>
              </View>
            </Card>
          );
        })}

        <DisclaimerFooter />
      </ScrollView>

      <BottomSheet visible={sheet === 'niche'} onClose={() => setSheet(null)} title="Filter by niche">
        <View style={styles.sheetChips}>
          {NICHES.map((n) => (
            <FilterChip key={n} label={n} active={niche === n} onPress={() => { setNiche(n); setSheet(null); }} />
          ))}
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'location'} onClose={() => setSheet(null)} title="Filter by location">
        <View style={styles.sheetChips}>
          {LOCATIONS.map((loc) => (
            <FilterChip key={loc} label={loc} active={location === loc} onPress={() => { setLocation(loc); setSheet(null); }} />
          ))}
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'budget'} onClose={() => setSheet(null)} title="Minimum budget">
        <View style={styles.sheetChips}>
          {[null, 2000, 3000, 5000, 8000].map((v) => (
            <FilterChip
              key={String(v)}
              label={v ? `AED ${v.toLocaleString('en-US')}+` : 'Any budget'}
              active={minBudget === v}
              onPress={() => { setMinBudget(v); setSheet(null); }}
            />
          ))}
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'deadline'} onClose={() => setSheet(null)} title="Deadline window">
        <View style={styles.sheetChips}>
          {[null, 7, 14, 21, 30].map((d) => (
            <FilterChip
              key={String(d)}
              label={d ? `Within ${d} days` : 'Any deadline'}
              active={maxDeadline === d}
              onPress={() => { setMaxDeadline(d); setSheet(null); }}
            />
          ))}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  scroll: { padding: 18, paddingBottom: 110, gap: 12 },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14.5, color: COLORS.muted, marginBottom: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16.5, color: COLORS.ink },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  cardSub: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  brandName: { fontFamily: FONTS.semibold, fontSize: 12.5, color: COLORS.muted },
  money: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontFamily: FONTS.medium, fontSize: 12, color: COLORS.muted },
  sheetChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
