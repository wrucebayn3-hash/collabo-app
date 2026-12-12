import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Mail, Sparkles } from 'lucide-react-native';
import { COLORS, FONTS, RADIUS } from '@/theme/tokens';
import { Card, PrimaryButton } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';
import { isSupabaseConfigured } from '@/lib/integrations';

export default function AuthScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('hello@qahwa.example');
  const [password, setPassword] = useState('••••••••');
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);

  const handleContinue = (role: 'brand' | 'creator' = 'brand') => {
    enterDemoMode(role);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>

        <Text style={styles.title}>{t('auth.title')}</Text>
        <Text style={styles.subtitle}>{t('auth.subtitle')}</Text>

        <Card style={{ gap: 12, marginTop: 20 }}>
          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.email')}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@company.ae"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.password')}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />
          </View>

          <PrimaryButton
            label={t('auth.continueEmail')}
            variant="ink"
            icon={<Mail size={16} color={COLORS.white} />}
            onPress={() => handleContinue('brand')}
          />

          <PrimaryButton
            label={t('auth.continueGoogle')}
            variant="outline"
            onPress={() => handleContinue('brand')}
          />

          {!isSupabaseConfigured ? (
            <Text style={styles.envHint}>
              Running in local Demo Mode (no Supabase env keys configured).
            </Text>
          ) : null}
        </Card>

        <View style={styles.demoCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <Sparkles size={15} color={COLORS.coral} />
            <Text style={styles.demoTitle}>Instant Demo Accounts</Text>
          </View>
          <Text style={styles.demoSub}>{t('auth.demoHint')}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="Qahwa & Co."
                variant="coral"
                onPress={() => handleContinue('brand')}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="@fatima.cafes"
                variant="ink"
                onPress={() => handleContinue('creator')}
              />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  container: { flex: 1, padding: 20 },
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
  field: { gap: 6 },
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
  envHint: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  demoCard: {
    marginTop: 18,
    backgroundColor: COLORS.coralSoft,
    borderRadius: RADIUS.card,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFD5CC',
  },
  demoTitle: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.ink },
  demoSub: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted, lineHeight: 18 },
});
