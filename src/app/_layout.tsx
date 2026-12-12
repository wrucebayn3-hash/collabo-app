import React, { useEffect } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import '@/i18n';
import { COLORS, ELEVATION } from '@/theme/tokens';
import { FloatingRoleSwitcher, ToastBanner } from '@/components/DemoOverlays';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || Platform.OS === 'web') {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  const isWideWeb = Platform.OS === 'web' && width > 520;
  const isAuthScreen =
    pathname === '/welcome' || pathname === '/auth' || pathname === '/onboarding';
  const hasStickyFooter =
    pathname.startsWith('/creator/') ||
    pathname.startsWith('/job/') ||
    pathname.startsWith('/deal/') ||
    pathname === '/post-job';

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[styles.outer, isWideWeb && styles.outerWide]}>
        <View style={[styles.frame, isWideWeb && styles.phoneFrame]}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.canvas },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="auth" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen
              name="post-job"
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="creator/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="job/[id]" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="applicants/[jobId]" />
            <Stack.Screen name="chat/[id]" />
            <Stack.Screen name="deal/[id]" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="admin" />
          </Stack>
          <ToastBanner />
          {!isAuthScreen ? (
            <FloatingRoleSwitcher bottomOffset={hasStickyFooter ? 92 : 76} />
          ) : null}
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  outerWide: {
    backgroundColor: COLORS.surfaceSoft,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  frame: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.canvas,
    position: 'relative',
  },
  phoneFrame: {
    width: 410,
    maxHeight: 860,
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    ...ELEVATION,
  },
});
