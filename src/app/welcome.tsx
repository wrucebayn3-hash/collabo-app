import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRight, Check } from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { Button, SpringPressable } from '@/components/ui';
import { ROLE_PHOTOS, WELCOME_HERO_PHOTO } from '@/lib/seedLoader';
import { hapticSelection } from '@/lib/haptics';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const [selected, setSelected] = useState<'influencer' | 'creator'>('influencer');

  const handleContinue = () => {
    enterDemoMode(selected);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(28, insets.bottom + 16) }}
      >
        {/* Full-bleed editorial photography hero */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: WELCOME_HERO_PHOTO }}
            placeholder={{ blurhash: IMAGE_BLURHASH }}
            transition={300}
            contentFit="cover"
            style={styles.heroPhoto}
          />
          <View style={styles.heroScrim} />
          <View style={[styles.heroTop, { paddingTop: Math.max(18, insets.top + 10) }]}>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>Collabo</Text>
            </View>
            <Pressable
              onPress={() => router.push('/auth')}
              style={styles.signInPill}
            >
              <Text style={styles.signInText}>Sign in</Text>
            </Pressable>
          </View>

          <View style={styles.heroBottom}>
            <Text style={styles.heroTitle}>
              Find trusted creators to make your content.
            </Text>
            <Text style={styles.heroSubtitle}>
              Photographers, videographers & editors. Agree a deal, pay safely through escrow.
            </Text>
          </View>
        </View>

        {/* Role picker: 2 big bordered 14px cards */}
        <View style={styles.body}>
          <Text style={[TYPE.caption, { color: COLORS.muted, marginBottom: 12 }]}>
            Choose how you want to explore
          </Text>

          <View style={styles.roleList}>
            <SpringPressable
              testID="welcome-influencer-card"
              onPress={() => {
                hapticSelection();
                setSelected('influencer');
              }}
              style={[
                styles.roleCard,
                selected === 'influencer' && styles.roleCardSelected,
              ]}
            >
              <Image
                source={{ uri: ROLE_PHOTOS.influencer }}
                placeholder={{ blurhash: IMAGE_BLURHASH }}
                contentFit="cover"
                style={styles.rolePhoto}
              />
              <View style={{ flex: 1 }}>
                <Text style={TYPE.titleMd}>I'm an influencer</Text>
                <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 3 }]}>
                  Verified creators, clear prices, protected payments. No more DM chaos.
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  selected === 'influencer' && styles.radioSelected,
                ]}
              >
                {selected === 'influencer' ? (
                  <Check size={13} color={COLORS.canvas} strokeWidth={3} />
                ) : null}
              </View>
            </SpringPressable>

            <SpringPressable
              testID="welcome-creator-card"
              onPress={() => {
                hapticSelection();
                setSelected('creator');
              }}
              style={[
                styles.roleCard,
                selected === 'creator' && styles.roleCardSelected,
              ]}
            >
              <Image
                source={{ uri: ROLE_PHOTOS.creator }}
                placeholder={{ blurhash: IMAGE_BLURHASH }}
                contentFit="cover"
                style={styles.rolePhoto}
              />
              <View style={{ flex: 1 }}>
                <Text style={TYPE.titleMd}>I'm a creator</Text>
                <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 3 }]}>
                  Get paid for every shoot. The money is held before you press record.
                </Text>
              </View>
              <View
                style={[
                  styles.radio,
                  selected === 'creator' && styles.radioSelected,
                ]}
              >
                {selected === 'creator' ? (
                  <Check size={13} color={COLORS.canvas} strokeWidth={3} />
                ) : null}
              </View>
            </SpringPressable>
          </View>

          <Button
            testID={selected === 'influencer' ? 'welcome-influencer-cta' : 'welcome-creator-cta'}
            label={
              selected === 'influencer'
                ? 'Continue as @layla.eats.dxb'
                : 'Continue as @yara.films'
            }
            variant="primary"
            onPress={handleContinue}
            icon={<ArrowRight size={17} color={COLORS.onPrimary} />}
            style={{ marginTop: 20 }}
          />

          <Pressable
            testID="welcome-brand-cta"
            onPress={() => {
              enterDemoMode('brand');
              router.replace('/(tabs)');
            }}
            style={styles.brandLinkWrap}
          >
            <Text style={styles.brandLink}>
              Hiring for a business? <Text style={styles.brandLinkUnderline}>Join as a brand</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  heroWrap: {
    width: '100%',
    height: 370,
    position: 'relative',
    backgroundColor: COLORS.ink,
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(16, 16, 18, 0.42)',
  },
  heroTop: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandMark: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  brandMarkText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.ink,
    letterSpacing: -0.3,
  },
  signInPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  signInText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.canvas,
  },
  heroBottom: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
  },
  heroTitle: {
    ...TYPE.displayXl,
    color: COLORS.canvas,
  },
  heroSubtitle: {
    ...TYPE.bodySm,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 8,
    lineHeight: 20,
  },
  body: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  roleList: {
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  roleCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 13,
  },
  rolePhoto: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  brandLinkWrap: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  brandLink: {
    ...TYPE.bodySm,
    color: COLORS.muted,
  },
  brandLinkUnderline: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    textDecorationLine: 'underline',
  },
});
