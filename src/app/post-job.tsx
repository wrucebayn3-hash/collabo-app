import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sparkles, X } from 'lucide-react-native';
import { COLORS, RADIUS, TYPE, formatAED } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { CreatorType, ServiceKey, UsageRights } from '@/types/models';
import {
  CREATOR_TYPE_LABELS,
  defaultServicesForCreatorType,
  suggestServicePrice,
} from '@/lib/pricing';
import { aiWriteBrief } from '@/lib/integrations';
import {
  AppTextInput,
  Button,
  FilterChip,
  IconButtonCircle,
  InfluencerPermitReminder,
  StickyFooterBar,
} from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';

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
  const currentInfluencer =
    role === 'influencer'
      ? influencers.find((i) => i.id === activeInfluencerId)
      : undefined;

  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const [creatorType, setCreatorType] = useState<CreatorType>('videographer');
  const [title, setTitle] = useState('Videographer to shoot + edit 3 reels at a new café in Dubai');
  const [deliverables, setDeliverables] = useState('Shoot + edit 3 reels');
  const [qty, setQty] = useState(3);
  const [style, setStyle] = useState('Food & Dining');
  const [location, setLocation] = useState('Dubai');
  const [shootDate, setShootDate] = useState('Thursday');
  const [usage, setUsage] = useState<UsageRights>('organic');
  const [budgetMin, setBudgetMin] = useState('2500');
  const [budgetMax, setBudgetMax] = useState('3500');
  const [description, setDescription] = useState(
    'Shooting 3 vertical reels at a new specialty café in Dubai this Thursday. Warm natural light, latte pours, dessert close-ups, and clean bilingual captions.'
  );
  const [writingBrief, setWritingBrief] = useState(false);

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
              Pick the production talent type for your brief.
            </Text>
            <View style={styles.gridCards}>
              {TYPES.map((t) => {
                const active = creatorType === t;
                return (
                  <FilterChip
                    key={t}
                    label={CREATOR_TYPE_LABELS[t]}
                    active={active}
                    onPress={() => setCreatorType(t)}
                  />
                );
              })}
            </View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={TYPE.displayXl}>What are the deliverables?</Text>
            <AppTextInput
              label="Brief title"
              value={title}
              onChangeText={setTitle}
              containerStyle={{ marginTop: 22 }}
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
    marginTop: 24,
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
