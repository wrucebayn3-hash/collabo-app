import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS, FONTS, formatAED } from '@/theme/tokens';
import { Avatar, BadgePill, Card, DisclaimerFooter } from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export default function InboxScreen() {
  const role = useAppStore((s) => s.role);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const offers = useAppStore((s) => s.offers);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const brands = useAppStore((s) => s.brands);

  const myConvs = conversations
    .filter((c) => (role === 'brand' ? c.brand_id === activeBrandId : c.creator_id === activeCreatorId))
    .sort((a, b) => (b.updated_at > a.updated_at ? 1 : -1));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Inbox</Text>
        <Text style={styles.subtitle}>Negotiate offers, counters, and deal terms in one thread.</Text>

        {myConvs.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 6 }}>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptyDesc}>
              {role === 'brand'
                ? 'Open a creator profile from Discover or AI Matches and tap "Send offer".'
                : 'When a brand sends you an offer or message, it will appear here.'}
            </Text>
          </Card>
        ) : (
          myConvs.map((conv) => {
            const creator = creators.find((c) => c.id === conv.creator_id);
            const brand = brands.find((b) => b.id === conv.brand_id);
            const convMsgs = messages.filter((m) => m.conversation_id === conv.id);
            const lastMsg = convMsgs[convMsgs.length - 1];
            const pendingOffer = offers.find(
              (o) => o.conversation_id === conv.id && o.status === 'pending'
            );
            const deal = deals.find(
              (d) => d.brand_id === conv.brand_id && d.creator_id === conv.creator_id
            );

            const peerName = role === 'brand' ? creator?.name || 'Creator' : brand?.company_name || 'Brand';
            const peerAvatar = role === 'brand' ? creator?.avatar || '' : brand?.logo_url || '';

            return (
              <Card
                key={conv.id}
                onPress={() => router.push(`/chat/${conv.id}`)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
              >
                <Avatar uri={peerAvatar} size={48} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.name}>{peerName}</Text>
                    {pendingOffer ? (
                      <BadgePill tone="coral" label={`Offer ${formatAED(pendingOffer.price)}`} />
                    ) : deal ? (
                      <BadgePill tone="green" label={deal.status.replace('_', ' ')} />
                    ) : null}
                  </View>
                  <Text style={styles.preview} numberOfLines={2}>
                    {lastMsg?.body || 'Start the conversation…'}
                  </Text>
                </View>
              </Card>
            );
          })
        )}

        <DisclaimerFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  scroll: { padding: 18, paddingBottom: 110, gap: 12 },
  title: { fontFamily: FONTS.bold, fontSize: 28, color: COLORS.ink, letterSpacing: -0.5 },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.muted, marginBottom: 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  preview: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.muted, lineHeight: 18 },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.muted, textAlign: 'center' },
});
