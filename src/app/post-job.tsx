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
import { ArrowLeft, Sparkles, X } from 'lucide-react-native';
import { COLORS, FONTS, formatAED, RADIUS } from '@/theme/tokens';
import { Card, FilterChip, PrimaryButton } from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';
import { useAppStore } from '@/store/useAppStore';
import { suggestPrice } from '@/lib/pricing';
import { aiWriteBrief } from '@/lib/integrations';
import { DeliverableType } from '@/types/models';
import { hapticSuccess } from '@/lib/haptics';

const DELIVERABLE_OPTIONS: { label: string; type: DeliverableType }[] = [
  { label: '3 × TikTok', type: 'tiktok' },
  { label: '1 × Story set', type: 'story' },
  { label: '2 × Instagram Reels', type: 'reel' },
  { label: '4 × UGC videos', type: 'ugc_video' },
  { label: '1 × YouTube video', type: 'video' },
  { label: '15 × Edited photos', type: 'photo_set' },
];

const NICHES = [
  'Food & Dining',
  'Beauty',
  'Fashion',
  'Fitness & Wellness',
  'Travel & Hospitality',
  'Tech & Gaming',
  'Automotive',
  'Luxury',
];
const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah', 'Remote (UAE)'];
const LANGUAGES = [
  { key: 'ar/en', label: 'Arabic & English' },
  { key: 'ar', label: 'Arabic only' },
  { key: 'en', label: 'English only' },
  { key: 'any', label: 'Any language' },
];

const TOTAL_STEPS = 6;

