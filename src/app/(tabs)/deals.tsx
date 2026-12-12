import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Handshake } from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { isHirerRole } from '@/types/models';
import {
  DisclaimerFooter,
  EmptyState,
  EscrowChip,
  Hairline,
  SpringPressable,
} from '@/components/ui';

export default function DealsScreen() {
  const insets = useSafeAreaInsets();
  const role = useAppStore((s) => s.role);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const activeUserId = useAppStore((s) => s.getActiveUserId());
  const isHirer = isHirerRole(role);

  const visibleDeals = deals.filter((d) =>
    isHirer ? d.hirer_id === activeUserId : d.creator_id === activeUserId
  );
  const list = visibleDeals.length > 0 ? visibleDeals : deals;

  return (
    <View style={[styles.container, { paddingTop: Math.max(20, insets.top + 12) }]}>
      <View style={styles.header}>
        <Text style={TYPE.displayXl}>Deals</Text>
        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 4 }]}>
          Every payment is protected by Collabo Escrow.
        </Text>
      </View>
      <Hairline />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 24, gap: 16, paddingBottom: 112 }}
      >
        {list.length === 0 ? (
          <EmptyState
            icon={<Handshake size={24} color={COLORS.ink} />}
            title="No deals yet"
            subtitle="Accept an offer in Chat to lock terms and fund escrow."
          />
        ) : (
          list.map((deal) => {
            const creator = creators.find((c) => c.id === deal.creator_id);
            const inf = influencers.find((i) => i.id === deal.hirer_id);
            const br = brands.find((b) => b.id === deal.hirer_id);
            const counterpart = isHirer
              ? `${creator?.name || 'Creator'} (${creator?.handle || ''})`
              : deal.hirer_role === 'brand'
              ? br?.company_name || 'Brand'
              : `${inf?.name || 'Influencer'} (${inf?.handle || ''})`;

            return (
              <SpringPressable
                key={deal.id}
                onPress={() => router.push(`/deal/${deal.id}`)}
                style={styles.dealCard}
              >
                <Image
                  source={{ uri: creator?.portfolio[0]?.media_url }}
                  placeholder={{ blurhash: IMAGE_BLURHASH }}
                  contentFit="cover"
                  style={styles.thumb}
                />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text style={[TYPE.titleMd, { flex: 1 }]} numberOfLines={1}>
                      {deal.title}
                    </Text>
                    <Text style={styles.money}>{formatAED(deal.amount_aed)}</Text>
                  </View>
                  <Text style={[TYPE.captionSm, { marginTop: 2 }]} numberOfLines={1}>
                    {counterpart}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                    <EscrowChip state={deal.escrow_state} />
                    <Text style={TYPE.captionSm}>{deal.status.replace('_', ' ')}</Text>
                  </View>
                </View>
              </SpringPressable>
            );
          })
        )}
        <DisclaimerFooter />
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
  dealCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceSoft,
  },
  money: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
});
