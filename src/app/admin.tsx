import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, LogOut, RotateCcw } from 'lucide-react-native';
import { COLORS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { Button, Hairline, IconButtonCircle } from '@/components/ui';

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const influencers = useAppStore((s) => s.influencers);
  const creators = useAppStore((s) => s.creators);
  const toggleInfluencerPermitVerified = useAppStore((s) => s.toggleInfluencerPermitVerified);
  const toggleCreatorIdVerified = useAppStore((s) => s.toggleCreatorIdVerified);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const signOut = useAppStore((s) => s.signOut);
  const showToast = useAppStore((s) => s.showToast);

  return (
    <View style={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}>
      <View style={styles.header}>
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />
        <Text style={TYPE.displaySm}>Admin & Demo Controls</Text>
      </View>
      <Hairline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, paddingBottom: 112 }}
      >
        <View style={{ gap: 10 }}>
          <Button
            testID="settings-logout-btn"
            label="Log out"
            variant="primary"
            onPress={() => {
              signOut();
              showToast('Logged out', 'Pick a role or sign in again', 'info');
              router.replace('/welcome');
            }}
            icon={<LogOut size={16} color={COLORS.onPrimary} />}
          />
          <Button
            label="Reset demo data"
            variant="secondary"
            onPress={resetDemoData}
            icon={<RotateCcw size={16} color={COLORS.ink} />}
          />
        </View>

        <Text style={[TYPE.titleMd, { marginTop: 28, marginBottom: 12 }]}>
          Influencer UAE Advertiser Permits
        </Text>
        {influencers.slice(0, 8).map((inf) => (
          <View key={inf.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={TYPE.caption}>{inf.name}</Text>
              <Text style={TYPE.captionSm}>
                {inf.handle} · {inf.permit_number || 'No permit'}
              </Text>
            </View>
            <Switch
              value={inf.permit_verified}
              onValueChange={() => toggleInfluencerPermitVerified(inf.id)}
              trackColor={{ false: COLORS.hairline, true: COLORS.ink }}
            />
          </View>
        ))}

        <Text style={[TYPE.titleMd, { marginTop: 28, marginBottom: 12 }]}>
          Creator ID Verification
        </Text>
        {creators.slice(0, 8).map((c) => (
          <View key={c.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={TYPE.caption}>{c.name}</Text>
              <Text style={TYPE.captionSm}>
                {c.handle} · {c.creator_type}
              </Text>
            </View>
            <Switch
              value={c.id_verified}
              onValueChange={() => toggleCreatorIdVerified(c.id)}
              trackColor={{ false: COLORS.hairline, true: COLORS.ink }}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairlineSoft,
  },
});