export default function PostJobModal() {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('3 TikToks for our café launch in Dubai');
  const [description, setDescription] = useState('');
  const [selectedDelivs, setSelectedDelivs] = useState<string[]>(['3 × TikTok', '1 × Story set']);
  const [niche, setNiche] = useState('Food & Dining');
  const [location, setLocation] = useState('Dubai');
  const [language, setLanguage] = useState('ar/en');
  const [budgetMin, setBudgetMin] = useState('3000');
  const [budgetMax, setBudgetMax] = useState('6000');
  const [deadlineDays, setDeadlineDays] = useState(14);
  const [writingBrief, setWritingBrief] = useState(false);

  const postJob = useAppStore((s) => s.postJob);
  const creators = useAppStore((s) => s.creators);
  const brands = useAppStore((s) => s.brands);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const brand = brands.find((b) => b.id === activeBrandId) || brands[0];

  const deliverablesText = selectedDelivs.join(', ') || '3 × TikTok';

  // Live typical estimate & matching creator count
  const { typLo, typHi, matchCount } = useMemo(() => {
    const primaryType: DeliverableType = selectedDelivs.some((d) => d.includes('TikTok'))
      ? 'tiktok'
      : selectedDelivs.some((d) => d.includes('YouTube'))
      ? 'video'
      : selectedDelivs.some((d) => d.includes('Reel'))
      ? 'reel'
      : selectedDelivs.some((d) => d.includes('UGC'))
      ? 'ugc_video'
      : 'post';
    const qty = selectedDelivs.some((d) => d.startsWith('3'))
      ? 3
      : selectedDelivs.some((d) => d.startsWith('4'))
      ? 4
      : selectedDelivs.some((d) => d.startsWith('2'))
      ? 2
      : 1;
    const plat = primaryType === 'tiktok' ? 'tiktok' : primaryType === 'video' ? 'youtube' : 'instagram';
    const [lo, hi] = suggestPrice(plat, 18700, 5.6, niche, primaryType, qty);
    const matching = creators.filter(
      (c) =>
        c.niches.includes(niche) ||
        c.location.city.toLowerCase() === location.toLowerCase()
    ).length;
    return { typLo: lo, typHi: hi, matchCount: Math.max(3, matching) };
  }, [selectedDelivs, niche, location, creators]);

  const toggleDeliv = (label: string) => {
    setSelectedDelivs((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleWriteBrief = async () => {
    setWritingBrief(true);
    const brief = await aiWriteBrief({
      title,
      niche,
      deliverables: deliverablesText,
      location,
      language,
      brandName: brand.company_name,
    });
    setDescription(brief);
    setWritingBrief(false);
  };

  const handlePublish = () => {
    const min = parseInt(budgetMin, 10) || 3000;
    const max = parseInt(budgetMax, 10) || 6000;
    const job = postJob({
      title: title.trim() || 'Creator campaign',
      description:
        description.trim() ||
        `${brand.company_name} is looking for verified ${niche} creators in ${location} for ${deliverablesText}.`,
      niche,
      deliverables: deliverablesText,
      budget_min: Math.min(min, max),
      budget_max: Math.max(min, max),
      deadline_days: deadlineDays,
      location,
      language,
    });
    hapticSuccess();
    router.replace(`/applicants/${job.id}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header + Progress bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          style={styles.iconBtn}
        >
          {step > 1 ? <ArrowLeft size={18} color={COLORS.ink} /> : <X size={18} color={COLORS.ink} />}
        </Pressable>
        <Text style={styles.stepLabel}>
          Step {step} of {TOTAL_STEPS}
        </Text>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <X size={18} color={COLORS.ink} />
        </Pressable>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${(step / TOTAL_STEPS) * 100}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {step === 1 ? (
          <View style={{ gap: 16 }}>
            <Text style={styles.heading}>What's your campaign goal?</Text>
            <Text style={styles.sub}>Give creators a clear title and brief.</Text>
            <View style={{ gap: 6 }}>
              <Text style={styles.label}>Campaign title</Text>
              <TextInput
                testID="post-job-title"
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. 3 TikToks for our café launch in Dubai"
                style={styles.input}
              />
            </View>
            <View style={{ gap: 6 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.label}>Brief description</Text>
                <Pressable onPress={handleWriteBrief} style={styles.aiPill}>
                  <Sparkles size={13} color={COLORS.coral} />
                  <Text style={styles.aiPillText}>
                    {writingBrief ? 'Writing…' : 'Help me write this brief'}
                  </Text>
                </Pressable>
              </View>
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={5}
                placeholder="Share key talking points, venue details, or vibe..."
                style={[styles.input, { height: 120, paddingTop: 12, textAlignVertical: 'top' }]}
              />
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={{ gap: 16 }}>
            <Text style={styles.heading}>Select deliverables</Text>
            <Text style={styles.sub}>Choose one or more content formats.</Text>
            <View style={styles.chipsWrap}>
              {DELIVERABLE_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.label}
                  label={opt.label}
                  active={selectedDelivs.includes(opt.label)}
                  onPress={() => toggleDeliv(opt.label)}
                />
              ))}
            </View>
            <Card>
              <Text style={styles.label}>Selected summary</Text>
              <Text style={styles.summaryVal}>{deliverablesText}</Text>
            </Card>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={{ gap: 18 }}>
            <Text style={styles.heading}>Niche, location & language</Text>
            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Niche</Text>
              <View style={styles.chipsWrap}>
                {NICHES.map((n) => (
                  <FilterChip key={n} label={n} active={niche === n} onPress={() => setNiche(n)} />
                ))}
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Location</Text>
              <View style={styles.chipsWrap}>
                {CITIES.map((c) => (
                  <FilterChip key={c} label={c} active={location === c} onPress={() => setLocation(c)} />
                ))}
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Content language</Text>
              <View style={styles.chipsWrap}>
                {LANGUAGES.map((l) => (
                  <FilterChip
                    key={l.key}
                    label={l.label}
                    active={language === l.key}
                    onPress={() => setLanguage(l.key)}
                  />
                ))}
              </View>
            </View>
          </View>
        ) : null}

        {step === 4 ? (
          <View style={{ gap: 16 }}>
            <Text style={styles.heading}>Set your budget (AED)</Text>
            <Text style={styles.sub}>
              Typical: {typLo.toLocaleString('en-US')}–{typHi.toLocaleString('en-US')} AED ·{' '}
              {matchCount} matching creators
            </Text>

            <PriceHistogram
              lo={typLo}
              hi={typHi}
              currentPrice={parseInt(budgetMax, 10) || undefined}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.label}>Min (AED)</Text>
                <TextInput
                  value={budgetMin}
                  onChangeText={setBudgetMin}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.label}>Max (AED)</Text>
                <TextInput
                  value={budgetMax}
                  onChangeText={setBudgetMax}
                  keyboardType="numeric"
                  style={styles.input}
                />
              </View>
            </View>

            {/* Quick boost-style budget presets */}
            <View style={styles.chipsWrap}>
              {[
                { label: 'AED 1.5k–3k', min: '1500', max: '3000' },
                { label: 'AED 3k–6k', min: '3000', max: '6000' },
                { label: 'AED 5k–8k', min: '5000', max: '8000' },
                { label: 'AED 8k–15k', min: '8000', max: '15000' },
              ].map((p) => (
                <FilterChip
                  key={p.label}
                  label={p.label}
                  active={budgetMin === p.min && budgetMax === p.max}
                  onPress={() => {
                    setBudgetMin(p.min);
                    setBudgetMax(p.max);
                  }}
                />
              ))}
            </View>
          </View>
        ) : null}

        {step === 5 ? (
          <View style={{ gap: 16 }}>
            <Text style={styles.heading}>When do you need it?</Text>
            <Text style={styles.sub}>Choose a target delivery window.</Text>
            <View style={styles.chipsWrap}>
              {[7, 10, 14, 21, 30].map((d) => (
                <FilterChip
                  key={d}
                  label={`${d} days`}
                  active={deadlineDays === d}
                  onPress={() => setDeadlineDays(d)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {step === 6 ? (
          <View style={{ gap: 14 }}>
            <Text style={styles.heading}>Review & post</Text>
            <Card style={{ gap: 10 }}>
              <Text style={styles.reviewTitle}>{title}</Text>
              <Text style={styles.sub}>{deliverablesText}</Text>
              <View style={styles.reviewRow}>
                <Text style={styles.label}>Niche</Text>
                <Text style={styles.summaryVal}>{niche}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.label}>Location</Text>
                <Text style={styles.summaryVal}>{location}</Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.label}>Budget</Text>
                <Text style={styles.money}>
                  {formatAED(parseInt(budgetMin, 10) || 3000)}–
                  {(parseInt(budgetMax, 10) || 6000).toLocaleString('en-US')}
                </Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={styles.label}>Deadline</Text>
                <Text style={styles.summaryVal}>{deadlineDays} days</Text>
              </View>
            </Card>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {step < TOTAL_STEPS ? (
          <PrimaryButton
            testID="post-job-next"
            label="Next"
            variant="ink"
            onPress={() => setStep(step + 1)}
          />
        ) : (
          <PrimaryButton
            testID="post-job-publish"
            label="Post campaign & view ✨ matches"
            variant="coral"
            onPress={handlePublish}
          />
        )}
      </View>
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
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  stepLabel: { fontFamily: FONTS.semibold, fontSize: 13.5, color: COLORS.muted },
  progressTrack: { height: 4, backgroundColor: COLORS.line },
  progressFill: { height: '100%', backgroundColor: COLORS.coral },
  scroll: { padding: 20, paddingBottom: 120 },
  heading: { fontFamily: FONTS.bold, fontSize: 26, color: COLORS.ink, letterSpacing: -0.4 },
  sub: { fontFamily: FONTS.regular, fontSize: 14.5, color: COLORS.muted, lineHeight: 20 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  input: {
    height: 48,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.ink,
  },
  aiPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.coralSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  aiPillText: { fontFamily: FONTS.semibold, fontSize: 12, color: COLORS.coral },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  summaryVal: { fontFamily: FONTS.semibold, fontSize: 14, color: COLORS.ink, marginTop: 2 },
  reviewTitle: { fontFamily: FONTS.bold, fontSize: 18, color: COLORS.ink },
  reviewRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  money: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  footer: {
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderColor: COLORS.line,
  },
});
