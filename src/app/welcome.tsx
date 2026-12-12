import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Sparkles, Wallet, Globe } from 'lucide-react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/theme/tokens';
import { PrimaryButton } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { setAppLanguage } from '@/i18n';

const SLIDES = [
  {
    key: 'creator',
    badge: 'FOR CREATORS',
    icon: Wallet,
    accent: COLORS.coral,
    soft: COLORS.coralSoft,
    titleKey: 'welcome.slide1Title',
    bodyKey: 'welcome.slide1Body',
    stat: 'AED 0 chased invoices · 3-day auto-release',
  },
  {
    key: 'brand',
    badge: 'FOR BRANDS',
    icon: ShieldCheck,
    accent: COLORS.green,
    soft: COLORS.greenSoft,
    titleKey: 'welcome.slide2Title',
    bodyKey: 'welcome.slide2Body',
    stat: 'Benchmark-verified ER · UAE Advertiser Permit ready',
  },
  {
    key: 'escrow',
    badge: 'ALL IN ONE PLACE',
    icon: Sparkles,
    accent: COLORS.amber,
    soft: COLORS.amberSoft,
    titleKey: 'welcome.slide3Title',
    bodyKey: 'welcome.slide3Body',
    stat: 'AI price bands · Auto-contract · Safe AED escrow',
  },
];

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const [slideIdx, setSlideIdx] = useState(0);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);

  const slide = SLIDES[slideIdx];
  const Icon = slide.icon;

  const toggleLang = () => {
    const next = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    setAppLanguage(next);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brandMark}>
            <View style={styles.logoDot} />
            <Text style={styles.logoText}>{t('appName')}</Text>
            <View style={styles.uaeTag}>
              <Text style={styles.uaeTagText}>UAE</Text>
            </View>
          </View>
          <Pressable onPress={toggleLang} style={styles.langBtn}>
            <Globe size={14} color={COLORS.ink} />
            <Text style={styles.langText}>{language === 'en' ? 'العربية' : 'EN'}</Text>
          </Pressable>
        </View>

        {/* Hero Carousel Card */}
        <View style={styles.heroWrap}>
          <Pressable
            onPress={() => setSlideIdx((slideIdx + 1) % SLIDES.length)}
            style={styles.heroCard}
          >
            <View style={[styles.iconCircle, { backgroundColor: slide.soft }]}>
              <Icon size={34} color={slide.accent} strokeWidth={2.2} />
            </View>
            <Text style={[styles.slideBadge, { color: slide.accent }]}>{slide.badge}</Text>
            <Text style={styles.slideTitle}>{t(slide.titleKey)}</Text>
            <Text style={styles.slideBody}>{t(slide.bodyKey)}</Text>

            <View style={styles.statStrip}>
              <Text style={styles.statText}>{slide.stat}</Text>
            </View>
          </Pressable>

          {/* Dots */}
          <View style={styles.dots}>
            {SLIDES.map((s, idx) => (
              <Pressable
                key={s.key}
                onPress={() => setSlideIdx(idx)}
                style={[styles.dot, idx === slideIdx && styles.dotActive]}
              />
            ))}
          </View>
        </View>

        {/* CTAs */}
        <View style={styles.ctaStack}>
          <PrimaryButton
            testID="welcome-brand-cta"
            label={t('welcome.imBrand')}
            variant="coral"
            onPress={() => {
              enterDemoMode('brand');
              router.replace('/(tabs)');
            }}
          />
          <PrimaryButton
            testID="welcome-creator-cta"
            label={t('welcome.imCreator')}
            variant="ink"
            onPress={() => {
              enterDemoMode('creator');
              router.replace('/(tabs)');
            }}
          />
          <View style={styles.footerLinks}>
            <Pressable onPress={() => router.push('/auth')}>
              <Text style={styles.linkText}>{t('welcome.signIn')} / Email</Text>
            </Pressable>
            <Text style={{ color: COLORS.muted }}>·</Text>
            <Pressable onPress={() => router.push('/onboarding')}>
              <Text style={styles.linkText}>Custom setup</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandMark: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.coral,
  },
  logoText: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  uaeTag: {
    backgroundColor: COLORS.inkSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  uaeTagText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.ink,
  },
  langBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  langText: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  heroWrap: {
    flex: 1,
    justifyContent: 'center',
    gap: 18,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOW,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  slideBadge: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    letterSpacing: 1,
    marginBottom: 8,
  },
  slideTitle: {
    fontFamily: FONTS.bold,
    fontSize: 27,
    lineHeight: 33,
    color: COLORS.ink,
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  slideBody: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    marginBottom: 18,
  },
  statStrip: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  statText: {
    fontFamily: FONTS.semibold,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#DDD8CE',
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.coral,
  },
  ctaStack: {
    gap: 10,
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  linkText: {
    fontFamily: FONTS.semibold,
    fontSize: 13.5,
    color: COLORS.muted,
  },
});
