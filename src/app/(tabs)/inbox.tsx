import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessageCircle } from 'lucide-react-native';
import { COLORS, FONTS, TYPE } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { isHirerRole } from '@/types/models';
import {
  Avatar,
  EmptyState,
  Hairline,
  SpringPressable,
} from '@/components/ui';

export default function InboxScreen() {
  const insets = useSafeAreaInsets();
  const role = useAppStore((s) => s.role);
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const activeUserId = useAppStore((s) => s.getActiveUserId());
  const isHirer = isHirerRole(role);

  const myConvs = conversations
    .filter((c) => (isHirer ? c.hirer_id === activeUserId : c.creator_id === activeUserId))
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));

  return (
    <View style={[styles.container, { paddingTop: Math.max(20, insets.top + 12) }]}>
      <View style={styles.header}>
        <Text style={TYPE.displayXl}>Inbox</Text>
      </View>
      <Hairline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 112 }}
      >
        {myConvs.length === 0 ? (
          <EmptyState
            icon={<MessageCircle size={24} color={COLORS.ink} />}
            title="No messages yet"
            subtitle={
              isHirer
                ? 'Open any creator profile to send an offer or start a chat.'
                : 'Apply to a brief or wait for an influencer offer.'
            }
            actionLabel={isHirer ? 'Discover creators' : 'Browse briefs'}
            onAction={() => router.push(isHirer ? '/(tabs)/discover' : '/(tabs)/jobs')}
          />
        ) : (
          myConvs.map((conv) => {
            const convMsgs = messages.filter((m) => m.conversation_id === conv.id);
            const last = convMsgs[convMsgs.length - 1];
            const creator = creators.find((c) => c.id === conv.creator_id);
            const inf = influencers.find((i) => i.id === conv.hirer_id);
            const br = brands.find((b) => b.id === conv.hirer_id);

            const name = isHirer
              ? creator?.name || 'Creator'
              : conv.hirer_role === 'brand'
              ? br?.company_name || 'Brand'
              : inf?.name || 'Influencer';
            const handle = isHirer ? creator?.handle : inf?.handle;
            const avatar = isHirer
              ? creator?.avatar || ''
              : conv.hirer_role === 'brand'
              ? br?.logo_url || ''
              : inf?.avatar || '';

            return (
              <View key={conv.id}>
                <SpringPressable
                  onPress={() => router.push(`/chat/${conv.id}`)}
                  style={styles.row}
                >
                  <Avatar uri={avatar} size={48} />
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowTop}>
                      <Text style={TYPE.titleMd} numberOfLines={1}>
                        {name}
                      </Text>
                      <Text style={TYPE.captionSm}>
                        {handle || ''}
                      </Text>
                    </View>
                    <Text
                      style={[
                        TYPE.bodySm,
                        { color: COLORS.muted, marginTop: 2 },
                        last?.type === 'offer' && { color: COLORS.ink, fontFamily: FONTS.medium },
                      ]}
                      numberOfLines={1}
                    >
                      {last?.body || 'Start negotiating'}
                    </Text>
                  </View>
                </SpringPressable>
                <Hairline style={{ marginLeft: 84 }} />
              </View>
            );
          })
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
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
