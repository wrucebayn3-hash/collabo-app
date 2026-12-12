import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS, FONTS, formatAED } from '@/theme/tokens';
import {
  Avatar,
  Card,
  DisclaimerFooter,
  EscrowChip,
  FilterChip,
} from '@/components/ui';
import { useAppStore } from '@/store/useAppStore';

export default function DealsListScreen() {
  const role = useAppStore((s) => s.role);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const brands = useAppStore((s) => s.brands);

  const [filter, setFilter] = useState<'all' | 'active' | 'paid'>('all');

  const myDeals = deals.filter((d) => {
    const mine = role === 'brand' ? d.brand_id === activeBrandId : d.creator_id === activeCreatorId;
    if (!mine) return false;
    if (filter === 'active') return d.status !== 'paid' && d.status !== 'cancelled';
    if (filter === 'paid') return d.status === 'paid';
    return true;
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Deals</Text>
        <Text style={styles.subtitle}>Track escrow, deliverables, approvals, and payouts.</Text>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <FilterChip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
          <FilterChip label="Active" active={filter === 'active'} onPress={() => setFilter('active')} />
          <FilterChip label="Paid" active={filter === 'paid'} onPress={() => setFilter('paid')} />
        </View>

        {myDeals.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 6 }}>
            <Text style={styles.emptyTitle}>No deals here yet</Text>
            <Text style={styles.emptyDesc}>
              Once an offer is accepted in chat, the deal and escrow timeline appear here.
            </Text>
          </Card>
        ) : (
          myDeals.map((deal) => {
            const creator = creators.find((c) => c.id === deal.creator_id);
            const brand = brands.find((b) => b.id === deal.brand_id);
            const peerName = role === 'brand' ? creator?.name || 'Creator' : brand?.company_name || 'Brand';
            const peerAvatar = role === 'brand' ? creator?.avatar || '' : brand?.logo_url || '';

            return (
              <Card
                key={deal.id}
                onPress={() => router.push(`/deal/${deal.id}`)}
                style={{ gap: 10 }}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                    <Avatar uri={peerAvatar} size={42} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{peerName}</Text>
                      <Text style={styles.sub}>{deal.deliverables}</Text>
                    </View>
                  </View>
                  <Text style={styles.money}>{formatAED(deal.amount_aed)}</Text>
                </View>

                <View style={styles.rowBetween}>
                  <EscrowChip state={deal.escrow_state} />
                  <Text style={styles.status}>{deal.status.replace('_', ' ')}</Text>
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
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.muted },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  sub: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.muted },
  money: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink, fontVariant: ['tabular-nums'] },
  status: { fontFamily: FONTS.semibold, fontSize: 12.5, color: COLORS.muted, textTransform: 'capitalize' },
  emptyTitle: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.ink },
  emptyDesc: { fontFamily: FONTS.regular, fontSize: 13.5, color: COLORS.muted, textAlign: 'center' },
});
