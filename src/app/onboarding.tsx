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
import { router } from 'expo-router';
import { ArrowLeft, Briefcase, Camera, CheckCircle2, ShieldCheck } from 'lucide-react-native';
import { COLORS, FONTS, RADIUS } from '@/theme/tokens';
import { Card, FilterChip, PrimaryButton } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { Role } from '@/types/models';

const NICHES = [
  'Food & Dining',
  'Fashion',
  'Beauty',
  'Fitness & Wellness',
  'Travel & Hospitality',
  'Tech & Gaming',
  'Lifestyle & Family',
  'Luxury',
];

export default function OnboardingScreen() {
  const [step, setStep] = useState<'role' | 'setup'>('role');
  const [pickedRole, setPickedRole] = useState<Role>('creator');

  // Creator setup fields
  const [selectedNiches, setSelectedNiches] = useState<string[]>(['Food & Dining']);
  const [handle, setHandle] = useState('@fatima.cafes');
  const [followers, setFollowers] = useState('18700');
  const [startingPrice, setStartingPrice] = useState('1700');
  const [permitNumber, setPermitNumber] = useState('AP-2026-100866');

  // Brand setup fields
  const [companyName, setCompanyName] = useState('Qahwa & Co.');
  const [industry, setIndustry] = useState('Food & Dining');
  const [city, setCity] = useState('Dubai');

  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const toggleNiche = (n: string) => {
    setSelectedNiches((prev) =>
      prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]
    );
  };

  const finish = () => {
    if (pickedRole === 'creator') {
      completeOnboarding('creator', {
        niches: selectedNiches.length ? selectedNiches : ['Food & Dining'],
        handle: handle.startsWith('@') ? handle : `@${handle}`,
        followers: parseInt(followers, 10) || 18700,
        starting_price_aed: parseInt(startingPrice, 10) || 1700,
        permit_number: permitNumber.trim() || null,
      });
    } else {
      completeOnboarding('brand', {
        company_name: companyName.trim() || 'Qahwa & Co.',
        industry,
        city,
      });
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable
          onPress={() => (step === 'setup' ? setStep('role') : router.back())}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>

        {step === 'role' ? (
          <>
            <Text style={styles.title}>Choose your account type</Text>
            <Text style={styles.subtitle}>
              You can switch between Brand & Creator anytime in demo mode.
            </Text>

            <View style={{ gap: 14, marginTop: 22 }}>
              <Pressable
                onPress={() => setPickedRole('creator')}
                style={[styles.roleCard, pickedRole === 'creator' && styles.roleCardActive]}
              >
                <View style={[styles.roleIcon, { backgroundColor: COLORS.coralSoft }]}>
                  <Camera size={24} color={COLORS.coral} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>Creator</Text>
                  <Text style={styles.roleDesc}>
                    Influencer, UGC creator, photographer, or videographer getting paid via escrow.
                  </Text>
                </View>
                {pickedRole === 'creator' ? (
                  <CheckCircle2 size={22} color={COLORS.coral} />
                ) : (
                  <View style={styles.radioEmpty} />
                )}
              </Pressable>

              <Pressable
                onPress={() => setPickedRole('brand')}
                style={[styles.roleCard, pickedRole === 'brand' && styles.roleCardActive]}
              >
                <View style={[styles.roleIcon, { backgroundColor: COLORS.greenSoft }]}>
                  <Briefcase size={24} color={COLORS.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>Brand or Agency</Text>
                  <Text style={styles.roleDesc}>
                    Discover verified UAE/GCC creators, post briefs, negotiate, and fund escrow safely.
                  </Text>
                </View>
                {pickedRole === 'brand' ? (
                  <CheckCircle2 size={22} color={COLORS.coral} />
                ) : (
                  <View style={styles.radioEmpty} />
                )}
              </Pressable>
            </View>

            <View style={{ marginTop: 28 }}>
              <PrimaryButton label="Continue" variant="ink" onPress={() => setStep('setup')} />
            </View>
          </>
        ) : pickedRole === 'creator' ? (
          <>
            <Text style={styles.title}>Creator setup</Text>
            <Text style={styles.subtitle}>Tell brands your niche, stats, and UAE permit.</Text>

            <Card style={{ gap: 14, marginTop: 18 }}>
              <Text style={styles.label}>Your niches</Text>
              <View style={styles.chipsWrap}>
                {NICHES.map((n) => (
                  <FilterChip
                    key={n}
                    label={n}
                    active={selectedNiches.includes(n)}
                    onPress={() => toggleNiche(n)}
                  />
                ))}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Primary TikTok / Instagram handle</Text>
                <TextInput value={handle} onChangeText={setHandle} style={styles.input} />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Followers</Text>
                  <TextInput
                    value={followers}
                    onChangeText={setFollowers}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
                <View style={[styles.field, { flex: 1 }]}>
                  <Text style={styles.label}>Starting rate (AED)</Text>
                  <TextInput
                    value={startingPrice}
                    onChangeText={setStartingPrice}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={15} color={COLORS.green} />
                  <Text style={styles.label}>UAE Advertiser Permit # (optional)</Text>
                </View>
                <TextInput
                  value={permitNumber}
                  onChangeText={setPermitNumber}
                  placeholder="AP-2026-XXXXXX"
                  style={styles.input}
                />
              </View>
            </Card>

            <View style={{ marginTop: 22 }}>
              <PrimaryButton label="Launch Creator workspace" variant="coral" onPress={finish} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.title}>Brand setup</Text>
            <Text style={styles.subtitle}>Set up your company profile to post campaigns.</Text>

            <Card style={{ gap: 14, marginTop: 18 }}>
              <View style={styles.field}>
                <Text style={styles.label}>Company name</Text>
                <TextInput value={companyName} onChangeText={setCompanyName} style={styles.input} />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Industry</Text>
                <View style={styles.chipsWrap}>
                  {NICHES.slice(0, 6).map((n) => (
                    <FilterChip
                      key={n}
                      label={n}
                      active={industry === n}
                      onPress={() => setIndustry(n)}
                    />
                  ))}
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>City</Text>
                <TextInput value={city} onChangeText={setCity} style={styles.input} />
              </View>
            </Card>

            <View style={{ marginTop: 22 }}>
              <PrimaryButton label="Launch Brand workspace" variant="coral" onPress={finish} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  container: { padding: 20, paddingBottom: 40 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 16,
  },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.muted, marginTop: 6 },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.line,
  },
  roleCardActive: {
    borderColor: COLORS.coral,
    backgroundColor: '#FFFDFC',
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: { fontFamily: FONTS.bold, fontSize: 17, color: COLORS.ink },
  roleDesc: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted, marginTop: 3, lineHeight: 18 },
  radioEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D4CFC5',
  },
  field: { gap: 6 },
  label: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  input: {
    height: 46,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.ink,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
