import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Calendar, Globe, MapPin, ShieldCheck } from 'lucide-react-native';
import { COLORS, FONTS, formatAED, RADIUS } from '@/theme/tokens';
import { Avatar, BadgePill, Card, MatchBadge, PrimaryButton } from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { PriceHistogram } from '@/components/PriceHistogram';
import { useAppStore } from '@/store/useAppStore';
import { computeMatchScore } from '@/lib/matching';
import { suggestPrice } from '@/lib/pricing';
import { hapticSuccess } from '@/lib/haptics';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const jobs = useAppStore((s) => s.jobs);
  const brands = useAppStore((s) => s.brands);
  const creators = useAppStore((s) => s.creators);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const applyToJob = useAppStore((s) => s.applyToJob);
  const applications = useAppStore((s) => s.applications);

  const job = jobs.find((j) => j.id === id) || jobs[0];
  const brand = brands.find((b) => b.id === job.brand_id);
  const me = creators.find((c) => c.id === activeCreatorId) || creators[17];

  const score = computeMatchScore(me, job);
  const [sugLo, sugHi] = suggestPrice(
    me.platform,
    me.followers,
    me.engagement_rate,
    job.niche,
    job.deliverable_type,
    job.deliverable_qty
  );

  const [applyOpen, setApplyOpen] = useState(false);
  const [pitch, setPitch] = useState(
    `Hi ${brand?.company_name || 'team'}! I'm a Dubai ${job.niche.toLowerCase()} creator (${me.engagement_rate}% ER) and would love to shoot ${job.deliverables} for this launch.`
  );
  const [priceStr, setPriceStr] = useState(String(Math.round((sugLo + sugHi) / 2 / 50) * 50));

  const alreadyApplied = applications.some(
    (a) => a.job_id === job.id && a.creator_id === me.id
  );

  const submitApplication = () => {
    const price = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || sugLo;
    applyToJob(job.id, pitch.trim(), price);
    hapticSuccess();
    setApplyOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Campaign brief</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <MatchBadge score={score} />
          <BadgePill tone="ink" label={job.niche} />
          <BadgePill tone="green" label="Escrow protected" icon={<ShieldCheck size={12} color={COLORS.green} />} />
        </View>

        <Text style={styles.title}>{job.title}</Text>

        {brand ? (
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar uri={brand.logo_url} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.brandName}>{brand.company_name}</Text>
              <Text style={styles.metaText}>{brand.industry} · {brand.city}</Text>
            </View>
          </Card>
        ) : null}

        <Card style={{ gap: 12 }}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Budget</Text>
            <Text style={styles.money}>
              {formatAED(job.budget_min)}–{job.budget_max.toLocaleString('en-US')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Deliverables</Text>
            <Text style={styles.infoVal}>{job.deliverables}</Text>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.iconLabel}>
              <MapPin size={14} color={COLORS.muted} />
              <Text style={styles.infoLabel}>Location</Text>
            </View>
            <Text style={styles.infoVal}>{job.location}</Text>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.iconLabel}>
              <Globe size={14} color={COLORS.muted} />
              <Text style={styles.infoLabel}>Language</Text>
            </View>
            <Text style={styles.infoVal}>{job.language.toUpperCase()}</Text>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.iconLabel}>
              <Calendar size={14} color={COLORS.muted} />
              <Text style={styles.infoLabel}>Timeline</Text>
            </View>
            <Text style={styles.infoVal}>{job.deadline_days} days</Text>
          </View>
        </Card>

        <PriceHistogram lo={sugLo} hi={sugHi} />

        <Card style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>About this brief</Text>
          <Text style={styles.bodyText}>{job.description}</Text>
        </Card>
      </ScrollView>

      <View style={styles.stickyBar}>
        <PrimaryButton
          label={alreadyApplied ? 'Applied ✓' : 'Apply now'}
          variant={alreadyApplied ? 'green' : 'coral'}
          disabled={alreadyApplied}
          onPress={() => setApplyOpen(true)}
        />
      </View>

      <BottomSheet
        visible={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply to campaign"
        subtitle={job.title}
      >
        <View style={{ gap: 14 }}>
          <PriceHistogram
            lo={sugLo}
            hi={sugHi}
            currentPrice={parseInt(priceStr, 10) || undefined}
          />

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Proposed price (AED)</Text>
            <TextInput
              value={priceStr}
              onChangeText={setPriceStr}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Your pitch</Text>
            <TextInput
              value={pitch}
              onChangeText={setPitch}
              multiline
              numberOfLines={4}
              style={[styles.input, { height: 100, textAlignVertical: 'top', paddingTop: 12 }]}
            />
          </View>

          <PrimaryButton label="Send application" variant="coral" onPress={submitApplication} />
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
    justifyContent: 'space-between',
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
  scroll: { padding: 18, paddingBottom: 110, gap: 14 },
  title: { fontFamily: FONTS.bold, fontSize: 25, color: COLORS.ink, letterSpacing: -0.4 },
  brandName: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  metaText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  iconLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoLabel: { fontFamily: FONTS.medium, fontSize: 13.5, color: COLORS.muted },
  infoVal: { fontFamily: FONTS.semibold, fontSize: 13.5, color: COLORS.ink, textAlign: 'right', flexShrink: 1 },
  money: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  bodyText: { fontFamily: FONTS.regular, fontSize: 14.5, color: COLORS.ink, lineHeight: 22 },
  stickyBar: {
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderColor: COLORS.line,
  },
  label: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  input: {
    height: 48,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.ink,
  },
});
