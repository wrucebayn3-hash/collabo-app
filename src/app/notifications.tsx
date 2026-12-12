import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell, CheckCheck } from 'lucide-react-native';
import { COLORS, FONTS } from '@/theme/tokens';
import { BadgePill, Card } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export default function NotificationsScreen() {
  const role = useAppStore((s) => s.role);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const uid = role === 'brand' ? activeBrandId : activeCreatorId;
  const mine = notifications.filter((n) => n.user_id === uid);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Notifications</Text>
        <Pressable onPress={markAllNotificationsRead} style={styles.readBtn}>
          <CheckCheck size={16} color={COLORS.coral} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {mine.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 8 }}>
            <Bell size={26} color={COLORS.muted} />
            <Text style={styles.title}>All caught up</Text>
            <Text style={styles.body}>Offers, escrow updates, and reviews appear here.</Text>
          </Card>
        ) : (
          mine.map((n) => (
            <Card
              key={n.id}
              onPress={() => {
                if (n.deal_id) router.push(`/deal/${n.deal_id}`);
                else if (n.conversation_id) router.push(`/chat/${n.conversation_id}`);
              }}
              style={{
                gap: 5,
                borderColor: n.read ? COLORS.line : COLORS.coral,
              }}
            >
              <View style={styles.rowBetween}>
                <Text style={styles.title}>{n.title}</Text>
                {!n.read ? <BadgePill tone="coral" label="New" /> : null}
              </View>
              <Text style={styles.body}>{n.body}</Text>
            </Card>
          ))
        )}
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
  readBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.coralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  scroll: { padding: 18, paddingBottom: 90, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontFamily: FONTS.bold, fontSize: 14.5, color: COLORS.ink, flex: 1 },
  body: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.muted, lineHeight: 19 },
});
