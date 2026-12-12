import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Check,
  FileText,
  Handshake,
  RefreshCw,
  Send,
  X,
} from 'lucide-react-native';
import { COLORS, FONTS, formatAED, RADIUS } from '@/theme/tokens';
import {
  Avatar,
  BadgePill,
  EscrowChip,
  FilterChip,
  PermitWarningBanner,
  PrimaryButton,
} from '@/components/ui';
import { BottomSheet } from '@/components/BottomSheet';
import { PriceHistogram } from '@/components/PriceHistogram';
import { useAppStore } from '@/store/useAppStore';
import { suggestPrice } from '@/lib/pricing';
import { Offer, UsageRights } from '@/types/models';
import { USAGE_RIGHTS_LABELS } from '@/lib/contract';
import { hapticMedium, hapticSuccess } from '@/lib/haptics';

const STEP_ORDER = ['agreed', 'funded', 'in_progress', 'delivered', 'approved', 'paid'];

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scrollRef = useRef<any>(null);

  const role = useAppStore((s) => s.role);
  const activeBrandId = useAppStore((s) => s.activeBrandId);
  const activeCreatorId = useAppStore((s) => s.activeCreatorId);
  const conversations = useAppStore((s) => s.conversations);
  const messages = useAppStore((s) => s.messages);
  const offers = useAppStore((s) => s.offers);
  const deals = useAppStore((s) => s.deals);
  const creators = useAppStore((s) => s.creators);
  const brands = useAppStore((s) => s.brands);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const sendOffer = useAppStore((s) => s.sendOffer);
  const acceptOffer = useAppStore((s) => s.acceptOffer);
  const declineOffer = useAppStore((s) => s.declineOffer);

  const conv = conversations.find((c) => c.id === id) || conversations[0];
  const creator = creators.find((c) => c.id === conv?.creator_id);
  const brand = brands.find((b) => b.id === conv?.brand_id);
  const currentUserId = role === 'brand' ? activeBrandId : activeCreatorId;

  const threadMessages = messages.filter((m) => m.conversation_id === conv?.id);
  const linkedDeal = deals.find(
    (d) => d.brand_id === conv?.brand_id && d.creator_id === conv?.creator_id
  );

  const [text, setText] = useState('');
  const [offerSheetOpen, setOfferSheetOpen] = useState(false);
  const [counterTarget, setCounterTarget] = useState<Offer | null>(null);
  const [priceStr, setPriceStr] = useState('5400');
  const [deliverables, setDeliverables] = useState('3 × TikTok, 1 × story set');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [usage, setUsage] = useState<UsageRights>('organic_only');

  const [sugLo, sugHi] = creator
    ? suggestPrice(
        creator.platform,
        creator.followers,
        creator.engagement_rate,
        creator.niches[0] || 'Food & Dining',
        creator.platform === 'tiktok' ? 'tiktok' : 'reel',
        3
      )
    : [5100, 7600];

  if (!conv) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 20 }}>
          <Text>Conversation not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const peerName = role === 'brand' ? creator?.name || 'Creator' : brand?.company_name || 'Brand';
  const peerAvatar = role === 'brand' ? creator?.avatar || '' : brand?.logo_url || '';

  const openCounterSheet = (offer: Offer) => {
    setCounterTarget(offer);
    setPriceStr(String(offer.price === 4800 ? 5400 : offer.price + 500));
    setDeliverables(offer.deliverables);
    setDeadline(offer.deadline);
    setUsage(offer.usage_rights);
    setOfferSheetOpen(true);
  };

  const openNewOfferSheet = () => {
    setCounterTarget(null);
    setPriceStr('4800');
    setOfferSheetOpen(true);
  };

  const handleSubmitOffer = () => {
    const price = parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 5400;
    sendOffer({
      conversationId: conv.id,
      price,
      deliverables: deliverables.trim() || '3 × TikTok',
      deadline,
      usage_rights: usage,
      parentOfferId: counterTarget?.id || null,
    });
    hapticSuccess();
    setOfferSheetOpen(false);
  };

  const handleAccept = (offerId: string) => {
    hapticSuccess();
    const deal = acceptOffer(offerId);
    if (deal) {
      router.push(`/deal/${deal.id}`);
    }
  };

  const dealStepIdx = linkedDeal ? Math.max(0, STEP_ORDER.indexOf(linkedDeal.status)) : -1;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={19} color={COLORS.ink} />
        </Pressable>
        <Avatar uri={peerAvatar} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={styles.peerName}>{peerName}</Text>
          <Text style={styles.peerSub}>
            {role === 'brand' ? creator?.handle : brand?.industry}
          </Text>
        </View>
      </View>

      {/* Pinned Deal Header */}
      {linkedDeal ? (
        <Pressable
          testID="chat-pinned-deal"
          onPress={() => router.push(`/deal/${linkedDeal.id}`)}
          style={styles.pinnedDeal}
        >
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Handshake size={15} color={COLORS.coral} />
              <Text style={styles.pinnedTitle}>
                Deal · {formatAED(linkedDeal.amount_aed)}
              </Text>
            </View>
            <EscrowChip state={linkedDeal.escrow_state} />
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(((dealStepIdx + 1) / STEP_ORDER.length) * 100)}%`,
                  backgroundColor: linkedDeal.status === 'paid' ? COLORS.green : COLORS.coral,
                },
              ]}
            />
          </View>
        </Pressable>
      ) : null}

      {/* Action Pills (Rover chat pattern) */}
      <View style={styles.actionPills}>
        <Pressable onPress={openNewOfferSheet} style={styles.actionPill}>
          <FileText size={13} color={COLORS.coral} />
          <Text style={styles.actionPillText}>Send offer</Text>
        </Pressable>
        {linkedDeal ? (
          <Pressable
            onPress={() => router.push(`/deal/${linkedDeal.id}`)}
            style={styles.actionPill}
          >
            <Handshake size={13} color={COLORS.ink} />
            <Text style={[styles.actionPillText, { color: COLORS.ink }]}>View deal</Text>
          </Pressable>
        ) : null}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={styles.messagesWrap}
        >
          {role === 'brand' ? <PermitWarningBanner creator={creator} /> : null}

          {threadMessages.map((msg) => {
            if (msg.type === 'system') {
              return (
                <View key={msg.id} style={styles.sysMsg}>
                  <Text style={styles.sysMsgText}>{msg.body}</Text>
                </View>
              );
            }

            if ((msg.type === 'offer' || msg.type === 'counter_offer') && msg.offer_id) {
              const offer = offers.find((o) => o.id === msg.offer_id);
              if (!offer) return null;
              const isMine = offer.from_user === currentUserId;
              const canRespond = !isMine && offer.status === 'pending';

              return (
                <View
                  key={msg.id}
                  style={[styles.offerCard, isMine ? styles.offerMine : styles.offerTheirs]}
                >
                  <View style={styles.rowBetween}>
                    <BadgePill
                      tone={msg.type === 'counter_offer' ? 'amber' : 'coral'}
                      label={msg.type === 'counter_offer' ? 'Counter-offer' : 'Offer'}
                    />
                    <BadgePill
                      tone={
                        offer.status === 'accepted'
                          ? 'green'
                          : offer.status === 'declined'
                          ? 'danger'
                          : offer.status === 'countered'
                          ? 'neutral'
                          : 'ink'
                      }
                      label={offer.status}
                    />
                  </View>

                  <Text style={styles.offerPrice}>{formatAED(offer.price)}</Text>
                  <Text style={styles.offerMeta}>{offer.deliverables}</Text>
                  <Text style={styles.offerSub}>
                    Deadline: {offer.deadline} · {offer.usage_rights.replace(/_/g, ' ')}
                  </Text>

                  {canRespond ? (
                    <View style={styles.offerActions}>
                      <Pressable
                        testID="offer-accept-btn"
                        onPress={() => handleAccept(offer.id)}
                        style={[styles.offerBtn, { backgroundColor: COLORS.green }]}
                      >
                        <Check size={14} color={COLORS.white} />
                        <Text style={styles.offerBtnText}>Accept</Text>
                      </Pressable>
                      <Pressable
                        testID="offer-counter-btn"
                        onPress={() => {
                          hapticMedium();
                          openCounterSheet(offer);
                        }}
                        style={[styles.offerBtn, { backgroundColor: COLORS.ink }]}
                      >
                        <RefreshCw size={13} color={COLORS.white} />
                        <Text style={styles.offerBtnText}>Counter</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => declineOffer(offer.id)}
                        style={[styles.offerBtn, { backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.line }]}
                      >
                        <X size={14} color={COLORS.muted} />
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            }

            const isMine = msg.sender_id === currentUserId;
            return (
              <View
                key={msg.id}
                style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}
              >
                <Text style={[styles.bubbleText, isMine && { color: COLORS.white }]}>
                  {msg.body}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        {/* Composer */}
        <View style={styles.composer}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message…"
            placeholderTextColor={COLORS.muted}
            style={styles.composerInput}
          />
          <Pressable
            onPress={() => {
              if (!text.trim()) return;
              sendMessage(conv.id, text.trim());
              setText('');
            }}
            style={styles.sendBtn}
          >
            <Send size={16} color={COLORS.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Offer / Counter-Offer Sheet */}
      <BottomSheet
        visible={offerSheetOpen}
        onClose={() => setOfferSheetOpen(false)}
        title={counterTarget ? 'Send counter-offer' : 'Send offer'}
        subtitle="Both parties see the AI market band"
      >
        <View style={{ gap: 14 }}>
          <PriceHistogram
            lo={sugLo}
            hi={sugHi}
            currentPrice={parseInt(priceStr, 10) || undefined}
          />

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Price (AED)</Text>
            <TextInput
              testID="counter-price-input"
              value={priceStr}
              onChangeText={setPriceStr}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Deliverables</Text>
            <TextInput value={deliverables} onChangeText={setDeliverables} style={styles.input} />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Usage rights</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {(Object.keys(USAGE_RIGHTS_LABELS) as UsageRights[]).map((u) => (
                <FilterChip
                  key={u}
                  label={u.replace(/_/g, ' ')}
                  active={usage === u}
                  onPress={() => setUsage(u)}
                />
              ))}
            </View>
          </View>

          <PrimaryButton
            testID="counter-submit-btn"
            label={`${counterTarget ? 'Send counter' : 'Send offer'} · ${formatAED(
              parseInt(priceStr, 10) || 0
            )}`}
            variant="coral"
            onPress={handleSubmitOffer}
          />
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderColor: COLORS.line,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peerName: { fontFamily: FONTS.bold, fontSize: 15.5, color: COLORS.ink },
  peerSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.muted },
  pinnedDeal: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: COLORS.line,
    gap: 7,
  },
  pinnedTitle: { fontFamily: FONTS.bold, fontSize: 13.5, color: COLORS.ink },
  progressTrack: { height: 5, borderRadius: 3, backgroundColor: COLORS.inkSoft, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  actionPills: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: COLORS.surface,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  actionPillText: { fontFamily: FONTS.semibold, fontSize: 12.5, color: COLORS.coral },
  messagesWrap: { padding: 16, paddingBottom: 32, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sysMsg: {
    alignSelf: 'center',
    backgroundColor: COLORS.inkSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    marginVertical: 4,
  },
  sysMsgText: { fontFamily: FONTS.medium, fontSize: 11.5, color: COLORS.muted, textAlign: 'center' },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleMine: { alignSelf: 'flex-end', backgroundColor: COLORS.ink, borderBottomRightRadius: 4 },
  bubbleTheirs: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontFamily: FONTS.regular, fontSize: 14.5, color: COLORS.ink, lineHeight: 20 },
  offerCard: {
    width: '88%',
    borderRadius: 16,
    padding: 14,
    gap: 6,
    borderWidth: 1.5,
  },
  offerMine: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFF7F5',
    borderColor: '#FFD5CC',
  },
  offerTheirs: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    borderColor: COLORS.ink,
  },
  offerPrice: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  offerMeta: { fontFamily: FONTS.semibold, fontSize: 13.5, color: COLORS.ink },
  offerSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.muted },
  offerActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  offerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 40,
    borderRadius: 10,
  },
  offerBtnText: { fontFamily: FONTS.bold, fontSize: 13, color: COLORS.white },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderColor: COLORS.line,
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    fontFamily: FONTS.regular,
    fontSize: 14.5,
    color: COLORS.ink,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: FONTS.semibold, fontSize: 13, color: COLORS.ink },
  input: {
    height: 48,
    borderRadius: RADIUS.input,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    color: COLORS.ink,
  },
});
