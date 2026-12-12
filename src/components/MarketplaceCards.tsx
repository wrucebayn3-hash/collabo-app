import React, { useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import {
  Camera,
  Check,
  Film,
  Heart,
  Layers,
  Palette,
  PenTool,
  Search,
  SlidersHorizontal,
  Sparkles,
  Video,
} from 'lucide-react-native';
import {
  COLORS,
  ELEVATION,
  FONTS,
  IMAGE_BLURHASH,
  RADIUS,
  TYPE,
  formatAED,
} from '@/theme/tokens';
import { Brand, Brief, Creator, CreatorType, Influencer } from '@/types/models';
import { CREATOR_TYPE_LABELS, CREATOR_TYPE_SINGULAR } from '@/lib/pricing';
import { SpringPressable } from '@/components/ui';
import { hapticLight, hapticSelection } from '@/lib/haptics';

const { width: SCREEN_W } = Dimensions.get('window');

export function SearchPill({
  whoValue,
  whereValue,
  budgetValue,
  onPress,
  onFilterPress,
  testID,
}: {
  whoValue?: string;
  whereValue?: string;
  budgetValue?: string;
  onPress: () => void;
  onFilterPress?: () => void;
  testID?: string;
}) {
  return (
    <View style={styles.searchRow}>
      <SpringPressable testID={testID} onPress={onPress} style={styles.searchPill}>
        <View style={styles.searchSeg}>
          <Text style={styles.searchLabel}>Who</Text>
          <Text style={styles.searchVal} numberOfLines={1}>
            {whoValue || 'Any creator'}
          </Text>
        </View>
        <View style={styles.searchDivider} />
        <View style={styles.searchSeg}>
          <Text style={styles.searchLabel}>Where</Text>
          <Text style={styles.searchVal} numberOfLines={1}>
            {whereValue || 'UAE / Remote'}
          </Text>
        </View>
        <View style={styles.searchDivider} />
        <View style={styles.searchSeg}>
          <Text style={styles.searchLabel}>Budget</Text>
          <Text style={styles.searchVal} numberOfLines={1}>
            {budgetValue || 'Any AED'}
          </Text>
        </View>
        <View style={styles.searchOrb}>
          <Search size={18} color={COLORS.onPrimary} strokeWidth={2.4} />
        </View>
      </SpringPressable>
      {onFilterPress ? (
        <SpringPressable
          onPress={() => {
            hapticSelection();
            onFilterPress();
          }}
          style={styles.filterOrb}
          accessibilityLabel="Filters"
        >
          <SlidersHorizontal size={18} color={COLORS.ink} strokeWidth={2} />
        </SpringPressable>
      ) : null}
    </View>
  );
}

const CATEGORIES: { key: CreatorType | 'all'; label: string; Icon: any }[] = [
  { key: 'all', label: 'All', Icon: Layers },
  { key: 'videographer', label: 'Videographers', Icon: Video },
  { key: 'photographer', label: 'Photographers', Icon: Camera },
  { key: 'editor', label: 'Editors', Icon: Film },
  { key: 'ugc', label: 'UGC', Icon: Sparkles },
  { key: 'designer', label: 'Designers', Icon: Palette },
  { key: 'writer', label: 'Writers', Icon: PenTool },
];

export function CategoryStrip({
  selected,
  onSelect,
}: {
  selected: CreatorType | 'all';
  onSelect: (type: CreatorType | 'all') => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.catStrip}
    >
      {CATEGORIES.map(({ key, label, Icon }) => {
        const active = selected === key;
        return (
          <Pressable
            key={key}
            onPress={() => {
              hapticSelection();
              onSelect(key);
            }}
            style={styles.catItem}
          >
            <Icon
              size={24}
              color={active ? COLORS.ink : COLORS.muted}
              strokeWidth={active ? 2.1 : 1.7}
            />
            <Text
              style={[
                styles.catLabel,
                { color: active ? COLORS.ink : COLORS.muted },
                active && { fontFamily: FONTS.semibold },
              ]}
            >
              {label}
            </Text>
            <View style={[styles.catUnderline, active && styles.catUnderlineActive]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function CreatorCard({
  creator,
  saved,
  onToggleSave,
  onPress,
  matchScore,
  suggestedRange,
  cardWidth,
  testID,
}: {
  creator: Creator;
  saved: boolean;
  onToggleSave: () => void;
  onPress: () => void;
  matchScore?: number;
  suggestedRange?: [number, number];
  cardWidth?: number;
  testID?: string;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const heartScale = useSharedValue(1);
  const heartAnim = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const photos = creator.portfolio.slice(0, 4);
  const effectiveW = cardWidth || Math.min(SCREEN_W - 48, 382);
  const photoHeight = Math.round(effectiveW * 1.12);

  const handleHeart = () => {
    hapticLight();
    heartScale.value = withSequence(
      withSpring(1.25, { damping: 10, stiffness: 420 }),
      withSpring(1, { damping: 14, stiffness: 320 })
    );
    onToggleSave();
  };

  return (
    <View style={[styles.creatorCard, cardWidth ? { width: cardWidth } : null]}>
      <View style={[styles.photoWrap, { height: photoHeight }]}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, effectiveW));
            setPhotoIdx(idx);
          }}
        >
          {photos.map((item) => (
            <Pressable key={item.id} onPress={onPress} testID={testID}>
              <Image
                source={{ uri: item.media_url }}
                placeholder={{ blurhash: IMAGE_BLURHASH }}
                transition={250}
                contentFit="cover"
                style={{ width: effectiveW, height: photoHeight }}
              />
            </Pressable>
          ))}
        </ScrollView>

        {/* Floating top-left Verified badge */}
        {creator.id_verified ? (
          <View style={styles.floatingVerified}>
            <Check size={11} color={COLORS.trust} strokeWidth={3} />
            <Text style={[TYPE.badge, { color: COLORS.ink }]}>Verified</Text>
          </View>
        ) : null}

        {/* Floating top-right Heart button */}
        <Pressable
          onPress={handleHeart}
          hitSlop={10}
          style={styles.heartBtn}
          accessibilityLabel={saved ? 'Unsave creator' : 'Save creator'}
        >
          <Animated.View style={heartAnim}>
            <Heart
              size={20}
              color={saved ? COLORS.primary : COLORS.canvas}
              fill={saved ? COLORS.primary : 'rgba(0,0,0,0.28)'}
              strokeWidth={2}
            />
          </Animated.View>
        </Pressable>

        {/* Carousel dots */}
        {photos.length > 1 ? (
          <View style={styles.dotsRow} pointerEvents="none">
            {photos.map((_, idx) => (
              <View
                key={idx}
                style={[styles.dot, idx === photoIdx && styles.dotActive]}
              />
            ))}
          </View>
        ) : null}
      </View>

      <Pressable onPress={onPress} style={styles.cardMeta}>
        <View style={styles.metaTopRow}>
          <Text style={[TYPE.titleMd, { flex: 1 }]} numberOfLines={1}>
            {creator.name}
          </Text>
          <Text style={styles.ratingInk}>
            {creator.rating > 0 ? `★ ${creator.rating.toFixed(1)}` : 'New'}
          </Text>
        </View>

        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 2 }]} numberOfLines={1}>
          {CREATOR_TYPE_SINGULAR[creator.creator_type]} · {creator.city} ·{' '}
          {creator.styles[0]?.split(' ')[0]}
        </Text>

        <View style={styles.metaBottomRow}>
          {suggestedRange ? (
            <Text style={TYPE.bodySm}>
              <Text style={styles.priceBold}>
                {formatAED(suggestedRange[0])}–{suggestedRange[1].toLocaleString('en-US')}
              </Text>{' '}
              <Text style={{ color: COLORS.muted }}>indicative</Text>
            </Text>
          ) : (
            <Text style={TYPE.bodySm}>
              <Text style={styles.priceBold}>From {formatAED(creator.starting_price_aed)}</Text>{' '}
              <Text style={{ color: COLORS.muted }}>{creator.starting_unit}</Text>
            </Text>
          )}
          {matchScore ? (
            <Text style={TYPE.microLabel}>{matchScore}% match</Text>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

export function BriefCard({
  brief,
  hirer,
  matchScore,
  onPress,
  cardWidth,
  testID,
}: {
  brief: Brief;
  hirer?: Influencer | Brand;
  matchScore?: number;
  onPress: () => void;
  cardWidth?: number;
  testID?: string;
}) {
  const isInf = hirer && 'handle' in hirer;
  const hirerName = isInf
    ? `${hirer.name} · ${hirer.handle}`
    : hirer
    ? (hirer as Brand).company_name
    : 'Hirer';
  const avatarUri = isInf ? hirer.avatar : (hirer as Brand | undefined)?.logo_url || '';

  return (
    <SpringPressable
      testID={testID}
      onPress={onPress}
      style={[styles.briefCard, cardWidth ? { width: cardWidth } : null]}
    >
      <View style={styles.briefCoverWrap}>
        <Image
          source={{ uri: brief.cover_image }}
          placeholder={{ blurhash: IMAGE_BLURHASH }}
          transition={250}
          contentFit="cover"
          style={styles.briefCover}
        />
        {matchScore ? (
          <View style={styles.briefMatchPill}>
            <Text style={[TYPE.badge, { color: COLORS.ink }]}>{matchScore}% match</Text>
          </View>
        ) : null}
        <View style={styles.briefAvatarWrap}>
          <Image
            source={{ uri: avatarUri }}
            placeholder={{ blurhash: IMAGE_BLURHASH }}
            contentFit="cover"
            style={styles.briefAvatar}
          />
        </View>
      </View>

      <View style={styles.briefMeta}>
        <Text style={TYPE.captionSm} numberOfLines={1}>
          {hirerName}
          {isInf && hirer.verified_stats ? ' · ✓ Verified' : ''}
        </Text>
        <Text style={[TYPE.titleMd, { marginTop: 4 }]} numberOfLines={2}>
          {brief.title}
        </Text>
        <Text style={[TYPE.bodySm, { color: COLORS.muted, marginTop: 4 }]} numberOfLines={1}>
          {CREATOR_TYPE_LABELS[brief.creator_type]} · {brief.location} · {brief.shoot_date}
        </Text>
        <View style={styles.briefBottomRow}>
          <Text style={styles.priceBold}>
            {formatAED(brief.budget_min)}–{brief.budget_max.toLocaleString('en-US')}
          </Text>
          <Text style={TYPE.captionSm}>Due in {brief.deadline_days}d</Text>
        </View>
      </View>
    </SpringPressable>
  );
}

export const JobCard = BriefCard;

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPill: {
    flex: 1,
    height: 60,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.canvas,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 6,
    ...ELEVATION,
  },
  searchSeg: {
    flex: 1,
    paddingHorizontal: 6,
  },
  searchLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.ink,
  },
  searchVal: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.muted,
    marginTop: 1,
  },
  searchDivider: {
    width: 1,
    height: 26,
    backgroundColor: COLORS.hairline,
  },
  searchOrb: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  filterOrb: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catStrip: {
    paddingHorizontal: 24,
    gap: 24,
    paddingTop: 14,
    paddingBottom: 0,
  },
  catItem: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: 10,
  },
  catLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
  },
  catUnderline: {
    height: 2,
    width: '100%',
    backgroundColor: 'transparent',
    borderRadius: 1,
    marginTop: 2,
  },
  catUnderlineActive: {
    backgroundColor: COLORS.ink,
  },
  creatorCard: {
    backgroundColor: COLORS.canvas,
  },
  photoWrap: {
    width: '100%',
    borderRadius: RADIUS.card,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceSoft,
    position: 'relative',
  },
  floatingVerified: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    ...ELEVATION,
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  dotActive: {
    backgroundColor: COLORS.canvas,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  cardMeta: {
    paddingTop: 12,
    paddingBottom: 4,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  ratingInk: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  metaBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  priceBold: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  briefCard: {
    backgroundColor: COLORS.canvas,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  briefCoverWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: COLORS.surfaceSoft,
  },
  briefCover: {
    width: '100%',
    height: '100%',
  },
  briefMatchPill: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    ...ELEVATION,
  },
  briefAvatarWrap: {
    position: 'absolute',
    bottom: -18,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.canvas,
    padding: 2,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  briefAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  briefMeta: {
    paddingTop: 24,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  briefBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});
