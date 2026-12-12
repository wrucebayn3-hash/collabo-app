import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Sparkles } from 'lucide-react-native';
import { COLORS, TYPE, formatAED } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { computeMatchScore } from '@/lib/matching';
import { suggestServicePrice } from '@/lib/pricing';
import {
  Avatar,
  Button,
  Hairline,
  IconButtonCircle,
  MatchBadge,
  VerifiedBadge,
} from '@/components/ui';
import {
  CreatorCard,
  CreatorGridCard,
  CreatorLayoutMode,
  CreatorLayoutSwitcher,
  CreatorListRow,
} from '@/components/MarketplaceCards';

export default function ApplicantsScreen() {
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const insets = useSafeAreaInsets();
  const briefs = useAppStore((s) => s.briefs);
  const creators = useAppStore((s) => s.creators);
  const applications = useAppStore((s) => s.applications);
  const savedCreatorIds = useAppStore((s) => s.savedCreatorIds);
  const toggleSaveCreator = useAppStore((s) => s.toggleSaveCreator);
  const shortlistApplication = useAppStore((s) => s.shortlistApplication);
  const getActiveHirerId = useAppStore((s) => s.getActiveHirerId);
  const getActiveHirerRole = useAppStore((s) => s.getActiveHirerRole);
  const getOrCreateConversation = useAppStore((s) => s.getOrCreateConversation);

  const [layoutMode, setLayoutMode] = useState<CreatorLayoutMode>('cards');
  const brief = briefs.find((b) => b.id === jobId) || briefs[0];
  const briefApps = applications.filter((a) => a.brief_id === brief.id);

  const matched = useMemo(() => {
    return creators
      .map((c) => ({
        creator: c,
        score: computeMatchScore(c, brief),
        range: suggestServicePrice({
          services: brief.service_keys,
          tier: c.tier,
          qty: brief.qty,
          rush: brief.rush,
          usage: brief.usage,
        }),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [creators, brief]);

  return (
    <View style={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}>
      <View style={styles.header}>
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />
        <View style={{ flex: 1 }}>
          <Text style={TYPE.titleMd} numberOfLines={1}>
            {brief.title}
          </Text>
          <Text style={TYPE.captionSm}>
            {formatAED(brief.budget_min)}–{brief.budget_max.toLocaleString('en-US')} ·{' '}
            {brief.location}
          </Text>
        </View>
      </View>
      <Hairline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 112 }}
      >
        <View style={{ paddingHorizontal: 24, paddingTop: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color={COLORS.ink} />
              <Text style={TYPE.displaySm}>Best matches</Text>
            </View>
            <CreatorLayoutSwitcher mode={layoutMode} onChange={setLayoutMode} />
          </View>

          {layoutMode === 'cards' ? (
            <View style={{ gap: 28 }}>
              {matched.map(({ creator, score, range }) => (
                <CreatorCard
                  key={creator.id}
                  testID={`match-creator-${creator.id}`}
                  creator={creator}
                  saved={savedCreatorIds.includes(creator.id)}
                  onToggleSave={() => toggleSaveCreator(creator.id)}
                  onPress={() => router.push(`/creator/${creator.id}`)}
                  matchScore={score}
                  suggestedRange={range}
                />
              ))}
            </View>
          ) : null}

          {layoutMode === 'grid' ? (
            <View style={{ gap: 20 }}>
              {Array.from({ length: Math.ceil(matched.length / 2) }).map((_, rowIdx) => {
                const pair = matched.slice(rowIdx * 2, rowIdx * 2 + 2);
                return (
                  <View key={`mrow_${rowIdx}`} style={{ flexDirection: 'row', gap: 14 }}>
                    {pair.map(({ creator, score, range }) => (
                      <CreatorGridCard
                        key={creator.id}
                        testID={`match-creator-${creator.id}`}
                        creator={creator}
                        saved={savedCreatorIds.includes(creator.id)}
                        onToggleSave={() => toggleSaveCreator(creator.id)}
                        onPress={() => router.push(`/creator/${creator.id}`)}
                        matchScore={score}
                        suggestedRange={range}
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
              {matched.map(({ creator, score, range }) => (
                <CreatorListRow
                  key={creator.id}
                  testID={`match-creator-${creator.id}`}
                  creator={creator}
                  saved={savedCreatorIds.includes(creator.id)}
                  onToggleSave={() => toggleSaveCreator(creator.id)}
                  onPress={() => router.push(`/creator/${creator.id}`)}
                  matchScore={score}
                  suggestedRange={range}
                />
              ))}
            </View>
          ) : null}
        </View>

        {briefApps.length > 0 ? (
          <View style={{ paddingHorizontal: 24, paddingTop: 32 }}>
            <Hairline style={{ marginBottom: 24 }} />
            <Text style={[TYPE.displaySm, { marginBottom: 14 }]}>
              Applicants ({briefApps.length})
            </Text>
            <View style={{ gap: 14 }}>
              {briefApps.map((app) => {
                const c = creators.find((cr) => cr.id === app.creator_id);
                if (!c) return null;
                return (
                  <View key={app.id} style={styles.appCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Avatar uri={c.avatar} size={44} />
                      <View style={{ flex: 1 }}>
                        <Text style={TYPE.titleMd}>{c.name}</Text>
                        <Text style={TYPE.captionSm}>
                          {c.handle} · Proposed {formatAED(app.proposed_price)}
                        </Text>
                      </View>
                      <MatchBadge score={computeMatchScore(c, brief)} />
                    </View>
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
                      {c.id_verified ? <VerifiedBadge label="ID verified" /> : null}
                      {c.portfolio_verified ? <VerifiedBadge label="Portfolio verified" /> : null}
                    </View>
                    <Text style={[TYPE.bodySm, { marginTop: 10 }]}>{app.pitch}</Text>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                      <Button
                        label={app.status === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
                        variant="secondary"
                        onPress={() => shortlistApplication(app.id)}
                        style={{ flex: 1 }}
                      />
                      <Button
                        label="Message"
                        variant="primary"
                        onPress={() => {
                          const conv = getOrCreateConversation(
                            getActiveHirerId(),
                            getActiveHirerRole(),
                            c.id,
                            brief.id
                          );
                          router.push(`/chat/${conv.id}`);
                        }}
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
});
