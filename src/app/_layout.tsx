import React, { useEffect } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import '@/i18n';
import { COLORS } from '@/theme/tokens';
import { FloatingRoleSwitcher, ToastBanner } from '@/components/DemoOverlays';
import { useAppStore } from '@/store/useAppStore';
import { setAppLanguage } from '@/i18n';

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const language = useAppStore((s) => s.language);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  useEffect(() => {
    setAppLanguage(language);
  }, [language]);

  const isWideWeb = Platform.OS === 'web' && width > 520;

  if (!fontsLoaded && Platform.OS !== 'web') {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[styles.outer, isWideWeb && styles.outerWebWide]}>
        <View style={[styles.phoneFrame, isWideWeb && styles.phoneFrameWide]}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.surface },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" />
            <Stack.Screen name="auth" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="post-job" options={{ presentation: 'modal' }} />
            <Stack.Screen name="creator/[id]" />
            <Stack.Screen name="job/[id]" />
            <Stack.Screen name="applicants/[jobId]" />
            <Stack.Screen name="chat/[id]" />
            <Stack.Screen name="deal/[id]" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="admin" />
          </Stack>
          <ToastBanner />
          <FloatingRoleSwitcher />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  outerWebWide: {
    backgroundColor: '#1C1933',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  phoneFrameWide: {
    maxWidth: 412,
    maxHeight: 860,
    borderRadius: 34,
    borderWidth: 6,
    borderColor: '#2D294D',
    ...Platform.select({
      web: {
        boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
      } as any,
      default: {},
    }),
  },
});
