import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { COLORS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import {
  EmptyState,
  Hairline,
  IconButtonCircle,
  SpringPressable,
} from '@/components/ui';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  useEffect(() => {
    markAllNotificationsRead();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}>
      <View style={styles.header}>
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />
        <Text style={TYPE.displaySm}>Notifications</Text>
      </View>
      <Hairline />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
        {notifications.length === 0 ? (
          <EmptyState
            icon={<Bell size={24} color={COLORS.ink} />}
            title="All caught up"
            subtitle="Offers, escrow updates, and deliveries will appear here."
          />
        ) : (
          notifications.map((n) => (
            <View key={n.id}>
              <SpringPressable
                onPress={() => {
                  if (n.deal_id) router.push(`/deal/${n.deal_id}`);
                  else if (n.conversation_id) router.push(`/chat/${n.conversation_id}`);
                }}
                style={styles.row}
              >
                <Text style={TYPE.titleMd}>{n.title}</Text>
                <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 3 }]}>{n.body}</Text>
              </SpringPressable>
              <Hairline style={{ marginLeft: 24 }} />
            </View>
          ))
        )}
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
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
});
