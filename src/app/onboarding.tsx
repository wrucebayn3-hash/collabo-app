import React, { useState } from 'react';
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
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { AppTextInput, Button, FilterChip, IconButtonCircle } from '@/components/ui';
import { CreatorType, Role } from '@/types/models';
import { CREATOR_TYPE_LABELS } from '@/lib/pricing';

const TYPES: CreatorType[] = ['videographer', 'photographer', 'editor', 'ugc', 'designer', 'writer'];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [role, setRole] = useState<Role>('influencer');
  const [creatorType, setCreatorType] = useState<CreatorType>('videographer');
  const [city, setCity] = useState('Dubai');
  const [handle, setHandle] = useState('@layla.eats.dxb');
  const [permit, setPermit] = useState('AP-2026-100237');
  const [gear, setGear] = useState('Sony FX3 · 35mm f/1.4 GM · RS4 Pro');

  const handleFinish = () => {
    if (role === 'creator') {
      completeOnboarding('creator', { creator_type: creatorType, city, gear });
    } else if (role === 'influencer') {
      completeOnboarding('influencer', { handle, permit_number: permit || null });
    } else {
      completeOnboarding('brand', { city });
    }
    router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />

        <Text style={[TYPE.displayXl, { marginTop: 20 }]}>Set up your profile</Text>
        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 6 }]}>
          Tell us who you are so we can tailor matches and pricing.
        </Text>

        <View style={styles.chipRow}>
          <FilterChip label="Influencer" active={role === 'influencer'} onPress={() => setRole('influencer')} />
          <FilterChip label="Creator" active={role === 'creator'} onPress={() => setRole('creator')} />
          <FilterChip label="Brand" active={role === 'brand'} onPress={() => setRole('brand')} />
        </View>

        {role === 'creator' ? (
          <View style={{ marginTop: 20, gap: 16 }}>
            <View>
              <Text style={[TYPE.caption, { marginBottom: 10 }]}>Your craft</Text>
              <View style={styles.chipRow}>
                {TYPES.map((t) => (
                  <FilterChip
                    key={t}
                    label={CREATOR_TYPE_LABELS[t]}
                    active={creatorType === t}
                    onPress={() => setCreatorType(t)}
                  />
                ))}
              </View>
            </View>
            <AppTextInput label="Base city" value={city} onChangeText={setCity} />
            <AppTextInput label="Gear & software" value={gear} onChangeText={setGear} />
          </View>
        ) : role === 'influencer' ? (
          <View style={{ marginTop: 20, gap: 16 }}>
            <AppTextInput label="Primary handle" value={handle} onChangeText={setHandle} />
            <AppTextInput label="City" value={city} onChangeText={setCity} />
            <AppTextInput
              label="UAE Advertiser Permit (optional)"
              value={permit}
              onChangeText={setPermit}
              placeholder="AP-2026-XXXXXX"
            />
          </View>
        ) : (
          <View style={{ marginTop: 20, gap: 16 }}>
            <AppTextInput label="City" value={city} onChangeText={setCity} />
          </View>
        )}

        <Button
          label="Finish setup"
          variant="primary"
          onPress={handleFinish}
          style={{ marginTop: 28 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
});
