import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, RotateCcw, ShieldCheck } from 'lucide-react-native';
import { COLORS, FONTS } from '@/theme/tokens';
import { Avatar, BadgePill, Card, PrimaryButton } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export default function AdminScreen() {
  const creators = useAppStore((s) => s.creators);
  const togglePermitVerified = useAppStore((s) => s.togglePermitVerified);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Admin · Permits & Demo</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: 10, backgroundColor: COLORS.inkSoft }}>
          <Text style={styles.sectionTitle}>Demo controls</Text>
          <Text style={styles.sub}>
            Reset all jobs, offers, deals, messages, and reviews back to the clean seed state.
          </Text>
          <PrimaryButton
            label="Reset demo data"
            variant="coral"
            icon={<RotateCcw size={16} color={COLORS.white} />}
            onPress={() => {
              resetDemoData();
              router.replace('/(tabs)');
            }}
          />
        </Card>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <ShieldCheck size={16} color={COLORS.green} />
          <Text style={styles.sectionTitle}>UAE Advertiser Permit verification</Text>
        </View>

        {creators.map((c) => (
          <Card key={c.id} style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <Avatar uri={c.avatar} size={38} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{c.name}</Text>
                <Text style={styles.sub}>
                  {c.handle} · {c.permit_number || 'No permit on file'}
                </Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Switch
                value={c.permit_verified}
                onValueChange={() => togglePermitVerified(c.id)}
                trackColor={{ false: '#D8D3CA', true: COLORS.green }}
              />
              <BadgePill
                tone={c.permit_verified ? 'green' : c.permit_number ? 'amber' : 'neutral'}
                label={c.permit_verified ? 'Verified' : c.permit_number ? 'Pending' : 'None'}
              />
            </View>
          </Card>
        ))}
      </ScrollView>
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
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  topTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  scroll: { padding: 18, paddingBottom: 100, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  name: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.ink },
  sub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.muted },
});
