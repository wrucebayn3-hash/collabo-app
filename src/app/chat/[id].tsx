import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Handshake, Send } from 'lucide-react-native';
import {
  COLORS,
  FONTS,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';
import { isHirerRole, Offer, UsageRights } from '@/types/models';
import { suggestServicePrice } from '@/lib/pricing';
import { usageRightsLabel } from '@/lib/contract';
import {
  AppTextInput,
  Avatar,
  Badge,
  Button,
  FilterChip,
  Hairline,
  IconButtonCircle,
  SpringPressable,
} from '@/components/ui';
import { PriceHistogram } from '@/components/PriceHistogram';
import { BottomSheet } from '@/components/BottomSheet';
import { hapticLight, hapticSuccess } from '@/lib/haptics';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<any>(null);

  const role = useAppStore((s) => s.role);
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const offers = useAppStore((s) => s.offers);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const influencers = useAppStore((s) => s.influencers);
  const brands = useAppStore((s) => s.brands);
  const briefs = useAppStore((s) => s.briefs);
  const activeUserId = useAppStore((s) => s.getActiveUserId());
  const sendMessage = useAppStore((s) => s.sendMessage);
  const sendOffer = useAppStore((s) => s.sendOffer);
  const acceptOffer = useAppStore((s) => s.acceptOffer);
  const declineOffer = useAppStore((s) => s.declineOffer);

  const isHirer = isHirerRole(role);
  const conv = conversations.find((c) => c.id === id) || conversations[0];
  const creator = creators.find((c) => c.id === conv?.creator_id);
  const inf = influencers.find((i) => i.id === conv?.hirer_id);
  const brand = brands.find((b) => b.id === conv?.hirer_id);
  const brief = briefs.find((b) => b.id === conv?.brief_id) || briefs[0];

  const convMsgs = useMemo(
    () => messages.filter((m) => m.conversation_id === conv?.id),
    [messages, conv?.id]
  );

  const linkedDeal = useMemo(
    () =>
      deals.find(
        (d) => d.hirer_id === conv?.hirer_id && d.creator_id === conv?.creator_id
      ),
    [deals, conv?.hirer_id, conv?.creator_id]
  );

  const [lo, hi] = useMemo(
    () =>
      suggestServicePrice({
        services: brief?.service_keys || ['reel_shoot', 'reel_edit'],
        tier: creator?.tier || 'rising',
        qty: brief?.qty || 3,
        rush: brief?.rush || false,
        usage: brief?.usage || 'organic',
      }),
    [brief, creator?.tier]
  );

  const [draft, setDraft] = useState('');
  const [offerSheetOpen, setOfferSheetOpen] = useState(false);
  const [counterTarget, setCounterTarget] = useState<Offer | null>(null);
  const [offerPrice, setOfferPrice] = useState('3200');
  const [offerDeliv, setOfferDeliv] = useState(
    brief?.deliverables || 'Shoot + edit 3 café reels'
  );
  const [offerDeadline, setOfferDeadline] = useState(brief?.shoot_date || 'This Thursday');
  const [offerUsage, setOfferUsage] = useState<UsageRights>('organic');

  if (!conv) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={TYPE.titleMd}>Conversation not found</Text>
      </View>
    );
  }

  const headerName = isHirer
    ? creator?.name || 'Creator'
    : conv.hirer_role === 'brand'
    ? brand?.company_name || 'Brand'
    : inf?.name || 'Influencer';
  const headerSub = isHirer
    ? `${creator?.handle || ''} · ${creator?.city || ''}`
    : conv.hirer_role === 'brand'
    ? `${brand?.industry || ''}`
    : `${inf?.handle || ''} · ${inf?.verified_stats ? 'Verified stats' : ''}`;
  const headerAvatar = isHirer
    ? creator?.avatar || ''
    : conv.hirer_role === 'brand'
    ? brand?.logo_url || ''
    : inf?.avatar || '';

  const handleSendText = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    hapticLight();
    sendMessage(conv.id, trimmed);
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
  };

  const openCounter = (offer: Offer) => {
    setCounterTarget(offer);
    setOfferPrice(String(offer.price + 400));
    setOfferDeliv(offer.deliverables);
    setOfferDeadline(offer.deadline);
    setOfferUsage(offer.usage_rights);
    setOfferSheetOpen(true);
  };

  const submitOfferOrCounter = () => {
    const num = parseInt(offerPrice.replace(/[^\d]/g, ''), 10) || lo;
    sendOffer({
      conversationId: conv.id,
      price: num,
      deliverables: offerDeliv || 'Shoot + edit 3 reels',
      deadline: offerDeadline || 'This Thursday',
      usage_rights: offerUsage,
      parentOfferId: counterTarget?.id || null,
    });
    setOfferSheetOpen(false);
    setCounterTarget(null);
    setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 100);
  };

  const handleAccept = (offerId: string) => {
    hapticSuccess();
    const deal = acceptOffer(offerId);
    if (deal) {
      router.push(`/deal/${deal.id}`);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(14, insets.top + 8) }]}>
        <IconButtonCircle
          onPress={() => router.back()}
          accessibilityLabel="Back"
          icon={<ArrowLeft size={20} color={COLORS.ink} />}
        />
        <Avatar uri={headerAvatar} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={TYPE.titleMd} numberOfLines={1}>
            {headerName}
          </Text>
          <Text style={TYPE.captionSm} numberOfLines={1}>
            {headerSub}
          </Text>
        </View>
        {linkedDeal ? (
          <Button
            label="View deal"
            variant="secondary"
            onPress={() => router.push(`/deal/${linkedDeal.id}`)}
            style={{ height: 36, minHeight: 36, paddingHorizontal: 12 }}
          />
        ) : (
          <Button
            label="Offer"
            variant="secondary"
            onPress={() => {
              setCounterTarget(null);
              setOfferPrice(String(lo));
              setOfferSheetOpen(true);
            }}
            style={{ height: 36, minHeight: 36, paddingHorizontal: 12 }}
          />
        )}
      </View>
      <Hairline />

      {/* Pinned Deal Summary */}
      {linkedDeal ? (
        <SpringPressable
          onPress={() => router.push(`/deal/${linkedDeal.id}`)}
          style={styles.pinnedDeal}
        >
          <Handshake size={16} color={COLORS.ink} />
          <View style={{ flex: 1 }}>
            <Text style={TYPE.caption} numberOfLines={1}>
              {linkedDeal.title} · {formatAED(linkedDeal.amount_aed)}
            </Text>
            <View style={styles.miniTrack}>
              <View
                style={[
                  styles.miniFill,
                  {
                    width:
                      linkedDeal.status === 'paid'
                        ? '100%'
                        : linkedDeal.status === 'delivered'
                        ? '75%'
                        : linkedDeal.escrow_state === 'held'
                        ? '45%'
                        : '20%',
                  },
                ]}
              />
            </View>
          </View>
          <Text style={[TYPE.captionSm, { color: COLORS.ink, textDecorationLine: 'underline' }]}>
            Open
          </Text>
        </SpringPressable>
      ) : null}

      {/* Messages & Offer Cards */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd?.({ animated: false })}
      >
        {convMsgs.map((msg) => {
          if (msg.type === 'system') {
            return (
              <View key={msg.id} style={styles.systemRow}>
                <Text style={styles.systemText}>{msg.body}</Text>
              </View>
            );
          }

          const mine = msg.sender_id === activeUserId;

          if ((msg.type === 'offer' || msg.type === 'counter_offer') && msg.offer_id) {
            const offer = offers.find((o) => o.id === msg.offer_id);
            if (!offer) return null;
            const canAct = offer.status === 'pending' && !mine;
            return (
              <View
                key={msg.id}
                style={[styles.offerCard, mine && { alignSelf: 'flex-end' }]}
              >
                <View style={styles.offerTop}>
                  <Text style={TYPE.microLabel}>
                    {msg.type === 'counter_offer' ? 'COUNTER-OFFER' : 'OFFER'}
                  </Text>
                  <Badge
                    tone={
                      offer.status === 'accepted'
                        ? 'trust'
                        : offer.status === 'pending'
                        ? 'escrow'
                        : 'neutral'
                    }
                    label={offer.status}
                  />
                </View>

                <Text style={[TYPE.displayMd, { marginTop: 8 }]}>
                  {formatAED(offer.price)}
                </Text>

                <View style={styles.offerMeta}>
                  <Text style={TYPE.bodySm}>{offer.deliverables}</Text>
                  <Text style={TYPE.captionSm}>
                    Shoot / due: {offer.deadline} · {usageRightsLabel(offer.usage_rights)}
                  </Text>
                </View>

                {canAct ? (
                  <View style={styles.offerActions}>
                    <Button
                      testID="offer-accept-btn"
                      label="Accept"
                      variant="primary"
                      onPress={() => handleAccept(offer.id)}
                      style={{ flex: 1 }}
                    />
                    <Button
                      testID="offer-counter-btn"
                      label="Counter"
                      variant="secondary"
                      onPress={() => openCounter(offer)}
                      style={{ flex: 1 }}
                    />
                    <Button
                      label="Decline"
                      variant="tertiary"
                      onPress={() => declineOffer(offer.id)}
                    />
                  </View>
                ) : null}

                {msg.sending ? (
                  <Text style={[TYPE.captionSm, { marginTop: 6 }]}>Sending…</Text>
                ) : null}
              </View>
            );
          }

          return (
            <View
              key={msg.id}
              style={[
                styles.bubble,
                mine ? styles.bubbleMine : styles.bubbleTheirs,
              ]}
            >
              <Text
                style={[
                  TYPE.bodySm,
                  { color: mine ? COLORS.canvas : COLORS.ink },
                ]}
              >
                {msg.body}
              </Text>
              {msg.sending ? (
                <Text
                  style={[
                    TYPE.captionSm,
                    { color: mine ? 'rgba(255,255,255,0.65)' : COLORS.muted, marginTop: 4 },
                  ]}
                >
                  Sending…
                </Text>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      {/* Composer */}
      <View
        style={[
          styles.composer,
          { paddingBottom: Math.max(12, insets.bottom + 8) },
        ]}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor={COLORS.muted}
          style={styles.composerInput}
          returnKeyType="send"
          onSubmitEditing={handleSendText}
        />
        <SpringPressable
          onPress={handleSendText}
          style={styles.sendBtn}
          accessibilityLabel="Send"
        >
          <Send size={17} color={COLORS.onPrimary} />
        </SpringPressable>
      </View>

      {/* Counter / Offer Sheet */}
      <BottomSheet
        visible={offerSheetOpen}
        onClose={() => {
          setOfferSheetOpen(false);
          setCounterTarget(null);
        }}
        title={counterTarget ? 'Counter-offer' : 'Send offer'}
        subtitle="Terms lock into the escrow contract once accepted"
      >
        <PriceHistogram
          lo={lo}
          hi={hi}
          currentPrice={parseInt(offerPrice.replace(/[^\d]/g, ''), 10) || undefined}
        />

        <AppTextInput
          testID="counter-price-input"
          label="Price (AED)"
          value={offerPrice}
          onChangeText={setOfferPrice}
          keyboardType="numeric"
          containerStyle={{ marginTop: 18 }}
        />
        <AppTextInput
          label="Deliverables"
          value={offerDeliv}
          onChangeText={setOfferDeliv}
          containerStyle={{ marginTop: 14 }}
        />
        <AppTextInput
          label="Deadline"
          value={offerDeadline}
          onChangeText={setOfferDeadline}
          containerStyle={{ marginTop: 14 }}
        />

        <Text style={[TYPE.caption, { marginTop: 16, marginBottom: 8 }]}>Usage</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <FilterChip
            label="Organic"
            active={offerUsage === 'organic'}
            onPress={() => setOfferUsage('organic')}
          />
          <FilterChip
            label="Paid ads"
            active={offerUsage === 'paid_ads'}
            onPress={() => setOfferUsage('paid_ads')}
          />
        </View>

        <Button
          testID="counter-submit-btn"
          label={counterTarget ? 'Send counter-offer' : 'Send offer'}
          variant="primary"
          onPress={submitOfferOrCounter}
          style={{ marginTop: 22 }}
        />
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pinnedDeal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: COLORS.surfaceSoft,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.hairlineSoft,
  },
  miniTrack: {
    height: 3,
    backgroundColor: COLORS.hairline,
    borderRadius: 2,
    marginTop: 5,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    backgroundColor: COLORS.ink,
  },
  messagesList: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 108,
    gap: 12,
  },
  systemRow: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSoft,
    marginVertical: 4,
  },
  systemText: {
    ...TYPE.captionSm,
    textAlign: 'center',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADIUS.bubble,
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.ink,
  },
  bubbleTheirs: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceSoft,
  },
  offerCard: {
    width: '92%',
    padding: 16,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  offerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offerMeta: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairlineSoft,
    gap: 4,
  },
  offerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    backgroundColor: COLORS.canvas,
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    paddingHorizontal: 16,
    fontFamily: FONTS.regular,
    fontSize: 15,
    color: COLORS.ink,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
