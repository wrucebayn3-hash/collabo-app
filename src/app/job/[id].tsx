import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Calendar, MapPin, ShieldCheck } from 'lucide-react-native';
import {
  COLORS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
  formatNumber,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { CREATOR_TYPE_SINGULAR, getBenchmarkNarrative, suggestServicePrice } from '@/lib/pricing';
import {
  AppTextInput,
  Avatar,
  Button,
  DisclaimerFooter,
  Hairline,
  IconButtonCircle,
  PermitBadge,
  StickyFooterBar,
  VerifiedBadge,
} from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';
import { BottomSheet } from '@/components/BottomSheet';

export default function BriefDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const briefs = useAppStore((s) => s.briefs);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const applyToBrief = useAppStore((s) => s.applyToBrief);

  const brief = briefs.find((b) => b.id === id) || briefs[0];
  const creator = creators.find((c) => c.id === activeCreatorId) || creators[0];
  const inf =
    brief.hirer_role === 'influencer'
      ? influencers.find((i) => i.id === brief.hirer_id)
      : undefined;
  const brand =
    brief.hirer_role === 'brand' ? brands.find((b) => b.id === brief.hirer_id) : undefined;

  const [lo, hi] = useMemo(
    () =>
      suggestServicePrice({
        services: brief.service_keys,
        tier: creator.tier,
        qty: brief.qty,
        rush: brief.rush,
        usage: brief.usage,
      }),
    [brief, creator.tier]
  );

  const [applyOpen, setApplyOpen] = useState(false);
  const [pitch, setPitch] = useState(
    `Available for ${brief.shoot_date}! I'll bring my full lighting & audio kit and deliver clean edits within 48 hours.`
  );
  const [price, setPrice] = useState(String(Math.round((lo + hi) / 2 / 50) * 50));

  const handleApply = () => {
    const val = parseInt(price.replace(/[^\d]/g, ''), 10) || lo;
    applyToBrief(brief.id, pitch, val);
    setApplyOpen(false);
    router.back();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <View style={styles.coverWrap}>
          <Image
            source={{ uri: brief.cover_image }}
            placeholder={{ blurhash: IMAGE_BLURHASH }}
            contentFit="cover"
            style={{ width: '100%', height: 240 }}
          />
          <View style={[styles.topBar, { top: Math.max(14, insets.top + 8) }]}>
            <IconButtonCircle
              overPhoto
              onPress={() => router.back()}
              accessibilityLabel="Back"
              icon={<ArrowLeft size={20} color={COLORS.ink} />}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={TYPE.captionSm}>
            {CREATOR_TYPE_SINGULAR[brief.creator_type]} · {brief.style}
          </Text>
          <Text style={[TYPE.displayLg, { marginTop: 6 }]}>{brief.title}</Text>

          <View style={styles.metaRow}>
            <MapPin size={16} color={COLORS.muted} />
            <Text style={TYPE.bodySm}>
              {brief.location} · {brief.shoot_date}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Calendar size={16} color={COLORS.muted} />
            <Text style={TYPE.bodySm}>
              Deliverables: {brief.deliverables} · Due in {brief.deadline_days} days
            </Text>
          </View>
          <View style={styles.metaRow}>
            <ShieldCheck size={16} color={COLORS.muted} />
            <Text style={TYPE.bodySm}>
              Usage: {brief.usage === 'paid_ads' ? 'Paid ads rights' : 'Organic posting'}
            </Text>
          </View>
        </View>

        <Hairline style={{ marginVertical: 24 }} />

        {/* Hirer card (Influencer with verified stats + permit, or Brand) */}
        <View style={styles.section}>
          <Text style={[TYPE.titleMd, { marginBottom: 12 }]}>Posted by</Text>
          <View style={styles.hirerCard}>
            <Avatar uri={inf ? inf.avatar : brand?.logo_url || ''} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={TYPE.titleMd}>
                {inf ? inf.name : brand?.company_name || 'Hirer'}
              </Text>
              <Text style={TYPE.captionSm}>
                {inf
                  ? `${inf.handle} · ${formatNumber(inf.followers)} followers · ${inf.engagement_rate}% ER`
                  : `${brand?.industry} · ${brand?.city}`}
              </Text>
              {inf ? (
                <>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {inf.verified_stats ? <VerifiedBadge label="Verified stats" /> : null}
                    <PermitBadge influencer={inf} />
                  </View>
                  <Text style={[TYPE.captionSm, { marginTop: 6 }]}>
                    {getBenchmarkNarrative(inf.platform, inf.followers, inf.engagement_rate)}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
        </View>

        <Hairline style={{ marginVertical: 24 }} />

        <View style={styles.section}>
          <Text style={TYPE.titleMd}>Brief details</Text>
          <Text style={[TYPE.bodyMd, { marginTop: 8 }]}>{brief.description}</Text>

          <View style={{ marginTop: 20 }}>
            <PriceHistogram lo={lo} hi={hi} />
          </View>
        </View>

        <DisclaimerFooter />
      </ScrollView>

      <StickyFooterBar
        testID="brief-apply-cta"
        priceText={`${formatAED(brief.budget_min)}–${brief.budget_max.toLocaleString('en-US')}`}
        subtitleText={`${brief.deliverables} · ${brief.shoot_date}`}
        ctaLabel="Apply"
        onPress={() => setApplyOpen(true)}
      />

      <BottomSheet
        visible={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply to brief"
        subtitle={brief.title}
      >
        <PriceHistogram
          lo={lo}
          hi={hi}
          currentPrice={parseInt(price.replace(/[^\d]/g, ''), 10) || undefined}
        />

        <AppTextInput
          label="Your proposed price (AED)"
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          containerStyle={{ marginTop: 18 }}
        />

        <AppTextInput
          label="Pitch & availability"
          value={pitch}
          onChangeText={setPitch}
          multiline
          containerStyle={{ marginTop: 14 }}
        />

        <Button
          label="Submit application"
          variant="primary"
          onPress={handleApply}
          style={{ marginTop: 22 }}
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
  coverWrap: {
    width: '100%',
    height: 240,
    backgroundColor: COLORS.surfaceSoft,
    position: 'relative',
  },
  topBar: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  hirerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
});
